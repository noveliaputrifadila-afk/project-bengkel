const API = 'http://localhost:3000/api';
const app = document.getElementById('app');
const LOGO = '/assets/logo-transparent.png';

const FEATURED = [
  { name: 'Servis Ringan (Tune-Up)', desc: 'Pemeriksaan menyeluruh dan penyesuaian performa motor agar selalu prima.', price: 75000, minutes: 45, photo: 'servis-ringan' },
  { name: 'Oli Mesin & Gardan', desc: 'Penggantian oli mesin dan gardan dengan bahan berkualitas untuk umur pakai panjang.', price: 65000, minutes: 20, photo: 'oli-mesin' },
  { name: 'Servis Lengkap & Oli', desc: 'Perawatan menyeluruh mulai dari mesin, kelistrikan, hingga komponen penting lainnya.', price: 140000, minutes: 60, photo: 'servis-lengkap' },
  { name: 'Servis Pengereman', desc: 'Pemeriksaan dan perawatan rem supaya pengereman tetap responsif dan aman.', price: 50000, minutes: 35, photo: 'pengereman' },
  { name: 'Servis CVT Matic', desc: 'Perawatan transmisi CVT agar akselerasi halus dan konsumsi bahan bakar tetap efisien.', price: 95000, minutes: 30, photo: 'cvt-matic' },
  { name: 'Overhaul / Turun Mesin', desc: 'Perbaikan menyeluruh dengan membongkar mesin untuk mengatasi kerusakan berat.', price: 450000, minutes: 360, photo: 'overhaul' },
  { name: 'Injeksi EFI & Throttle', desc: 'Pembersihan dan kalibrasi sistem injeksi agar pembakaran lebih bersih dan stabil.', price: 85000, minutes: 35, photo: 'injeksi-efi' },
  { name: 'Kelistrikan & Aki', desc: 'Diagnosa sistem kelistrikan, aki, dan komponen elektronik motor Anda.', price: 40000, minutes: 25, photo: 'kelistrikan' }
];

const VIDEOS = [
  { title: 'Video Teknis Workshop Servora', desc: 'Sneak peek proses pengerjaan dan pemeriksaan motor oleh teknisi Servora.', src: 'technical-videos-p1', tag: 'TEKNIS WORKSHOP' },
  { title: 'Perbaikan Kick Starter Indian Scout', desc: 'Penanganan dan perbaikan sistem kick starter pada Indian Scout 741 oleh teknisi berpengalaman.', src: 'kick-starter-indian-scout', tag: 'KICK STARTER' },
  { title: 'Motor Anda di Tangan yang Tepat', desc: 'Lihat langsung bagaimana teknisi Servora merawat motor Anda dengan penuh ketelitian.', src: 'pov-bike-good-hands', tag: 'POV SERVIS' },
  { title: 'Servis Rutin Motor Modern', desc: 'General maintenance lengkap: pemeriksaan, pembersihan, dan penyesuaian komponen motor modern.', src: 'general-maintenance-modern-metric', tag: 'GENERAL MAINTENANCE' }
];

const token = () => localStorage.getItem('bk_token');
const user = () => { try { return JSON.parse(localStorage.getItem('bk_user') || 'null'); } catch { return null; } };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(n || 0));
const date = v => v ? new Date(v).toLocaleString('id-ID') : '-';

const ICONS = {
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  check: '<path d="m5 13 4 4L19 7"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-3.3 3.3-3-3 3.3-3.3Z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18"/>',
  bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  shield: '<path d="M12 2 4 5v6c0 5 3.4 9.6 8 11 4.6-1.4 8-6 8-11V5l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  star: '<path d="m12 2 3 6.3 6.9.9-5 4.8 1.2 6.9L12 17.6 5.9 20.9 7.1 14l-5-4.8 6.9-.9L12 2Z"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  clipboard: '<path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3"/><rect x="9" y="2.5" width="6" height="3.5" rx="1"/><path d="m9 13 2 2 4-4"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  bike: '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M5.5 17.5 10 9h4l4.5 8.5M10 9 8 6h4m2 3 4-4"/>',
  spark: '<path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M19 5l-3 3M8 16l-3 3"/>',
  play: '<path d="m9 7 9 5-9 5V7Z"/>'
};
const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

async function api(path, opt = {}) {
  const headers = { 'Content-Type': 'application/json', ...(opt.headers || {}) };
  if (token()) headers.Authorization = `Bearer ${token()}`;
  const r = await fetch(API + path, { ...opt, headers });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Error(d.message || d.error || `Request gagal (${r.status})`);
  return d;
}

function bookingHref() {
  if (user()?.role === 'CUSTOMER') return '/customer/dashboard#booking';
  if (user()?.role === 'ADMIN') return '/admin/dashboard';
  return '/login?next=booking';
}

function brandMark(light = false) {
  return `<a class="brand ${light ? 'brand-light' : ''}" href="/"><img class="brand-logo" src="${LOGO}" alt="Logo Servora"><span>Serv<span class="brand-accent">ora</span></span></a>`;
}

