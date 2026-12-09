const API = '/api';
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
  play: '<path d="m9 7 9 5-9 5V7Z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M10.6 5.1A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a18.5 18.5 0 0 1-3.2 4.3M6.6 6.6A18.3 18.3 0 0 0 2 12s3.5 7 10 7a10.4 10.4 0 0 0 5.4-1.6M9.9 9.9a3 3 0 1 0 4.2 4.2M3 3l18 18"/>'
};
const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

window.pwdField = (inputHtml, id) => `<div class="pwd-field">${inputHtml}<button type="button" class="pwd-toggle" data-pwd-target="${id}" aria-label="Tampilkan password" title="Tampilkan password">${icon('eye')}</button></div>`;

document.addEventListener('click', e => {
  const btn = e.target.closest('.pwd-toggle[data-pwd-target]');
  if (!btn) return;
  const input = document.getElementById(btn.dataset.pwdTarget);
  if (!input) return;
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  btn.innerHTML = icon(show ? 'eyeOff' : 'eye');
  btn.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password');
  btn.setAttribute('title', show ? 'Sembunyikan password' : 'Tampilkan password');
});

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

function header(heroMode = false) {
  const dash = user()?.role === 'ADMIN' ? '/admin/dashboard' : '/customer/dashboard';
  return `<header class="navbar ${heroMode ? 'navbar-hero' : ''}"><div class="container nav-inner">
    ${brandMark(heroMode)}
    <nav class="nav-links" id="nav-links">
      <a href="/">Beranda</a>
      <a href="/#about">Tentang Kami</a>
      <a href="/#services">Layanan</a>
      <a href="/#proses">Alur Servis</a>
      <a href="/#location">Lokasi</a>
      <a href="/#videos">Video</a>
      <a href="/#testimonials">Testimoni</a>
      <a href="/#faq">FAQ</a>
      ${user() ? `<a href="${dash}">Dashboard</a>` : ''}
    </nav>
    <div class="nav-actions">
      ${user() ? `<a href="#" id="logout" class="btn btn-quiet btn-sm">Keluar</a>` : ''}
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
  links?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));
  document.querySelectorAll('[data-book]').forEach(a => a.addEventListener('click', () => sessionStorage.setItem('bk_next', 'booking')));

  const heroNav = document.querySelector('.navbar-hero');
  if (heroNav) {
    const syncNav = () => heroNav.classList.toggle('is-scrolled', window.scrollY > 40);
    window.removeEventListener('scroll', window.__heroNavScroll);
    window.__heroNavScroll = syncNav;
    window.addEventListener('scroll', syncNav, { passive: true });
    syncNav();
  }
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
      if (visible) v.play().catch(() => { });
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
  app.innerHTML = `${header(true)}<main>
    <section class="hero">
      <div class="hero-photo-bg" aria-hidden="true"></div>
      <div class="hero-glow" aria-hidden="true"></div>
      <div class="container hero-grid">
        <div class="hero-copy">
          <span class="hero-kicker">SELAMAT DATANG DI SERVORA</span>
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

const AUTH_SLIDES = [
  { type: 'video', src: '/assets/login/cinematic-1.mp4', title: 'Rasakan Perjalanannya', sub: 'Servis rapi, perjalanan jadi lebih tenang' },
  { type: 'video', src: '/assets/login/ride-1.mp4', title: 'Siap untuk Jalan Berikutnya', sub: 'Motor prima, kapan pun kamu butuh' },
  { type: 'video', src: '/assets/login/cinematic-2.mp4', title: 'Detail yang Dikerjakan Benar', sub: 'Ditangani teknisi berpengalaman' },
  { type: 'video', src: '/assets/login/ride-2.mp4', title: 'Setiap Perjalanan Bermakna', sub: 'Kami jaga performa motor kesayanganmu' },
  { type: 'video', src: '/assets/login/cinematic-3.mp4', title: 'Crafted for Riders', sub: 'Dari servis rutin sampai tuning performa' }
];

function bindAuthSlides() {
  // Hentikan timer dari halaman auth sebelumnya agar tidak menumpuk.
  clearInterval(window.__authSlideTimer);

  const aside = document.getElementById('auth-aside');
  if (!aside) return;
  const slides = [...aside.querySelectorAll('[data-auth-slide]')];
  const dots = [...aside.querySelectorAll('[data-auth-dot]')];
  const midEl = aside.querySelector('.auth-aside-mid');
  const titleEl = document.getElementById('auth-slide-title');
  const subEl = document.getElementById('auth-slide-sub');
  const ambientVideos = [...document.querySelectorAll('.auth-ambient video')];
  let ambientSlot = 1;
  if (!slides.length) return;
  let idx = 0;
  let timer = null;

  const show = (next) => {
    if (!document.body.contains(aside)) { clearInterval(timer); return; }
    idx = (next + slides.length) % slides.length;
    slides.forEach((el, i) => {
      const active = i === idx;
      el.classList.toggle('is-active', active);
      const vid = el.querySelector('video');
      if (vid) {
        if (active) {
          vid.currentTime = 0;
          vid.play().catch(() => { });
        } else {
          // Biarkan video lama tetap berjalan selama crossfade, baru jeda setelahnya.
          setTimeout(() => { if (!el.classList.contains('is-active')) vid.pause(); }, 950);
        }
      }
    });
    dots.forEach((dot, i) => dot.classList.toggle('is-active', i === idx));

    // Teks judul & subjudul ikut berubah tiap slide, dengan animasi halus.
    const s = AUTH_SLIDES[idx];
    if (titleEl) titleEl.textContent = s.title;
    if (subEl) subEl.textContent = s.sub;
    if (midEl) {
      midEl.classList.remove('is-changing');
      void midEl.offsetWidth; // paksa reflow agar animasi bisa diputar ulang
      midEl.classList.add('is-changing');
    }

    // Latar blur di belakang card ikut video yang sedang tampil.
    if (ambientVideos.length >= 2) {
      const src = slides[idx].querySelector('source')?.getAttribute('src');
      const incoming = ambientVideos[1 - ambientSlot];
      const outgoing = ambientVideos[ambientSlot];
      if (src && incoming.getAttribute('src') !== src) {
        incoming.src = src;
        incoming.load();
      }
      incoming.play().catch(() => { });
      incoming.classList.add('is-active');
      outgoing.classList.remove('is-active');
      setTimeout(() => { if (!outgoing.classList.contains('is-active')) outgoing.pause(); }, 1150);
      ambientSlot = 1 - ambientSlot;
    }
  };

  const schedule = () => {
    clearInterval(timer);
    timer = setInterval(() => show(idx + 1), 6000);
    window.__authSlideTimer = timer;
  };

  dots.forEach(dot => dot.addEventListener('click', () => {
    show(Number(dot.dataset.authDot));
    schedule();
  }));

  show(0);
  schedule();
}

function authLayout(title, subtitle, form, switchText) {
  const media = AUTH_SLIDES.map((item, i) => {
    const active = i === 0 ? ' is-active' : '';
    if (item.type === 'video') {
      return `<div class="auth-media-slide${active}" data-auth-slide="${i}">
        <video muted loop playsinline preload="metadata" ${i === 0 ? 'autoplay' : ''}>
          <source src="${esc(item.src)}" type="video/mp4">
        </video>
      </div>`;
    }
    return `<div class="auth-media-slide${active}" data-auth-slide="${i}"><img src="${esc(item.src)}" alt="Servora Workshop"></div>`;
  }).join('');

  const dots = AUTH_SLIDES.map((_, i) => `<button type="button" class="auth-dot${i === 0 ? ' is-active' : ''}" data-auth-dot="${i}" aria-label="Tampilkan media ${i + 1}"></button>`).join('');

  return `<main class="auth-wrap">
    <div class="auth-ambient" aria-hidden="true">
      <video class="auth-ambient-video is-active" muted loop playsinline preload="auto" autoplay></video>
      <video class="auth-ambient-video" muted loop playsinline preload="none"></video>
    </div>
    <div class="auth-shell">
      <aside class="auth-aside" id="auth-aside">
        <div class="auth-media" aria-hidden="true">${media}</div>
        <div class="auth-aside-scrim"></div>
        <div class="auth-aside-inner">
          <div class="auth-aside-top">
            <span class="auth-aside-kicker">Servora Workshop</span>
          </div>
          <div class="auth-aside-mid">
            <h3 id="auth-slide-title">${esc(AUTH_SLIDES[0].title)}</h3>
            <p class="auth-aside-note" id="auth-slide-sub">${esc(AUTH_SLIDES[0].sub)}</p>
          </div>
          <div class="auth-aside-foot">
            <div class="auth-slide-dots" id="auth-slide-dots">${dots}</div>
          </div>
        </div>
      </aside>
      <section class="auth-card">
        <div class="auth-card-top">
          <a class="auth-brand" href="/"><img src="${LOGO}" alt="Logo Servora"><span>Serv<strong>ora</strong></span></a>
          <a class="auth-home-pill" href="/">&#8592; Beranda</a>
        </div>
        <div class="auth-form-inner">
          <div class="auth-card-head">
            <h2>${title}</h2>
            <p class="sub">${subtitle}</p>
          </div>
          ${form}
          <div class="auth-divider"><span>atau</span></div>
          <p class="auth-switch">${switchText}</p>
          <div class="auth-trust-row" aria-label="Keunggulan Servora">
            <span title="Teknisi Tersertifikasi">${icon('shield')}</span>
            <span title="Booking Fleksibel">${icon('calendar')}</span>
            <span title="Notifikasi Real-Time">${icon('bell')}</span>
            <span title="Workshop Resmi">${icon('pin')}</span>
          </div>
        </div>
      </section>
    </div>
  </main>`;
}

function login(prefillEmail = '', initialNotice = '') {
  const next = new URLSearchParams(location.search).get('next');
  if (next) sessionStorage.setItem('bk_next', next);
  const form = `<div id="login-msg"></div><form id="login-form">
    <div class="form-group"><label for="email">Email</label><input id="email" type="email" autocomplete="username" placeholder="nama@email.com" required value="${esc(prefillEmail)}"></div>
    <div class="form-group"><label for="password">Password</label>${window.pwdField('<input id="password" type="password" autocomplete="current-password" placeholder="Masukkan password Anda" required>', 'password')}</div>
    <div class="auth-forgot-row"><button type="button" class="auth-forgot-link" id="open-forgot-btn">Lupa password?</button></div>
    <button class="btn btn-auth-primary btn-block" type="submit">Masuk ${icon('arrow')}</button></form>`;
  app.innerHTML = authLayout('Selamat Datang', 'Masuk untuk mengakses dashboard Servora Anda.', form, 'Belum memiliki akun? <a href="/register">Daftar Sekarang</a>', 'login');
  bindAuthSlides();
  if (initialNotice) message('login-msg', initialNotice, true);
  document.getElementById('open-forgot-btn')?.addEventListener('click', () => {
    const typed = document.getElementById('email')?.value.trim() || '';
    renderForgotPassword(typed);
  });
  document.getElementById('login-form').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = document.getElementById('password').value;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return message('login-msg', 'Format email tidak valid. Pastikan memakai domain seperti nama@email.com.');
    }
    if (btn) btn.disabled = true;
    try {
      const d = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      localStorage.setItem('bk_token', d.token);
      localStorage.setItem('bk_user', JSON.stringify(d.user));
      const intent = sessionStorage.getItem('bk_next');
      sessionStorage.removeItem('bk_next');
      location.href = intent === 'booking' && d.user.role === 'CUSTOMER' ? '/customer/dashboard#booking' : d.user.role === 'ADMIN' ? '/admin/dashboard' : '/customer/dashboard';
    } catch (err) {
      message('login-msg', err.message);
      if (btn) btn.disabled = false;
    }
  });
}

