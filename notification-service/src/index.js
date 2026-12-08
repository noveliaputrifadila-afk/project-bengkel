const express = require('express');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise');
const amqp = require('amqplib');

const app = express();
app.use(express.json());
let db;
const EXCHANGE = 'workshop.events';
const QUEUE = 'notification.queue';

async function pool() {
  const p = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'rootpassword',
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10
  });
  for (let i = 0; i < 30; i++) {
    try {
      await p.query('SELECT 1');
      return p;
    } catch (e) {
      console.log('Waiting MySQL', i + 1);
      await new Promise(r => setTimeout(r, 2000));
    }
  }
  throw Error('MySQL unavailable');
}

function auth(req, res, next) {
  const h = req.headers.authorization || '';
  const t = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!t) return res.status(401).json({ message: 'Silakan login.' });
  try {
    req.user = jwt.verify(t, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: 'Token tidak valid.' });
  }
}

function customerOnly(req, res, next) {
  return req.user.role === 'CUSTOMER'
    ? next()
    : res.status(403).json({ message: 'Akses pelanggan saja.' });
}

function adminOnly(req, res, next) {
  return req.user.role === 'ADMIN'
    ? next()
    : res.status(403).json({ message: 'Akses admin saja.' });
}

async function init() {
  db = await pool();
  await db.query(`CREATE TABLE IF NOT EXISTS notifications(
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_id VARCHAR(120) NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL,
    service_order_id BIGINT NOT NULL,
    event_type VARCHAR(80) NOT NULL,
    title VARCHAR(180) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    admin_is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
  const [cols] = await db.query(`SHOW COLUMNS FROM notifications LIKE 'admin_is_read'`);
  if (!cols.length) {
    await db.query(`ALTER TABLE notifications ADD COLUMN admin_is_read BOOLEAN DEFAULT FALSE`);
  }
}

async function consume() {
  for (let i = 0; i < 30; i++) {
    try {
      const conn = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://localhost');
      conn.on('error', err => console.error('RabbitMQ connection error:', err.message));
      conn.on('close', () => {
        console.warn('RabbitMQ connection closed, reconnecting consumer...');
        setTimeout(() => consume().catch(e => console.error('RabbitMQ consumer reconnect failed:', e.message)), 3000);
      });
      const ch = await conn.createChannel();
      await ch.assertExchange(EXCHANGE, 'topic', { durable: true });
      await ch.assertQueue(QUEUE, { durable: true });
      await ch.bindQueue(QUEUE, EXCHANGE, 'service_order.created');
      await ch.bindQueue(QUEUE, EXCHANGE, 'service_order.status_updated');
      ch.prefetch(10);
      await ch.consume(
        QUEUE,
        async msg => {
          if (!msg) return;
          try {
            const ev = JSON.parse(msg.content.toString());
            const d = ev.data || {};
            let title = 'Pembaruan pesanan servis';
            let message = 'Terdapat pembaruan pada pesanan servis Anda.';
            if (ev.eventType === 'service_order.created') {
              title = 'Booking berhasil dibuat';
              message = `Booking ${d.orderCode || ''} (${d.serviceName || 'Layanan servis'}) berhasil dibuat dan menunggu pengerjaan.`;
            } else if (ev.eventType === 'service_order.status_updated') {
              const labels = {
                WAITING: 'Menunggu',
                IN_PROGRESS: 'Sedang dikerjakan',
                COMPLETED: 'Selesai',
                CANCELLED: 'Dibatalkan'
              };
              title = 'Status servis diperbarui';
              message = `Pesanan ${d.orderCode || ''} berubah menjadi ${labels[d.newStatus] || d.newStatus}.`;
            }
            await db.query(
              'INSERT IGNORE INTO notifications(event_id,customer_id,service_order_id,event_type,title,message,is_read,admin_is_read) VALUES(?,?,?,?,?,?,FALSE,FALSE)',
              [ev.eventId, d.customerId, d.orderId, ev.eventType, title, message]
            );
            console.log(`[RabbitMQ Consumed] ${ev.eventType} (${ev.eventId}) -> saved to notification_db`);
            ch.ack(msg);
          } catch (e) {
            console.error('Event gagal diproses:', e.message);
            ch.nack(msg, false, false);
          }
        },
        { noAck: false }
      );
      console.log('Notification consumer ready');
      return;
    } catch (e) {
      console.log('Waiting RabbitMQ', i + 1, e.message);
      await new Promise(r => setTimeout(r, 2000));
    }
  }
  throw Error('RabbitMQ unavailable');
}

app.get('/health', (_q, s) => s.json({ service: 'notification-service', status: 'ok' }));

// Pelanggan
app.get('/api/notifications/me', auth, customerOnly, async (q, s) => {
  const [r] = await db.query(
    'SELECT id,event_id,service_order_id,event_type,title,message,is_read,created_at FROM notifications WHERE customer_id=? ORDER BY created_at DESC',
    [q.user.customerId]
  );
  s.json({ notifications: r });
});

app.patch('/api/notifications/:id/read', auth, customerOnly, async (q, s) => {
  const [r] = await db.query(
    'UPDATE notifications SET is_read=TRUE WHERE id=? AND customer_id=?',
    [q.params.id, q.user.customerId]
  );
  if (!r.affectedRows) return s.status(404).json({ message: 'Notifikasi tidak ditemukan.' });
  s.json({ message: 'Notifikasi ditandai sudah dibaca.' });
});

// Admin: notifikasi operasional bengkel (terhubung ke RabbitMQ & MySQL)
app.get('/api/notifications/admin', auth, adminOnly, async (_q, s) => {
  const [r] = await db.query(
    'SELECT id,event_id,customer_id,service_order_id,event_type,title,message,admin_is_read AS is_read,created_at FROM notifications ORDER BY created_at DESC LIMIT 200'
  );
  s.json({ notifications: r });
});

app.patch('/api/notifications/admin/read-all', auth, adminOnly, async (_q, s) => {
  await db.query('UPDATE notifications SET admin_is_read=TRUE WHERE admin_is_read=FALSE');
  s.json({ message: 'Semua notifikasi admin ditandai sudah dibaca.' });
});

app.patch('/api/notifications/admin/:id/read', auth, adminOnly, async (q, s) => {
  const [r] = await db.query('UPDATE notifications SET admin_is_read=TRUE WHERE id=?', [
    q.params.id
  ]);
  if (!r.affectedRows) return s.status(404).json({ message: 'Notifikasi tidak ditemukan.' });
  s.json({ message: 'Notifikasi ditandai sudah dibaca.' });
});

init()
  .then(consume)
  .then(() =>
    app.listen(process.env.PORT || 3003, () => console.log('Notification Service ready'))
  )
  .catch(e => {
    console.error(e);
    process.exit(1);
  });