function header() {
  const dash = user()?.role === 'ADMIN' ? '/admin/dashboard' : '/customer/dashboard';
  return `<header class="navbar"><div class="container nav-inner">
    ${brandMark()}
    <nav class="nav-links" id="nav-links">
      <a href="/">Beranda</a><a href="/#services">Layanan</a><a href="/#about">Tentang Kami</a><a href="/#faq">FAQ</a>
      ${user() ? `<a href="${dash}">Dashboard</a>` : ''}
    </nav>
    <div class="nav-actions">
      ${user() ? `<a href="#" id="logout" class="btn btn-quiet btn-sm">Keluar</a>` : `<a href="/login" class="btn btn-quiet btn-sm">Masuk</a>`}
      <a href="${bookingHref()}" data-book class="btn btn-primary btn-sm">Booking Servis ${icon('arrow')}</a>
    </div>
    <button class="nav-toggle" id="nav-toggle" aria-label="Buka menu">${icon('menu')}</button>
  </div></header>`;
}

function footer() {
  return `<footer class="footer"><div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        ${brandMark(true)}
        <p>Lebih dari sekadar bengkel — kami mitra perjalanan Anda. Booking mudah, status jelas, dan servis yang bisa diandalkan.</p>
        <div class="footer-contact">
          <span>${icon('pin')} Jl. Raya Perbaikan No. 12, Indonesia</span>
          <span>${icon('mail')} halo@servora.id</span>
        </div>
      </div>
      <div class="footer-col"><h4>Layanan</h4><a href="/#services">Servis Rutin</a><a href="/#services">Ganti Oli</a><a href="/#services">Tune Up</a><a href="/#services">Cek Rem</a></div>
      <div class="footer-col"><h4>Perusahaan</h4><a href="/#about">Tentang Kami</a><a href="/#why">Keunggulan</a><a href="/#testimonials">Testimoni</a><a href="/#faq">FAQ</a></div>
      <div class="footer-col"><h4>Bantuan</h4><a href="/login">Akun Saya</a><a href="/register">Daftar Pelanggan</a><a href="/#faq">Pusat Bantuan</a><a href="/#contact">Hubungi Kami</a></div>
    </div>
    <div class="footer-bottom"><span>© ${new Date().getFullYear()} Servora. Seluruh hak dilindungi.</span><span>Demo proyek UAS Microservices Architecture.</span></div>
  </div></footer>`;
}

function bindHeader() {
  document.getElementById('logout')?.addEventListener('click', e => { e.preventDefault(); localStorage.clear(); location.href = '/'; });
  const toggle = document.getElementById('nav-toggle');
  const links = document.getElementById('nav-links');
  toggle?.addEventListener('click', () => links?.classList.toggle('open'));
  document.querySelectorAll('[data-book]').forEach(a => a.addEventListener('click', () => sessionStorage.setItem('bk_next', 'booking')));
}

function message(id, text, ok = false) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = `<div class="notice ${ok ? 'success' : ''}">${icon(ok ? 'check' : 'bell')}<span>${esc(text)}</span></div>`;
}

function guard(role) {
  if (!token() || !user()) { location.href = '/login'; return false; }
  if (user().role !== role) { location.href = user().role === 'ADMIN' ? '/admin/dashboard' : '/customer/dashboard'; return false; }
  return true;
}

function bindCarousel(viewportId, prevId, nextId, trackId, cardSelector) {
  const viewport = document.getElementById(viewportId);
  if (!viewport) return;
  const prev = document.getElementById(prevId);
  const next = document.getElementById(nextId);
  const track = document.getElementById(trackId);
  const step = () => {
    const card = viewport.querySelector(cardSelector);
    const gap = parseFloat(getComputedStyle(track).columnGap) || 20;
    return card ? card.getBoundingClientRect().width + gap : 320;
  };
  const update = () => {
    prev.disabled = viewport.scrollLeft <= 2;
    next.disabled = viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 2;
  };
  const move = dir => {
    const max = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    viewport.scrollLeft = Math.max(0, Math.min(max, viewport.scrollLeft + dir * step()));
    update();
  };
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  viewport.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

function bindFeaturedCarousel() {
  bindCarousel('featured-viewport', 'featured-prev', 'featured-next', 'featured-track', '.feature-card');
}

function bindVideoCarousel() {
  bindCarousel('video-viewport', 'video-prev', 'video-next', 'video-track', '.video-card');
}

function bindVideoAutoplay() {
  const section = document.getElementById('videos');
  if (!section) return;
  const videos = [...section.querySelectorAll('video')];
  if (!videos.length) return;
  const viewport = document.getElementById('video-viewport');
  // Putar otomatis video yang sedang terlihat; jeda saat section/card keluar layar.
  const update = () => {
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    videos.forEach(v => {
      const r = v.getBoundingClientRect();
      const visible = r.bottom > vh * 0.15 && r.top < vh * 0.85 && r.right > 0 && r.left < vw;
      if (visible) v.play().catch(() => {});
      else v.pause();
    });
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  if (viewport) viewport.addEventListener('scroll', update, { passive: true });
  // Fallback: beberapa browser tidak memicu event scroll saat halaman di-background.
  window.setInterval(update, 500);
  update();
}

function bindReveal() {
  const items = [...document.querySelectorAll('.reveal')];
  if (!items.length) return;
  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      obs.unobserve(entry.target);
    });
  }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  items.forEach(el => observer.observe(el));
}