function renderForgotPassword(prefillEmail = '') {
  const form = `<div id="forgot-msg"></div>
    <form id="forgot-req-form">
      <div class="form-group">
        <label for="fp-email">Email Terdaftar</label>
        <input id="fp-email" type="email" autocomplete="email" placeholder="nama@email.com" required value="${esc(prefillEmail)}">
      </div>
      <button class="btn btn-auth-primary btn-block" type="submit">Buat Kode Reset ${icon('arrow')}</button>
    </form>
    <div id="forgot-reset-wrap" class="hidden">
      <div class="auth-reset-code-box" id="fp-code-banner"></div>
      <form id="forgot-reset-form">
        <div class="form-group">
          <label for="fp-code">Kode Verifikasi</label>
          <input id="fp-code" type="text" inputmode="numeric" maxlength="6" placeholder="Masukkan 6 digit kode" required>
        </div>
        <div class="form-group">
          <label for="fp-new-pwd">Password Baru</label>
          ${window.pwdField('<input id="fp-new-pwd" type="password" minlength="8" autocomplete="new-password" placeholder="Minimal 8 karakter" required>', 'fp-new-pwd')}
        </div>
        <div class="form-group">
          <label for="fp-cnf-pwd">Konfirmasi Password Baru</label>
          ${window.pwdField('<input id="fp-cnf-pwd" type="password" minlength="8" autocomplete="new-password" placeholder="Ulangi password baru" required>', 'fp-cnf-pwd')}
        </div>
        <button class="btn btn-auth-primary btn-block" type="submit">Simpan Password Baru ${icon('check')}</button>
      </form>
    </div>
    <div class="auth-forgot-back"><button type="button" class="auth-back-link" id="back-to-login-btn">&#8592; Kembali ke halaman Masuk</button></div>`;
  app.innerHTML = authLayout('Lupa Password', 'Masukkan email akun Anda untuk membuat kode reset password.', form, 'Belum memiliki akun? <a href="/register">Daftar Sekarang</a>');
  bindAuthSlides();

  let targetEmail = String(prefillEmail || '').trim().toLowerCase();

  document.getElementById('back-to-login-btn')?.addEventListener('click', () => {
    login(targetEmail);
  });

  document.getElementById('forgot-req-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    targetEmail = document.getElementById('fp-email').value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(targetEmail)) {
      return message('forgot-msg', 'Format email tidak valid. Contoh: nama@email.com.');
    }
    if (btn) btn.disabled = true;
    try {
      const d = await api('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: targetEmail })
      });
      document.getElementById('forgot-msg').innerHTML = '';
      document.getElementById('forgot-req-form').classList.add('hidden');
      const wrap = document.getElementById('forgot-reset-wrap');
      wrap.classList.remove('hidden');
      document.getElementById('fp-code-banner').innerHTML = `
        <span>Kode verifikasi untuk <strong>${esc(targetEmail)}</strong> (berlaku ${d.expiresInMinutes || 15} menit):</span>
        <strong>${esc(d.resetCode)}</strong>`;
      document.getElementById('fp-code').value = d.resetCode || '';
    } catch (err) {
      message('forgot-msg', err.message);
      if (btn) btn.disabled = false;
    }
  });

  document.getElementById('forgot-reset-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const code = document.getElementById('fp-code').value.trim();
    const newPassword = document.getElementById('fp-new-pwd').value;
    const cnf = document.getElementById('fp-cnf-pwd').value;
    if (newPassword !== cnf) {
      return message('forgot-msg', 'Konfirmasi password baru tidak sama.');
    }
    if (btn) btn.disabled = true;
    try {
      const d = await api('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email: targetEmail, code, newPassword })
      });
      login(targetEmail, d.message || 'Password berhasil direset. Silakan masuk.');
    } catch (err) {
      message('forgot-msg', err.message);
      if (btn) btn.disabled = false;
    }
  });
}

