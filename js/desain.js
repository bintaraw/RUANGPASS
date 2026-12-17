// =========================================================================
// Interaksi tambahan untuk tata letak desain baru
// =========================================================================

// Pencarian di navbar: isi kolom lokasi lalu gulir ke bagian Cek Lokasi
function handleNavSearch(event) {
  event.preventDefault();
  const desktop = document.getElementById('navSearchInput');
  const mobile = document.getElementById('navSearchInputMobile');
  const value = ((desktop && desktop.value) || (mobile && mobile.value) || '').trim();
  const locationInput = document.getElementById('locationInput');

  // Di halaman selain Cek Lokasi: pindah ke halaman cek-lokasi.html membawa kata kunci
  if (!locationInput) {
    window.location.href = 'cek-lokasi.html' + (value ? '?q=' + encodeURIComponent(value) : '');
    return;
  }
  if (value) locationInput.value = value;

  // Jika berupa koordinat "lat, lng", tampilkan pinnya di peta
  const match = value.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
  if (match && typeof placeCustomPinFromCoords === 'function') {
    placeCustomPinFromCoords(parseFloat(match[1]), parseFloat(match[2]), `Titik Pencarian (${value})`);
  }

  const section = document.getElementById('cek-lokasi');
  if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  if (locationInput) setTimeout(() => locationInput.focus({ preventScroll: true }), 600);
}

// Tombol panah kartu Layanan Populer
function slideServices(direction) {
  const track = document.getElementById('serviceTrack');
  if (!track) return;
  const card = track.querySelector('.service-card');
  const step = card ? card.offsetWidth + 16 : track.clientWidth;
  const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
  const atStart = track.scrollLeft <= 4;
  if (direction > 0 && atEnd) track.scrollTo({ left: 0 });
  else if (direction < 0 && atStart) track.scrollTo({ left: track.scrollWidth });
  else track.scrollBy({ left: direction * step });
}


// Saat membuka cek-lokasi.html?q=..., isi otomatis kolom lokasi
window.addEventListener('load', () => {
  const locationInput = document.getElementById('locationInput');
  if (!locationInput) return;
  const q = new URLSearchParams(window.location.search).get('q');
  if (!q) return;
  locationInput.value = q;
  const match = q.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
  if (match && typeof placeCustomPinFromCoords === 'function') {
    placeCustomPinFromCoords(parseFloat(match[1]), parseFloat(match[2]), 'Titik Pencarian (' + q + ')');
  }
});