async function home() {
  const next = new URLSearchParams(location.search).get('next');
  if (next) sessionStorage.setItem('bk_next', next);
  app.innerHTML = `${header()}<main>
    <section class="hero">
      <div class="hero-glow"></div>
      <div class="container hero-grid">
        <div class="hero-copy">
          <span class="badge badge-light">${icon('spark')} SELAMAT DATANG DI SERVORA</span>
          <h1>Kami tidak hanya servis motor — <em>kami rawat setiap perjalanan Anda.</em></h1>
          <p class="lead">Lihat layanan bengkel, ketahui estimasi biaya, dan ajukan booking servis dengan mudah. Semua status pengerjaan bisa Anda pantau dari satu dashboard.</p>
          <div class="actions">
            <a class="btn btn-primary btn-lg" href="${bookingHref()}" data-book>Booking Servis ${icon('arrow')}</a>
            <a class="btn btn-outline-light btn-lg" href="#services">Lihat Layanan</a>
          </div>
          <div class="hero-stats">
            <div><strong>1000+</strong><span>Pelanggan puas</span></div>
            <div><strong>50+</strong><span>Teknisi terpercaya</span></div>
            <div><strong>24/7</strong><span>Booking online</span></div>
          </div>
        </div>
        <div class="hero-visual">
          <div class="visual-card">
            <div class="visual-ring"></div>
            <img src="${LOGO}" alt="Logo Servora" class="visual-logo">
            <div class="float-card float-top">${icon('check')}<div><strong>Servis selesai</strong><small>Motor siap diambil</small></div></div>
            <div class="float-card float-bottom">${icon('bell')}<div><strong>Status diperbarui</strong><small>Notifikasi real-time</small></div></div>
          </div>
        </div>
      </div>
      <div class="container">
        <form class="search-panel" id="search-form">
          <div class="search-field"><label>${icon('wrench')} Layanan</label><select id="search-service"><option value="">Pilih layanan</option></select></div>
          <div class="search-field"><label>${icon('calendar')} Tanggal</label><input id="search-date" type="date"></div>
          <div class="search-field"><label>${icon('bike')} Kendaraan</label><input id="search-vehicle" type="text" placeholder="Contoh: Honda Vario"></div>
          <button class="btn btn-primary" type="submit">Cari Servis ${icon('arrow')}</button>
        </form>
      </div>
    </section>

    <section class="section" id="about">
      <div class="container about-grid welcome-grid">
        <div class="about-visual"><div class="about-frame"><img src="${LOGO}" alt="Logo Servora"><span>Spesialis perawatan & tuning motor</span></div></div>
        <div class="about-copy">
          <span class="badge">TENTANG SERVORA</span>
          <h2>Servora — spesialis perawatan & tuning motor.</h2>
          <p class="lead">Servora adalah pusat layanan perawatan motor modern yang berdedikasi menjaga performa dan keandalan sepeda motor Anda. Kami mengerti bahwa motor kesayangan Anda membutuhkan ketelitian tinggi, suku cadang original, dan transparansi pengerjaan.</p>
          <p>Didukung oleh peralatan diagnostic scanner injeksi EFI terkini, toolkit khusus CVT matic, dan teknisi bersertifikasi, kami menjamin pengalaman servis yang bebas repot, tanpa antre panjang, serta dilengkapi monitoring status pengerjaan real-time.</p>
          <a class="btn btn-primary" href="#services">Pelajari Layanan Kami ${icon('arrow')}</a>
        </div>
      </div>
    </section>

    <section class="section section-light featured-section" id="services">
      <div class="container">
        <div class="section-head featured-head">
          <div><span class="badge">LAYANAN UNGGULAN</span><h2>Pilihan terbaik untuk motor Anda</h2><p>Layanan yang paling sering dibooking pelanggan. Geser untuk melihat lebih banyak.</p></div>
          <div class="carousel-nav"><button class="carousel-btn" id="featured-prev" aria-label="Layanan sebelumnya">${icon('arrow')}</button><button class="carousel-btn" id="featured-next" aria-label="Layanan berikutnya">${icon('arrow')}</button></div>
        </div>
        <div class="featured-viewport" id="featured-viewport"><div class="featured-track" id="featured-track">
          ${FEATURED.map(f => `<article class="feature-card">
            <div class="feature-photo"><img src="/assets/services/${f.photo}.jpg" alt="${esc(f.name)}" loading="lazy"><span class="feature-tag">UNGULAN</span></div>
            <div class="feature-body"><h3>${esc(f.name)}</h3><p>${esc(f.desc)}</p>
              <div class="feature-meta"><span>${icon('clock')} ${f.minutes} menit</span><strong>${money(f.price)}</strong></div>
            </div>
          </article>`).join('')}
        </div></div>
      </div>
    </section>

    <section class="section process-section" id="proses">
      <div class="container">
        <div class="section-head process-head reveal">
          <span class="badge">ALUR PELAYANAN SERVORA</span>
          <h2>Dari Booking Hingga Motor Siap Jalan.</h2>
          <p>Setiap proses dirancang agar Anda mendapatkan pengalaman servis yang mudah, transparan, dan terencana. Kami memastikan setiap tahap berjalan dengan jelas, sehingga Anda tahu bagaimana kendaraan Anda ditangani.</p>
        </div>
        <div class="process-flow">
          <article class="process-step reveal">
            <span class="step-icon">${icon('calendar')}</span>
            <div class="step-heading"><span class="step-number">01</span><span class="step-dash" aria-hidden="true">—</span><h3>Booking Servis</h3></div>
            <p class="step-copy">Pelanggan mengisi data kendaraan, memilih layanan servis, serta menentukan jadwal kunjungan melalui sistem booking Servora.</p>
          </article>
          <article class="process-step reveal">
            <span class="step-icon">${icon('clipboard')}</span>
            <div class="step-heading"><span class="step-number">02</span><span class="step-dash" aria-hidden="true">—</span><h3>Konfirmasi &amp; Pemeriksaan</h3></div>
            <p class="step-copy">Tim Servora melakukan konfirmasi booking. Saat kendaraan tiba, teknisi melakukan pemeriksaan untuk mengetahui kondisi dan kebutuhan perawatan motor.</p>
          </article>
          <article class="process-step reveal">
            <span class="step-icon">${icon('wrench')}</span>
            <div class="step-heading"><span class="step-number">03</span><span class="step-dash" aria-hidden="true">—</span><h3>Proses Pengerjaan</h3></div>
            <p class="step-copy">Teknisi melakukan pengerjaan sesuai layanan yang dipilih dan hasil pemeriksaan. Jika ditemukan kebutuhan perbaikan tambahan, pelanggan diinformasikan terlebih dahulu.</p>
          </article>
          <article class="process-step reveal">
            <span class="step-icon">${icon('bell')}</span>
            <div class="step-heading"><span class="step-number">04</span><span class="step-dash" aria-hidden="true">—</span><h3>Selesai &amp; Notifikasi</h3></div>
            <p class="step-copy">Setelah pengerjaan selesai, status servis diperbarui dan pelanggan mendapatkan informasi bahwa kendaraan telah siap diambil.</p>
          </article>
        </div>
        <div class="section-foot reveal"><a class="text-link" href="${bookingHref()}" data-book>Mulai booking servis ${icon('arrow')}</a></div>
      </div>
    </section>

    <section class="section section-light location-section" id="location">
      <div class="container">
        <div class="section-head location-head">
          <span class="badge">LOKASI & JAM OPERASIONAL</span>
          <h2>Temukan workshop resmi Servora</h2>
          <p>Datang langsung atau booking terlebih dahulu. Kami siap melayani Anda setiap hari.</p>
        </div>
        <div class="location-grid">
          <div class="location-info">
            <article class="info-card">${icon('pin')}<div><h3>ALAMAT WORKSHOP</h3><p>Jl. Pemuda No. 45, Kebayoran Baru, Jakarta Selatan, DKI Jakarta 12120</p></div></article>
            <article class="info-card">${icon('clock')}<div><h3>JAM LAYANAN</h3><p>Senin – Minggu: 08.00–17.00 WIB <span class="muted">(Tanpa Libur)</span></p></div></article>
            <article class="info-card">${icon('phone')}<div><h3>KONTAK SERVIS</h3><p>WhatsApp / call: 0812-3456-7890<br><span class="muted">Email: halo@servora.id</span></p></div></article>
            <a class="btn btn-primary btn-lg" href="${bookingHref()}" data-book>Booking Jadwal Servis Sekarang ${icon('arrow')}</a>
          </div>
          <div class="location-map">
            <img src="/assets/location-resmi.jpg" alt="Lokasi resmi Servora Central Workshop" loading="lazy">
            <div class="map-card"><span>LOKASI RESMI</span><strong>Servora Central Workshop</strong><small>Jakarta Selatan, DKI Jakarta</small></div>
          </div>
        </div>
      </div>
    </section>

    <section class="section video-section" id="videos">
      <div class="container">
        <div class="section-head video-head">
          <div>
            <span class="badge">VIDEO WORKSHOP</span>
            <h2>Dedikasi & presisi di setiap pengerjaan</h2>
            <p>Standar kebersihan kerja, alat modern, dan ketelitian teknisi kami dalam menangani motor Anda.</p>
          </div>
          <div class="carousel-nav"><button class="carousel-btn" id="video-prev" aria-label="Video sebelumnya">${icon('arrow')}</button><button class="carousel-btn" id="video-next" aria-label="Video berikutnya">${icon('arrow')}</button></div>
        </div>
        <div class="video-viewport" id="video-viewport"><div class="video-track" id="video-track">
          ${VIDEOS.map(v => `<article class="video-card">
            <div class="video-thumb"><video muted loop playsinline preload="metadata" poster="/assets/videos/${v.src}-poster.jpg" aria-label="${esc(v.title)}"><source src="/assets/videos/${v.src}.mp4" type="video/mp4"></video><span class="video-tag">${esc(v.tag)}</span></div>
            <div class="video-body"><h3>${esc(v.title)}</h3><p>${esc(v.desc)}</p></div>
          </article>`).join('')}
        </div></div>
      </div>
    </section>

    <section class="section" id="why">
      <div class="container why-grid">
        <div class="why-copy">
          <span class="badge">KENAPA SERVORA</span>
          <h2>Lebih dari sekadar bengkel — mitra perjalanan Anda.</h2>
          <p class="lead">Kami percaya servis yang baik bukan hanya soal memperbaiki motor, tetapi memberikan rasa tenang setiap kali Anda berkendara.</p>
          <a class="text-link" href="${bookingHref()}" data-book>Booking sekarang ${icon('arrow')}</a>
        </div>
        <div class="why-cards">
          <article class="feature">${icon('wrench')}<div><h3>Perawatan Personal</h3><p>Layanan disesuaikan dengan kondisi dan kebutuhan motor Anda.</p></div></article>
          <article class="feature">${icon('calendar')}<div><h3>Booking Praktis</h3><p>Ajukan jadwal servis kapan saja tanpa harus datang ke bengkel.</p></div></article>
          <article class="feature">${icon('bell')}<div><h3>Status Selalu Jelas</h3><p>Pantau progres pengerjaan dan notifikasi langsung di akun Anda.</p></div></article>
        </div>
      </div>
    </section>

    <section class="band">
      <div class="container band-inner">
        <div><span class="badge badge-light">PENGALAMAN SERVIS TERBAIK</span><h2>Buka pengalaman servis yang lebih tenang.</h2><p>Satu akun untuk mengelola kendaraan, booking, dan riwayat servis Anda.</p></div>
        <a class="btn btn-white btn-lg" href="${bookingHref()}" data-book>Mulai Sekarang ${icon('arrow')}</a>
      </div>
    </section>

    <section class="section section-light" id="testimonials">
      <div class="container">
        <div class="section-head"><span class="badge">TESTIMONI</span><h2>Dipercaya oleh ribuan pengendara</h2><p>Cerita mereka yang sudah merasakan layanan Servora.</p></div>
        <div class="cards testimonials">
          <article class="card quote"><div class="stars">${icon('star').repeat(5)}</div><p>“Booking servisnya gampang banget, status pengerjaannya juga selalu dikasih tahu. Motor saya selesai tepat waktu.”</p><div class="person"><span class="avatar">RP</span><div><strong>Rangga Pratama</strong><small>Pelanggan sejak 2024</small></div></div></article>
          <article class="card quote"><div class="stars">${icon('star').repeat(5)}</div><p>“Harga transparan dari awal, teknisinya ramah dan menjelaskan setiap perbaikan dengan detail. Recommended!”</p><div class="person"><span class="avatar">DA</span><div><strong>Dewi Anggraini</strong><small>Pelanggan sejak 2025</small></div></div></article>
          <article class="card quote"><div class="stars">${icon('star').repeat(5)}</div><p>“Dulu sering bingung tracking servis. Sekarang cukup buka dashboard, semua riwayatnya ada di satu tempat.”</p><div class="person"><span class="avatar">BF</span><div><strong>Bagas Firmansyah</strong><small>Pelanggan sejak 2025</small></div></div></article>
        </div>
        <div class="brands"><span>HONDA</span><span>YAMAHA</span><span>SUZUKI</span><span>KAWASAKI</span><span>VESPA</span></div>
      </div>
    </section>

    <section class="section" id="faq">
      <div class="container faq-grid">
        <div class="faq-intro"><span class="badge">FAQ</span><h2>Pertanyaan yang sering diajukan</h2><p>Semua yang perlu Anda ketahui sebelum menjadwalkan servis. Masih bingung? Hubungi tim kami kapan saja.</p><a class="btn btn-outline" href="#contact">Hubungi Kami ${icon('arrow')}</a></div>
        <div class="faq-list">
          <details open><summary>Bagaimana cara booking servis?<span>${icon('chevron')}</span></summary><p>Daftar atau masuk ke akun pelanggan, pilih kendaraan dan layanan, lalu tentukan jadwal yang diinginkan. booking Anda akan langsung tercatat.</p></details>
          <details><summary>Apakah harga sudah termasuk biaya suku cadang?<span>${icon('chevron')}</span></summary><p>Estimasi yang ditampilkan adalah biaya jasa layanan. Biaya suku cadang dapat berbeda tergantung kondisi motor dan akan dikonfirmasi teknisi.</p></details>
          <details><summary>Bisakah jadwal diubah setelah booking?<span>${icon('chevron')}</span></summary><p>Dapat. Silakan hubungi bengkel melalui kontak yang tersedia untuk menyesuaikan jadwal sesuai ketersediaan.</p></details>
          <details><summary>Bagaimana cara mengetahui status pengerjaan?<span>${icon('chevron')}</span></summary><p>Status booking dan notifikasi pembaruan dapat dilihat langsung pada dashboard pelanggan Anda.</p></details>
        </div>
      </div>
    </section>

    <section class="cta-section" id="contact">
      <div class="container cta-card">
        <div><span class="badge">SIAP SERVIS?</span><h2>Siap melakukan servis?</h2><p>Mulai perjalanan yang lebih tenang bersama Servora.</p></div>
        <div class="cta-actions"><a class="btn btn-white btn-lg" href="${bookingHref()}" data-book>Booking Servis ${icon('arrow')}</a><a class="btn btn-outline-light btn-lg" href="/register">Buat Akun</a></div>
      </div>
    </section>
  </main>${footer()}`;
  bindHeader();
  bindFeaturedCarousel();
  bindVideoCarousel();
  bindVideoAutoplay();
  bindReveal();
  try {
    const d = await api('/services');
    const services = d.services || [];
    document.getElementById('search-service').innerHTML = '<option value="">Pilih layanan</option>' + services.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('');
    const track = document.getElementById('featured-track');
    if (track && services.length) {
      // Kartu unggulan tetap banyak; data API hanya dipakai untuk mengisi id booking.
      const used = new Set();
      const matchService = name => {
        const lower = String(name || '').toLowerCase();
        const keys = [];
        if (lower.includes('ringan') || lower.includes('tune')) keys.push('ringan', 'tune');
        if (lower.includes('oli')) keys.push('oli');
        if (lower.includes('lengkap')) keys.push('lengkap');
        if (lower.includes('rem') || lower.includes('pengereman')) keys.push('rem', 'pengereman');
        if (lower.includes('cvt') || lower.includes('matic')) keys.push('cvt', 'matic');
        if (lower.includes('overhaul') || lower.includes('turun')) keys.push('overhaul', 'turun');
        if (lower.includes('injeksi') || lower.includes('efi')) keys.push('injeksi', 'efi');
        if (lower.includes('listrik') || lower.includes('aki')) keys.push('listrik', 'aki');
        return services.find(s => {
          if (used.has(s.id)) return false;
          const n = String(s.name || '').toLowerCase();
          return keys.some(k => n.includes(k));
        });
      };
      [...track.querySelectorAll('.feature-card')].forEach(card => {
        const s = matchService(card.querySelector('h3')?.textContent);
        if (!s) return;
        used.add(s.id);
      });
      const photos = ['servis-ringan', 'oli-mesin', 'servis-lengkap', 'pengereman', 'cvt-matic', 'overhaul', 'injeksi-efi', 'kelistrikan'];
      const matchPhoto = (name, idx) => {
        const lower = String(name || '').toLowerCase();
        if (lower.includes('oli')) return 'oli-mesin';
        if (lower.includes('lengkap')) return 'servis-lengkap';
        if (lower.includes('rem') || lower.includes('pengereman')) return 'pengereman';
        if (lower.includes('cvt') || lower.includes('matic')) return 'cvt-matic';
        if (lower.includes('overhaul') || lower.includes('turun')) return 'overhaul';
        if (lower.includes('injeksi') || lower.includes('efi')) return 'injeksi-efi';
        if (lower.includes('listrik') || lower.includes('aki')) return 'kelistrikan';
        if (lower.includes('tune')) return 'tune-up';
        if (lower.includes('ringan')) return 'servis-ringan';
        return photos[idx % photos.length];
      };
      // Layanan API yang belum terwakili tetap ditampilkan sebagai kartu tambahan.
      services.filter(s => !used.has(s.id)).forEach((s, idx) => {
        track.insertAdjacentHTML('beforeend', `<article class="feature-card">
          <div class="feature-photo"><img src="/assets/services/${matchPhoto(s.name, idx)}.jpg" alt="${esc(s.name)}" loading="lazy"><span class="feature-tag">UNGULAN</span></div>
          <div class="feature-body"><h3>${esc(s.name)}</h3><p>${esc(s.description || 'Perawatan motor profesional oleh teknisi Servora.')}</p>
            <div class="feature-meta"><span>${icon('clock')} ${Number(s.estimated_duration_minutes || 60)} menit</span><strong>${money(s.base_price)}</strong></div>
          </div>
        </article>`);
      });

      // Perbarui status tombol panah tanpa menambah listener ganda.
      const viewport = document.getElementById('featured-viewport');
      const prev = document.getElementById('featured-prev');
      const next = document.getElementById('featured-next');
      if (viewport && prev && next) {
        prev.disabled = viewport.scrollLeft <= 2;
        next.disabled = viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 2;
      }
    }
  } catch {
    document.getElementById('search-service').innerHTML = '<option value="">Layanan belum tersedia</option>';
  }
  document.querySelectorAll('[data-book]').forEach(a => a.addEventListener('click', () => {
    sessionStorage.setItem('bk_next', 'booking');
    if (a.dataset.serviceId) sessionStorage.setItem('bk_service', a.dataset.serviceId);
  }));
  document.getElementById('search-form').addEventListener('submit', e => {
    e.preventDefault();
    sessionStorage.setItem('bk_service', document.getElementById('search-service').value);
    sessionStorage.setItem('bk_date', document.getElementById('search-date').value);
    sessionStorage.setItem('bk_note', document.getElementById('search-vehicle').value);
    sessionStorage.setItem('bk_next', 'booking');
    location.href = bookingHref();
  });
}

