let currentSlideIndex = 0;
let testimonialAutoplayTimer = null;

let leafletMap = null;
let markersLayer = null;
let userMarker = null;
let isSatelliteMode = true;
let satelliteTileLayer = null;
let streetTileLayer = null;

let recommendedServiceCache = {
  name: 'Pendampingan Konfirmasi KKPR',
  price: 'Rp750.000',
  desc: 'Dokumen dan pengajuan OSS mengikuti ketentuan.'
};

const regionCenters = {
  diy:         { lat: -7.8450, lng: 110.3800, zoom: 10 },
  sleman:      { lat: -7.7150, lng: 110.3850, zoom: 12 },
  kota:        { lat: -7.7956, lng: 110.3695, zoom: 13 },
  bantul:      { lat: -7.8880, lng: 110.3350, zoom: 12 },
  kulonprogo:  { lat: -7.8585, lng: 110.1585, zoom: 12 },
  gunungkidul: { lat: -7.9650, lng: 110.6020, zoom: 11 },
};

// =========================================================================
// 1. PETA CITRA SATELIT INTERAKTIF (GOOGLE EARTH VIEW) & DETEKSI GPS
// =========================================================================
function initSatelliteMap() {
  const mapEl = document.getElementById('satelliteMap');
  if (!mapEl || typeof L === 'undefined') return;

  leafletMap = L.map('satelliteMap', {
    center: [-7.8450, 110.3800],
    zoom: 10,
    zoomControl: true,
    attributionControl: false
  });

  // Citra Satelit Resolusi Tinggi (Esri World Imagery)
  satelliteTileLayer = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    { maxZoom: 19 }
  ).addTo(leafletMap);

  // Label Batas Administrasi & Nama Wilayah di atas Satelit
  L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
    { maxZoom: 19 }
  ).addTo(leafletMap);

  // Layer Peta Jalan Standar untuk tombol toggle
  streetTileLayer = L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    { maxZoom: 19 }
  );

  markersLayer = L.layerGroup().addTo(leafletMap);

  // Klik di mana saja pada citra satelit untuk mengambil koordinat lahan
  leafletMap.on('click', (e) => {
    const lat = e.latlng.lat.toFixed(5);
    const lng = e.latlng.lng.toFixed(5);
    document.getElementById('locationInput').value = `${lat}, ${lng}`;
    placeCustomPinFromCoords(parseFloat(lat), parseFloat(lng), `Titik Pilihan Peta (${lat}, ${lng})`);
  });

  renderMapPins('diy');
}

function toggleMapLayer() {
  if (!leafletMap) return;
  const btn = document.getElementById('btnLayerToggle');
  if (isSatelliteMode) {
    leafletMap.removeLayer(satelliteTileLayer);
    streetTileLayer.addTo(leafletMap);
    btn.textContent = '🗺️ Mode: Peta Jalan';
  } else {
    leafletMap.removeLayer(streetTileLayer);
    satelliteTileLayer.addTo(leafletMap);
    btn.textContent = '🛰️ Mode: Citra Satelit';
  }
  isSatelliteMode = !isSatelliteMode;
}

function createColoredPinIcon(colorHex) {
  return L.divIcon({
    className: 'custom-div-icon',
    html: `
      <svg style="width:30px;height:38px;filter:drop-shadow(0 3px 4px rgba(0,0,0,0.5));" viewBox="0 0 32 40" fill="none">
        <path d="M16 1C8.268 1 2 7.268 2 15C2 25.5 16 39 16 39C16 39 30 25.5 30 15C30 7.268 23.732 1 16 1Z" fill="${colorHex}" stroke="white" stroke-width="2.5"/>
        <circle cx="16" cy="14.5" r="5" fill="white"/>
      </svg>
    `,
    iconSize: [30, 38],
    iconAnchor: [15, 38],
    popupAnchor: [0, -34]
  });
}

