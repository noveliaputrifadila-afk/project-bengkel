const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise');

const app = express();
app.use(express.json());
let db;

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
    return res.status(401).json({ message: 'Token tidak valid atau kedaluwarsa.' });
  }
}

function roles(...allowed) {
  return (req, res, next) =>
    allowed.includes(req.user.role)
      ? next()
      : res.status(403).json({ message: 'Akses ditolak.' });
}

async function init() {
  db = await pool();
  await db.query(`CREATE TABLE IF NOT EXISTS users(
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('CUSTOMER','ADMIN') NOT NULL DEFAULT 'CUSTOMER',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
  const [cols] = await db.query(`SHOW COLUMNS FROM users LIKE 'name'`);
  if (!cols.length) {
    await db.query(`ALTER TABLE users ADD COLUMN name VARCHAR(150) NULL`);
  }
  await db.query(`CREATE TABLE IF NOT EXISTS customers(
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    phone VARCHAR(40),
    address TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  )`);
  await db.query(`CREATE TABLE IF NOT EXISTS vehicles(
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    plate_number VARCHAR(20) NOT NULL UNIQUE,
    brand VARCHAR(80) NOT NULL,
    model VARCHAR(80),
    production_year INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(customer_id) REFERENCES customers(id) ON DELETE CASCADE
  )`);
  const email = process.env.ADMIN_EMAIL || 'admin@bengkelku.local';
  const [a] = await db.query('SELECT id FROM users WHERE email=?', [email]);
  if (!a.length) {
    const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin123!', 10);
    await db.query('INSERT INTO users(email,password_hash,role,name) VALUES(?,?,?,?)', [
      email,
      hash,
      'ADMIN',
      'Administrator Servora'
    ]);
    console.log('Admin demo dibuat:', email);
  }
}

app.get('/health', (_q, s) => s.json({ service: 'customer-vehicle-service', status: 'ok' }));

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, phone = '', address = '' } = req.body;
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPhone = String(phone || '').trim();
    const cleanAddress = String(address || '').trim();
    if (!cleanName || !cleanEmail || !password)
      return res.status(400).json({ message: 'Nama, email, dan password wajib diisi.' });
    if (!EMAIL_REGEX.test(cleanEmail))
      return res.status(400).json({ message: 'Format email tidak valid. Contoh: nama@email.com.' });
    if (String(password).length < 8)
      return res.status(400).json({ message: 'Password minimal 8 karakter.' });
    const [old] = await db.query('SELECT id FROM users WHERE email=?', [cleanEmail]);
    if (old.length) return res.status(409).json({ message: 'Email sudah terdaftar.' });
    const hash = await bcrypt.hash(String(password), 10);
    const c = await db.getConnection();
    try {
      await c.beginTransaction();
      const [u] = await c.query(
        "INSERT INTO users(email,password_hash,role) VALUES(?,?,'CUSTOMER')",
        [cleanEmail, hash]
      );
      const [cust] = await c.query(
        'INSERT INTO customers(user_id,name,phone,address) VALUES(?,?,?,?)',
        [u.insertId, cleanName, cleanPhone, cleanAddress]
      );
      await c.commit();
      res.status(201).json({
        message: 'Registrasi berhasil. Silakan login.',
        user: { id: u.insertId, customerId: cust.insertId, name: cleanName, email: cleanEmail, role: 'CUSTOMER' }
      });
    } catch (err) {
      await c.rollback();
      throw err;
    } finally {
      c.release();
    }
  } catch (e) {
    console.error('Register error:', e.message);
    res.status(500).json({ message: 'Registrasi gagal.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !password)
      return res.status(400).json({ message: 'Email dan password wajib diisi.' });
    const [rows] = await db.query(
      'SELECT u.*,c.id customer_id,c.name customer_name FROM users u LEFT JOIN customers c ON c.user_id=u.id WHERE u.email=?',
      [cleanEmail]
    );
    const u = rows[0];
    if (!u || !u.is_active || !(await bcrypt.compare(String(password), u.password_hash)))
      return res.status(401).json({ message: 'Email atau password tidak sesuai.' });
    const displayName = u.customer_name || u.name || 'Admin Servora';
    const user = {
      id: u.id,
      email: u.email,
      role: u.role,
      customerId: u.customer_id || null,
      name: displayName
    };
    const token = jwt.sign(
      { userId: u.id, email: u.email, role: u.role, customerId: u.customer_id || null },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );
    res.json({ message: 'Login berhasil.', token, user });
  } catch (e) {
    console.error('Login error:', e.message);
    res.status(500).json({ message: 'Login gagal.' });
  }
});

app.get('/api/auth/me', auth, async (req, res) => {
  const [r] = await db.query(
    'SELECT u.id,u.email,u.role,u.created_at,u.name admin_name,c.id customerId,c.name customer_name FROM users u LEFT JOIN customers c ON c.user_id=u.id WHERE u.id=?',
    [req.user.userId]
  );
  if (!r.length) return res.status(404).json({ message: 'Akun tidak ditemukan.' });
  const row = r[0];
  res.json({
    user: {
      id: row.id,
      email: row.email,
      role: row.role,
      customerId: row.customerId || null,
      name: row.customer_name || row.admin_name || 'Admin Servora',
      createdAt: row.created_at
    }
  });
});

app.put('/api/auth/profile', auth, roles('ADMIN'), async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Nama admin wajib diisi.' });
    await db.query('UPDATE users SET name=? WHERE id=?', [name, req.user.userId]);
    res.json({ message: 'Profil admin diperbarui.', name });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Gagal memperbarui profil admin.' });
  }
});

app.put('/api/auth/password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword)
      return res.status(400).json({ message: 'Password saat ini dan password baru wajib diisi.' });
    if (String(newPassword).length < 8)
      return res.status(400).json({ message: 'Password baru minimal 8 karakter.' });
    const [rows] = await db.query('SELECT id,password_hash FROM users WHERE id=?', [req.user.userId]);
    if (!rows.length) return res.status(404).json({ message: 'Akun tidak ditemukan.' });
    const valid = await bcrypt.compare(String(currentPassword), rows[0].password_hash);
    if (!valid) return res.status(400).json({ message: 'Password saat ini tidak sesuai.' });
    const hash = await bcrypt.hash(String(newPassword), 10);
    await db.query('UPDATE users SET password_hash=? WHERE id=?', [hash, req.user.userId]);
    res.json({ message: 'Password berhasil diperbarui.' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Gagal memperbarui password.' });
  }
});

app.get('/api/customers/me', auth, roles('CUSTOMER'), async (req, res) => {
  const [r] = await db.query('SELECT id,name,phone,address FROM customers WHERE id=?', [
    req.user.customerId
  ]);
  res.json({ customer: r[0] || null });
});

app.put('/api/customers/me', auth, roles('CUSTOMER'), async (req, res) => {
  const { name, phone = '', address = '' } = req.body;
  if (!name) return res.status(400).json({ message: 'Nama wajib diisi.' });
  await db.query('UPDATE customers SET name=?,phone=?,address=? WHERE id=?', [
    name,
    phone,
    address,
    req.user.customerId
  ]);
  res.json({ message: 'Profil diperbarui.' });
});

// Admin: daftar semua pelanggan beserta kendaraan terdaftar (tanpa password)
app.get('/api/customers', auth, roles('ADMIN'), async (_req, res) => {
  try {
    const [customers] = await db.query(`
      SELECT c.id, c.user_id, c.name, u.email, c.phone, c.address, u.is_active, u.created_at
      FROM customers c
      JOIN users u ON u.id = c.user_id
      WHERE u.role = 'CUSTOMER'
      ORDER BY u.created_at DESC
    `);
    const [vehicles] = await db.query(`
      SELECT id, customer_id, plate_number, brand, model, production_year, created_at
      FROM vehicles
      ORDER BY id DESC
    `);
    const byCustomer = {};
    for (const v of vehicles) {
      const key = String(v.customer_id);
      if (!byCustomer[key]) byCustomer[key] = [];
      byCustomer[key].push(v);
    }
    const result = customers.map(c => ({
      ...c,
      vehicles: byCustomer[String(c.id)] || []
    }));
    res.json({ customers: result });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Gagal memuat data pelanggan.' });
  }
});

// Admin: membuatkan akun baru untuk pelanggan
app.post('/api/customers', auth, roles('ADMIN'), async (req, res) => {
  try {
    const { name, email, password, phone = '', address = '' } = req.body;
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPhone = String(phone || '').trim();
    const cleanAddress = String(address || '').trim();
    if (!cleanName || !cleanEmail || !password)
      return res.status(400).json({ message: 'Nama, email, dan password wajib diisi.' });
    if (!EMAIL_REGEX.test(cleanEmail))
      return res.status(400).json({ message: 'Format email tidak valid. Contoh: nama@email.com.' });
    if (String(password).length < 8)
      return res.status(400).json({ message: 'Password minimal 8 karakter.' });
    const [old] = await db.query('SELECT id FROM users WHERE email=?', [cleanEmail]);
    if (old.length) return res.status(409).json({ message: 'Email sudah terdaftar.' });
    const hash = await bcrypt.hash(String(password), 10);
    const c = await db.getConnection();
    try {
      await c.beginTransaction();
      const [u] = await c.query(
        "INSERT INTO users(email,password_hash,role) VALUES(?,?,'CUSTOMER')",
        [cleanEmail, hash]
      );
      const [cust] = await c.query(
        'INSERT INTO customers(user_id,name,phone,address) VALUES(?,?,?,?)',
        [u.insertId, cleanName, cleanPhone, cleanAddress]
      );
      await c.commit();
      res.status(201).json({
        message: 'Akun pelanggan berhasil dibuat.',
        customer: {
          id: cust.insertId,
          user_id: u.insertId,
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          address: cleanAddress
        }
      });
    } catch (err) {
      await c.rollback();
      throw err;
    } finally {
      c.release();
    }
  } catch (e) {
    console.error('Admin create customer error:', e.message);
    res.status(500).json({ message: 'Gagal membuat akun pelanggan.' });
  }
});

app.get('/api/customers/:id', auth, roles('ADMIN'), async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT c.id, c.user_id, c.name, u.email, c.phone, c.address, u.is_active, u.created_at
       FROM customers c
       JOIN users u ON u.id = c.user_id
       WHERE c.id = ? AND u.role = 'CUSTOMER'`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Pelanggan tidak ditemukan.' });
    const [vehicles] = await db.query(
      'SELECT id, customer_id, plate_number, brand, model, production_year, created_at FROM vehicles WHERE customer_id=? ORDER BY id DESC',
      [req.params.id]
    );
    res.json({ customer: { ...rows[0], vehicles } });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Gagal memuat detail pelanggan.' });
  }
});