function authLayout(title, subtitle, form, switchText) {
  return `${header()}<main class="auth-wrap"><div class="container auth-grid">
    <aside class="auth-aside"><div class="auth-aside-inner"><img src="${LOGO}" alt="Logo Servora"><h2>Perjalanan yang lebih tenang dimulai dari servis yang tepat.</h2><p>Booking, pantau status, dan simpan riwayat servis motor Anda dalam satu tempat.</p><div class="auth-points"><span>${icon('check')} Estimasi biaya transparan</span><span>${icon('check')} Jadwal fleksibel</span><span>${icon('check')} Notifikasi real-time</span></div></div></aside>
    <section class="auth-card"><div class="auth-logo"><img src="${LOGO}" alt="Logo Servora"><strong>Servora</strong></div><h2>${title}</h2><p class="sub">${subtitle}</p>${form}<p class="auth-switch">${switchText}</p></section>
  </div></main>${footer()}`;
}

function login() {
  const next = new URLSearchParams(location.search).get('next');
  if (next) sessionStorage.setItem('bk_next', next);
  const form = `<div id="login-msg"></div><form id="login-form">
    <div class="form-group"><label for="email">Email</label><input id="email" type="email" autocomplete="username" placeholder="nama@email.com" required></div>
    <div class="form-group"><label for="password">Password</label><input id="password" type="password" autocomplete="current-password" placeholder="Masukkan password Anda" required></div>
    <button class="btn btn-primary btn-block" type="submit">Masuk ${icon('arrow')}</button></form>`;
  app.innerHTML = authLayout('Selamat datang kembali!', 'Masuk untuk melanjutkan ke akun Servora Anda.', form, 'Belum memiliki akun? <a href="/register">Daftar Sekarang</a>');
  bindHeader();
  document.getElementById('login-form').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      const d = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email: document.getElementById('email').value, password: document.getElementById('password').value }) });
      localStorage.setItem('bk_token', d.token);
      localStorage.setItem('bk_user', JSON.stringify(d.user));
      const intent = sessionStorage.getItem('bk_next');
      sessionStorage.removeItem('bk_next');
      location.href = intent === 'booking' && d.user.role === 'CUSTOMER' ? '/customer/dashboard#booking' : d.user.role === 'ADMIN' ? '/admin/dashboard' : '/customer/dashboard';
    } catch (err) { message('login-msg', err.message); }
  });
}

