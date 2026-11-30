# BengkelKu — Source Code Proyek UAS Microservices

Starter project aplikasi web bengkel motor dengan website publik, satu halaman login untuk pelanggan/admin, registrasi pelanggan, dashboard berdasarkan role, booking, pengelolaan status, dan notifikasi pelanggan.

## Teknologi
- Frontend: HTML, CSS, JavaScript, Nginx
- Backend: Node.js, Express.js
- Database: MySQL (3 database terpisah)
- Message broker: RabbitMQ + amqplib
- API Gateway: Express + Axios
- Container: Docker Compose

## Arsitektur
1. **Customer & Vehicle Service** (internal port 3001): registrasi pelanggan, login pelanggan/admin, role, profil, kendaraan. Database `customer_vehicle_db`.
2. **Service Management** (internal port 3002): katalog, booking, pesanan, perubahan status; publisher RabbitMQ. Database `service_management_db`.
3. **Notification Service** (internal port 3003): consumer RabbitMQ dan notifikasi akun pelanggan. Database `notification_db`.
4. **API Gateway** (port 3000): satu pintu masuk API.
5. **Frontend** (port 8080): website publik, login/daftar, dashboard pelanggan/admin.

RabbitMQ: exchange `workshop.events` (topic), queue `notification.queue`, routing keys `service_order.created` dan `service_order.status_updated`.

## Menjalankan
Prasyarat: Docker Desktop dan Docker Compose.

1. Ekstrak ZIP dan buka terminal di folder proyek.
2. Jalankan `docker compose up --build`.
3. Buka website: http://localhost:8080
4. API Gateway health: http://localhost:3000/health
5. RabbitMQ Management: http://localhost:15672 (user `bengkelku`, password `bengkelku123`).

## Akun admin demo
- Email: `admin@bengkelku.local`
- Password: `Admin123!`

Akun admin dibuat otomatis saat Customer & Vehicle Service pertama kali berjalan. Registrasi publik hanya membuat role `CUSTOMER`. Kredensial demo wajib diganti sebelum penggunaan nyata.

## Alur aplikasi
- Pengunjung melihat beranda dan katalog tanpa login.
- Tombol **Booking Servis** mengarahkan pengunjung yang belum login ke `/login`.
- Pada halaman login, tautan **Belum memiliki akun? Daftar Sekarang** berada tepat di bawah tombol Login.
- Registrasi pelanggan membuat role `CUSTOMER`, lalu mengarahkan kembali ke halaman login.
- Login memakai halaman yang sama. Role `CUSTOMER` diarahkan ke `/customer/dashboard`; role `ADMIN` ke `/admin/dashboard`.
- Booking menerbitkan event `service_order.created`.
- Perubahan status oleh admin menerbitkan event `service_order.status_updated`.
- Notification Service menyimpan notifikasi berdasarkan customer pemilik pesanan. Notifikasi hanya ditampilkan di dashboard pelanggan.

## Endpoint utama (semua melalui http://localhost:3000)
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/customers/me`, `PUT /api/customers/me`
- `GET /api/vehicles/me`, `POST /api/vehicles`
- `GET /api/services` (publik), `POST /api/services` (admin), `PUT /api/services/:id` (admin)
- `POST /api/service-orders` (customer)
- `GET /api/service-orders/me` (customer)
- `GET /api/service-orders` (admin)
- `PATCH /api/service-orders/:id/status` (admin)
- `GET /api/notifications/me` (customer)
- `PATCH /api/notifications/:id/read` (customer)

## Catatan penting
- Ini starter project akademik dan belum siap produksi.
- Harga layanan adalah harga simulasi; tidak ada pembayaran online.
- Notifikasi hanya in-app, tidak mengirim WhatsApp/SMS/email.
- Satu server MySQL digunakan, tetapi setiap microservice mempunyai database sendiri.
- Port backend tidak diekspos ke host; client mengakses melalui API Gateway.
- Token JWT disimpan di localStorage untuk memudahkan demonstrasi. Untuk produksi gunakan pendekatan penyimpanan token yang lebih aman, HTTPS, rate limiting, validasi tambahan, dan pengelolaan secret.
- Untuk menghapus seluruh data demo dan memulai ulang: `docker compose down -v`. **Perintah ini menghapus volume database.**