app.get('/api/vehicles/me', auth, roles('CUSTOMER'), async (req, res) => {
  const [r] = await db.query(
    'SELECT id,plate_number,brand,model,production_year FROM vehicles WHERE customer_id=? ORDER BY id DESC',
    [req.user.customerId]
  );
  res.json({ vehicles: r });
});

const PLATE_REGEX = /^[A-Z]{1,2}\s?\d{1,4}\s?[A-Z]{0,3}$/;

function normalizePlate(raw) {
  return String(raw || '').toUpperCase().replace(/\s+/g, ' ').trim();
}

app.post('/api/vehicles', auth, roles('CUSTOMER'), async (req, res) => {
  try {
    const { plateNumber, brand, model = '', productionYear = null } = req.body;
    const plate = normalizePlate(plateNumber);
    const brandClean = String(brand || '').trim();
    if (!plate || !brandClean)
      return res.status(400).json({ message: 'Nomor polisi dan merek wajib diisi.' });
    if (!PLATE_REGEX.test(plate))
      return res.status(400).json({ message: 'Format nomor polisi tidak valid. Contoh: N 1234 AB atau B 4567 XYZ.' });
    const [r] = await db.query(
      'INSERT INTO vehicles(customer_id,plate_number,brand,model,production_year) VALUES(?,?,?,?,?)',
      [req.user.customerId, plate, brandClean, String(model || '').trim(), productionYear || null]
    );
    res.status(201).json({ message: 'Kendaraan ditambahkan.', vehicleId: r.insertId });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ message: 'Nomor polisi sudah terdaftar.' });
    res.status(500).json({ message: 'Gagal menyimpan kendaraan.' });
  }
});