function renderMapPins(filterRegion = 'diy') {
  if (!markersLayer) return;
  markersLayer.clearLayers();

  mapPinsData.forEach((pin) => {
    if (filterRegion !== 'diy' && pin.region !== filterRegion) return;

    const marker = L.marker([pin.lat, pin.lng], {
      icon: createColoredPinIcon(pin.color)
    });

    const badgeBg = pin.status === 'Sesuai' ? '#DCFCE7;color:#15803D' :
                    pin.status === 'Bersyarat' ? '#FEF3C7;color:#B45309' : '#FEE2E2;color:#B91C1C';

    marker.bindPopup(`
      <div style="font-family:'Plus Jakarta Sans',sans-serif;min-width:175px;">
        <span style="display:inline-block;padding:2px 8px;border-radius:99px;font-size:10px;font-weight:800;background:${badgeBg};">
          ${pin.status}
        </span>
        <p style="font-weight:800;color:#2E3A55;font-size:13px;margin:6px 0 2px;">${pin.title}</p>
        <p style="font-size:11px;color:#475569;margin:0;">${pin.zone}</p>
      </div>
    `);

    marker.addTo(markersLayer);
  });
}

function handleRegionChange(region) {
  renderMapPins(region);
  const target = regionCenters[region] || regionCenters.diy;
  if (leafletMap) {
    leafletMap.flyTo([target.lat, target.lng], target.zoom, { duration: 1.2 });
  }
}

function placeCustomPinFromCoords(lat, lng, label) {
  if (!leafletMap) return;
  if (userMarker) {
    leafletMap.removeLayer(userMarker);
  }
  userMarker = L.marker([lat, lng], {
    icon: createColoredPinIcon('#2E3A55')
  }).addTo(leafletMap);

  userMarker.bindPopup(`
    <div style="font-family:'Plus Jakarta Sans',sans-serif;">
      <strong style="color:#2E3A55;font-size:12px;">📍 ${label}</strong><br/>
      <span style="font-size:11px;color:#1DB954;font-weight:700;">Siap dianalisis zonasi RDTR</span>
    </div>
  `).openPopup();

  leafletMap.flyTo([lat, lng], 16, { duration: 1.4 });
}

function detectUserGPS() {
  if (!navigator.geolocation) {
    showToast('Browser tidak mendukung GPS. Masukkan koordinat manual, misal: -7.7829, 110.3670');
    return;
  }
  showToast('Mendeteksi koordinat GPS lokasi Anda...');
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude.toFixed(5);
      const lng = pos.coords.longitude.toFixed(5);
      document.getElementById('locationInput').value = `${lat}, ${lng}`;
      placeCustomPinFromCoords(parseFloat(lat), parseFloat(lng), `Lokasi GPS Anda (${lat}, ${lng})`);
      showToast(`Koordinat GPS ditemukan: ${lat}, ${lng}`);
    },
    () => {
      document.getElementById('locationInput').value = '-7.78290, 110.36705';
      placeCustomPinFromCoords(-7.7829, 110.36705, 'Sekitar Tugu Yogyakarta (-7.78290, 110.36705)');
      showToast('Menggunakan koordinat referensi Yogyakarta (-7.78290, 110.36705)');
    },
    { timeout: 6000 }
  );
}