function register() {
  const form = `<div id="register-msg"></div><form id="register-form">
    <div class="form-group"><label for="name">Nama lengkap</label><input id="name" required placeholder="Nama lengkap"></div>
    <div class="form-group"><label for="email">Email</label><input id="email" type="email" required placeholder="nama@email.com"></div>
    <div class="form-group"><label for="phone">Nomor telepon</label><input id="phone" placeholder="08xxxxxxxxxx"></div>
    <div class="form-group"><label for="password">Password</label><input id="password" type="password" minlength="8" required placeholder="Minimal 8 karakter"></div>
    <div class="form-group"><label for="confirm">Konfirmasi password</label><input id="confirm" type="password" minlength="8" required placeholder="Ulangi password"></div>
    <button class="btn btn-primary btn-block" type="submit">Daftar Sekarang ${icon('arrow')}</button></form>`;
  app.innerHTML = authLayout('Daftar akun pelanggan', 'Buat akun untuk melakukan booking dan memantau servis kendaraan.', form, 'Sudah memiliki akun? <a href="/login">Masuk</a>');
  bindHeader();
  document.getElementById('register-form').addEventListener('submit', async e => {
    e.preventDefault();
    const p = document.getElementById('password').value;
    if (p !== document.getElementById('confirm').value) return message('register-msg', 'Konfirmasi password tidak sama.');
    try {
      await api('/auth/register', { method: 'POST', body: JSON.stringify({ name: document.getElementById('name').value, email: document.getElementById('email').value, phone: document.getElementById('phone').value, password: p }) });
      message('register-msg', 'Registrasi berhasil. Mengarahkan ke halaman login...', true);
      setTimeout(() => location.href = '/login', 1100);
    } catch (err) { message('register-msg', err.message); }
  });
}

