const express = require('express');
const axios = require('axios');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise');
const amqp = require('amqplib');

const app = express();
app.use(express.json());
let db, channel;
const EXCHANGE = 'workshop.events';
const QUEUE = 'notification.queue';

async function pool() {
  const p = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'rootpassword',
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    decimalNumbers: true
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

function roles(...r) {
  return (req, res, next) =>
    r.includes(req.user.role)
      ? next()
      : res.status(403).json({ message: 'Akses ditolak.' });
}

async function connectRabbit() {
  for (let i = 0; i < 30; i++) {
    try {
      const c = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://localhost');
      c.on('error', err => console.error('RabbitMQ connection error:', err.message));
      c.on('close', () => {
        console.warn('RabbitMQ connection closed, reconnecting...');
        channel = null;
        setTimeout(() => connectRabbit().catch(e => console.error('RabbitMQ reconnect failed:', e.message)), 3000);
      });
      channel = await c.createChannel();
      await channel.assertExchange(EXCHANGE, 'topic', { durable: true });
      await channel.assertQueue(QUEUE, { durable: true });
      await channel.bindQueue(QUEUE, EXCHANGE, 'service_order.created');
      await channel.bindQueue(QUEUE, EXCHANGE, 'service_order.status_updated');
      console.log('RabbitMQ publisher ready');
      return;
    } catch (e) {
      console.log('Waiting RabbitMQ', i + 1, e.message);
      await new Promise(r => setTimeout(r, 2000));
    }
  }
  throw Error('RabbitMQ unavailable');
}

function publish(type, data) {
  if (!channel) {
    console.error('RabbitMQ belum siap, event tidak terkirim:', type);
    return false;
  }
  const event = {
    eventId: `evt-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    eventType: type,
    occurredAt: new Date().toISOString(),
    data
  };
  const ok = channel.publish(EXCHANGE, type, Buffer.from(JSON.stringify(event)), {
    persistent: true,
    contentType: 'application/json'
  });
  console.log(`[RabbitMQ Published] ${type} (${event.eventId}) order=${data.orderCode || data.orderId}`);
  return ok;
}

async function init() {
  db = await pool();
  await db.query(`CREATE TABLE IF NOT EXISTS services(
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    description TEXT,
    base_price DECIMAL(12,2) NOT NULL,
    estimated_duration_minutes INT NOT NULL DEFAULT 60,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
  await db.query(`CREATE TABLE IF NOT EXISTS service_orders(
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_code VARCHAR(40) NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL,
    vehicle_id BIGINT NOT NULL,
    service_id BIGINT NOT NULL,
    service_name VARCHAR(120) NOT NULL,
    complaint TEXT,
    scheduled_at DATETIME,
    estimated_cost DECIMAL(12,2) NOT NULL,
    status ENUM('WAITING','IN_PROGRESS','COMPLETED','CANCELLED') DEFAULT 'WAITING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`);
  const [r] = await db.query('SELECT COUNT(*) total FROM services');
  if (!r[0].total) {
    await db.query(`INSERT INTO services(name,description,base_price,estimated_duration_minutes) VALUES
      ('Servis Ringan (Tune-Up)','Pemeriksaan menyeluruh dan penyesuaian performa motor agar selalu prima.',75000,45),
      ('Oli Mesin & Gardan','Penggantian oli mesin dan gardan dengan bahan berkualitas untuk umur pakai panjang.',65000,20),
      ('Servis Lengkap & Oli','Perawatan menyeluruh mulai dari mesin, kelistrikan, hingga komponen penting lainnya.',140000,60),
      ('Servis Pengereman','Pemeriksaan dan perawatan rem supaya pengereman tetap responsif dan aman.',50000,35)`);
  }
}

app.get('/health', (_q, s) => s.json({ service: 'service-management-service', status: 'ok' }));

// Publik & pelanggan: hanya layanan aktif
app.get('/api/services', async (_q, s) => {
  const [r] = await db.query(
    'SELECT id,name,description,base_price,estimated_duration_minutes,is_active FROM services WHERE is_active=1 ORDER BY id'
  );
  s.json({ services: r });
});

// Admin: semua layanan (aktif & nonaktif) beserta jumlah booking yang menggunakan
app.get('/api/services/all', auth, roles('ADMIN'), async (_q, s) => {
  const [r] = await db.query(`
    SELECT s.id, s.name, s.description, s.base_price, s.estimated_duration_minutes, s.is_active, s.created_at,
           COUNT(o.id) AS order_count
    FROM services s
    LEFT JOIN service_orders o ON o.service_id = s.id
    GROUP BY s.id
    ORDER BY s.id ASC
  `);
  s.json({ services: r });
});

app.post('/api/services', auth, roles('ADMIN'), async (q, s) => {
  const { name, description = '', basePrice, estimatedDurationMinutes = 60, isActive = true } = q.body;
  if (!name || basePrice === undefined || Number(basePrice) < 0)
    return s.status(400).json({ message: 'Nama dan harga layanan wajib diisi.' });
  const [r] = await db.query(
    'INSERT INTO services(name,description,base_price,estimated_duration_minutes,is_active) VALUES(?,?,?,?,?)',
    [String(name).trim(), description, Number(basePrice), Number(estimatedDurationMinutes) || 60, !!isActive]
  );
  s.status(201).json({ message: 'Layanan ditambahkan.', serviceId: r.insertId });
});

app.put('/api/services/:id', auth, roles('ADMIN'), async (q, s) => {
  const { name, description = '', basePrice, estimatedDurationMinutes = 60, isActive = true } = q.body;
  if (!name || basePrice === undefined || Number(basePrice) < 0)
    return s.status(400).json({ message: 'Data layanan belum lengkap.' });
  const [r] = await db.query(
    'UPDATE services SET name=?,description=?,base_price=?,estimated_duration_minutes=?,is_active=? WHERE id=?',
    [String(name).trim(), description, Number(basePrice), Number(estimatedDurationMinutes) || 60, !!isActive, q.params.id]
  );
  if (!r.affectedRows) return s.status(404).json({ message: 'Layanan tidak ditemukan.' });
  s.json({ message: 'Layanan diperbarui.' });
});

// Admin: hapus layanan hanya jika belum digunakan pada booking
app.delete('/api/services/:id', auth, roles('ADMIN'), async (q, s) => {
  try {
    const [existing] = await db.query('SELECT id FROM services WHERE id=?', [q.params.id]);
    if (!existing.length) return s.status(404).json({ message: 'Layanan tidak ditemukan.' });
    const [used] = await db.query('SELECT COUNT(*) total FROM service_orders WHERE service_id=?', [q.params.id]);
    if (Number(used[0].total) > 0) {
      return s.status(409).json({
        message: 'Layanan sudah digunakan pada riwayat booking sehingga tidak dapat dihapus. Nonaktifkan layanan jika tidak ingin ditampilkan.'
      });
    }
    await db.query('DELETE FROM services WHERE id=?', [q.params.id]);
    s.json({ message: 'Layanan berhasil dihapus.' });
  } catch (e) {
    console.error(e);
    s.status(500).json({ message: 'Gagal menghapus layanan.' });
  }
});

app.post('/api/service-orders', auth, roles('CUSTOMER'), async (q, s) => {
  try {
    const { vehicleId, serviceId, complaint = '', scheduledAt = null } = q.body;
    if (!vehicleId || !serviceId)
      return s.status(400).json({ message: 'Pilih kendaraan dan layanan.' });
    const base = process.env.CUSTOMER_SERVICE_URL || 'http://localhost:3001';
    const [cr, vr] = await Promise.all([
      axios.get(`${base}/internal/customers/${q.user.customerId}`, { timeout: 5000, validateStatus: () => true }),
      axios.get(`${base}/internal/vehicles/${vehicleId}`, { timeout: 5000, validateStatus: () => true })
    ]);
    if (cr.status === 404) return s.status(404).json({ message: 'Data pelanggan tidak ditemukan.' });
    if (vr.status === 404) return s.status(404).json({ message: 'Kendaraan tidak ditemukan.' });
    if (cr.status >= 400 || vr.status >= 400)
      return s.status(502).json({ message: 'Gagal memvalidasi data pelanggan atau kendaraan.' });
    if (Number(vr.data.vehicle.customer_id) !== Number(cr.data.customer.id))
      return s.status(403).json({ message: 'Kendaraan bukan milik akun ini.' });
    const [sv] = await db.query('SELECT id,name,base_price FROM services WHERE id=? AND is_active=1', [serviceId]);
    if (!sv.length) return s.status(404).json({ message: 'Layanan tidak tersedia.' });
    const service = sv[0];
    const orderCode = `BK-${Date.now()}`;
    const [r] = await db.query(
      `INSERT INTO service_orders(order_code,customer_id,vehicle_id,service_id,service_name,complaint,scheduled_at,estimated_cost,status) VALUES(?,?,?,?,?,?,?,?,'WAITING')`,
      [orderCode, q.user.customerId, vehicleId, service.id, service.name, complaint, scheduledAt || null, service.base_price]
    );
    publish('service_order.created', {
      orderId: r.insertId,
      orderCode,
      customerId: q.user.customerId,
      customerName: cr.data.customer.name || '',
      vehicleId: Number(vehicleId),
      serviceId: service.id,
      serviceName: service.name,
      plateNumber: vr.data.vehicle.plate_number,
      status: 'WAITING',
      estimatedCost: Number(service.base_price)
    });
    s.status(201).json({
      message: 'Booking berhasil dibuat.',
      order: { id: r.insertId, orderCode, status: 'WAITING', estimatedCost: Number(service.base_price) }
    });
  } catch (e) {
    console.error(e.message);
    s.status(500).json({ message: 'Booking gagal diproses. Periksa data dan koneksi service.' });
  }
});

app.get('/api/service-orders/me', auth, roles('CUSTOMER'), async (q, s) => {
  const [r] = await db.query(
    'SELECT id,order_code,vehicle_id,service_name,complaint,scheduled_at,estimated_cost,status,created_at FROM service_orders WHERE customer_id=? ORDER BY created_at DESC',
    [q.user.customerId]
  );
  s.json({ orders: r });
});

app.get('/api/service-orders', auth, roles('ADMIN'), async (_q, s) => {
  const [r] = await db.query('SELECT * FROM service_orders ORDER BY created_at DESC');
  s.json({ orders: r });
});

app.patch('/api/service-orders/:id/status', auth, roles('ADMIN'), async (q, s) => {
  const transitions = {
    WAITING: ['IN_PROGRESS', 'CANCELLED'],
    IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
    COMPLETED: [],
    CANCELLED: []
  };
  const next = q.body.status;
  if (!Object.prototype.hasOwnProperty.call(transitions, next))
    return s.status(400).json({ message: 'Status tidak dikenal.' });
  const [r] = await db.query('SELECT * FROM service_orders WHERE id=?', [q.params.id]);
  if (!r.length) return s.status(404).json({ message: 'Pesanan tidak ditemukan.' });
  const o = r[0];
  if (!transitions[o.status].includes(next))
    return s.status(409).json({ message: `Status ${o.status} tidak dapat diubah menjadi ${next}.` });
  await db.query('UPDATE service_orders SET status=? WHERE id=?', [next, o.id]);
  publish('service_order.status_updated', {
    orderId: o.id,
    orderCode: o.order_code,
    customerId: o.customer_id,
    serviceName: o.service_name,
    oldStatus: o.status,
    newStatus: next
  });
  s.json({ message: 'Status pesanan diperbarui.', status: next });
});

init()
  .then(connectRabbit)
  .then(() =>
    app.listen(process.env.PORT || 3002, () => console.log('Service Management ready'))
  )
  .catch(e => {
    console.error(e);
    process.exit(1);
  });