function handleZoningCheck(event) {
  event.preventDefault();
  const locationVal = document.getElementById('locationInput').value.trim() || 'Jl. Kaliurang Km 7, Sleman, DIY';
  const businessVal = document.getElementById('businessTypeSelect').value || 'Perdagangan & Ritel (KBLI 47111 - Minimarket/Toko)';
  const regionSelect = document.getElementById('regionSelect');
  const regionText = regionSelect.options[regionSelect.selectedIndex].text;

  const coordMatch = locationVal.match(/(-?\d+\.\d+)\s*,\s*(\d+\.\d+)/);
  if (coordMatch) {
    placeCustomPinFromCoords(parseFloat(coordMatch[1]), parseFloat(coordMatch[2]), locationVal);
  }

  document.getElementById('resRegion').textContent = regionText;
  document.getElementById('resLocation').textContent = locationVal;
  document.getElementById('resBusiness').textContent = businessVal;

  const badge = document.getElementById('resultBadge');
  const zoneEl = document.getElementById('resZone');
  const recEl = document.getElementById('resRecommendation');
  const notesEl = document.getElementById('resNotes');
  const iconWrapper = document.getElementById('resultIconWrapper');

  const lowerLoc = locationVal.toLowerCase();
  if (lowerLoc.includes('sawah') || lowerLoc.includes('karst') || lowerLoc.includes('lp2b')) {
    badge.textContent = 'TIDAK SESUAI (ZONA LINDUNG / LP2B)';
    badge.className = 'inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-red-100 text-red-600';
    iconWrapper.className = 'w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0';
    zoneEl.textContent = 'Zona Lahan Pertanian Pangan Berkelanjutan';
    zoneEl.className = 'font-semibold text-red-600 text-right';
    recEl.textContent = 'Rekomendasi Lokasi (Rp1.500.000)';
    notesEl.textContent = 'Lahan terindikasi berada pada zona dilindungi. Kami menyarankan layanan Rekomendasi Lokasi untuk mencarikan titik alternatif yang aman secara regulasi.';
    recommendedServiceCache = {
      name: 'Rekomendasi Lokasi',
      price: 'Rp1.500.000',
      desc: 'Pencarian & analisis titik alternatif lokasi usaha yang sesuai RDTR.'
    };
  } else if (businessVal.includes('Gudang') || businessVal.includes('Perhotelan') || lowerLoc.includes('ringroad')) {
    badge.textContent = 'BERSYARAT (PERLU KAJIAN TEKNIS)';
    badge.className = 'inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700';
    iconWrapper.className = 'w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0';
    zoneEl.textContent = 'Zona Campuran / Permukiman Kepadatan Sedang';
    zoneEl.className = 'font-semibold text-amber-600 text-right';
    recEl.textContent = 'Pendampingan Persetujuan KKPR (Rp3.500.000)';
    notesEl.textContent = 'Kegiatan usaha diperbolehkan secara bersyarat (KDB/KLB & Amdal Lalin). Diperlukan proses Persetujuan KKPR dengan pertimbangan teknis pertanahan.';
    recommendedServiceCache = {
      name: 'Pendampingan Persetujuan KKPR',
      price: 'Rp3.500.000',
      desc: 'Pendampingan Persetujuan KKPR mengikuti ketentuan tata ruang terbaru.'
    };
  } else {
    badge.textContent = 'SESUAI (RDTR TERINTEGRASI)';
    badge.className = 'inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#E8F8EE] text-[#1DB954]';
    iconWrapper.className = 'w-12 h-12 rounded-2xl bg-[#E8F8EE] text-[#1DB954] flex items-center justify-center shrink-0';
    zoneEl.textContent = 'Zona Perdagangan & Jasa (K-1)';
    zoneEl.className = 'font-semibold text-[#1DB954] text-right';
    recEl.textContent = 'Pendampingan Konfirmasi KKPR (Rp750.000)';
    notesEl.textContent = 'Lokasi berada pada kawasan yang mendukung kegiatan usaha Anda. Pengurusan dapat diproses cepat melalui mekanisme Konfirmasi KKPR di OSS RBA.';
    recommendedServiceCache = {
      name: 'Pendampingan Konfirmasi KKPR',
      price: 'Rp750.000',
      desc: 'Dokumen dan pengajuan OSS mengikuti ketentuan.'
    };
  }

  document.getElementById('zoningResultModal').classList.remove('hidden');
}

function proceedToRecommendedService() {
  const locVal = document.getElementById('locationInput').value.trim();
  closeModal('zoningResultModal');
  openOrderModal(recommendedServiceCache.name, recommendedServiceCache.price, recommendedServiceCache.desc);
  if (locVal) {
    document.getElementById('orderClientLocation').value = locVal;
  }
}