function sidebarLink(href, label, iconName) { return `<a href="${href}">${icon(iconName)}<span>${label}</span></a>`; }

async function customer() {
  if (!guard('CUSTOMER')) return;
  app.innerHTML = `${header()}<main class="dashboard"><div class="container">
    <div class="dash-head"><div><span class="badge">AREA PELANGGAN</span><h2>Halo, ${esc(user().name || 'Pelanggan')} 👋</h2><p>Kelola kendaraan dan booking servis Anda dari sini.</p></div><a class="btn btn-primary" href="#booking">${icon('calendar')} Booking Servis</a></div>
    <div class="dash-grid">
      <aside class="sidebar">
        <div class="sidebar-profile"><span class="avatar">${esc((user().name || 'P').slice(0, 2).toUpperCase())}</span><div><strong>${esc(user().name || 'Pelanggan')}</strong><small>${esc(user().email || 'Pelanggan Servora')}</small></div></div>
        ${sidebarLink('#overview', 'Ringkasan', 'spark')}${sidebarLink('#vehicles', 'Kendaraan Saya', 'bike')}${sidebarLink('#booking', 'Booking Servis', 'calendar')}${sidebarLink('#history', 'Riwayat Booking', 'clock')}${sidebarLink('#notifications', 'Notifikasi', 'bell')}
      </aside>
      <div class="stack">
        <div class="stat-grid" id="overview">
          <div class="stat"><span class="stat-icon">${icon('bike')}</span><strong id="v-count">-</strong><span>Kendaraan</span></div>
          <div class="stat"><span class="stat-icon">${icon('calendar')}</span><strong id="o-count">-</strong><span>Total booking</span></div>
          <div class="stat"><span class="stat-icon">${icon('bell')}</span><strong id="n-count">-</strong><span>Notifikasi belum dibaca</span></div>
        </div>
        <section class="panel" id="vehicles"><div class="panel-head"><div><h3>Kendaraan Saya</h3><p>Tambahkan motor yang ingin Anda servis.</p></div>${icon('bike')}</div>
          <form id="vehicle-form" class="form-grid"><div class="form-group"><label>Nomor polisi</label><input id="plate" required placeholder="N 1234 AB"></div><div class="form-group"><label>Merek</label><input id="brand" required placeholder="Honda"></div><div class="form-group"><label>Model</label><input id="model" placeholder="Vario"></div><div class="form-group"><label>Tahun</label><input id="year" type="number" placeholder="2024"></div><div class="form-actions"><button class="btn btn-primary">${icon('check')} Tambah Kendaraan</button></div></form>
          <div id="vehicle-msg"></div><div id="vehicle-list" class="table-wrap"></div></section>
        <section class="panel" id="booking"><div class="panel-head"><div><h3>Booking Servis</h3><p>Pilih kendaraan dan layanan, lalu ajukan jadwal.</p></div>${icon('calendar')}</div>
          <form id="booking-form" class="form-grid"><div class="form-group"><label>Kendaraan</label><select id="book-vehicle" required><option value="">Pilih kendaraan</option></select></div><div class="form-group"><label>Layanan</label><select id="book-service" required><option value="">Pilih layanan</option></select></div><div class="form-group"><label>Jadwal yang diajukan</label><input id="scheduled" type="datetime-local"></div><div class="form-group"><label>Keluhan</label><textarea id="complaint" placeholder="Jelaskan keluhan kendaraan"></textarea></div><div class="form-actions"><button class="btn btn-primary">${icon('arrow')} Kirim Booking</button></div></form>
          <div id="booking-msg"></div></section>
        <section class="panel" id="history"><div class="panel-head"><div><h3>Riwayat Booking</h3><p>Semua booking servis Anda.</p></div>${icon('clock')}</div><div id="orders-list" class="table-wrap"></div></section>
        <section class="panel" id="notifications"><div class="panel-head"><div><h3>Notifikasi Saya</h3><p>Pembaruan status terbaru untuk Anda.</p></div>${icon('bell')}</div><div id="notifications-list"></div></section>
      </div>
    </div>
  </div></main>${footer()}`;
  bindHeader();
  await loadCustomer();
  document.getElementById('vehicle-form').onsubmit = async e => {
    e.preventDefault();
    try {
      await api('/vehicles', { method: 'POST', body: JSON.stringify({ plateNumber: document.getElementById('plate').value, brand: document.getElementById('brand').value, model: document.getElementById('model').value, productionYear: document.getElementById('year').value || null }) });
      e.target.reset(); await loadCustomer(); message('vehicle-msg', 'Kendaraan berhasil ditambahkan.', true);
    } catch (err) { message('vehicle-msg', err.message); }
  };
  document.getElementById('booking-form').onsubmit = async e => {
    e.preventDefault();
    try {
      const d = await api('/service-orders', { method: 'POST', body: JSON.stringify({ vehicleId: document.getElementById('book-vehicle').value, serviceId: document.getElementById('book-service').value, scheduledAt: document.getElementById('scheduled').value || null, complaint: document.getElementById('complaint').value }) });
      message('booking-msg', `${d.message} Kode: ${d.order.orderCode}`, true);
      e.target.reset(); sessionStorage.removeItem('bk_service'); sessionStorage.removeItem('bk_date'); sessionStorage.removeItem('bk_note'); await loadCustomer();
    } catch (err) { message('booking-msg', err.message); }
  };
}

