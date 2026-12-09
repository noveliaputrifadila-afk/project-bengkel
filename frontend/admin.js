/* ============================================================
   SERVORA — Dedicated Admin Dashboard Application
   Terhubung ke API Gateway (http://localhost:3000/api):
   - Customer & Vehicle Service (/api/customers, /api/auth/me, /api/auth/profile, /api/auth/password)
   - Service Management Service (/api/service-orders, /api/services/all, /api/services)
   - Notification Service (/api/notifications/admin)
   ============================================================ */

(function () {
  const ADM_API = '/api';
  const ADM_LOGO = '/assets/logo-transparent.png';

  const STATUS_META = {
    WAITING: { label: 'Menunggu', color: '#e59b38' },
    IN_PROGRESS: { label: 'Dikerjakan', color: '#4c758a' },
    COMPLETED: { label: 'Selesai', color: '#2b9370' },
    CANCELLED: { label: 'Dibatalkan', color: '#d46a52' }
  };

  const TRANSITIONS = {
    WAITING: ['IN_PROGRESS', 'CANCELLED'],
    IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
    COMPLETED: [],
    CANCELLED: []
  };

  const ADM_ICONS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-3.3 3.3-3-3 3.3-3.3Z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 16v-4m5 4V8m5 8v-6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/>',
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="3"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="m5 13 4 4L19 7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2Z"/><circle cx="12" cy="13" r="4"/>'
  };

  const ico = name =>
    `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ADM_ICONS[name] || ''}</svg>`;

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

  const fmtDateOnly = v => {
    if (!v) return '-';
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) return String(v);
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const getToken = () => localStorage.getItem('bk_token');
  const getUser = () => {
    try { return JSON.parse(localStorage.getItem('bk_user') || 'null'); }
    catch { return null; }
  };

  async function admApi(path, opt = {}) {
    const headers = { 'Content-Type': 'application/json', ...(opt.headers || {}) };
    if (getToken()) headers.Authorization = `Bearer ${getToken()}`;
    const r = await fetch(ADM_API + path, { ...opt, headers });
    const d = await r.json().catch(() => ({}));
    if (r.status === 401) {
      localStorage.clear();
      location.href = '/login';
      throw new Error(d.message || 'Sesi kedaluwarsa.');
    }
    if (!r.ok) throw new Error(d.message || d.error || `Request gagal (${r.status})`);
    return d;
  }

  const S = {
    tab: 'overview',
    collapsed: false,
    chartMode: 'daily',
    profile: null,
    orders: [],
    services: [],
    customers: [],
    notifications: [],
    bookingSearch: '',
    bookingStatus: 'ALL',
    bookingFrom: '',
    bookingTo: '',
    bookingSort: 'newest',
    customerSearch: '',
    notifFilter: 'ALL',
    reportPeriod: 'monthly'
  };

  const MENU = [
    { id: 'overview', label: 'Overview', icon: 'grid', title: 'Dashboard Overview', desc: 'Ringkasan operasional bengkel Servora secara aktual.' },
    { id: 'bookings', label: 'Manajemen Booking', icon: 'calendar', title: 'Manajemen Booking', desc: 'Kelola seluruh pesanan servis pelanggan dan pembaruan status.' },
    { id: 'services', label: 'Katalog Layanan', icon: 'wrench', title: 'Manajemen Katalog Layanan', desc: 'Atur daftar layanan, harga, estimasi durasi, dan status aktif.' },
    { id: 'customers', label: 'Data Pelanggan', icon: 'users', title: 'Manajemen Pelanggan', desc: 'Lihat daftar pelanggan terdaftar, kendaraan, dan riwayat booking.' },
    { id: 'notifications', label: 'Notifikasi', icon: 'bell', title: 'Notifikasi Operasional', desc: 'Pembaruan booking masuk dan perubahan status dari Notification Service.' },
    { id: 'reports', label: 'Laporan', icon: 'chart', title: 'Laporan & Rekapitulasi', desc: 'Rekap operasional booking berdasarkan periode, status, dan layanan.' },
    { id: 'settings', label: 'Pengaturan', icon: 'settings', title: 'Profil & Pengaturan Admin', desc: 'Kelola identitas akun admin dan keamanan password.' }
  ];

  function ensureOverlays() {
    if (!document.getElementById('adm-modal-root')) {
      const m = document.createElement('div');
      m.id = 'adm-modal-root';
      document.body.appendChild(m);
    }
    if (!document.getElementById('adm-toast-wrap')) {
      const t = document.createElement('div');
      t.id = 'adm-toast-wrap';
      t.className = 'adm-toast-wrap';
      document.body.appendChild(t);
    }
  }

  function toast(msg, type = 'ok') {
    ensureOverlays();
    const wrap = document.getElementById('adm-toast-wrap');
    const el = document.createElement('div');
    el.className = `adm-toast ${type}`;
    el.innerHTML = `${ico(type === 'ok' ? 'check' : 'bell')}<span>${esc(msg)}</span>`;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  function openModal(title, bodyHtml, footHtml = '') {
    ensureOverlays();
    const root = document.getElementById('adm-modal-root');
    root.innerHTML = `
      <div class="adm-modal-backdrop" id="adm-modal-backdrop" role="dialog" aria-modal="true">
        <div class="adm-modal">
          <div class="adm-modal-head">
            <h3>${esc(title)}</h3>
            <button type="button" class="adm-modal-close" id="adm-modal-close" aria-label="Tutup">✕</button>
          </div>
          <div class="adm-modal-body">${bodyHtml}</div>
          ${footHtml ? `<div class="adm-modal-foot">${footHtml}</div>` : ''}
        </div>
      </div>`;
    const close = () => { root.innerHTML = ''; };
    document.getElementById('adm-modal-close')?.addEventListener('click', close);
    document.getElementById('adm-modal-backdrop')?.addEventListener('click', e => {
      if (e.target.id === 'adm-modal-backdrop') close();
    });
  }

  function closeModal() {
    const root = document.getElementById('adm-modal-root');
    if (root) root.innerHTML = '';
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });

  function enrichMaps() {
    const customerMap = {};
    const vehicleMap = {};
    for (const c of S.customers) {
      customerMap[String(c.id)] = c;
      for (const v of c.vehicles || []) {
        vehicleMap[String(v.id)] = v;
      }
    }
    return { customerMap, vehicleMap };
  }

  function enrichOrder(o, customerMap, vehicleMap) {
    const cust = customerMap[String(o.customer_id)] || null;
    const veh = vehicleMap[String(o.vehicle_id)] || null;
    return {
      ...o,
      customerName: cust ? cust.name : `Pelanggan #${o.customer_id}`,
      customerEmail: cust ? cust.email : '-',
      customerPhone: cust && cust.phone ? cust.phone : '-',
      vehicleLabel: veh ? `${veh.plate_number} — ${veh.brand} ${veh.model || ''}`.trim() : `Kendaraan #${o.vehicle_id}`,
      plateNumber: veh ? veh.plate_number : '-'
    };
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

  async function saveAdminAvatar(avatarUrl) {
    const res = await admApi('/auth/avatar', {
      method: 'PUT',
      body: JSON.stringify({ avatarUrl })
    });
    const nextUrl = res.avatarUrl || null;
    if (S.profile) S.profile.avatarUrl = nextUrl;
    const stored = getUser() || {};
    localStorage.setItem('bk_user', JSON.stringify({ ...stored, avatarUrl: nextUrl }));
    toast(res.message || 'Foto profil admin diperbarui.', 'ok');
    renderShell();
  }

  function avatarHtml(avatarUrl, initials, cls = 'adm-avatar-img') {
    return avatarUrl ? `<img class="${cls}" src="${esc(avatarUrl)}" alt="Foto Profil">` : esc(initials);
  }

  async function loadAllData(showNotif = false) {
    try {
      const [meRes, ordRes, svcRes, custRes, notifRes] = await Promise.all([
        admApi('/auth/me'),
        admApi('/service-orders'),
        admApi('/services/all'),
        admApi('/customers'),
        admApi('/notifications/admin')
      ]);
      S.profile = meRes.user || getUser();
      if (S.profile) {
        const stored = getUser() || {};
        localStorage.setItem('bk_user', JSON.stringify({
          ...stored,
          name: S.profile.name,
          email: S.profile.email,
          avatarUrl: S.profile.avatarUrl ?? null
        }));
      }
      S.orders = ordRes.orders || [];
      S.services = svcRes.services || [];
      S.customers = custRes.customers || [];
      S.notifications = notifRes.notifications || [];
      renderShell();
      if (showNotif) toast('Data dashboard berhasil diperbarui.', 'ok');
    } catch (err) {
      toast(err.message, 'err');
    }
  }

  function renderShell() {
    const root = document.getElementById('app');
    const activeMenu = MENU.find(m => m.id === S.tab) || MENU[0];
    const unreadCount = S.notifications.filter(n => !n.is_read).length;
    const adminName = S.profile?.name || getUser()?.name || 'Admin Servora';
    const adminEmail = S.profile?.email || getUser()?.email || 'admin@servora.id';
    const avatarUrl = S.profile?.avatarUrl || getUser()?.avatarUrl || null;
    const initials = adminName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'AD';
    const topHeading = S.tab === 'overview' ? `Welcome ${adminName} !` : activeMenu.title;

    root.innerHTML = `
      <div class="adm-shell ${S.collapsed ? 'is-collapsed' : ''}" id="adm-shell">
        <div class="adm-overlay" id="adm-overlay"></div>
        <aside class="adm-sidebar" aria-label="Navigasi Admin">
          <div class="adm-side-profile">
            <div class="adm-profile-ring">
              <span class="adm-avatar">${avatarHtml(avatarUrl, initials)}</span>
              <button type="button" class="adm-avatar-edit" id="adm-avatar-trigger" title="Ganti Foto Profil" aria-label="Ganti Foto Profil">${ico('camera')}</button>
              <input type="file" id="adm-avatar-file" accept="image/png,image/jpeg,image/webp" hidden>
            </div>
            <div class="adm-side-user-info">
              <strong>${esc(adminName)}</strong>
              <small>${esc(adminEmail)}</small>
            </div>
            <span class="adm-brand-pill"><img src="${ADM_LOGO}" alt="">Servora Admin</span>
          </div>
          <nav class="adm-nav">
            ${MENU.map(m => `
              <button type="button" class="adm-nav-item ${S.tab === m.id ? 'active' : ''}" data-adm-tab="${m.id}" title="${esc(m.label)}">
                ${ico(m.icon)}
                <span class="adm-nav-label">${esc(m.label)}</span>
                ${m.id === 'notifications' && unreadCount > 0 ? `<span class="adm-nav-badge">${unreadCount}</span>` : ''}
              </button>`).join('')}
          </nav>
          <div class="adm-side-footer">
            <button type="button" class="adm-side-logout" id="adm-logout-btn">
              ${ico('logout')} <span>Keluar</span>
            </button>
          </div>
        </aside>

        <div class="adm-main">
          <header class="adm-topbar">
            <div class="adm-top-left">
              <button type="button" class="adm-icon-btn" id="adm-toggle-sidebar" title="Kecilkan / Perluas Sidebar" aria-label="Toggle Sidebar">${ico('menu')}</button>
              <div class="adm-page-title">
                <h1>${esc(topHeading)}</h1>
                <p>${esc(activeMenu.desc)}</p>
              </div>
            </div>
            <div class="adm-top-right">
              <form class="adm-top-search" id="adm-global-search-form">
                <input type="search" id="adm-global-search" placeholder="Cari booking / pelanggan..." value="${esc(S.bookingSearch)}">
                <button type="submit" aria-label="Cari">${ico('search')}</button>
              </form>
              <button type="button" class="adm-icon-btn" id="adm-top-notif" title="Notifikasi (${unreadCount} belum dibaca)">
                ${ico('bell')}
                ${unreadCount > 0 ? '<span class="dot-alert"></span>' : ''}
              </button>
              <button type="button" class="adm-icon-btn" id="adm-refresh-btn" title="Segarkan Data">${ico('refresh')}</button>
            </div>
          </header>

          <main class="adm-content" id="adm-content"></main>
        </div>
      </div>`;

    document.querySelectorAll('[data-adm-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.tab = btn.dataset.admTab;
        const shell = document.getElementById('adm-shell');
        shell?.classList.remove('mobile-open');
        renderShell();
      });
    });

    document.getElementById('adm-toggle-sidebar')?.addEventListener('click', () => {
      const shell = document.getElementById('adm-shell');
      if (window.innerWidth <= 820) {
        shell?.classList.toggle('mobile-open');
      } else {
        S.collapsed = !S.collapsed;
        shell?.classList.toggle('is-collapsed', S.collapsed);
      }
    });

    document.getElementById('adm-overlay')?.addEventListener('click', () => {
      document.getElementById('adm-shell')?.classList.remove('mobile-open');
    });

    document.getElementById('adm-global-search-form')?.addEventListener('submit', e => {
      e.preventDefault();
      S.bookingSearch = document.getElementById('adm-global-search')?.value.trim() || '';
      S.tab = 'bookings';
      renderShell();
    });

    document.getElementById('adm-top-notif')?.addEventListener('click', () => {
      S.tab = 'notifications';
      renderShell();
    });

    document.getElementById('adm-refresh-btn')?.addEventListener('click', () => loadAllData(true));
    document.getElementById('adm-avatar-trigger')?.addEventListener('click', () => {
      document.getElementById('adm-avatar-file')?.click();
    });
    document.getElementById('adm-avatar-file')?.addEventListener('change', async e => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      try {
        const dataUrl = await compressAvatarFile(file);
        await saveAdminAvatar(dataUrl);
      } catch (err) {
        toast(err.message, 'err');
      }
    });
    document.getElementById('adm-logout-btn')?.addEventListener('click', () => {
      localStorage.clear();
      location.href = '/login';
    });

    const content = document.getElementById('adm-content');
    if (S.tab === 'overview') renderOverview(content);
    else if (S.tab === 'bookings') renderBookings(content);
    else if (S.tab === 'services') renderServices(content);
    else if (S.tab === 'customers') renderCustomers(content);
    else if (S.tab === 'notifications') renderNotifications(content);
    else if (S.tab === 'reports') renderReports(content);
    else if (S.tab === 'settings') renderSettings(content);
  }

  /* ============================================================
     A. DASHBOARD OVERVIEW
     ============================================================ */
  function buildPeriodSeries(mode) {
    const now = new Date();
    const buckets = [];
    if (mode === 'daily') {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const label = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
        buckets.push({ key, label, count: 0 });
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
        const label = d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });
        buckets.push({ key, label, count: 0 });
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

  function renderDonut(counts, total) {
    const r = 48;
    const c = 2 * Math.PI * r;
    const keys = ['WAITING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];
    let offset = 0;
    const segs = keys.map(k => {
      const val = counts[k] || 0;
      const frac = total > 0 ? val / total : 0;
      const len = frac * c;
      const seg = `<circle cx="74" cy="74" r="${r}" fill="none" stroke="${STATUS_META[k].color}" stroke-width="34" stroke-dasharray="${len} ${c}" stroke-dashoffset="${-offset}" transform="rotate(-90 74 74)" />`;
      offset += len;
      return seg;
    }).join('');
    return `
      <svg class="adm-donut-svg" viewBox="0 0 148 148">
        <circle cx="74" cy="74" r="${r}" fill="none" stroke="#dce7f0" stroke-width="34" />
        ${segs}
        <circle cx="74" cy="74" r="24" fill="#ffffff" />
        <text x="74" y="79" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="16" font-weight="800" fill="#16303d">${total}</text>
      </svg>`;
  }

  function renderTrendSvg(series) {
    const w = 620, h = 195, padL = 34, padR = 22, padT = 34, padB = 30;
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
      <svg class="adm-trend-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Grafik tren booking">
        <defs>
          <linearGradient id="admTrendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2b9370" stop-opacity="0.24"/>
            <stop offset="100%" stop-color="#2b9370" stop-opacity="0.01"/>
          </linearGradient>
        </defs>
        ${yTicks.map(v => {
          const y = padT + plotH - (v / maxVal) * plotH;
          return `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#e7eff6" stroke-dasharray="3 3"/>
                  <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="#6c808e">${v}</text>`;
        }).join('')}
        <path d="${areaPath}" fill="url(#admTrendFill)"/>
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

  function renderOverview(container) {
    const counts = {
      WAITING: S.orders.filter(o => o.status === 'WAITING').length,
      IN_PROGRESS: S.orders.filter(o => o.status === 'IN_PROGRESS').length,
      COMPLETED: S.orders.filter(o => o.status === 'COMPLETED').length,
      CANCELLED: S.orders.filter(o => o.status === 'CANCELLED').length
    };
    const totalOrders = S.orders.length;
    const totalCustomers = S.customers.length;
    const totalVehicles = S.customers.reduce((acc, c) => acc + (c.vehicles || []).length, 0);

    const series = buildPeriodSeries(S.chartMode);
    const svcFreq = {};
    for (const o of S.orders) {
      const name = o.service_name || 'Lainnya';
      svcFreq[name] = (svcFreq[name] || 0) + 1;
    }
    const topServices = Object.entries(svcFreq).sort((a, b) => b[1] - a[1]).slice(0, 7);
    const maxSvc = Math.max(1, ...topServices.map(x => x[1]));

    const { customerMap, vehicleMap } = enrichMaps();
    const recent = S.orders.slice(0, 6).map(o => enrichOrder(o, customerMap, vehicleMap));

    container.innerHTML = `
      <section class="adm-overview-card">
        <div class="adm-overview-head">
          <h2>Over View</h2>
          <span>Ringkasan aktual bengkel • ${S.services.filter(s => s.is_active).length} layanan aktif</span>
        </div>
        <div class="adm-stats-grid">
          <article class="adm-stat-card tone-blue">
            <span class="adm-stat-ico blue">${ico('calendar')}</span>
            <div class="adm-stat-body">
              <div class="adm-stat-val">${totalOrders}</div>
              <span class="adm-stat-label">Total Booking</span>
            </div>
          </article>
          <article class="adm-stat-card tone-amber">
            <span class="adm-stat-ico amber">${ico('clock')}</span>
            <div class="adm-stat-body">
              <div class="adm-stat-val">${counts.WAITING}</div>
              <span class="adm-stat-label">Menunggu</span>
            </div>
          </article>
          <article class="adm-stat-card tone-green">
            <span class="adm-stat-ico green">${ico('check')}</span>
            <div class="adm-stat-body">
              <div class="adm-stat-val">${counts.COMPLETED}</div>
              <span class="adm-stat-label">Selesai</span>
            </div>
          </article>
          <article class="adm-stat-card tone-red">
            <span class="adm-stat-ico red">${ico('x')}</span>
            <div class="adm-stat-body">
              <div class="adm-stat-val">${counts.CANCELLED}</div>
              <span class="adm-stat-label">Dibatalkan</span>
            </div>
          </article>
        </div>
      </section>

      <section class="adm-bento-main">
        <div class="adm-bento-left">
          <div class="adm-bento-top-row">
            <article class="adm-mini-stat-card">
              <div class="adm-mini-head">
                <h3>Pelanggan &amp; Unit</h3>
                <button type="button" class="adm-mini-dots" id="ov-goto-cust" title="Lihat Data Pelanggan">⋮</button>
              </div>
              <span class="adm-stat-ico slate">${ico('users')}</span>
              <div>
                <div class="adm-mini-val">${totalCustomers}</div>
                <div class="adm-mini-sub">Total Pelanggan • ${totalVehicles} motor</div>
                <div class="adm-mini-sub" style="margin-top:4px;color:var(--adm-teal);font-weight:600">${counts.IN_PROGRESS} sedang dikerjakan</div>
              </div>
            </article>

            <div class="adm-card">
              <div class="adm-card-head">
                <div>
                  <h2>Distribusi Status</h2>
                  <p>Proporsi status pesanan saat ini.</p>
                </div>
              </div>
              <div class="adm-donut-row">
                ${renderDonut(counts, totalOrders)}
                <div class="adm-legend">
                  ${Object.keys(STATUS_META).map(k => {
                    const pct = totalOrders ? Math.round((counts[k] / totalOrders) * 100) : 0;
                    return `<div class="adm-legend-item">
                      <span class="adm-legend-left"><span class="adm-legend-swatch" style="background:${STATUS_META[k].color}"></span>${STATUS_META[k].label}</span>
                      <strong>${counts[k]} (${pct}%)</strong>
                    </div>`;
                  }).join('')}
                </div>
              </div>
            </div>
          </div>

          <div class="adm-card">
            <div class="adm-card-head">
              <div>
                <h2>Tren Aktivitas Booking</h2>
                <p>Data aktual dari tabel service_orders.</p>
              </div>
              <div class="adm-tabs">
                <button type="button" class="adm-tab ${S.chartMode === 'daily' ? 'active' : ''}" data-chart-mode="daily">7 Hari</button>
                <button type="button" class="adm-tab ${S.chartMode === 'monthly' ? 'active' : ''}" data-chart-mode="monthly">6 Bulan</button>
              </div>
            </div>
            <div class="adm-trend-wrap">${renderTrendSvg(series)}</div>
          </div>
        </div>

        <aside class="adm-card">
          <div class="adm-card-head">
            <div>
              <h2>Layanan Terpopuler</h2>
              <p>Berdasarkan riwayat booking.</p>
            </div>
            <button type="button" class="adm-btn adm-btn-outline adm-btn-xs" id="ov-goto-services">Katalog</button>
          </div>
          ${topServices.length ? `<div class="adm-rank-list">
            ${topServices.map(([name, cnt]) => `
              <div class="adm-rank-row">
                <span class="adm-rank-name" title="${esc(name)}">${esc(name)}</span>
                <div class="adm-rank-track"><div class="adm-rank-bar" style="width:${Math.round((cnt / maxSvc) * 100)}%"></div></div>
                <span class="adm-rank-count">${cnt}x</span>
              </div>`).join('')}
          </div>` : '<p class="empty">Belum ada data pemesanan layanan.</p>'}
        </aside>
      </section>

      <section class="adm-card">
        <div class="adm-card-head">
          <div>
            <h2>Aktivitas Booking Terbaru</h2>
            <p>6 pesanan terakhir yang masuk ke sistem.</p>
          </div>
          <button type="button" class="adm-btn adm-btn-outline adm-btn-xs" id="ov-goto-bookings">Lihat Semua</button>
        </div>
        ${recent.length ? `<div class="adm-table-wrap"><table class="adm-table">
          <thead><tr><th>Kode</th><th>Pelanggan</th><th>Layanan</th><th>Estimasi</th><th>Status</th><th></th></tr></thead>
          <tbody>
            ${recent.map(o => `<tr>
              <td class="adm-nowrap"><strong>${esc(o.order_code)}</strong><span class="adm-sub">${fmtDate(o.created_at)}</span></td>
              <td><strong>${esc(o.customerName)}</strong><span class="adm-sub">${esc(o.plateNumber)}</span></td>
              <td>${esc(o.service_name)}</td>
              <td class="adm-nowrap"><strong>${money(o.estimated_cost)}</strong></td>
              <td><span class="adm-pill ${esc(o.status)}">${esc(o.status)}</span></td>
              <td><button type="button" class="adm-btn adm-btn-outline adm-btn-xs" data-view-order="${o.id}">${ico('eye')} Detail</button></td>
            </tr>`).join('')}
          </tbody>
        </table></div>` : '<p class="empty">Belum ada aktivitas booking.</p>'}
      </section>`;

    document.querySelectorAll('[data-chart-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.chartMode = btn.dataset.chartMode;
        renderOverview(container);
      });
    });

    document.getElementById('ov-goto-cust')?.addEventListener('click', () => {
      S.tab = 'customers';
      renderShell();
    });

    document.getElementById('ov-goto-services')?.addEventListener('click', () => {
      S.tab = 'services';
      renderShell();
    });

    document.getElementById('ov-goto-bookings')?.addEventListener('click', () => {
      S.tab = 'bookings';
      renderShell();
    });

    container.querySelectorAll('[data-view-order]').forEach(btn => {
      btn.addEventListener('click', () => openBookingDetailModal(btn.dataset.viewOrder));
    });
  }

  /* ============================================================
     B. MANAJEMEN BOOKING
     ============================================================ */
  function getFilteredBookings() {
    const { customerMap, vehicleMap } = enrichMaps();
    let list = S.orders.map(o => enrichOrder(o, customerMap, vehicleMap));

    if (S.bookingStatus !== 'ALL') {
      list = list.filter(o => o.status === S.bookingStatus);
    }
    if (S.bookingSearch) {
      const q = S.bookingSearch.toLowerCase();
      list = list.filter(o =>
        String(o.order_code || '').toLowerCase().includes(q) ||
        String(o.customerName || '').toLowerCase().includes(q) ||
        String(o.customerPhone || '').toLowerCase().includes(q) ||
        String(o.vehicleLabel || '').toLowerCase().includes(q) ||
        String(o.service_name || '').toLowerCase().includes(q)
      );
    }
    if (S.bookingFrom) {
      const fromTs = new Date(S.bookingFrom + 'T00:00:00').getTime();
      list = list.filter(o => new Date(o.created_at).getTime() >= fromTs);
    }
    if (S.bookingTo) {
      const toTs = new Date(S.bookingTo + 'T23:59:59').getTime();
      list = list.filter(o => new Date(o.created_at).getTime() <= toTs);
    }

    if (S.bookingSort === 'oldest') {
      list.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    } else if (S.bookingSort === 'cost_desc') {
      list.sort((a, b) => Number(b.estimated_cost) - Number(a.estimated_cost));
    } else if (S.bookingSort === 'cost_asc') {
      list.sort((a, b) => Number(a.estimated_cost) - Number(b.estimated_cost));
    } else if (S.bookingSort === 'schedule') {
      list.sort((a, b) => new Date(a.scheduled_at || a.created_at) - new Date(b.scheduled_at || b.created_at));
    } else {
      list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
    return list;
  }

  function renderBookings(container) {
    const list = getFilteredBookings();
    container.innerHTML = `
      <section class="adm-card">
        <div class="adm-toolbar">
          <div class="adm-filters">
            <input type="search" class="adm-input" id="bk-search" style="min-width:230px" placeholder="Cari nama pelanggan / kode..." value="${esc(S.bookingSearch)}">
            <select class="adm-select" id="bk-status">
              <option value="ALL" ${S.bookingStatus === 'ALL' ? 'selected' : ''}>Semua Status</option>
              <option value="WAITING" ${S.bookingStatus === 'WAITING' ? 'selected' : ''}>WAITING (Menunggu)</option>
              <option value="IN_PROGRESS" ${S.bookingStatus === 'IN_PROGRESS' ? 'selected' : ''}>IN_PROGRESS (Dikerjakan)</option>
              <option value="COMPLETED" ${S.bookingStatus === 'COMPLETED' ? 'selected' : ''}>COMPLETED (Selesai)</option>
              <option value="CANCELLED" ${S.bookingStatus === 'CANCELLED' ? 'selected' : ''}>CANCELLED (Dibatalkan)</option>
            </select>
            <input type="date" class="adm-input" id="bk-from" title="Dari tanggal" value="${esc(S.bookingFrom)}">
            <input type="date" class="adm-input" id="bk-to" title="Sampai tanggal" value="${esc(S.bookingTo)}">
            <select class="adm-select" id="bk-sort">
              <option value="newest" ${S.bookingSort === 'newest' ? 'selected' : ''}>Urut: Terbaru</option>
              <option value="oldest" ${S.bookingSort === 'oldest' ? 'selected' : ''}>Urut: Terlama</option>
              <option value="schedule" ${S.bookingSort === 'schedule' ? 'selected' : ''}>Urut: Jadwal Terdekat</option>
              <option value="cost_desc" ${S.bookingSort === 'cost_desc' ? 'selected' : ''}>Urut: Estimasi Tertinggi</option>
              <option value="cost_asc" ${S.bookingSort === 'cost_asc' ? 'selected' : ''}>Urut: Estimasi Terendah</option>
            </select>
          </div>
          <span class="adm-sub">Menampilkan <strong>${list.length}</strong> dari ${S.orders.length} booking</span>
        </div>

        ${list.length ? `<div class="adm-table-wrap"><table class="adm-table">
          <thead>
            <tr>
              <th>Kode Booking</th>
              <th>Pelanggan</th>
              <th>Kendaraan</th>
              <th>Layanan & Keluhan</th>
              <th>Jadwal Booking</th>
              <th>Estimasi Biaya</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(o => {
              const nextOpts = TRANSITIONS[o.status] || [];
              return `<tr>
                <td class="adm-nowrap"><strong>${esc(o.order_code)}</strong><span class="adm-sub">${fmtDate(o.created_at)}</span></td>
                <td class="adm-nowrap"><strong>${esc(o.customerName)}</strong><span class="adm-sub">${esc(o.customerPhone)}</span></td>
                <td class="adm-nowrap">${esc(o.vehicleLabel)}</td>
                <td>
                  <strong>${esc(o.service_name)}</strong>
                  <span class="adm-sub">${esc(o.complaint ? (o.complaint.length > 42 ? o.complaint.slice(0, 42) + '…' : o.complaint) : 'Tanpa keluhan')}</span>
                </td>
                <td class="adm-nowrap">${fmtDate(o.scheduled_at)}</td>
                <td class="adm-nowrap"><strong>${money(o.estimated_cost)}</strong></td>
                <td class="adm-nowrap"><span class="adm-pill ${esc(o.status)}">${esc(o.status)}</span></td>
                <td class="adm-nowrap">
                  <div class="adm-actions">
                    <button type="button" class="adm-btn adm-btn-outline adm-btn-xs" data-view-order="${o.id}">${ico('eye')} Detail</button>
                    ${nextOpts.length ? `
                      <select class="adm-select" style="padding:6px 9px;font-size:12px" data-change-status="${o.id}">
                        <option value="">Ubah Status...</option>
                        ${nextOpts.map(st => `<option value="${st}">${st} (${STATUS_META[st].label})</option>`).join('')}
                      </select>` : '<span class="adm-sub">Final</span>'}
                  </div>
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table></div>` : '<p class="empty">Tidak ada booking yang cocok dengan filter pencarian.</p>'}
      </section>`;

    document.getElementById('bk-search')?.addEventListener('input', e => {
      S.bookingSearch = e.target.value;
      renderBookings(container);
    });
    document.getElementById('bk-status')?.addEventListener('change', e => {
      S.bookingStatus = e.target.value;
      renderBookings(container);
    });
    document.getElementById('bk-from')?.addEventListener('change', e => {
      S.bookingFrom = e.target.value;
      renderBookings(container);
    });
    document.getElementById('bk-to')?.addEventListener('change', e => {
      S.bookingTo = e.target.value;
      renderBookings(container);
    });
    document.getElementById('bk-sort')?.addEventListener('change', e => {
      S.bookingSort = e.target.value;
      renderBookings(container);
    });

    container.querySelectorAll('[data-view-order]').forEach(btn => {
      btn.addEventListener('click', () => openBookingDetailModal(btn.dataset.viewOrder));
    });

    container.querySelectorAll('[data-change-status]').forEach(sel => {
      sel.addEventListener('change', () => {
        if (!sel.value) return;
        const nextStatus = sel.value;
        const orderId = sel.dataset.changeStatus;
        sel.value = '';
        confirmStatusChangeModal(orderId, nextStatus);
      });
    });
  }

  function openBookingDetailModal(orderId) {
    const { customerMap, vehicleMap } = enrichMaps();
    const raw = S.orders.find(x => String(x.id) === String(orderId));
    if (!raw) return;
    const o = enrichOrder(raw, customerMap, vehicleMap);
    const nextOpts = TRANSITIONS[o.status] || [];

    const body = `
      <div class="adm-detail-grid">
        <div class="adm-detail-box"><span>Kode Booking</span><strong>${esc(o.order_code)}</strong></div>
        <div class="adm-detail-box"><span>Status Saat Ini</span><span class="adm-pill ${esc(o.status)}">${esc(o.status)} (${STATUS_META[o.status]?.label || ''})</span></div>
        <div class="adm-detail-box"><span>Nama Pelanggan</span><strong>${esc(o.customerName)}</strong></div>
        <div class="adm-detail-box"><span>Telepon / Email</span><strong>${esc(o.customerPhone)} • ${esc(o.customerEmail)}</strong></div>
        <div class="adm-detail-box"><span>Kendaraan</span><strong>${esc(o.vehicleLabel)}</strong></div>
        <div class="adm-detail-box"><span>Layanan Dipilih</span><strong>${esc(o.service_name)}</strong></div>
        <div class="adm-detail-box"><span>Jadwal Booking</span><strong>${fmtDate(o.scheduled_at)}</strong></div>
        <div class="adm-detail-box"><span>Estimasi Biaya</span><strong>${money(o.estimated_cost)}</strong></div>
        <div class="adm-detail-box full"><span>Keluhan Pelanggan</span><strong>${esc(o.complaint || 'Tidak ada catatan keluhan.')}</strong></div>
        <div class="adm-detail-box"><span>Dibuat Pada</span><strong>${fmtDate(o.created_at)}</strong></div>
        <div class="adm-detail-box"><span>Diperbarui Pada</span><strong>${fmtDate(o.updated_at)}</strong></div>
      </div>`;

    const foot = `
      ${nextOpts.map(st => `<button type="button" class="adm-btn ${st === 'CANCELLED' ? 'adm-btn-danger' : 'adm-btn-primary'}" data-modal-next="${st}">Ubah ke ${st}</button>`).join('')}
      <button type="button" class="adm-btn adm-btn-outline" id="adm-det-close">Tutup</button>`;

    openModal(`Detail Booking ${o.order_code}`, body, foot);
    document.getElementById('adm-det-close')?.addEventListener('click', closeModal);
    document.querySelectorAll('[data-modal-next]').forEach(btn => {
      btn.addEventListener('click', () => confirmStatusChangeModal(o.id, btn.dataset.modalNext));
    });
  }

  function confirmStatusChangeModal(orderId, nextStatus) {
    const raw = S.orders.find(x => String(x.id) === String(orderId));
    if (!raw) return;
    const body = `
      <p style="margin-bottom:14px">Anda akan mengubah status pesanan <strong>${esc(raw.order_code)}</strong>:</p>
      <div class="adm-detail-grid">
        <div class="adm-detail-box"><span>Status Sebelumnya</span><span class="adm-pill ${esc(raw.status)}">${esc(raw.status)}</span></div>
        <div class="adm-detail-box"><span>Status Baru</span><span class="adm-pill ${esc(nextStatus)}">${esc(nextStatus)} (${STATUS_META[nextStatus]?.label || ''})</span></div>
      </div>
      <p class="adm-sub" style="margin-top:14px">Perubahan akan tersimpan di database dan notifikasi otomatis akan dikirim ke pelanggan melalui RabbitMQ.</p>`;
    const foot = `
      <button type="button" class="adm-btn adm-btn-outline" id="adm-cfm-cancel">Batal</button>
      <button type="button" class="adm-btn ${nextStatus === 'CANCELLED' ? 'adm-btn-danger' : 'adm-btn-primary'}" id="adm-cfm-ok">Ya, Perbarui Status</button>`;

    openModal('Konfirmasi Perubahan Status', body, foot);
    document.getElementById('adm-cfm-cancel')?.addEventListener('click', closeModal);
    document.getElementById('adm-cfm-ok')?.addEventListener('click', async () => {
      const btn = document.getElementById('adm-cfm-ok');
      btn.disabled = true;
      try {
        await admApi(`/service-orders/${orderId}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status: nextStatus })
        });
        closeModal();
        toast(`Status ${raw.order_code} diperbarui menjadi ${nextStatus}.`, 'ok');
        await loadAllData();
      } catch (err) {
        toast(err.message, 'err');
        btn.disabled = false;
      }
    });
  }

  /* ============================================================
     C. MANAJEMEN KATALOG LAYANAN
     ============================================================ */
  function renderServices(container) {
    container.innerHTML = `
      <section class="adm-card">
        <div class="adm-card-head">
          <div>
            <h2>Daftar Layanan Bengkel (${S.services.length})</h2>
            <p>Perubahan nama, harga, durasi, dan status aktif otomatis tersinkron ke website publik dan booking pelanggan.</p>
          </div>
          <button type="button" class="adm-btn adm-btn-primary" id="adm-add-svc-btn">${ico('plus')} Tambah Layanan</button>
        </div>
        ${S.services.length ? `<div class="adm-table-wrap"><table class="adm-table">
          <thead>
            <tr>
              <th>Nama Layanan</th>
              <th>Deskripsi</th>
              <th>Harga</th>
              <th>Estimasi Durasi</th>
              <th>Dipakai</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${S.services.map(s => {
              const active = !!s.is_active;
              const used = Number(s.order_count || 0);
              return `<tr>
                <td class="adm-nowrap"><strong>${esc(s.name)}</strong></td>
                <td>${esc(s.description || '-')}</td>
                <td class="adm-nowrap"><strong>${money(s.base_price)}</strong></td>
                <td class="adm-nowrap">${Number(s.estimated_duration_minutes || 60)} menit</td>
                <td class="adm-nowrap">${used} booking</td>
                <td class="adm-nowrap"><span class="adm-pill ${active ? 'ACTIVE' : 'INACTIVE'}">${active ? 'Aktif' : 'Nonaktif'}</span></td>
                <td class="adm-nowrap">
                  <div class="adm-actions">
                    <button type="button" class="adm-btn adm-btn-outline adm-btn-xs" data-edit-svc="${s.id}">${ico('edit')} Edit</button>
                    <button type="button" class="adm-btn adm-btn-outline adm-btn-xs" data-toggle-svc="${s.id}">${active ? 'Nonaktifkan' : 'Aktifkan'}</button>
                    <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-del-svc="${s.id}" ${used > 0 ? 'title="Tidak dapat dihapus karena sudah digunakan pada riwayat booking"' : ''}>${ico('trash')}</button>
                  </div>
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table></div>` : '<p class="empty">Belum ada layanan di katalog.</p>'}
      </section>`;

    document.getElementById('adm-add-svc-btn')?.addEventListener('click', () => openServiceFormModal(null));
    container.querySelectorAll('[data-edit-svc]').forEach(btn => {
      btn.addEventListener('click', () => {
        const s = S.services.find(x => String(x.id) === btn.dataset.editSvc);
        if (s) openServiceFormModal(s);
      });
    });
    container.querySelectorAll('[data-toggle-svc]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const s = S.services.find(x => String(x.id) === btn.dataset.toggleSvc);
        if (!s) return;
        try {
          await admApi(`/services/${s.id}`, {
            method: 'PUT',
            body: JSON.stringify({
              name: s.name,
              description: s.description || '',
              basePrice: Number(s.base_price),
              estimatedDurationMinutes: Number(s.estimated_duration_minutes || 60),
              isActive: !s.is_active
            })
          });
          toast(`Layanan "${s.name}" ${s.is_active ? 'dinonaktifkan' : 'diaktifkan'}.`, 'ok');
          await loadAllData();
        } catch (err) {
          toast(err.message, 'err');
        }
      });
    });
    container.querySelectorAll('[data-del-svc]').forEach(btn => {
      btn.addEventListener('click', () => {
        const s = S.services.find(x => String(x.id) === btn.dataset.delSvc);
        if (!s) return;
        openModal('Hapus Layanan', `
          <p>Apakah Anda yakin ingin menghapus layanan <strong>${esc(s.name)}</strong>?</p>
          <p class="adm-sub" style="margin-top:8px">Jika layanan sudah pernah digunakan pada booking pelanggan, sistem akan menolak penghapusan demi menjaga integritas riwayat pesanan.</p>
        `, `
          <button type="button" class="adm-btn adm-btn-outline" id="del-svc-cancel">Batal</button>
          <button type="button" class="adm-btn adm-btn-danger" id="del-svc-ok">Hapus Layanan</button>
        `);
        document.getElementById('del-svc-cancel')?.addEventListener('click', closeModal);
        document.getElementById('del-svc-ok')?.addEventListener('click', async () => {
          try {
            await admApi(`/services/${s.id}`, { method: 'DELETE' });
            closeModal();
            toast('Layanan berhasil dihapus.', 'ok');
            await loadAllData();
          } catch (err) {
            toast(err.message, 'err');
            closeModal();
          }
        });
      });
    });
  }

  function openServiceFormModal(svc) {
    const isEdit = !!svc;
    const body = `
      <form id="adm-svc-form">
        <div class="form-group">
          <label for="sf-name">Nama Layanan</label>
          <input id="sf-name" required value="${esc(svc?.name || '')}" placeholder="Contoh: Servis CVT Matic">
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label for="sf-price">Harga (Rp)</label>
            <input id="sf-price" type="number" min="0" required value="${svc ? Number(svc.base_price) : ''}" placeholder="75000">
          </div>
          <div class="form-group">
            <label for="sf-dur">Estimasi Durasi (Menit)</label>
            <input id="sf-dur" type="number" min="5" required value="${svc ? Number(svc.estimated_duration_minutes || 60) : 60}">
          </div>
        </div>
        <div class="form-group">
          <label for="sf-desc">Deskripsi Layanan</label>
          <textarea id="sf-desc" placeholder="Jelaskan rincian pekerjaan layanan ini...">${esc(svc?.description || '')}</textarea>
        </div>
        <div class="form-group">
          <label for="sf-active">Status Katalog</label>
          <select id="sf-active">
            <option value="true" ${!svc || svc.is_active ? 'selected' : ''}>Aktif (Tampil di website publik & booking)</option>
            <option value="false" ${svc && !svc.is_active ? 'selected' : ''}>Nonaktif (Disembunyikan)</option>
          </select>
        </div>
        <div class="adm-modal-foot" style="padding-bottom:0">
          <button type="button" class="adm-btn adm-btn-outline" id="sf-cancel">Batal</button>
          <button type="submit" class="adm-btn adm-btn-primary">${ico('check')} ${isEdit ? 'Simpan Perubahan' : 'Tambah Layanan'}</button>
        </div>
      </form>`;

    openModal(isEdit ? `Edit Layanan: ${svc.name}` : 'Tambah Layanan Baru', body);
    document.getElementById('sf-cancel')?.addEventListener('click', closeModal);
    document.getElementById('adm-svc-form')?.addEventListener('submit', async e => {
      e.preventDefault();
      const payload = {
        name: document.getElementById('sf-name').value.trim(),
        description: document.getElementById('sf-desc').value.trim(),
        basePrice: Number(document.getElementById('sf-price').value),
        estimatedDurationMinutes: Number(document.getElementById('sf-dur').value),
        isActive: document.getElementById('sf-active').value === 'true'
      };
      try {
        if (isEdit) {
          await admApi(`/services/${svc.id}`, { method: 'PUT', body: JSON.stringify(payload) });
          toast('Layanan berhasil diperbarui.', 'ok');
        } else {
          await admApi('/services', { method: 'POST', body: JSON.stringify(payload) });
          toast('Layanan baru berhasil ditambahkan.', 'ok');
        }
        closeModal();
        await loadAllData();
      } catch (err) {
        toast(err.message, 'err');
      }
    });
  }

  /* ============================================================
     D. MANAJEMEN PELANGGAN
     ============================================================ */
  function renderCustomers(container) {
    const bookingCountMap = {};
    for (const o of S.orders) {
      const k = String(o.customer_id);
      bookingCountMap[k] = (bookingCountMap[k] || 0) + 1;
    }

    let list = S.customers;
    if (S.customerSearch) {
      const q = S.customerSearch.toLowerCase();
      list = list.filter(c =>
        String(c.name || '').toLowerCase().includes(q) ||
        String(c.email || '').toLowerCase().includes(q) ||
        String(c.phone || '').toLowerCase().includes(q)
      );
    }

    container.innerHTML = `
      <section class="adm-card">
        <div class="adm-toolbar">
          <div class="adm-filters">
            <input type="search" class="adm-input" id="cust-search" style="min-width:260px" placeholder="Cari nama, email, atau nomor telepon..." value="${esc(S.customerSearch)}">
            <span class="adm-sub">Total <strong>${list.length}</strong> pelanggan terdaftar</span>
          </div>
          <button type="button" class="adm-btn adm-btn-primary" id="adm-create-cust-btn">${ico('plus')} Buat Akun Pelanggan</button>
        </div>

        ${list.length ? `<div class="adm-table-wrap"><table class="adm-table">
          <thead>
            <tr>
              <th>Nama Pelanggan</th>
              <th>Email</th>
              <th>Nomor Telepon</th>
              <th>Tanggal Daftar</th>
              <th>Kendaraan</th>
              <th>Jumlah Booking</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(c => {
              const cInitials = String(c.name || 'PL').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'PL';
              const cAvatar = c.avatar_url || c.avatarUrl || null;
              return `<tr>
              <td class="adm-nowrap"><div class="adm-cust-cell"><span class="adm-cust-mini-avatar">${avatarHtml(cAvatar, cInitials, '')}</span><div><strong>${esc(c.name)}</strong><span class="adm-sub">ID #${c.id}</span></div></div></td>
              <td>${esc(c.email)}</td>
              <td class="adm-nowrap">${esc(c.phone || '-')}</td>
              <td class="adm-nowrap">${fmtDateOnly(c.created_at)}</td>
              <td class="adm-nowrap">${(c.vehicles || []).length} motor</td>
              <td class="adm-nowrap"><strong>${bookingCountMap[String(c.id)] || 0}</strong> booking</td>
              <td class="adm-nowrap"><button type="button" class="adm-btn adm-btn-outline adm-btn-xs" data-view-cust="${c.id}">${ico('eye')} Detail</button></td>
            </tr>`;
            }).join('')}
          </tbody>
        </table></div>` : '<p class="empty">Belum ada data pelanggan yang cocok.</p>'}
      </section>`;

    document.getElementById('cust-search')?.addEventListener('input', e => {
      S.customerSearch = e.target.value;
      renderCustomers(container);
    });

    document.getElementById('adm-create-cust-btn')?.addEventListener('click', () => openCreateCustomerModal());

    container.querySelectorAll('[data-view-cust]').forEach(btn => {
      btn.addEventListener('click', () => openCustomerDetailModal(btn.dataset.viewCust));
    });
  }

  function openCreateCustomerModal() {
    const pwdInput = (html, id) => (typeof window.pwdField === 'function' ? window.pwdField(html, id) : html);
    const body = `
      <div id="cc-err"></div>
      <form id="adm-create-cust-form">
        <div class="form-grid">
          <div class="form-group">
            <label for="cc-name">Nama Lengkap</label>
            <input id="cc-name" required placeholder="Contoh: Budi Santoso">
          </div>
          <div class="form-group">
            <label for="cc-phone">Nomor Telepon</label>
            <input id="cc-phone" type="tel" placeholder="08xxxxxxxxxx">
          </div>
        </div>
        <div class="form-group">
          <label for="cc-email">Email Pelanggan</label>
          <input id="cc-email" type="email" required placeholder="pelanggan@email.com">
        </div>
        <div class="form-group">
          <label for="cc-address">Alamat (Opsional)</label>
          <textarea id="cc-address" placeholder="Alamat domisili pelanggan..."></textarea>
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label for="cc-pwd">Password Awal</label>
            ${pwdInput('<input id="cc-pwd" type="password" minlength="8" required placeholder="Minimal 8 karakter">', 'cc-pwd')}
          </div>
          <div class="form-group">
            <label for="cc-confirm">Konfirmasi Password</label>
            ${pwdInput('<input id="cc-confirm" type="password" minlength="8" required placeholder="Ulangi password">', 'cc-confirm')}
          </div>
        </div>
        <p class="adm-sub" style="margin-bottom:4px">Pelanggan dapat langsung login menggunakan email dan password di atas, lalu mengganti password kapan saja di menu Profil Saya.</p>
        <div class="adm-modal-foot" style="padding-bottom:0">
          <button type="button" class="adm-btn adm-btn-outline" id="cc-cancel">Batal</button>
          <button type="submit" class="adm-btn adm-btn-primary" id="cc-submit">${ico('check')} Buat Akun Pelanggan</button>
        </div>
      </form>`;

    openModal('Buat Akun Pelanggan Baru', body);
    document.getElementById('cc-cancel')?.addEventListener('click', closeModal);
    document.getElementById('adm-create-cust-form')?.addEventListener('submit', async e => {
      e.preventDefault();
      const errEl = document.getElementById('cc-err');
      const name = document.getElementById('cc-name').value.trim();
      const email = document.getElementById('cc-email').value.trim().toLowerCase();
      const phone = document.getElementById('cc-phone').value.trim();
      const address = document.getElementById('cc-address').value.trim();
      const password = document.getElementById('cc-pwd').value;
      const confirm = document.getElementById('cc-confirm').value;

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        errEl.innerHTML = `<div class="notice">${ico('bell')}<span>Format email tidak valid. Contoh: pelanggan@email.com.</span></div>`;
        return;
      }
      if (password !== confirm) {
        errEl.innerHTML = `<div class="notice">${ico('bell')}<span>Konfirmasi password tidak cocok.</span></div>`;
        return;
      }

      const btn = document.getElementById('cc-submit');
      btn.disabled = true;
      errEl.innerHTML = '';
      try {
        await admApi('/customers', {
          method: 'POST',
          body: JSON.stringify({ name, email, phone, address, password })
        });
        closeModal();
        toast(`Akun pelanggan "${name}" berhasil dibuat.`, 'ok');
        await loadAllData();
      } catch (err) {
        errEl.innerHTML = `<div class="notice">${ico('bell')}<span>${esc(err.message)}</span></div>`;
        btn.disabled = false;
      }
    });
  }

  function openCustomerDetailModal(custId) {
    const c = S.customers.find(x => String(x.id) === String(custId));
    if (!c) return;
    const custOrders = S.orders.filter(o => String(o.customer_id) === String(c.id));
    const vehicles = c.vehicles || [];

    const body = `
      <div class="adm-detail-grid" style="margin-bottom:18px">
        <div class="adm-detail-box"><span>Nama Pelanggan</span><strong>${esc(c.name)}</strong></div>
        <div class="adm-detail-box"><span>Email</span><strong>${esc(c.email)}</strong></div>
        <div class="adm-detail-box"><span>Nomor Telepon</span><strong>${esc(c.phone || '-')}</strong></div>
        <div class="adm-detail-box"><span>Tanggal Pendaftaran</span><strong>${fmtDate(c.created_at)}</strong></div>
        <div class="adm-detail-box full"><span>Alamat</span><strong>${esc(c.address || '-')}</strong></div>
      </div>

      <h4 style="margin-bottom:10px">Kendaraan Terdaftar (${vehicles.length})</h4>
      ${vehicles.length ? `<div class="adm-table-wrap" style="margin-bottom:18px"><table class="adm-table">
        <thead><tr><th>No. Polisi</th><th>Merek</th><th>Model</th><th>Tahun</th></tr></thead>
        <tbody>${vehicles.map(v => `<tr>
          <td><strong>${esc(v.plate_number)}</strong></td>
          <td>${esc(v.brand)}</td>
          <td>${esc(v.model || '-')}</td>
          <td>${esc(v.production_year || '-')}</td>
        </tr>`).join('')}</tbody>
      </table></div>` : '<p class="empty" style="margin-bottom:18px">Belum ada kendaraan terdaftar.</p>'}

      <h4 style="margin-bottom:10px">Riwayat Aktivitas Booking (${custOrders.length})</h4>
      ${custOrders.length ? `<div class="adm-table-wrap"><table class="adm-table">
        <thead><tr><th>Kode</th><th>Layanan</th><th>Tanggal</th><th>Estimasi</th><th>Status</th></tr></thead>
        <tbody>${custOrders.map(o => `<tr>
          <td class="adm-nowrap"><strong>${esc(o.order_code)}</strong></td>
          <td>${esc(o.service_name)}</td>
          <td class="adm-nowrap">${fmtDate(o.created_at)}</td>
          <td class="adm-nowrap">${money(o.estimated_cost)}</td>
          <td><span class="adm-pill ${esc(o.status)}">${esc(o.status)}</span></td>
        </tr>`).join('')}</tbody>
      </table></div>` : '<p class="empty">Pelanggan ini belum memiliki riwayat booking.</p>'}`;

    openModal(`Detail Pelanggan: ${c.name}`, body, `<button type="button" class="adm-btn adm-btn-outline" id="cust-det-close">Tutup</button>`);
    document.getElementById('cust-det-close')?.addEventListener('click', closeModal);
  }

  /* ============================================================
     E. MANAJEMEN NOTIFIKASI
     ============================================================ */
  function renderNotifications(container) {
    const unread = S.notifications.filter(n => !n.is_read).length;
    const list = S.notifFilter === 'UNREAD'
      ? S.notifications.filter(n => !n.is_read)
      : S.notifications;

    container.innerHTML = `
      <section class="adm-card">
        <div class="adm-card-head">
          <div>
            <h2>Notifikasi Operasional (${unread} belum dibaca)</h2>
            <p>Diterima langsung dari Notification Service & RabbitMQ untuk setiap booking masuk dan perubahan status.</p>
          </div>
          <div class="adm-actions">
            <div class="adm-tabs">
              <button type="button" class="adm-tab ${S.notifFilter === 'ALL' ? 'active' : ''}" data-nf="ALL">Semua (${S.notifications.length})</button>
              <button type="button" class="adm-tab ${S.notifFilter === 'UNREAD' ? 'active' : ''}" data-nf="UNREAD">Belum Dibaca (${unread})</button>
            </div>
            <button type="button" class="adm-btn adm-btn-outline" id="adm-read-all-btn">${ico('check')} Tandai Semua Dibaca</button>
          </div>
        </div>

        ${list.length ? `<div class="adm-notif-list">
          ${list.map(n => `
            <div class="adm-notif-item ${n.is_read ? '' : 'unread'}">
              <span class="adm-notif-dot"></span>
              <div class="adm-notif-body">
                <strong>${esc(n.title)}</strong>
                <p>${esc(n.message)}</p>
                <span class="adm-sub">${fmtDate(n.created_at)} • Event: ${esc(n.event_type)}</span>
              </div>
              <div class="adm-actions">
                ${n.service_order_id ? `<button type="button" class="adm-btn adm-btn-outline adm-btn-xs" data-view-order="${n.service_order_id}">Lihat Booking</button>` : ''}
                ${n.is_read ? '<span class="adm-sub">Dibaca</span>' : `<button type="button" class="adm-btn adm-btn-primary adm-btn-xs" data-mark-read="${n.id}">Tandai Dibaca</button>`}
              </div>
            </div>`).join('')}
        </div>` : '<p class="empty">Tidak ada notifikasi pada kategori ini.</p>'}
      </section>`;

    container.querySelectorAll('[data-nf]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.notifFilter = btn.dataset.nf;
        renderNotifications(container);
      });
    });

    document.getElementById('adm-read-all-btn')?.addEventListener('click', async () => {
      try {
        await admApi('/notifications/admin/read-all', { method: 'PATCH' });
        toast('Semua notifikasi ditandai sudah dibaca.', 'ok');
        await loadAllData();
      } catch (err) {
        toast(err.message, 'err');
      }
    });

    container.querySelectorAll('[data-mark-read]').forEach(btn => {
      btn.addEventListener('click', async () => {
        try {
          await admApi(`/notifications/admin/${btn.dataset.markRead}/read`, { method: 'PATCH' });
          await loadAllData();
        } catch (err) {
          toast(err.message, 'err');
        }
      });
    });

    container.querySelectorAll('[data-view-order]').forEach(btn => {
      btn.addEventListener('click', () => openBookingDetailModal(btn.dataset.viewOrder));
    });
  }

  /* ============================================================
     F. LAPORAN & REKAPITULASI
     ============================================================ */
  function filterOrdersByPeriod(period) {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    if (period === 'daily') {
      return S.orders.filter(o => new Date(o.created_at).getTime() >= startOfToday);
    }
    if (period === 'weekly') {
      const weekAgo = startOfToday - 6 * 86400000;
      return S.orders.filter(o => new Date(o.created_at).getTime() >= weekAgo);
    }
    if (period === 'monthly') {
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
      return S.orders.filter(o => new Date(o.created_at).getTime() >= monthStart);
    }
    return S.orders;
  }

  function exportReportCsv(orders) {
    const { customerMap, vehicleMap } = enrichMaps();
    const rows = [
      ['Kode Booking', 'Tanggal Dibuat', 'Pelanggan', 'Telepon', 'Kendaraan', 'Layanan', 'Jadwal', 'Estimasi Biaya (IDR)', 'Status', 'Keluhan']
    ];
    for (const raw of orders) {
      const o = enrichOrder(raw, customerMap, vehicleMap);
      rows.push([
        o.order_code,
        fmtDate(o.created_at),
        o.customerName,
        o.customerPhone,
        o.vehicleLabel,
        o.service_name,
        fmtDate(o.scheduled_at),
        Number(o.estimated_cost || 0),
        o.status,
        String(o.complaint || '').replace(/\r?\n/g, ' ')
      ]);
    }
    const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-servora-${S.reportPeriod}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast('Laporan CSV berhasil diunduh.', 'ok');
  }

  function renderReports(container) {
    const filtered = filterOrdersByPeriod(S.reportPeriod);
    const { customerMap, vehicleMap } = enrichMaps();
    const enriched = filtered.map(o => enrichOrder(o, customerMap, vehicleMap));

    const totalEstimateAll = filtered.reduce((acc, o) => acc + Number(o.estimated_cost || 0), 0);
    const totalEstimateActiveDone = filtered
      .filter(o => o.status !== 'CANCELLED')
      .reduce((acc, o) => acc + Number(o.estimated_cost || 0), 0);
    const completedCount = filtered.filter(o => o.status === 'COMPLETED').length;
    const completionRate = filtered.length ? Math.round((completedCount / filtered.length) * 100) : 0;

    const statusCounts = {
      WAITING: filtered.filter(o => o.status === 'WAITING').length,
      IN_PROGRESS: filtered.filter(o => o.status === 'IN_PROGRESS').length,
      COMPLETED: completedCount,
      CANCELLED: filtered.filter(o => o.status === 'CANCELLED').length
    };

    const svcMap = {};
    for (const o of filtered) {
      const k = o.service_name || 'Lainnya';
      if (!svcMap[k]) svcMap[k] = { count: 0, estimate: 0 };
      svcMap[k].count++;
      svcMap[k].estimate += Number(o.estimated_cost || 0);
    }
    const topSvcs = Object.entries(svcMap).sort((a, b) => b[1].count - a[1].count);

    container.innerHTML = `
      <div class="adm-callout">
        ${ico('info')}
        <span><strong>Catatan Transparansi Laporan:</strong> Nilai rupiah di bawah merupakan <strong>estimasi nilai booking</strong> berdasarkan tarif layanan. Karena sistem pembayaran/kasir belum terintegrasi, angka ini tidak dihitung sebagai pendapatan lunas yang sudah diterima.</span>
      </div>

      <div class="adm-toolbar">
        <div class="adm-tabs">
          <button type="button" class="adm-tab ${S.reportPeriod === 'daily' ? 'active' : ''}" data-rep-period="daily">Harian (Hari Ini)</button>
          <button type="button" class="adm-tab ${S.reportPeriod === 'weekly' ? 'active' : ''}" data-rep-period="weekly">Mingguan (7 Hari)</button>
          <button type="button" class="adm-tab ${S.reportPeriod === 'monthly' ? 'active' : ''}" data-rep-period="monthly">Bulanan (Bulan Ini)</button>
          <button type="button" class="adm-tab ${S.reportPeriod === 'all' ? 'active' : ''}" data-rep-period="all">Semua Periode</button>
        </div>
        <button type="button" class="adm-btn adm-btn-primary" id="adm-export-csv">${ico('download')} Ekspor Laporan CSV</button>
      </div>

      <section class="adm-stats-grid cols-4">
        <article class="adm-stat-card">
          <div class="adm-stat-top"><span class="adm-stat-label">Jumlah Booking</span><span class="adm-stat-ico">${ico('calendar')}</span></div>
          <div class="adm-stat-val">${filtered.length}</div>
          <span class="adm-stat-sub">Pada periode terpilih</span>
        </article>
        <article class="adm-stat-card">
          <div class="adm-stat-top"><span class="adm-stat-label">Estimasi Nilai (Non-Batal)</span><span class="adm-stat-ico green">${ico('chart')}</span></div>
          <div class="adm-stat-val" style="font-size:23px">${money(totalEstimateActiveDone)}</div>
          <span class="adm-stat-sub">Bukan pendapatan lunas</span>
        </article>
        <article class="adm-stat-card">
          <div class="adm-stat-top"><span class="adm-stat-label">Total Estimasi Bruto</span><span class="adm-stat-ico slate">${ico('wrench')}</span></div>
          <div class="adm-stat-val" style="font-size:23px">${money(totalEstimateAll)}</div>
          <span class="adm-stat-sub">Termasuk yang dibatalkan</span>
        </article>
        <article class="adm-stat-card">
          <div class="adm-stat-top"><span class="adm-stat-label">Tingkat Penyelesaian</span><span class="adm-stat-ico">${ico('check')}</span></div>
          <div class="adm-stat-val">${completionRate}%</div>
          <span class="adm-stat-sub">${completedCount} dari ${filtered.length} selesai</span>
        </article>
      </section>

      <section class="adm-grid-equal">
        <div class="adm-card">
          <div class="adm-card-head"><div><h2>Rekap Berdasarkan Status</h2><p>Distribusi pesanan pada periode terpilih.</p></div></div>
          <div class="adm-table-wrap"><table class="adm-table">
            <thead><tr><th>Status</th><th>Jumlah</th><th>Persentase</th></tr></thead>
            <tbody>
              ${Object.keys(STATUS_META).map(k => {
                const cnt = statusCounts[k];
                const pct = filtered.length ? Math.round((cnt / filtered.length) * 100) : 0;
                return `<tr>
                  <td><span class="adm-pill ${k}">${k} (${STATUS_META[k].label})</span></td>
                  <td><strong>${cnt}</strong></td>
                  <td>${pct}%</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table></div>
        </div>

        <div class="adm-card">
          <div class="adm-card-head"><div><h2>Layanan Paling Sering Dipesan</h2><p>Jumlah pesanan dan estimasi nilai per layanan.</p></div></div>
          ${topSvcs.length ? `<div class="adm-table-wrap"><table class="adm-table">
            <thead><tr><th>Layanan</th><th>Jumlah</th><th>Total Estimasi</th></tr></thead>
            <tbody>${topSvcs.map(([name, info]) => `<tr>
              <td><strong>${esc(name)}</strong></td>
              <td>${info.count} booking</td>
              <td><strong>${money(info.estimate)}</strong></td>
            </tr>`).join('')}</tbody>
          </table></div>` : '<p class="empty">Belum ada data pada periode ini.</p>'}
        </div>
      </section>

      <section class="adm-card">
        <div class="adm-card-head"><div><h2>Riwayat Booking Periode Terpilih</h2><p>Daftar transaksi booking aktual sesuai filter periode.</p></div></div>
        ${enriched.length ? `<div class="adm-table-wrap"><table class="adm-table">
          <thead><tr><th>Tanggal</th><th>Kode</th><th>Pelanggan</th><th>Kendaraan</th><th>Layanan</th><th>Estimasi</th><th>Status</th></tr></thead>
          <tbody>
            ${enriched.map(o => `<tr>
              <td class="adm-nowrap">${fmtDate(o.created_at)}</td>
              <td class="adm-nowrap"><strong>${esc(o.order_code)}</strong></td>
              <td>${esc(o.customerName)}</td>
              <td class="adm-nowrap">${esc(o.plateNumber)}</td>
              <td>${esc(o.service_name)}</td>
              <td class="adm-nowrap"><strong>${money(o.estimated_cost)}</strong></td>
              <td><span class="adm-pill ${esc(o.status)}">${esc(o.status)}</span></td>
            </tr>`).join('')}
          </tbody>
        </table></div>` : '<p class="empty">Tidak ada booking pada periode ini.</p>'}
      </section>`;

    container.querySelectorAll('[data-rep-period]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.reportPeriod = btn.dataset.repPeriod;
        renderReports(container);
      });
    });

    document.getElementById('adm-export-csv')?.addEventListener('click', () => exportReportCsv(filtered));
  }

  /* ============================================================
     G. PROFIL & PENGATURAN ADMIN
     ============================================================ */
  function renderSettings(container) {
    const p = S.profile || getUser() || {};
    const adminName = p.name || 'Admin Servora';
    const avatarUrl = p.avatarUrl || null;
    const initials = adminName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'AD';

    container.innerHTML = `
      <section class="adm-grid-equal">
        <div class="adm-card">
          <div class="adm-card-head">
            <div>
              <h2>Informasi Profil Admin</h2>
              <p>Data aktual dari layanan autentikasi Customer & Vehicle Service.</p>
            </div>
          </div>
          <div class="adm-avatar-card-row">
            <div class="adm-avatar-preview">${avatarHtml(avatarUrl, initials, '')}</div>
            <div class="adm-avatar-meta">
              <strong>Foto Profil Admin</strong>
              <small>Format PNG, JPG, atau WEBP. Otomatis dipotong bulat rapi.</small>
            </div>
            <div class="adm-avatar-btns">
              <button type="button" class="adm-btn adm-btn-outline adm-btn-xs" id="adm-set-avatar-pick">${ico('camera')} ${avatarUrl ? 'Ganti Foto' : 'Upload Foto'}</button>
              ${avatarUrl ? `<button type="button" class="adm-btn adm-btn-danger adm-btn-xs" id="adm-set-avatar-del">${ico('trash')} Hapus</button>` : ''}
            </div>
          </div>
          <div class="adm-detail-grid" style="margin-bottom:20px">
            <div class="adm-detail-box"><span>Email Admin</span><strong>${esc(p.email || '-')}</strong></div>
            <div class="adm-detail-box"><span>Hak Akses</span><strong>${esc(p.role || 'ADMIN')}</strong></div>
            <div class="adm-detail-box full"><span>Terdaftar Sejak</span><strong>${fmtDate(p.createdAt)}</strong></div>
          </div>
          <form id="adm-profile-form">
            <div class="form-group">
              <label for="adm-name-input">Nama Admin</label>
              <input id="adm-name-input" required value="${esc(p.name || 'Admin Servora')}" placeholder="Nama Admin">
            </div>
            <button type="submit" class="adm-btn adm-btn-primary">${ico('check')} Simpan Nama Admin</button>
          </form>
        </div>

        <div class="adm-card">
          <div class="adm-card-head">
            <div>
              <h2>Keamanan & Ubah Password</h2>
              <p>Password disimpan dalam bentuk hash aman (bcrypt) di database.</p>
            </div>
          </div>
          <form id="adm-pwd-form">
            <div class="form-group">
              <label for="adm-cur-pwd">Password Saat Ini</label>
              ${window.pwdField('<input id="adm-cur-pwd" type="password" required placeholder="Masukkan password saat ini">', 'adm-cur-pwd')}
            </div>
            <div class="form-group">
              <label for="adm-new-pwd">Password Baru</label>
              ${window.pwdField('<input id="adm-new-pwd" type="password" minlength="8" required placeholder="Minimal 8 karakter">', 'adm-new-pwd')}
            </div>
            <div class="form-group">
              <label for="adm-cnf-pwd">Konfirmasi Password Baru</label>
              ${window.pwdField('<input id="adm-cnf-pwd" type="password" minlength="8" required placeholder="Ulangi password baru">', 'adm-cnf-pwd')}
            </div>
            <div class="adm-actions" style="margin-top:16px">
              <button type="submit" class="adm-btn adm-btn-primary">${ico('check')} Perbarui Password</button>
            </div>
          </form>
        </div>
      </section>`;

    document.getElementById('adm-set-avatar-pick')?.addEventListener('click', () => {
      document.getElementById('adm-avatar-file')?.click();
    });

    document.getElementById('adm-set-avatar-del')?.addEventListener('click', async () => {
      try {
        await saveAdminAvatar(null);
      } catch (err) {
        toast(err.message, 'err');
      }
    });

    document.getElementById('adm-profile-form')?.addEventListener('submit', async e => {
      e.preventDefault();
      try {
        const name = document.getElementById('adm-name-input').value.trim();
        await admApi('/auth/profile', { method: 'PUT', body: JSON.stringify({ name }) });
        toast('Nama admin berhasil diperbarui.', 'ok');
        await loadAllData();
      } catch (err) {
        toast(err.message, 'err');
      }
    });

    document.getElementById('adm-pwd-form')?.addEventListener('submit', async e => {
      e.preventDefault();
      const cur = document.getElementById('adm-cur-pwd').value;
      const nw = document.getElementById('adm-new-pwd').value;
      const cnf = document.getElementById('adm-cnf-pwd').value;
      if (nw !== cnf) return toast('Konfirmasi password baru tidak sama.', 'err');
      try {
        await admApi('/auth/password', {
          method: 'PUT',
          body: JSON.stringify({ currentPassword: cur, newPassword: nw })
        });
        e.target.reset();
        toast('Password admin berhasil diperbarui.', 'ok');
      } catch (err) {
        toast(err.message, 'err');
      }
    });
  }

  window.renderServoraAdmin = async function () {
    const u = getUser();
    if (!getToken() || !u) {
      location.href = '/login';
      return;
    }
    if (u.role !== 'ADMIN') {
      location.href = '/customer/dashboard';
      return;
    }
    renderShell();
    await loadAllData();
  };
})();