// =========================================================================
// 2. CAROUSEL TESTIMONI INTERAKTIF (GESER / SWIPE)
// =========================================================================
function getVisibleSlidesCount() {
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 640) return 2;
  return 1;
}

function renderTestimonials() {
  const track = document.getElementById('testimonialTrack');
  const dotsContainer = document.getElementById('testimonialDots');
  if (!track || !dotsContainer) return;

  track.innerHTML = testimonialsData.map((t) => `
    <article class="w-full sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)] shrink-0 glass-panel rounded-[18px] p-6 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between gap-2 mb-3">
          <div class="flex items-center text-amber-400 text-sm" aria-label="Rating 5 dari 5">
            &#9733;&#9733;&#9733;&#9733;&#9733;
          </div>
          <span class="text-[10px] font-medium bg-[#B9D3A8]/15 text-[#B9D3A8] px-2.5 py-0.5 rounded-full">
            ${t.service}
          </span>
        </div>
        <p class="text-xs sm:text-sm text-[#F1F5EC]/85 leading-relaxed italic">
          "${t.quote}"
        </p>
      </div>
      <div class="flex items-center gap-3 mt-5 pt-4 border-t border-white/10">
        <div class="w-11 h-11 rounded-full ${t.bg} text-white font-semibold text-sm flex items-center justify-center shrink-0 shadow-sm">
          ${t.initials}
        </div>
        <div>
          <h4 class="text-sm font-semibold text-[#F1F5EC]">${t.name}</h4>
          <p class="text-[11px] font-medium text-[#F1F5EC]/60">${t.role}</p>
        </div>
      </div>
    </article>
  `).join('');

  updateCarouselPosition();
}

function updateCarouselPosition() {
  const track = document.getElementById('testimonialTrack');
  const dotsContainer = document.getElementById('testimonialDots');
  if (!track || !dotsContainer) return;

  const visibleCount = getVisibleSlidesCount();
  const maxIndex = Math.max(0, testimonialsData.length - visibleCount);
  if (currentSlideIndex > maxIndex) currentSlideIndex = 0;
  if (currentSlideIndex < 0) currentSlideIndex = maxIndex;

  const cardEl = track.children[0];
  const gap = 20;
  const stepWidth = cardEl ? cardEl.offsetWidth + gap : 0;
  track.style.transform = `translateX(-${currentSlideIndex * stepWidth}px)`;

  dotsContainer.innerHTML = '';
  for (let i = 0; i <= maxIndex; i++) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Slide testimoni ${i + 1}`);
    dot.className = `h-2.5 rounded-full transition-all ${
      i === currentSlideIndex ? 'w-7 bg-[#B9D3A8]' : 'w-2.5 bg-white/25 hover:bg-white/40'
    }`;
    dot.onclick = () => {
      currentSlideIndex = i;
      updateCarouselPosition();
    };
    dotsContainer.appendChild(dot);
  }
}

function slideTestimonials(direction) {
  const visibleCount = getVisibleSlidesCount();
  const maxIndex = Math.max(0, testimonialsData.length - visibleCount);
  currentSlideIndex += direction;
  if (currentSlideIndex > maxIndex) currentSlideIndex = 0;
  if (currentSlideIndex < 0) currentSlideIndex = maxIndex;
  updateCarouselPosition();
}

function startTestimonialAutoplay() {
  pauseTestimonialAutoplay();
  testimonialAutoplayTimer = setInterval(() => {
    slideTestimonials(1);
  }, 4500);
}

function pauseTestimonialAutoplay() {
  if (testimonialAutoplayTimer) {
    clearInterval(testimonialAutoplayTimer);
    testimonialAutoplayTimer = null;
  }
}

function initTestimonialSwipe() {
  const viewport = document.getElementById('testimonialViewport');
  if (!viewport) return;
  let startX = 0;
  let isDragging = false;

  viewport.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    pauseTestimonialAutoplay();
  }, { passive: true });

  viewport.addEventListener('touchend', (e) => {
    const diffX = startX - e.changedTouches[0].clientX;
    if (Math.abs(diffX) > 40) slideTestimonials(diffX > 0 ? 1 : -1);
    startTestimonialAutoplay();
  });

  viewport.addEventListener('mousedown', (e) => {
    isDragging = true;
    startX = e.clientX;
  });

  viewport.addEventListener('mouseup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    const diffX = startX - e.clientX;
    if (Math.abs(diffX) > 40) slideTestimonials(diffX > 0 ? 1 : -1);
  });
}

// =========================================================================
// 3. MODAL PEMESANAN, LAPORAN SPASIAL, JANJI KONSULTASI & TOAST
// =========================================================================
function openOrderModal(serviceName, price, desc) {
  document.getElementById('orderServiceName').textContent = serviceName;
  document.getElementById('orderServicePrice').textContent = price;
  document.getElementById('orderServiceDesc').textContent = desc;

  const sessionRaw = localStorage.getItem('ruangpas_session');
  if (sessionRaw) {
    const user = JSON.parse(sessionRaw);
    document.getElementById('orderClientName').value = user.name || '';
    document.getElementById('orderClientPhone').value = user.phone || '';
  }

  document.getElementById('orderModal').classList.remove('hidden');
}

function submitOrderForm(event) {
  event.preventDefault();
  const service = document.getElementById('orderServiceName').textContent;
  const price = document.getElementById('orderServicePrice').textContent;
  const name = document.getElementById('orderClientName').value.trim();
  const location = document.getElementById('orderClientLocation').value.trim();

  closeModal('orderModal');
  showToast(`Pesanan "${service}" (${price}) atas nama ${name} berhasil dicatat!`);

  const waText = encodeURIComponent(
    `Halo RuangPas, saya ${name} ingin memesan layanan *${service}* (${price}) untuk lokasi usaha di: ${location}.`
  );
  window.open(`https://wa.me/6282136798036?text=${waText}`, '_blank', 'noopener');
}

