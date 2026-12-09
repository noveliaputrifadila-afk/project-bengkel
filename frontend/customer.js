/* ============================================================
   SERVORA — Dedicated Customer Dashboard Application
   Terhubung ke API Gateway (http://localhost:3000/api):
   - Customer & Vehicle Service: /api/auth/me, /api/auth/password,
     /api/customers/me, /api/vehicles/me, /api/vehicles, /api/vehicles/:id
   - Service Management Service: /api/services, /api/service-orders,
     /api/service-orders/me
   - Notification Service: /api/notifications/me, /api/notifications/:id/read
   ============================================================ */

(function () {
  const CST_API = '/api';
  const CST_LOGO = '/assets/logo-transparent.png';
  const PLATE_REGEX = /^[A-Z]{1,2}\s?\d{1,4}\s?[A-Z]{0,3}$/;

  const STATUS_INFO = {
    WAITING: { label: 'Menunggu', desc: 'Booking telah diajukan dan menunggu pengerjaan.' },
    IN_PROGRESS: { label: 'Sedang Dikerjakan', desc: 'Motor Anda sedang ditangani oleh teknisi Servora.' },
    COMPLETED: { label: 'Selesai', desc: 'Servis telah selesai dan motor siap diambil.' },
    CANCELLED: { label: 'Dibatalkan', desc: 'Booking dibatalkan.' }
  };

  const CST_ICONS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    bike: '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M5.5 17.5 10 9h4l4.5 8.5M10 9 8 6h4m2 3 4-4"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1.6-3.6 4.7-5 8-5s6.4 1.4 8 5"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/>',
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="3"/>',
    check: '<path d="m5 13 4 4L19 7"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-3.3 3.3-3-3 3.3-3.3Z"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    home: '<path d="m3 10 9-7 9 7v11a2 2 0 0 1-2 2h-4a1 1 0 0 1-1-1v-6h-4v6a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2Z"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2Z"/><circle cx="12" cy="13" r="4"/>'
  };

  const ico = name =>
    `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CST_ICONS[name] || ''}</svg>`;

  const esc = v =>
    String(v ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));

  const money = n =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(n || 0));

  const fmtDate = v => {
    if (!v) return '-';
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) return String(v);
    return d.toLocaleString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const getToken = () => localStorage.getItem('bk_token');
  const getUser = () => {
    try { return JSON.parse(localStorage.getItem('bk_user') || 'null'); }
    catch { return null; }
  };

  async function cstApi(path, opt = {}) {
    const headers = { 'Content-Type': 'application/json', ...(opt.headers || {}) };
    if (getToken()) headers.Authorization = `Bearer ${getToken()}`;
    const r = await fetch(CST_API + path, { ...opt, headers });
    const d = await r.json().catch(() => ({}));
    if (r.status === 401) {
      localStorage.clear();
      location.href = '/login';
      throw new Error(d.message || 'Sesi kedaluwarsa. Silakan masuk kembali.');
    }
    if (!r.ok) throw new Error(d.message || d.error || `Permintaan gagal (${r.status})`);
    return d;
  }

  const MENU = [
    { id: 'dashboard', label: 'Dashboard', icon: 'grid', title: 'Dashboard', desc: 'Ringkasan kendaraan, jadwal terdekat, dan aktivitas servis Anda.' },
    { id: 'vehicles', label: 'Kendaraan Saya', icon: 'bike', title: 'Kendaraan Saya', desc: 'Kelola daftar sepeda motor yang terdaftar pada akun Anda.' },
    { id: 'booking', label: 'Booking Servis', icon: 'calendar', title: 'Booking Servis', desc: 'Ajukan jadwal perawatan motor dengan alur yang mudah dan jelas.' },
    { id: 'history', label: 'Riwayat Booking', icon: 'clock', title: 'Riwayat Booking', desc: 'Pantau seluruh riwayat pesanan dan perkembangan status servis Anda.' },
    { id: 'notifications', label: 'Notifikasi', icon: 'bell', title: 'Notifikasi', desc: 'Pembaruan otomatis status booking dari sistem Servora.' },
    { id: 'profile', label: 'Profil Saya', icon: 'user', title: 'Profil Saya', desc: 'Kelola informasi akun, kontak, dan keamanan kata sandi Anda.' }
  ];

  const S = {
    tab: 'dashboard',
    collapsed: false,
    chartMode: 'monthly',
    loading: true,
    error: '',
    authUser: null,
    customer: null,
    vehicles: [],
    services: [],
    orders: [],
    notifications: [],
    historyStatus: 'ALL',
    historySearch: '',
    notifFilter: 'ALL',
    bookDraft: {
      vehicleId: '',
      serviceId: '',
      date: '',
      time: '09:00',
      complaint: ''
    },
    lastBookedOrder: null
  };

  function ensureOverlays() {
    if (!document.getElementById('cst-modal-root')) {
      const m = document.createElement('div');
      m.id = 'cst-modal-root';
      document.body.appendChild(m);
    }
    if (!document.getElementById('cst-toast-wrap')) {
      const t = document.createElement('div');
      t.id = 'cst-toast-wrap';
      t.className = 'cst-toast-wrap';
      document.body.appendChild(t);
    }
  }

  function toast(msg, type = 'ok') {
    ensureOverlays();
    const wrap = document.getElementById('cst-toast-wrap');
    const el = document.createElement('div');
    el.className = `cst-toast ${type}`;
    el.innerHTML = `${ico(type === 'ok' ? 'check' : 'bell')}<span>${esc(msg)}</span>`;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  function openModal(title, bodyHtml, footHtml = '') {
    ensureOverlays();
    const root = document.getElementById('cst-modal-root');
    root.innerHTML = `
      <div class="cst-modal-backdrop" id="cst-modal-backdrop" role="dialog" aria-modal="true">
        <div class="cst-modal">
          <div class="cst-modal-head">
            <h3>${esc(title)}</h3>
            <button type="button" class="cst-modal-close" id="cst-modal-close" aria-label="Tutup">✕</button>
          </div>
          <div class="cst-modal-body">${bodyHtml}</div>
          ${footHtml ? `<div class="cst-modal-foot">${footHtml}</div>` : ''}
        </div>
      </div>`;
    const close = () => { root.innerHTML = ''; };
    document.getElementById('cst-modal-close')?.addEventListener('click', close);
    document.getElementById('cst-modal-backdrop')?.addEventListener('click', e => {
      if (e.target.id === 'cst-modal-backdrop') close();
    });
  }

  function closeModal() {
    const root = document.getElementById('cst-modal-root');
    if (root) root.innerHTML = '';
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });

  function vehicleMap() {
    const map = {};
    for (const v of S.vehicles) map[String(v.id)] = v;
    return map;
  }

  function vehicleText(vehicleId) {
    const v = vehicleMap()[String(vehicleId)];
    if (!v) return `Kendaraan #${vehicleId}`;
    return `${v.plate_number} — ${v.brand} ${v.model || ''}`.trim();
  }

  function compressAvatarFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !String(file.type || '').startsWith('image/')) {
        return reject(new Error('Pilih file gambar PNG, JPG, atau WEBP.'));
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('File gambar tidak dapat diproses.'));
        img.onload = () => {
          const size = 320;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          resolve(canvas.toDataURL('image/jpeg', 0.86));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function saveCustomerAvatar(avatarUrl) {
    const res = await cstApi('/auth/avatar', {
      method: 'PUT',
      body: JSON.stringify({ avatarUrl })
    });
    const nextUrl = res.avatarUrl || null;
    if (S.authUser) S.authUser.avatarUrl = nextUrl;
    if (S.customer) S.customer.avatarUrl = nextUrl;
    const stored = getUser() || {};
    localStorage.setItem('bk_user', JSON.stringify({ ...stored, avatarUrl: nextUrl }));
    toast(res.message || 'Foto profil diperbarui.', 'ok');
    renderShell();
  }

  function avatarInnerHtml(avatarUrl, initials, cls = 'cst-avatar-img') {
    return avatarUrl ? `<img class="${cls}" src="${esc(avatarUrl)}" alt="Foto Profil">` : esc(initials);
  }

  async function loadAllData(showToast = false) {
    S.loading = true;
    S.error = '';
    try {
      const [meRes, custRes, vehRes, svcRes, ordRes, notifRes] = await Promise.all([
        cstApi('/auth/me'),
        cstApi('/customers/me'),
        cstApi('/vehicles/me'),
        cstApi('/services'),
        cstApi('/service-orders/me'),
        cstApi('/notifications/me')
      ]);
      S.authUser = meRes.user || getUser();
      S.customer = custRes.customer || null;
      S.vehicles = vehRes.vehicles || [];
      S.services = svcRes.services || [];
      S.orders = ordRes.orders || [];
      S.notifications = notifRes.notifications || [];

      const stored = getUser() || {};
      localStorage.setItem('bk_user', JSON.stringify({
        ...stored,
        name: S.customer?.name || S.authUser?.name || stored.name,
        avatarUrl: S.authUser?.avatarUrl ?? S.customer?.avatarUrl ?? null
      }));

      // Sinkronkan draft booking dari sessionStorage jika berasal dari halaman publik
      const savedSvc = sessionStorage.getItem('bk_service');
      if (savedSvc && !S.bookDraft.serviceId) S.bookDraft.serviceId = savedSvc;
      const savedDate = sessionStorage.getItem('bk_date');
      if (savedDate && !S.bookDraft.date) S.bookDraft.date = savedDate;
      const savedNote = sessionStorage.getItem('bk_note');
      if (savedNote && !S.bookDraft.complaint) S.bookDraft.complaint = savedNote;
      if (!S.bookDraft.vehicleId && S.vehicles.length === 1) {
        S.bookDraft.vehicleId = String(S.vehicles[0].id);
      }
    } catch (err) {
      S.error = err.message;
      toast(err.message, 'err');
    } finally {
      S.loading = false;
      renderShell();
      if (showToast && !S.error) toast('Data dashboard berhasil diperbarui.', 'ok');
    }
  }

  function switchTab(tabId) {
    S.tab = tabId;
    document.getElementById('cst-shell')?.classList.remove('mobile-open');
    renderShell();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderShell() {
    const root = document.getElementById('app');
    const activeMenu = MENU.find(m => m.id === S.tab) || MENU[0];
    const displayName = S.customer?.name || S.authUser?.name || getUser()?.name || 'Pelanggan';
    const displayEmail = S.authUser?.email || getUser()?.email || '';
    const avatarUrl = S.authUser?.avatarUrl || S.customer?.avatarUrl || getUser()?.avatarUrl || null;
    const initials = displayName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'PL';
    const unreadCount = S.notifications.filter(n => !n.is_read).length;
    const topHeading = S.tab === 'dashboard' ? `Welcome ${displayName} !` : activeMenu.title;

    root.innerHTML = `
      <div class="cst-shell ${S.collapsed ? 'is-collapsed' : ''}" id="cst-shell">
        <div class="cst-overlay" id="cst-overlay"></div>
        <aside class="cst-sidebar" aria-label="Menu Dashboard Pelanggan">
          <div class="cst-side-profile">
            <div class="cst-profile-ring">
              <span class="cst-avatar">${avatarInnerHtml(avatarUrl, initials)}</span>
              <button type="button" class="cst-avatar-edit" id="cst-avatar-trigger" title="Ganti Foto Profil" aria-label="Ganti Foto Profil">${ico('camera')}</button>
              <input type="file" id="cst-avatar-file" accept="image/png,image/jpeg,image/webp" hidden>
            </div>
            <div class="cst-side-user-info">
              <strong>${esc(displayName)}</strong>
              <small>${esc(displayEmail)}</small>
            </div>
            <span class="cst-brand-pill"><img src="${CST_LOGO}" alt="">Servora Member</span>
          </div>
          <nav class="cst-nav">
            ${MENU.map(m => `
              <button type="button" class="cst-side-item ${S.tab === m.id ? 'active' : ''}" data-cst-tab="${m.id}" title="${esc(m.label)}">
                ${ico(m.icon)}
                <span class="cst-side-label">${esc(m.label)}</span>
                ${m.id === 'notifications' && unreadCount > 0 ? `<span class="cst-badge-count">${unreadCount}</span>` : ''}
              </button>`).join('')}
          </nav>
          <div class="cst-side-footer">
            <button type="button" class="cst-side-logout" id="cst-logout-btn">
              ${ico('logout')} <span>Keluar</span>
            </button>
          </div>
        </aside>

        <div class="cst-workspace">
          <header class="cst-topbar">
            <div class="cst-top-left">
              <button type="button" class="cst-icon-btn" id="cst-toggle-sidebar" title="Kecilkan / Perluas Sidebar" aria-label="Toggle Sidebar">${ico('menu')}</button>
              <div class="cst-page-title">
                <h1>${esc(topHeading)}</h1>
                <p>${esc(activeMenu.desc)}</p>
              </div>
            </div>
            <div class="cst-top-right">
              <form class="cst-top-search" id="cst-global-search-form">
                <input type="search" id="cst-global-search" placeholder="Cari booking / layanan..." value="${esc(S.historySearch)}">
                <button type="submit" aria-label="Cari">${ico('search')}</button>
              </form>
              <button type="button" class="cst-icon-btn" id="cst-top-notif" title="Notifikasi (${unreadCount} belum dibaca)">
                ${ico('bell')}
                ${unreadCount > 0 ? '<span class="dot-alert"></span>' : ''}
              </button>
              <button type="button" class="cst-icon-btn" id="cst-refresh-btn" title="Segarkan Data">${ico('refresh')}</button>
            </div>
          </header>

          <main class="cst-main">
            ${S.error ? `<div class="notice">${ico('bell')}<span>${esc(S.error)}</span></div>` : ''}
            <div id="cst-view"></div>
          </main>
        </div>
      </div>`;

    document.querySelectorAll('[data-cst-tab]').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.cstTab));
    });

    document.getElementById('cst-toggle-sidebar')?.addEventListener('click', () => {
      const shell = document.getElementById('cst-shell');
      if (window.innerWidth <= 820) {
        shell?.classList.toggle('mobile-open');
      } else {
        S.collapsed = !S.collapsed;
        shell?.classList.toggle('is-collapsed', S.collapsed);
      }
    });

    document.getElementById('cst-overlay')?.addEventListener('click', () => {
      document.getElementById('cst-shell')?.classList.remove('mobile-open');
    });

    document.getElementById('cst-global-search-form')?.addEventListener('submit', e => {
      e.preventDefault();
      S.historySearch = document.getElementById('cst-global-search')?.value.trim() || '';
      switchTab('history');
    });

    document.getElementById('cst-top-notif')?.addEventListener('click', () => switchTab('notifications'));
    document.getElementById('cst-refresh-btn')?.addEventListener('click', () => loadAllData(true));
    document.getElementById('cst-avatar-trigger')?.addEventListener('click', () => {
      document.getElementById('cst-avatar-file')?.click();
    });
    document.getElementById('cst-avatar-file')?.addEventListener('change', async e => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      try {
        const dataUrl = await compressAvatarFile(file);
        await saveCustomerAvatar(dataUrl);
      } catch (err) {
        toast(err.message, 'err');
      }
    });

    document.getElementById('cst-logout-btn')?.addEventListener('click', () => {
      localStorage.clear();
      sessionStorage.clear();
      location.href = '/';
    });

    const view = document.getElementById('cst-view');
    if (S.loading) {
      view.innerHTML = '<div class="cst-card"><p class="loading">Memuat data pelanggan...</p></div>';
      return;
    }

    if (S.tab === 'dashboard') renderDashboard(view);
    else if (S.tab === 'vehicles') renderVehicles(view);
    else if (S.tab === 'booking') renderBooking(view);
    else if (S.tab === 'history') renderHistory(view);
    else if (S.tab === 'notifications') renderNotifications(view);
    else if (S.tab === 'profile') renderProfile(view);
  }

  /* ============================================================
     1. DASHBOARD (Halaman Utama Pelanggan — Bento Layout)
     ============================================================ */
  function findUpcomingBooking() {
    const active = S.orders.filter(o => o.status === 'WAITING' || o.status === 'IN_PROGRESS');
    if (!active.length) return null;
    const withSchedule = active.filter(o => o.scheduled_at).sort((a, b) => new Date(a.scheduled_at) - new Date(b.scheduled_at));
    return withSchedule[0] || active[0];
  }

  function buildOrderSeries(mode) {
    const now = new Date();
    const buckets = [];
    if (mode === 'daily') {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        buckets.push({ key, label: d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }), count: 0 });
      }
      for (const o of S.orders) {
        const d = new Date(o.created_at);
        if (Number.isNaN(d.getTime())) continue;
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const b = buckets.find(x => x.key === key);
        if (b) b.count++;
      }
    } else {
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        buckets.push({ key, label: d.toLocaleDateString('id-ID', { month: 'short' }), count: 0 });
      }
      for (const o of S.orders) {
        const d = new Date(o.created_at);
        if (Number.isNaN(d.getTime())) continue;
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const b = buckets.find(x => x.key === key);
        if (b) b.count++;
      }
    }
    return buckets;
  }

  function renderCustDonut(counts, total) {
    const colors = {
      WAITING: '#e59b38',
      IN_PROGRESS: '#4c758a',
      COMPLETED: '#2b9370',
      CANCELLED: '#d46a52'
    };
    const r = 46;
    const c = 2 * Math.PI * r;
    let offset = 0;
    const segs = Object.keys(colors).map(k => {
      const frac = total > 0 ? (counts[k] || 0) / total : 0;
      const len = frac * c;
      const seg = `<circle cx="71" cy="71" r="${r}" fill="none" stroke="${colors[k]}" stroke-width="32" stroke-dasharray="${len} ${c}" stroke-dashoffset="${-offset}" transform="rotate(-90 71 71)" />`;
      offset += len;
      return seg;
    }).join('');
    return `
      <div class="cst-donut-row">
        <svg class="cst-donut-svg" viewBox="0 0 142 142">
          <circle cx="71" cy="71" r="${r}" fill="none" stroke="#dce7f0" stroke-width="32" />
          ${segs}
          <circle cx="71" cy="71" r="22" fill="#ffffff" />
          <text x="71" y="76" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="16" font-weight="800" fill="#16303d">${total}</text>
        </svg>
        <div class="cst-legend">
          ${Object.keys(colors).map(k => {
            const pct = total ? Math.round(((counts[k] || 0) / total) * 100) : 0;
            return `<div class="cst-legend-item">
              <span class="cst-legend-left"><span class="cst-legend-swatch" style="background:${colors[k]}"></span>${esc(STATUS_INFO[k].label)}</span>
              <strong>${counts[k] || 0} (${pct}%)</strong>
            </div>`;
          }).join('')}
        </div>
      </div>`;
  }

  function renderCustTrendSvg(series) {
    const w = 620, h = 190, padL = 34, padR = 22, padT = 34, padB = 30;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const maxVal = Math.max(1, ...series.map(s => s.count));
    const n = series.length || 1;
    const pts = series.map((s, idx) => {
      const x = padL + (n === 1 ? plotW / 2 : (idx / (n - 1)) * plotW);
      const y = padT + plotH - (s.count / maxVal) * plotH;
      return { x, y, ...s };
    });

    let linePath = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const cur = pts[i];
      const cx = (prev.x + cur.x) / 2;
      linePath += ` C ${cx} ${prev.y}, ${cx} ${cur.y}, ${cur.x} ${cur.y}`;
    }
    const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${padT + plotH} L ${pts[0].x} ${padT + plotH} Z`;
    const peak = pts.reduce((a, b) => (b.count > a.count ? b : a), pts[0]);
    const yTicks = [0, Math.ceil(maxVal / 2), maxVal];

    return `
      <svg class="cst-trend-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Tren aktivitas servis Anda">
        <defs>
          <linearGradient id="cstTrendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2b9370" stop-opacity="0.24"/>
            <stop offset="100%" stop-color="#2b9370" stop-opacity="0.01"/>
          </linearGradient>
        </defs>
        ${yTicks.map(v => {
          const y = padT + plotH - (v / maxVal) * plotH;
          return `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#e7eff6" stroke-dasharray="3 3"/>
                  <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="#6c808e">${v}</text>`;
        }).join('')}
        <path d="${areaPath}" fill="url(#cstTrendFill)"/>
        <path d="${linePath}" fill="none" stroke="#2d6478" stroke-width="2.6" stroke-linecap="round"/>
        ${pts.map(p => `
          <circle cx="${p.x}" cy="${p.y}" r="4.2" fill="#ffffff" stroke="#1d4052" stroke-width="2.2">
            <title>${esc(p.label)}: ${p.count} booking</title>
          </circle>
          <text x="${p.x}" y="${h - 8}" text-anchor="middle" font-size="11" fill="#6c808e">${esc(p.label)}</text>
        `).join('')}
        <g transform="translate(${Math.min(w - 110, Math.max(padL, peak.x - 42))}, ${Math.max(4, peak.y - 28)})">
          <rect width="84" height="20" rx="6" fill="#2b9370"/>
          <text x="42" y="13.5" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff">Puncak: ${peak.count}</text>
        </g>
      </svg>`;
  }

  function renderDashboard(view) {
    const totalVehicles = S.vehicles.length;
    const counts = {
      WAITING: S.orders.filter(o => o.status === 'WAITING').length,
      IN_PROGRESS: S.orders.filter(o => o.status === 'IN_PROGRESS').length,
      COMPLETED: S.orders.filter(o => o.status === 'COMPLETED').length,
      CANCELLED: S.orders.filter(o => o.status === 'CANCELLED').length
    };
    const activeBookings = counts.WAITING + counts.IN_PROGRESS;
    const unreadNotifs = S.notifications.filter(n => !n.is_read).length;
    const upcoming = findUpcomingBooking();
    const series = buildOrderSeries(S.chartMode);

    const svcFreq = {};
    for (const o of S.orders) {
      const k = o.service_name || 'Lainnya';
      svcFreq[k] = (svcFreq[k] || 0) + 1;
    }
    const topServices = Object.entries(svcFreq).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const maxSvc = Math.max(1, ...topServices.map(x => x[1]));

    const activities = [
      ...S.notifications.slice(0, 4).map(n => ({
        title: n.title,
        desc: n.message,
        time: n.created_at
      })),
      ...S.orders.slice(0, 3).map(o => ({
        title: `Booking ${o.order_code} — ${o.service_name}`,
        desc: `${vehicleText(o.vehicle_id)} • Status: ${STATUS_INFO[o.status]?.label || o.status}`,
        time: o.created_at
      }))
    ]
      .sort((a, b) => new Date(b.time) - new Date(a.time))
      .slice(0, 5);

    view.innerHTML = `
      <div style="display:grid;gap:20px">
        <section class="cst-overview-card">
          <div class="cst-overview-head">
            <h2>Over View</h2>
            <span>Ringkasan kendaraan &amp; pesanan Anda</span>
          </div>
          <div class="cst-stats">
            <article class="cst-stat tone-blue">
              <span class="cst-stat-ico blue">${ico('bike')}</span>
              <div class="cst-stat-body">
                <div class="cst-stat-val">${totalVehicles}</div>
                <span class="cst-stat-label">Total Kendaraan</span>
              </div>
            </article>
            <article class="cst-stat tone-amber">
              <span class="cst-stat-ico amber">${ico('wrench')}</span>
              <div class="cst-stat-body">
                <div class="cst-stat-val">${activeBookings}</div>
                <span class="cst-stat-label">Booking Aktif</span>
              </div>
            </article>
            <article class="cst-stat tone-green">
              <span class="cst-stat-ico green">${ico('check')}</span>
              <div class="cst-stat-body">
                <div class="cst-stat-val">${counts.COMPLETED}</div>
                <span class="cst-stat-label">Servis Selesai</span>
              </div>
            </article>
            <article class="cst-stat tone-red">
              <span class="cst-stat-ico red">${ico('bell')}</span>
              <div class="cst-stat-body">
                <div class="cst-stat-val">${unreadNotifs}</div>
                <span class="cst-stat-label">Notifikasi Baru</span>
              </div>
            </article>
          </div>
        </section>

        <section class="cst-bento-main">
          <div class="cst-bento-left">
            <div class="cst-bento-top-row">
              <article class="cst-mini-card">
                <div class="cst-mini-head">
                  <h3>Total Booking</h3>
                  <button type="button" class="cst-mini-dots" id="qa-history-dot" title="Lihat Riwayat Booking">⋮</button>
                </div>
                <span class="cst-stat-ico blue">${ico('calendar')}</span>
                <div>
                  <div class="cst-stat-val" style="font-size:32px">${S.orders.length}</div>
                  <span class="cst-sub">Total pesanan terdaftar</span>
                  <span class="cst-sub" style="margin-top:4px;color:var(--cst-teal);font-weight:600">${counts.IN_PROGRESS} sedang dikerjakan</span>
                </div>
              </article>

              <div class="cst-card">
                <div class="cst-card-head">
                  <div>
                    <h2>Status Servis Saya</h2>
                    <p>Proporsi status seluruh booking Anda.</p>
                  </div>
                </div>
                ${renderCustDonut(counts, S.orders.length)}
              </div>
            </div>

            <div class="cst-card">
              <div class="cst-card-head">
                <div>
                  <h2>Tren Booking Saya</h2>
                  <p>Riwayat aktivitas pengajuan servis Anda.</p>
                </div>
                <div class="cst-tabs">
                  <button type="button" class="cst-tab ${S.chartMode === 'daily' ? 'active' : ''}" data-cst-chart="daily">7 Hari</button>
                  <button type="button" class="cst-tab ${S.chartMode === 'monthly' ? 'active' : ''}" data-cst-chart="monthly">6 Bulan</button>
                </div>
              </div>
              <div class="cst-trend-wrap">${renderCustTrendSvg(series)}</div>
            </div>
          </div>

          <aside class="cst-card" style="display:flex;flex-direction:column;gap:18px">
            <div class="cst-card-head" style="margin-bottom:0">
              <div>
                <h2>Layanan Pilihan</h2>
                <p>${topServices.length ? 'Layanan yang sering Anda pesan.' : 'Katalog layanan tersedia.'}</p>
              </div>
              <button type="button" class="cst-btn cst-btn-outline cst-btn-xs" id="qa-booking-side">Booking</button>
            </div>
            ${topServices.length ? `<div class="cst-rank-list">
              ${topServices.map(([name, cnt]) => `
                <div class="cst-rank-row">
                  <span class="cst-rank-name" title="${esc(name)}">${esc(name)}</span>
                  <div class="cst-rank-track"><div class="cst-rank-bar" style="width:${Math.round((cnt / maxSvc) * 100)}%"></div></div>
                  <span class="cst-rank-count">${cnt}x</span>
                </div>`).join('')}
            </div>` : `<div class="cst-rank-list">
              ${S.services.slice(0, 5).map(svc => `
                <div class="cst-rank-row">
                  <span class="cst-rank-name" title="${esc(svc.name)}">${esc(svc.name)}</span>
                  <div class="cst-rank-track"><div class="cst-rank-bar" style="width:72%"></div></div>
                  <span class="cst-rank-count">${money(svc.base_price).replace('Rp', '').trim()}</span>
                </div>`).join('') || '<p class="empty">Belum ada layanan tersedia.</p>'}
            </div>`}

            <div style="border-top:1px solid var(--cst-line);padding-top:16px;display:grid;gap:10px">
              <strong style="font-size:13.5px;color:var(--cst-navy)">Akses Cepat</strong>
              <button type="button" class="cst-quick-btn" id="qa-booking">
                <span class="cst-quick-ico">${ico('calendar')}</span>
                <div><strong>Booking Servis</strong><span>Ajukan jadwal perawatan</span></div>
              </button>
              <button type="button" class="cst-quick-btn" id="qa-vehicle">
                <span class="cst-quick-ico">${ico('plus')}</span>
                <div><strong>Tambah Kendaraan</strong><span>Daftarkan motor Anda</span></div>
              </button>
              <button type="button" class="cst-quick-btn" id="qa-history">
                <span class="cst-quick-ico">${ico('clock')}</span>
                <div><strong>Lihat Riwayat</strong><span>Pantau semua pesanan</span></div>
              </button>
            </div>
          </aside>
        </section>

        <section class="cst-grid-2">
          <div class="cst-card">
            <div class="cst-card-head">
              <div>
                <h2>Booking Terdekat</h2>
                <p>Jadwal servis aktif terdekat milik Anda.</p>
              </div>
            </div>
            ${upcoming ? `
              <div class="cst-upcoming">
                <div class="cst-upcoming-top">
                  <div>
                    <span class="cst-sub">Kode Booking</span>
                    <strong style="font-size:17px">${esc(upcoming.order_code)}</strong>
                  </div>
                  <span class="cst-pill ${esc(upcoming.status)}">${esc(STATUS_INFO[upcoming.status]?.label || upcoming.status)}</span>
                </div>
                <div class="cst-upcoming-meta">
                  <div class="cst-meta-item"><span>Kendaraan</span><strong>${esc(vehicleText(upcoming.vehicle_id))}</strong></div>
                  <div class="cst-meta-item"><span>Jenis Layanan</span><strong>${esc(upcoming.service_name)}</strong></div>
                  <div class="cst-meta-item"><span>Jadwal Servis</span><strong>${fmtDate(upcoming.scheduled_at || upcoming.created_at)}</strong></div>
                  <div class="cst-meta-item"><span>Estimasi Biaya</span><strong>${money(upcoming.estimated_cost)}</strong></div>
                </div>
                <div style="display:flex;justify-content:flex-end">
                  <button type="button" class="cst-btn cst-btn-primary cst-btn-xs" data-open-order="${upcoming.id}">${ico('eye')} Lihat Detail Booking</button>
                </div>
              </div>` : `
              <div class="cst-empty">
                ${ico('calendar')}
                <strong>Belum ada booking aktif</strong>
                <span>Anda belum memiliki jadwal servis yang sedang berjalan atau menunggu.</span>
                <button type="button" class="cst-btn cst-btn-primary cst-btn-xs" id="empty-go-book">Ajukan Booking</button>
              </div>`}
          </div>

          <div class="cst-card">
            <div class="cst-card-head">
              <div>
                <h2>Aktivitas Terbaru</h2>
                <p>Riwayat booking dan pembaruan status terkini.</p>
              </div>
            </div>
            ${activities.length ? `<div class="cst-timeline">
              ${activities.map(a => `
                <div class="cst-timeline-item">
                  <span class="cst-timeline-dot"></span>
                  <div class="cst-activity-body">
                    <strong>${esc(a.title)}</strong>
                    <p>${esc(a.desc)}</p>
                    <span class="cst-sub">${fmtDate(a.time)}</span>
                  </div>
                </div>`).join('')}
            </div>` : '<div class="cst-empty"><strong>Belum ada aktivitas</strong><span>Aktivitas booking dan perubahan status akan tampil di sini.</span></div>'}
          </div>
        </section>
      </div>`;

    view.querySelectorAll('[data-cst-chart]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.chartMode = btn.dataset.cstChart;
        renderDashboard(view);
      });
    });
    document.getElementById('qa-booking')?.addEventListener('click', () => switchTab('booking'));
    document.getElementById('qa-booking-side')?.addEventListener('click', () => switchTab('booking'));
    document.getElementById('empty-go-book')?.addEventListener('click', () => switchTab('booking'));
    document.getElementById('qa-history')?.addEventListener('click', () => switchTab('history'));
    document.getElementById('qa-history-dot')?.addEventListener('click', () => switchTab('history'));
    document.getElementById('qa-vehicle')?.addEventListener('click', () => {
      switchTab('vehicles');
      setTimeout(() => openVehicleModal(null), 50);
    });
    view.querySelectorAll('[data-open-order]').forEach(btn => {
      btn.addEventListener('click', () => openOrderDetailModal(btn.dataset.openOrder));
    });
  }

  /* ============================================================
     2. KENDARAAN SAYA
     ============================================================ */
  function renderVehicles(view) {
    view.innerHTML = `
      <section class="cst-card">
        <div class="cst-card-head">
          <div>
            <h2>Daftar Kendaraan Terdaftar (${S.vehicles.length})</h2>
            <p>Tambah, perbarui, atau hapus data motor Anda. Nomor polisi divalidasi otomatis.</p>
          </div>
          <button type="button" class="cst-btn cst-btn-primary" id="cst-add-vehicle-btn">${ico('plus')} Tambah Kendaraan</button>
        </div>

        ${S.vehicles.length ? `
          <div class="cst-vehicle-grid">
            ${S.vehicles.map(v => `
              <article class="cst-vehicle-card">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
                  <span class="cst-plate-tag">${esc(v.plate_number)}</span>
                  <span class="cst-sub">Tahun ${esc(v.production_year || '-')}</span>
                </div>
                <div>
                  <strong style="font-size:16px">${esc(v.brand)} ${esc(v.model || '')}</strong>
                  <span class="cst-sub">Terdaftar pada akun Anda</span>
                </div>
                <div class="cst-vehicle-foot">
                  <button type="button" class="cst-btn cst-btn-outline cst-btn-xs" data-edit-veh="${v.id}">${ico('edit')} Edit</button>
                  <button type="button" class="cst-btn cst-btn-danger cst-btn-xs" data-del-veh="${v.id}">${ico('trash')} Hapus</button>
                </div>
              </article>`).join('')}
          </div>` : `
          <div class="cst-empty">
            ${ico('bike')}
            <strong>Belum ada kendaraan terdaftar</strong>
            <span>Tambahkan motor Anda terlebih dahulu agar dapat dipilih saat melakukan booking servis.</span>
            <button type="button" class="cst-btn cst-btn-primary" id="cst-empty-add-veh">${ico('plus')} Tambah Kendaraan Pertama</button>
          </div>`}
      </section>`;

    document.getElementById('cst-add-vehicle-btn')?.addEventListener('click', () => openVehicleModal(null));
    document.getElementById('cst-empty-add-veh')?.addEventListener('click', () => openVehicleModal(null));

    view.querySelectorAll('[data-edit-veh]').forEach(btn => {
      btn.addEventListener('click', () => {
        const v = S.vehicles.find(x => String(x.id) === btn.dataset.editVeh);
        if (v) openVehicleModal(v);
      });
    });

    view.querySelectorAll('[data-del-veh]').forEach(btn => {
      btn.addEventListener('click', () => {
        const v = S.vehicles.find(x => String(x.id) === btn.dataset.delVeh);
        if (!v) return;
        openModal('Hapus Kendaraan', `
          <p>Apakah Anda yakin ingin menghapus kendaraan <strong>${esc(v.plate_number)} (${esc(v.brand)} ${esc(v.model || '')})</strong>?</p>
          <p class="cst-sub" style="margin-top:8px">Data kendaraan akan dihapus dari daftar kendaraan aktif Anda.</p>
        `, `
          <button type="button" class="cst-btn cst-btn-outline" id="veh-del-cancel">Batal</button>
          <button type="button" class="cst-btn cst-btn-danger" id="veh-del-ok">Ya, Hapus</button>
        `);
        document.getElementById('veh-del-cancel')?.addEventListener('click', closeModal);
        document.getElementById('veh-del-ok')?.addEventListener('click', async () => {
          try {
            await cstApi(`/vehicles/${v.id}`, { method: 'DELETE' });
            closeModal();
            toast('Kendaraan berhasil dihapus.', 'ok');
            await loadAllData();
          } catch (err) {
            toast(err.message, 'err');
          }
        });
      });
    });
  }

  function openVehicleModal(vehicle) {
    const isEdit = !!vehicle;
    const body = `
      <div id="veh-modal-err"></div>
      <form id="cst-veh-form">
        <div class="form-group">
          <label for="vm-plate">Nomor Polisi</label>
          <input id="vm-plate" required value="${esc(vehicle?.plate_number || '')}" placeholder="Contoh: N 1234 AB atau B 4567 XYZ">
          <span class="cst-sub">Gunakan format plat Indonesia (huruf kode wilayah, angka, huruf belakang).</span>
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label for="vm-brand">Merek</label>
            <input id="vm-brand" required value="${esc(vehicle?.brand || '')}" placeholder="Contoh: Honda, Yamaha">
          </div>
          <div class="form-group">
            <label for="vm-model">Model / Tipe</label>
            <input id="vm-model" value="${esc(vehicle?.model || '')}" placeholder="Contoh: Vario 160, NMAX">
          </div>
        </div>
        <div class="form-group">
          <label for="vm-year">Tahun Produksi</label>
          <input id="vm-year" type="number" min="1980" max="2030" value="${esc(vehicle?.production_year || '')}" placeholder="Contoh: 2024">
        </div>
        <div class="cst-modal-foot" style="padding-bottom:0">
          <button type="button" class="cst-btn cst-btn-outline" id="vm-cancel">Batal</button>
          <button type="submit" class="cst-btn cst-btn-primary" id="vm-submit">${ico('check')} ${isEdit ? 'Simpan Perubahan' : 'Simpan Kendaraan'}</button>
        </div>
      </form>`;

    openModal(isEdit ? `Edit Kendaraan (${vehicle.plate_number})` : 'Tambah Kendaraan Baru', body);
    document.getElementById('vm-cancel')?.addEventListener('click', closeModal);

    document.getElementById('cst-veh-form')?.addEventListener('submit', async e => {
      e.preventDefault();
      const plateRaw = document.getElementById('vm-plate').value.toUpperCase().replace(/\s+/g, ' ').trim();
      const brand = document.getElementById('vm-brand').value.trim();
      const model = document.getElementById('vm-model').value.trim();
      const yearVal = document.getElementById('vm-year').value;
      const errEl = document.getElementById('veh-modal-err');

      if (!PLATE_REGEX.test(plateRaw)) {
        errEl.innerHTML = `<div class="notice">${ico('bell')}<span>Format nomor polisi tidak valid. Contoh: N 1234 AB atau B 4567 XYZ.</span></div>`;
        return;
      }

      const btn = document.getElementById('vm-submit');
      btn.disabled = true;
      errEl.innerHTML = '';
      try {
        const payload = {
          plateNumber: plateRaw,
          brand,
          model,
          productionYear: yearVal ? Number(yearVal) : null
        };
        if (isEdit) {
          await cstApi(`/vehicles/${vehicle.id}`, { method: 'PUT', body: JSON.stringify(payload) });
          toast('Data kendaraan berhasil diperbarui.', 'ok');
        } else {
          await cstApi('/vehicles', { method: 'POST', body: JSON.stringify(payload) });
          toast('Kendaraan baru berhasil ditambahkan.', 'ok');
        }
        closeModal();
        await loadAllData();
      } catch (err) {
        errEl.innerHTML = `<div class="notice">${ico('bell')}<span>${esc(err.message)}</span></div>`;
        btn.disabled = false;
      }
    });
  }

  /* ============================================================
     3. BOOKING SERVIS (Alur Bertahap + Ringkasan + Konfirmasi)
     ============================================================ */
  function renderBooking(view) {
    const today = new Date().toISOString().split('T')[0];
    if (!S.bookDraft.date) S.bookDraft.date = today;

    const selectedVehicle = S.vehicles.find(v => String(v.id) === String(S.bookDraft.vehicleId));
    const selectedService = S.services.find(s => String(s.id) === String(S.bookDraft.serviceId));

    view.innerHTML = `
      <div style="display:grid;gap:18px">
        ${S.lastBookedOrder ? `
          <div class="notice success" style="justify-content:space-between;flex-wrap:wrap">
            <span style="display:inline-flex;align-items:center;gap:8px">${ico('check')}
              <span><strong>Booking berhasil diajukan!</strong> Kode: <strong>${esc(S.lastBookedOrder.orderCode)}</strong> • Status: <strong>Menunggu (WAITING)</strong></span>
            </span>
            <button type="button" class="cst-btn cst-btn-outline cst-btn-xs" id="bk-go-history">Lihat di Riwayat Booking</button>
          </div>` : ''}

        ${!S.vehicles.length ? `
          <div class="cst-card">
            <div class="cst-empty">
              ${ico('bike')}
              <strong>Tambahkan kendaraan terlebih dahulu</strong>
              <span>Untuk mengajukan booking servis, Anda perlu mendaftarkan minimal satu kendaraan.</span>
              <button type="button" class="cst-btn cst-btn-primary" id="bk-add-veh-first">${ico('plus')} Tambah Kendaraan</button>
            </div>
          </div>` : `
          <div class="cst-book-layout">
            <section class="cst-card">
              <form id="cst-booking-form">
                <div class="form-group">
                  <label class="cst-step-label" for="bf-vehicle"><span class="cst-step-num">1</span> Pilih Kendaraan Terdaftar</label>
                  <select id="bf-vehicle" required>
                    <option value="">-- Pilih kendaraan Anda --</option>
                    ${S.vehicles.map(v => `<option value="${v.id}" ${String(S.bookDraft.vehicleId) === String(v.id) ? 'selected' : ''}>${esc(v.plate_number)} — ${esc(v.brand)} ${esc(v.model || '')}</option>`).join('')}
                  </select>
                </div>

                <div class="form-group">
                  <label class="cst-step-label" for="bf-service"><span class="cst-step-num">2</span> Pilih Jenis Layanan Servis</label>
                  <select id="bf-service" required>
                    <option value="">-- Pilih layanan bengkel --</option>
                    ${S.services.map(s => `<option value="${s.id}" ${String(S.bookDraft.serviceId) === String(s.id) ? 'selected' : ''}>${esc(s.name)} — ${money(s.base_price)} (±${Number(s.estimated_duration_minutes || 60)} menit)</option>`).join('')}
                  </select>
                </div>

                <div class="form-grid">
                  <div class="form-group">
                    <label class="cst-step-label" for="bf-date"><span class="cst-step-num">3</span> Pilih Tanggal Servis</label>
                    <input id="bf-date" type="date" min="${today}" required value="${esc(S.bookDraft.date)}">
                  </div>
                  <div class="form-group">
                    <label class="cst-step-label" for="bf-time"><span class="cst-step-num">4</span> Jam Kedatangan (Pengajuan)</label>
                    <input id="bf-time" type="time" value="${esc(S.bookDraft.time || '09:00')}">
                  </div>
                </div>

                <div class="cst-callout">
                  ${ico('info')}
                  <span>Jam kunjungan bersifat pengajuan jadwal (jam operasional 08:00–17:00 WIB). Pengecekan slot antrean real-time belum tersedia di sistem, sehingga jadwal akan dikonfirmasi oleh bengkel.</span>
                </div>

                <div class="form-group">
                  <label class="cst-step-label" for="bf-complaint"><span class="cst-step-num">5</span> Keluhan / Deskripsi Kerusakan</label>
                  <textarea id="bf-complaint" placeholder="Jelaskan keluhan motor Anda, misal: tarikan berat, rem depan berdecit, atau servis berkala...">${esc(S.bookDraft.complaint)}</textarea>
                </div>

                <button type="submit" class="cst-btn cst-btn-primary cst-btn-block" id="bf-submit">${ico('arrow')} Lanjut ke Konfirmasi Booking</button>
              </form>
            </section>

            <aside class="cst-summary-card">
              <div style="display:flex;align-items:center;gap:8px">
                <span class="cst-step-num">6</span>
                <h3 style="font-size:17px">Ringkasan Booking</h3>
              </div>
              <div class="cst-summary-row"><span>Kendaraan</span><strong id="sum-vehicle">${esc(selectedVehicle ? `${selectedVehicle.plate_number} (${selectedVehicle.brand})` : 'Belum dipilih')}</strong></div>
              <div class="cst-summary-row"><span>Layanan</span><strong id="sum-service">${esc(selectedService ? selectedService.name : 'Belum dipilih')}</strong></div>
              <div class="cst-summary-row"><span>Estimasi Durasi</span><strong id="sum-duration">${selectedService ? `± ${Number(selectedService.estimated_duration_minutes || 60)} menit` : '-'}</strong></div>
              <div class="cst-summary-row"><span>Jadwal Pengajuan</span><strong id="sum-schedule">${esc(S.bookDraft.date ? `${S.bookDraft.date} ${S.bookDraft.time || ''}`.trim() : '-')}</strong></div>
              <div class="cst-summary-row"><span>Keluhan</span><strong id="sum-complaint">${esc(S.bookDraft.complaint ? S.bookDraft.complaint.slice(0, 45) : 'Tidak ada catatan')}</strong></div>
              <div class="cst-summary-total">
                <span style="font-size:13px;color:var(--cst-muted)">Estimasi Biaya</span>
                <strong id="sum-price">${selectedService ? money(selectedService.base_price) : 'Rp 0'}</strong>
              </div>
            </aside>
          </div>`}
      </div>`;

    document.getElementById('bk-go-history')?.addEventListener('click', () => switchTab('history'));
    document.getElementById('bk-add-veh-first')?.addEventListener('click', () => {
      switchTab('vehicles');
      setTimeout(() => openVehicleModal(null), 50);
    });

    const syncSummary = () => {
      S.bookDraft.vehicleId = document.getElementById('bf-vehicle')?.value || '';
      S.bookDraft.serviceId = document.getElementById('bf-service')?.value || '';
      S.bookDraft.date = document.getElementById('bf-date')?.value || '';
      S.bookDraft.time = document.getElementById('bf-time')?.value || '';
      S.bookDraft.complaint = document.getElementById('bf-complaint')?.value || '';

      const v = S.vehicles.find(x => String(x.id) === String(S.bookDraft.vehicleId));
      const s = S.services.find(x => String(x.id) === String(S.bookDraft.serviceId));

      document.getElementById('sum-vehicle').textContent = v ? `${v.plate_number} (${v.brand})` : 'Belum dipilih';
      document.getElementById('sum-service').textContent = s ? s.name : 'Belum dipilih';
      document.getElementById('sum-duration').textContent = s ? `± ${Number(s.estimated_duration_minutes || 60)} menit` : '-';
      document.getElementById('sum-schedule').textContent = S.bookDraft.date ? `${S.bookDraft.date} ${S.bookDraft.time || ''}`.trim() : '-';
      document.getElementById('sum-complaint').textContent = S.bookDraft.complaint.trim() ? S.bookDraft.complaint.trim().slice(0, 45) : 'Tidak ada catatan';
      document.getElementById('sum-price').textContent = s ? money(s.base_price) : 'Rp 0';
    };

    ['bf-vehicle', 'bf-service', 'bf-date', 'bf-time', 'bf-complaint'].forEach(id => {
      document.getElementById(id)?.addEventListener('input', syncSummary);
      document.getElementById(id)?.addEventListener('change', syncSummary);
    });

    document.getElementById('cst-booking-form')?.addEventListener('submit', e => {
      e.preventDefault();
      syncSummary();
      const v = S.vehicles.find(x => String(x.id) === String(S.bookDraft.vehicleId));
      const s = S.services.find(x => String(x.id) === String(S.bookDraft.serviceId));
      if (!v || !s) return toast('Pilih kendaraan dan jenis layanan terlebih dahulu.', 'err');

      const schedStr = S.bookDraft.date ? `${S.bookDraft.date} ${S.bookDraft.time || '09:00'}:00` : null;

      openModal('Konfirmasi Pengajuan Booking', `
        <p style="margin-bottom:14px">Pastikan detail booking servis Anda sudah sesuai sebelum dikirim:</p>
        <div class="cst-detail-grid">
          <div class="cst-detail-box"><span>Kendaraan</span><strong>${esc(v.plate_number)} — ${esc(v.brand)} ${esc(v.model || '')}</strong></div>
          <div class="cst-detail-box"><span>Layanan</span><strong>${esc(s.name)}</strong></div>
          <div class="cst-detail-box"><span>Jadwal Pengajuan</span><strong>${esc(S.bookDraft.date)} ${esc(S.bookDraft.time || '09:00')}</strong></div>
          <div class="cst-detail-box"><span>Estimasi Biaya</span><strong>${money(s.base_price)}</strong></div>
          <div class="cst-detail-box full"><span>Keluhan</span><strong>${esc(S.bookDraft.complaint.trim() || 'Tidak ada catatan keluhan.')}</strong></div>
        </div>
      `, `
        <button type="button" class="cst-btn cst-btn-outline" id="bk-cfm-cancel">Periksa Kembali</button>
        <button type="button" class="cst-btn cst-btn-primary" id="bk-cfm-submit">${ico('check')} Konfirmasi Booking</button>
      `);

      document.getElementById('bk-cfm-cancel')?.addEventListener('click', closeModal);
      document.getElementById('bk-cfm-submit')?.addEventListener('click', async () => {
        const btn = document.getElementById('bk-cfm-submit');
        btn.disabled = true;
        try {
          const res = await cstApi('/service-orders', {
            method: 'POST',
            body: JSON.stringify({
              vehicleId: Number(v.id),
              serviceId: Number(s.id),
              scheduledAt: schedStr,
              complaint: S.bookDraft.complaint.trim()
            })
          });
          S.lastBookedOrder = res.order;
          S.bookDraft = { vehicleId: '', serviceId: '', date: today, time: '09:00', complaint: '' };
          sessionStorage.removeItem('bk_service');
          sessionStorage.removeItem('bk_date');
          sessionStorage.removeItem('bk_note');
          closeModal();
          toast(`Booking ${res.order.orderCode} berhasil diajukan!`, 'ok');
          await loadAllData();
          // Tangkap notifikasi async dari RabbitMQ
          setTimeout(() => loadAllData(), 1300);
        } catch (err) {
          toast(err.message, 'err');
          btn.disabled = false;
        }
      });
    });
  }

  /* ============================================================
     4. RIWAYAT BOOKING
     ============================================================ */
  function renderHistory(view) {
    let list = S.orders;
    if (S.historyStatus !== 'ALL') {
      list = list.filter(o => o.status === S.historyStatus);
    }
    if (S.historySearch) {
      const q = S.historySearch.toLowerCase();
      list = list.filter(o =>
        String(o.order_code || '').toLowerCase().includes(q) ||
        String(o.service_name || '').toLowerCase().includes(q) ||
        vehicleText(o.vehicle_id).toLowerCase().includes(q)
      );
    }

    view.innerHTML = `
      <section class="cst-card">
        <div class="cst-toolbar">
          <div class="cst-tabs">
            <button type="button" class="cst-tab ${S.historyStatus === 'ALL' ? 'active' : ''}" data-hs="ALL">Semua (${S.orders.length})</button>
            <button type="button" class="cst-tab ${S.historyStatus === 'WAITING' ? 'active' : ''}" data-hs="WAITING">Menunggu</button>
            <button type="button" class="cst-tab ${S.historyStatus === 'IN_PROGRESS' ? 'active' : ''}" data-hs="IN_PROGRESS">Sedang Dikerjakan</button>
            <button type="button" class="cst-tab ${S.historyStatus === 'COMPLETED' ? 'active' : ''}" data-hs="COMPLETED">Selesai</button>
            <button type="button" class="cst-tab ${S.historyStatus === 'CANCELLED' ? 'active' : ''}" data-hs="CANCELLED">Dibatalkan</button>
          </div>
          <input type="search" id="hist-search" style="max-width:250px;padding:8px 12px;font-size:13px" placeholder="Cari nomor booking / layanan..." value="${esc(S.historySearch)}">
        </div>

        ${list.length ? `
          <div class="cst-table-wrap"><table class="cst-table">
            <thead>
              <tr>
                <th>Nomor Booking</th>
                <th>Kendaraan</th>
                <th>Jenis Layanan</th>
                <th>Tanggal Booking</th>
                <th>Jadwal Servis</th>
                <th>Estimasi Biaya</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${list.map(o => `<tr>
                <td class="cst-nowrap"><strong>${esc(o.order_code)}</strong></td>
                <td class="cst-nowrap">${esc(vehicleText(o.vehicle_id))}</td>
                <td><strong>${esc(o.service_name)}</strong>${o.complaint ? `<span class="cst-sub">${esc(o.complaint.slice(0, 38))}${o.complaint.length > 38 ? '…' : ''}</span>` : ''}</td>
                <td class="cst-nowrap">${fmtDate(o.created_at)}</td>
                <td class="cst-nowrap">${fmtDate(o.scheduled_at)}</td>
                <td class="cst-nowrap"><strong>${money(o.estimated_cost)}</strong></td>
                <td class="cst-nowrap"><span class="cst-pill ${esc(o.status)}">${esc(STATUS_INFO[o.status]?.label || o.status)}</span></td>
                <td class="cst-nowrap"><button type="button" class="cst-btn cst-btn-outline cst-btn-xs" data-open-order="${o.id}">${ico('eye')} Detail</button></td>
              </tr>`).join('')}
            </tbody>
          </table></div>` : `
          <div class="cst-empty">
            ${ico('clock')}
            <strong>Tidak ada riwayat booking</strong>
            <span>Belum ada pesanan pada kategori ini.</span>
          </div>`}
      </section>`;

    view.querySelectorAll('[data-hs]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.historyStatus = btn.dataset.hs;
        renderHistory(view);
      });
    });

    document.getElementById('hist-search')?.addEventListener('input', e => {
      S.historySearch = e.target.value;
      renderHistory(view);
    });

    view.querySelectorAll('[data-open-order]').forEach(btn => {
      btn.addEventListener('click', () => openOrderDetailModal(btn.dataset.openOrder));
    });
  }

  function openOrderDetailModal(orderId) {
    const o = S.orders.find(x => String(x.id) === String(orderId));
    if (!o) return;

    const isCancelled = o.status === 'CANCELLED';
    const stepOrder = ['WAITING', 'IN_PROGRESS', 'COMPLETED'];
    const curIdx = stepOrder.indexOf(o.status);

    const stepperHtml = isCancelled
      ? `<div class="notice" style="margin-bottom:16px">${ico('bell')}<span><strong>Booking Dibatalkan.</strong> Pesanan ini tidak lagi dilanjutkan.</span></div>`
      : `<div class="cst-stepper">
          ${stepOrder.map((st, idx) => {
            const cls = idx < curIdx ? 'done' : idx === curIdx ? 'current' : '';
            return `<div class="cst-step-box ${cls}">${idx + 1}. ${STATUS_INFO[st].label}</div>`;
          }).join('')}
        </div>`;

    openModal(`Detail Booking ${o.order_code}`, `
      ${stepperHtml}
      <div class="cst-detail-grid">
        <div class="cst-detail-box"><span>Nomor Booking</span><strong>${esc(o.order_code)}</strong></div>
        <div class="cst-detail-box"><span>Status Saat Ini</span><span class="cst-pill ${esc(o.status)}">${esc(STATUS_INFO[o.status]?.label || o.status)}</span></div>
        <div class="cst-detail-box"><span>Kendaraan</span><strong>${esc(vehicleText(o.vehicle_id))}</strong></div>
        <div class="cst-detail-box"><span>Jenis Layanan</span><strong>${esc(o.service_name)}</strong></div>
        <div class="cst-detail-box"><span>Tanggal Booking</span><strong>${fmtDate(o.created_at)}</strong></div>
        <div class="cst-detail-box"><span>Jadwal Servis</span><strong>${fmtDate(o.scheduled_at)}</strong></div>
        <div class="cst-detail-box"><span>Estimasi Biaya</span><strong>${money(o.estimated_cost)}</strong></div>
        <div class="cst-detail-box"><span>Keterangan Status</span><strong>${esc(STATUS_INFO[o.status]?.desc || '-')}</strong></div>
        <div class="cst-detail-box full"><span>Keluhan Kendaraan</span><strong>${esc(o.complaint || 'Tidak ada catatan keluhan.')}</strong></div>
      </div>
    `, `<button type="button" class="cst-btn cst-btn-outline" id="ord-det-close">Tutup</button>`);

    document.getElementById('ord-det-close')?.addEventListener('click', closeModal);
  }

  /* ============================================================
     5. NOTIFIKASI
     ============================================================ */
  function renderNotifications(view) {
    const unread = S.notifications.filter(n => !n.is_read).length;
    const list = S.notifFilter === 'UNREAD'
      ? S.notifications.filter(n => !n.is_read)
      : S.notifications;

    view.innerHTML = `
      <section class="cst-card">
        <div class="cst-card-head">
          <div>
            <h2>Notifikasi Akun (${unread} belum dibaca)</h2>
            <p>Diterima secara real-time melalui RabbitMQ & Notification Service saat booking dibuat atau status berubah.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <div class="cst-tabs">
              <button type="button" class="cst-tab ${S.notifFilter === 'ALL' ? 'active' : ''}" data-nf="ALL">Semua (${S.notifications.length})</button>
              <button type="button" class="cst-tab ${S.notifFilter === 'UNREAD' ? 'active' : ''}" data-nf="UNREAD">Belum Dibaca (${unread})</button>
            </div>
            <button type="button" class="cst-btn cst-btn-outline cst-btn-xs" id="cst-mark-all-read">${ico('check')} Tandai Semua Dibaca</button>
          </div>
        </div>

        ${list.length ? list.map(n => `
          <div class="cst-notif ${n.is_read ? '' : 'unread'}">
            <span class="cst-notif-dot" style="background:${n.is_read ? '#cbd5e1' : 'var(--cst-blue)'}"></span>
            <div class="cst-activity-body">
              <strong>${esc(n.title)}</strong>
              <p>${esc(n.message)}</p>
              <span class="cst-sub">${fmtDate(n.created_at)}</span>
            </div>
            <div style="display:flex;gap:8px;align-items:center">
              ${n.service_order_id ? `<button type="button" class="cst-btn cst-btn-outline cst-btn-xs" data-open-order="${n.service_order_id}">Detail</button>` : ''}
              ${n.is_read ? '<span class="cst-sub">Dibaca</span>' : `<button type="button" class="cst-btn cst-btn-primary cst-btn-xs" data-read-id="${n.id}">Tandai Dibaca</button>`}
            </div>
          </div>`).join('') : `
          <div class="cst-empty">
            ${ico('bell')}
            <strong>Tidak ada notifikasi</strong>
            <span>Notifikasi booking dan pembaruan status servis akan muncul di sini.</span>
          </div>`}
      </section>`;

    view.querySelectorAll('[data-nf]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.notifFilter = btn.dataset.nf;
        renderNotifications(view);
      });
    });

    view.querySelectorAll('[data-read-id]').forEach(btn => {
      btn.addEventListener('click', async () => {
        try {
          await cstApi(`/notifications/${btn.dataset.readId}/read`, { method: 'PATCH' });
          await loadAllData();
        } catch (err) {
          toast(err.message, 'err');
        }
      });
    });

    view.querySelectorAll('[data-open-order]').forEach(btn => {
      btn.addEventListener('click', () => openOrderDetailModal(btn.dataset.openOrder));
    });

    document.getElementById('cst-mark-all-read')?.addEventListener('click', async () => {
      const targets = S.notifications.filter(n => !n.is_read);
      if (!targets.length) return toast('Semua notifikasi sudah dibaca.', 'ok');
      try {
        await Promise.all(targets.map(n => cstApi(`/notifications/${n.id}/read`, { method: 'PATCH' })));
        toast('Semua notifikasi ditandai sudah dibaca.', 'ok');
        await loadAllData();
      } catch (err) {
        toast(err.message, 'err');
      }
    });
  }

  /* ============================================================
     6. PROFIL SAYA
     ============================================================ */
  function renderProfile(view) {
    const authU = S.authUser || getUser() || {};
    const cust = S.customer || {};
    const displayName = cust.name || authU.name || 'Pelanggan';
    const avatarUrl = authU.avatarUrl || cust.avatarUrl || null;
    const initials = displayName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'PL';

    view.innerHTML = `
      <div class="cst-grid-equal">
        <section class="cst-card">
          <div class="cst-card-head">
            <div>
              <h2>Informasi Profil & Akun</h2>
              <p>Perbarui foto profil dan data diri Anda agar bengkel mudah menghubungi saat servis berlangsung.</p>
            </div>
          </div>
          <div class="cst-avatar-card-row">
            <div class="cst-avatar-preview">${avatarInnerHtml(avatarUrl, initials, '')}</div>
            <div class="cst-avatar-meta">
              <strong>Foto Profil Pelanggan</strong>
              <small>Format PNG, JPG, atau WEBP. Otomatis dipotong bulat rapi.</small>
            </div>
            <div class="cst-avatar-btns">
              <button type="button" class="cst-btn cst-btn-outline cst-btn-sm" id="cp-avatar-pick">${ico('camera')} ${avatarUrl ? 'Ganti Foto' : 'Upload Foto'}</button>
              ${avatarUrl ? `<button type="button" class="cst-btn cst-btn-danger cst-btn-sm" id="cp-avatar-del">${ico('trash')} Hapus</button>` : ''}
            </div>
          </div>
          <div class="cst-account-strip">
            <div class="cst-detail-box"><span>Email Akun</span><strong>${esc(authU.email || '-')}</strong></div>
            <div class="cst-detail-box"><span>Jenis Akun</span><strong>Pelanggan (CUSTOMER)</strong></div>
            <div class="cst-detail-box"><span>Terdaftar Sejak</span><strong>${fmtDate(authU.createdAt)}</strong></div>
          </div>
          <form id="cst-profile-form">
            <div class="form-grid">
              <div class="form-group">
                <label for="cp-name">Nama Lengkap</label>
                <input id="cp-name" required value="${esc(cust.name || authU.name || '')}" placeholder="Nama lengkap Anda">
              </div>
              <div class="form-group">
                <label for="cp-phone">Nomor Telepon</label>
                <input id="cp-phone" value="${esc(cust.phone || '')}" placeholder="08xxxxxxxxxx">
              </div>
            </div>
            <div class="form-group">
              <label for="cp-address">Alamat</label>
              <textarea id="cp-address" placeholder="Alamat domisili Anda">${esc(cust.address || '')}</textarea>
            </div>
            <button type="submit" class="cst-btn cst-btn-primary" id="cp-submit">${ico('check')} Simpan Perubahan Profil</button>
          </form>
        </section>

        <section class="cst-card">
          <div class="cst-card-head">
            <div>
              <h2>Ubah Kata Sandi</h2>
              <p>Gunakan kata sandi minimal 8 karakter untuk menjaga keamanan akun Anda.</p>
            </div>
          </div>
          <form id="cst-pwd-form">
            <div class="form-group">
              <label for="cp-cur-pwd">Kata Sandi Saat Ini</label>
              ${window.pwdField('<input id="cp-cur-pwd" type="password" required placeholder="Masukkan kata sandi saat ini">', 'cp-cur-pwd')}
            </div>
            <div class="form-group">
              <label for="cp-new-pwd">Kata Sandi Baru</label>
              ${window.pwdField('<input id="cp-new-pwd" type="password" minlength="8" required placeholder="Minimal 8 karakter">', 'cp-new-pwd')}
            </div>
            <div class="form-group">
              <label for="cp-cnf-pwd">Konfirmasi Kata Sandi Baru</label>
              ${window.pwdField('<input id="cp-cnf-pwd" type="password" minlength="8" required placeholder="Ulangi kata sandi baru">', 'cp-cnf-pwd')}
            </div>
            <button type="submit" class="cst-btn cst-btn-primary" id="cp-pwd-submit">${ico('check')} Simpan Kata Sandi Baru</button>
          </form>
        </section>
      </div>`;

    document.getElementById('cp-avatar-pick')?.addEventListener('click', () => {
      document.getElementById('cst-avatar-file')?.click();
    });

    document.getElementById('cp-avatar-del')?.addEventListener('click', async () => {
      try {
        await saveCustomerAvatar(null);
      } catch (err) {
        toast(err.message, 'err');
      }
    });

    document.getElementById('cst-profile-form')?.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = document.getElementById('cp-submit');
      btn.disabled = true;
      try {
        await cstApi('/customers/me', {
          method: 'PUT',
          body: JSON.stringify({
            name: document.getElementById('cp-name').value.trim(),
            phone: document.getElementById('cp-phone').value.trim(),
            address: document.getElementById('cp-address').value.trim()
          })
        });
        toast('Profil pelanggan berhasil diperbarui.', 'ok');
        await loadAllData();
      } catch (err) {
        toast(err.message, 'err');
        btn.disabled = false;
      }
    });

    document.getElementById('cst-pwd-form')?.addEventListener('submit', async e => {
      e.preventDefault();
      const cur = document.getElementById('cp-cur-pwd').value;
      const nw = document.getElementById('cp-new-pwd').value;
      const cnf = document.getElementById('cp-cnf-pwd').value;
      if (nw !== cnf) return toast('Konfirmasi kata sandi baru tidak cocok.', 'err');
      const btn = document.getElementById('cp-pwd-submit');
      btn.disabled = true;
      try {
        await cstApi('/auth/password', {
          method: 'PUT',
          body: JSON.stringify({ currentPassword: cur, newPassword: nw })
        });
        e.target.reset();
        toast('Kata sandi berhasil diperbarui.', 'ok');
      } catch (err) {
        toast(err.message, 'err');
      } finally {
        btn.disabled = false;
      }
    });
  }

  window.renderServoraCustomer = async function () {
    const u = getUser();
    if (!getToken() || !u) {
      location.href = '/login';
      return;
    }
    if (u.role !== 'CUSTOMER') {
      location.href = '/admin/dashboard';
      return;
    }

    // Dukung deep-link hash seperti /customer/dashboard#booking
    const hash = (location.hash || '').replace('#', '').toLowerCase();
    if (MENU.some(m => m.id === hash)) S.tab = hash;
    else S.tab = 'dashboard';

    S.lastBookedOrder = null;
    renderShell();
    await loadAllData();
  };
})();