function register() {
  const form = `<div id="register-msg"></div><form id="register-form">
    <div class="form-group"><label for="name">Nama lengkap</label><input id="name" required placeholder="Nama lengkap"></div>
    <div class="form-group"><label for="email">Email</label><input id="email" type="email" required placeholder="nama@email.com"></div>
    <div class="form-group"><label for="phone">Nomor telepon</label><input id="phone" placeholder="08xxxxxxxxxx"></div>
    <div class="form-group"><label for="password">Password</label>${window.pwdField('<input id="password" type="password" minlength="8" required placeholder="Minimal 8 karakter">', 'password')}</div>
    <div class="form-group"><label for="confirm">Konfirmasi password</label>${window.pwdField('<input id="confirm" type="password" minlength="8" required placeholder="Ulangi password">', 'confirm')}</div>
    <button class="btn btn-auth-primary btn-block" type="submit">Daftar Sekarang ${icon('arrow')}</button></form>`;
  app.innerHTML = authLayout('Buat Akun Baru', 'Daftar untuk booking servis dan memantau progres kendaraan.', form, 'Sudah memiliki akun? <a href="/login">Masuk</a>', 'register');
  bindAuthSlides();
  document.getElementById('register-form').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim().toLowerCase();
    const phone = document.getElementById('phone').value.trim();
    const p = document.getElementById('password').value;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return message('register-msg', 'Format email tidak valid. Pastikan memakai domain seperti nama@email.com.');
    }
    if (p !== document.getElementById('confirm').value) return message('register-msg', 'Konfirmasi password tidak sama.');
    if (btn) btn.disabled = true;
    try {
      await api('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, phone, password: p }) });
      message('register-msg', 'Registrasi berhasil. Mengarahkan ke halaman login...', true);
      setTimeout(() => location.href = '/login', 1100);
    } catch (err) {
      message('register-msg', err.message);
      if (btn) btn.disabled = false;
    }
  });
}

function sidebarLink(href, label, iconName) { return `<a href="${href}">${icon(iconName)}<span>${label}</span></a>`; }

async function customer() {
  if (!guard('CUSTOMER')) return;
  if (typeof window.renderServoraCustomer === 'function') {
    return window.renderServoraCustomer();
  }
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