async function loadCustomer() {
  try {
    const [v, s, o, n] = await Promise.all([api('/vehicles/me'), api('/services'), api('/service-orders/me'), api('/notifications/me')]);
    document.getElementById('v-count').textContent = v.vehicles.length;
    document.getElementById('o-count').textContent = o.orders.length;
    document.getElementById('n-count').textContent = n.notifications.filter(x => !x.is_read).length;
    document.getElementById('vehicle-list').innerHTML = v.vehicles.length ? `<table><tr><th>Nomor polisi</th><th>Merek</th><th>Model</th><th>Tahun</th></tr>${v.vehicles.map(x => `<tr><td><strong>${esc(x.plate_number)}</strong></td><td>${esc(x.brand)}</td><td>${esc(x.model)}</td><td>${esc(x.production_year)}</td></tr>`).join('')}</table>` : '<p class="empty">Belum ada kendaraan.</p>';
    document.getElementById('book-vehicle').innerHTML = '<option value="">Pilih kendaraan</option>' + v.vehicles.map(x => `<option value="${x.id}">${esc(x.plate_number)} — ${esc(x.brand)} ${esc(x.model)}</option>`).join('');
    document.getElementById('book-service').innerHTML = '<option value="">Pilih layanan</option>' + s.services.map(x => `<option value="${x.id}">${esc(x.name)} — ${money(x.base_price)}</option>`).join('');
    const savedService = sessionStorage.getItem('bk_service');
    if (savedService) document.getElementById('book-service').value = savedService;
    const savedDate = sessionStorage.getItem('bk_date');
    if (savedDate) document.getElementById('scheduled').value = savedDate + 'T09:00';
    const savedNote = sessionStorage.getItem('bk_note');
    if (savedNote) document.getElementById('complaint').value = savedNote;
    document.getElementById('orders-list').innerHTML = o.orders.length ? `<table><tr><th>Kode</th><th>Layanan</th><th>Estimasi</th><th>Status</th></tr>${o.orders.map(x => `<tr><td><strong>${esc(x.order_code)}</strong></td><td>${esc(x.service_name)}</td><td>${money(x.estimated_cost)}</td><td><span class="status ${x.status}">${x.status}</span></td></tr>`).join('')}</table>` : '<p class="empty">Belum ada booking.</p>';
    document.getElementById('notifications-list').innerHTML = n.notifications.length ? n.notifications.map(x => `<div class="notification ${x.is_read ? '' : 'unread'}"><span class="dot"></span><div class="notification-body"><strong>${esc(x.title)}</strong><p class="small">${esc(x.message)}</p><span class="small">${date(x.created_at)}</span></div>${x.is_read ? '' : `<button class="btn btn-quiet btn-sm" data-read="${x.id}">Tandai dibaca</button>`}</div>`).join('') : '<p class="empty">Belum ada notifikasi.</p>';
    document.querySelectorAll('[data-read]').forEach(btn => btn.onclick = async () => {
      try { await api(`/notifications/${btn.dataset.read}/read`, { method: 'PATCH' }); await loadCustomer(); } catch (err) { message('booking-msg', err.message); }
    });
  } catch (err) { message('booking-msg', err.message); }
}

async function admin() {
  if (!guard('ADMIN')) return;
  if (typeof window.renderServoraAdmin === 'function') {
    return window.renderServoraAdmin();
  }
}

async function route() {
  const p = location.pathname;
  if (p === '/login') return login();
  if (p === '/register') return register();
  if (p === '/customer/dashboard') return customer();
  if (p === '/admin/dashboard') return admin();
  return home();
}
window.addEventListener('popstate', route);
route();