app.put('/api/vehicles/:id', auth, roles('CUSTOMER'), async (req, res) => {
  try {
    const { plateNumber, brand, model = '', productionYear = null } = req.body;
    const plate = normalizePlate(plateNumber);
    const brandClean = String(brand || '').trim();
    if (!plate || !brandClean)
      return res.status(400).json({ message: 'Nomor polisi dan merek wajib diisi.' });
    if (!PLATE_REGEX.test(plate))
      return res.status(400).json({ message: 'Format nomor polisi tidak valid. Contoh: N 1234 AB atau B 4567 XYZ.' });
    const [r] = await db.query(
      'UPDATE vehicles SET plate_number=?,brand=?,model=?,production_year=? WHERE id=? AND customer_id=?',
      [plate, brandClean, String(model || '').trim(), productionYear || null, req.params.id, req.user.customerId]
    );
    if (!r.affectedRows)
      return res.status(404).json({ message: 'Kendaraan tidak ditemukan atau bukan milik akun Anda.' });
    res.json({ message: 'Data kendaraan berhasil diperbarui.' });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ message: 'Nomor polisi sudah terdaftar.' });
    res.status(500).json({ message: 'Gagal memperbarui kendaraan.' });
  }
});

app.delete('/api/vehicles/:id', auth, roles('CUSTOMER'), async (req, res) => {
  try {
    const [r] = await db.query(
      'DELETE FROM vehicles WHERE id=? AND customer_id=?',
      [req.params.id, req.user.customerId]
    );
    if (!r.affectedRows)
      return res.status(404).json({ message: 'Kendaraan tidak ditemukan atau bukan milik akun Anda.' });
    res.json({ message: 'Kendaraan berhasil dihapus.' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Gagal menghapus kendaraan.' });
  }
});

// Endpoint internal untuk validasi antar-service; tidak dipetakan oleh API Gateway.
app.get('/internal/customers/:id', async (req, res) => {
  const [r] = await db.query('SELECT id,name,phone FROM customers WHERE id=?', [req.params.id]);
  if (!r.length) return res.status(404).json({ message: 'Customer tidak ditemukan.' });
  res.json({ customer: r[0] });
});

app.get('/internal/vehicles/:id', async (req, res) => {
  const [r] = await db.query(
    'SELECT id,customer_id,plate_number,brand,model FROM vehicles WHERE id=?',
    [req.params.id]
  );
  if (!r.length) return res.status(404).json({ message: 'Kendaraan tidak ditemukan.' });
  res.json({ vehicle: r[0] });
});

init()
  .then(() =>
    app.listen(process.env.PORT || 3001, () =>
      console.log('Customer & Vehicle Service ready')
    )
  )
  .catch(e => {
    console.error(e);
    process.exit(1);
  });