function openSpatialReportModal() {
  document.getElementById('spatialReportModal').classList.remove('hidden');
}

function openAppointmentModal() {
  const sessionRaw = localStorage.getItem('ruangpas_session');
  if (sessionRaw) {
    const user = JSON.parse(sessionRaw);
    document.getElementById('aptName').value = user.name || '';
  }
  document.getElementById('appointmentModal').classList.remove('hidden');
}

function submitAppointmentForm(event) {
  event.preventDefault();
  const name = document.getElementById('aptName').value.trim();
  const date = document.getElementById('aptDate').value;
  const method = document.getElementById('aptMethod').value;
  const topic = document.getElementById('aptTopic').value.trim();

  closeModal('appointmentModal');
  showToast(`Jadwal konsultasi pada ${date} berhasil dibuat!`);

  const waText = encodeURIComponent(
    `Halo Pakar Tata Ruang RuangPas, saya *${name}* ingin menjadwalkan konsultasi pada tanggal *${date}* (${method}). Topik: ${topic}`
  );
  window.open(`https://wa.me/6282136798036?text=${waText}`, '_blank', 'noopener');
}

function closeModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.add('hidden');
}

function toggleMobileMenu() {
  const menu = document.getElementById('mobileMenu');
  if (menu) menu.classList.toggle('hidden');
}

function showToast(message) {
  const toast = document.getElementById('toastBanner');
  if (!toast) return;
  document.getElementById('toastMessage').textContent = message;
  toast.classList.remove('hidden');
  setTimeout(() => {
    toast.classList.add('hidden');
  }, 4500);
}

window.addEventListener('DOMContentLoaded', () => {
  initSatelliteMap();
  renderTestimonials();
  initTestimonialSwipe();
  startTestimonialAutoplay();
  updateAuthUI();
});

window.addEventListener('resize', () => {
  updateCarouselPosition();
  if (leafletMap) leafletMap.invalidateSize();
});