/* =====================================================================
   RUANGPAS - Registrasi PWA, Prompt Instalasi Android, & Navigasi Bawah
   ===================================================================== */

(function () {
  let deferredPrompt = null;

  // 1. Daftarkan Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Service worker memerlukan HTTPS atau localhost
      });
    });
  }

  // 2. Tangkap event instalasi Android Chrome (beforeinstallprompt)
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const banner = document.getElementById('rpInstallBanner');
    if (banner && !sessionStorage.getItem('rp_install_dismissed')) {
      banner.classList.remove('rp-hidden');
    }
  });

  function mountMobileUI() {
    // Banner Instal Aplikasi Android
    if (!document.getElementById('rpInstallBanner')) {
      const banner = document.createElement('div');
      banner.id = 'rpInstallBanner';
      banner.className = 'rp-install-banner rp-hidden';
      banner.innerHTML = `
        <div style="display:flex;align-items:center;gap:0.6rem;min-width:0;">
          <img src="icons/icon-192.png" alt="RuangPas App" style="width:36px;height:36px;border-radius:10px;object-fit:cover;" />
          <div style="min-width:0;">
            <div style="font-size:12.5px;font-weight:700;line-height:1.2;">Pasang Aplikasi RuangPas</div>
            <div style="font-size:10.5px;opacity:0.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Akses cepat cek lokasi &amp; KKPR di Android</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:0.4rem;">
          <button type="button" id="rpInstallBtn" class="rp-install-btn">Instal</button>
          <button type="button" id="rpInstallDismiss" class="rp-install-dismiss" aria-label="Tutup">&times;</button>
        </div>
      `;
      document.body.appendChild(banner);

      document.getElementById('rpInstallBtn').addEventListener('click', async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        deferredPrompt = null;
        banner.classList.add('rp-hidden');
      });

      document.getElementById('rpInstallDismiss').addEventListener('click', () => {
        sessionStorage.setItem('rp_install_dismissed', '1');
        banner.classList.add('rp-hidden');
      });
    }

    // Navigasi Bawah Khusus Layar Android / Mobile
    if (!document.getElementById('rpAndroidBottomNav')) {
      const page = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
      const nav = document.createElement('nav');
      nav.id = 'rpAndroidBottomNav';
      nav.className = 'rp-android-bottom-nav';
      nav.setAttribute('aria-label', 'Navigasi Aplikasi Mobile');

      const items = [
        {
          href: 'index.html',
          label: 'Beranda',
          active: page === '' || page === 'index.html',
          icon: '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1v-9.5z"/></svg>'
        },
        {
          href: 'cek-lokasi.html',
          label: 'Cek Lokasi',
          active: page === 'cek-lokasi.html',
          icon: '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21s-7-7.75-7-12a7 7 0 1114 0c0 4.25-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>'
        },
        {
          href: 'layanan.html',
          label: 'Layanan',
          active: page === 'layanan.html',
          icon: '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path stroke-linecap="round" d="M7 9h10M7 13h6"/></svg>'
        },
        {
          href: 'dasbor.html',
          label: 'Dasbor',
          active: page === 'dasbor.html',
          icon: '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 13h6V4H4v9zm10 7h6V11h-6v9zM4 20h6v-5H4v5zm10-9h6V4h-6v7z"/></svg>'
        },
        {
          href: 'kontak.html',
          label: 'Kontak',
          active: page === 'kontak.html',
          icon: '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 15a4 4 0 01-4 4H7l-4 3V7a4 4 0 014-4h10a4 4 0 014 4v8z"/></svg>'
        }
      ];

      nav.innerHTML = items
        .map(
          (it) =>
            `<a href="${it.href}" class="rp-bnav-item ${it.active ? 'active' : ''}">${it.icon}<span>${it.label}</span></a>`
        )
        .join('');

      document.body.appendChild(nav);
    }
  }

  document.addEventListener('DOMContentLoaded', mountMobileUI);
})();
