function openAuthModal(tab = 'login') {
  switchAuthTab(tab);
  const modal = document.getElementById('authModal');
  if (modal) modal.classList.remove('hidden');
}

function switchAuthTab(tab) {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const forgotForm = document.getElementById('forgotForm');
  const authTabs = document.getElementById('authTabs');
  const title = document.getElementById('authModalTitle');
  const tabLoginBtn = document.getElementById('tabLoginBtn');
  const tabRegisterBtn = document.getElementById('tabRegisterBtn');

  loginForm.classList.add('hidden');
  registerForm.classList.add('hidden');
  forgotForm.classList.add('hidden');

  if (tab === 'login') {
    authTabs.classList.remove('hidden');
    loginForm.classList.remove('hidden');
    title.textContent = 'Masuk Akun RuangPas';
    tabLoginBtn.className = 'py-2 rounded-xl bg-white text-[#2E3A55] shadow-sm transition-all';
    tabRegisterBtn.className = 'py-2 rounded-xl text-slate-500 hover:text-[#2E3A55] transition-all';
  } else if (tab === 'register') {
    authTabs.classList.remove('hidden');
    registerForm.classList.remove('hidden');
    title.textContent = 'Buat Akun Klien Baru';
    tabRegisterBtn.className = 'py-2 rounded-xl bg-white text-[#2E3A55] shadow-sm transition-all';
    tabLoginBtn.className = 'py-2 rounded-xl text-slate-500 hover:text-[#2E3A55] transition-all';
  } else if (tab === 'forgot') {
    authTabs.classList.add('hidden');
    forgotForm.classList.remove('hidden');
    title.textContent = 'Atur Ulang Kata Sandi';
  }
}

function togglePasswordVisibility(inputId) {
  const input = document.getElementById(inputId);
  input.type = input.type === 'password' ? 'text' : 'password';
}

function fillDemoAccount() {
  document.getElementById('loginIdentifier').value = 'budi@jogjaberkah.co.id';
  document.getElementById('loginPassword').value = 'ruangpas2026';
  showToast('Akun demo terisi! Silakan klik tombol Masuk ke Dasbor Klien.');
}

function handleLoginSubmit(event) {
  event.preventDefault();
  const identifier = document.getElementById('loginIdentifier').value.trim();
  const savedUserRaw = localStorage.getItem('ruangpas_user');
  let userObj = savedUserRaw ? JSON.parse(savedUserRaw) : null;

  if (!userObj || (userObj.email !== identifier && userObj.phone !== identifier)) {
    const displayName = identifier.includes('@')
      ? identifier.split('@')[0].replace(/[._]/g, ' ')
      : 'Budi Santoso';
    userObj = {
      name: displayName.charAt(0).toUpperCase() + displayName.slice(1),
      email: identifier,
      phone: '081234567890',
      company: 'CV Jogja Berkah Sejahtera',
      nib: '9120304857123'
    };
  }

  localStorage.setItem('ruangpas_session', JSON.stringify(userObj));
  updateAuthUI();
  closeModal('authModal');
  showToast(`Selamat datang kembali, ${userObj.name}!`);
  openClientDashboard();
}

function handleRegisterSubmit(event) {
  event.preventDefault();
  const name = document.getElementById('regName').value.trim();
  const phone = document.getElementById('regPhone').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const company = document.getElementById('regCompany').value.trim() || 'Usaha Perseorangan';
  const nib = document.getElementById('regNib').value.trim() || 'Belum Terdaftar (Bantu Urus OSS)';
  const pass = document.getElementById('regPassword').value;
  const confirmPass = document.getElementById('regPasswordConfirm').value;

  if (pass !== confirmPass) {
    showToast('Konfirmasi kata sandi tidak cocok. Silakan periksa kembali.');
    return;
  }

  const newUser = { name, phone, email, company, nib };
  localStorage.setItem('ruangpas_user', JSON.stringify(newUser));
  localStorage.setItem('ruangpas_session', JSON.stringify(newUser));

  updateAuthUI();
  closeModal('authModal');
  showToast(`Akun berhasil dibuat! Selamat datang, ${name}.`);
  openClientDashboard();
}

function sendResetOtp() {
  const emailVal = document.getElementById('forgotEmail').value.trim();
  if (!emailVal) {
    showToast('Masukkan email atau nomor WhatsApp Anda terlebih dahulu.');
    return;
  }
  document.getElementById('otpResetStep').classList.remove('hidden');
  showToast(`Kode OTP 6 digit telah dikirim ke ${emailVal}`);
}

function handleForgotPasswordSubmit(event) {
  event.preventDefault();
  const otp = document.getElementById('forgotOtpInput').value.trim();
  if (otp !== '482910') {
    showToast('Kode OTP salah. Gunakan kode simulasi: 482910');
    return;
  }
  showToast('Kata sandi berhasil diperbarui! Silakan login dengan sandi baru.');
  switchAuthTab('login');
}

function updateAuthUI() {
  const sessionRaw = localStorage.getItem('ruangpas_session');
  const loginBtn = document.getElementById('navLoginBtn');
  const userBadge = document.getElementById('navUserBadge');
  const userNameEl = document.getElementById('navUserName');

  if (!loginBtn || !userBadge) return;

  if (sessionRaw) {
    const user = JSON.parse(sessionRaw);
    const firstName = user.name.split(' ')[0];
    loginBtn.classList.add('hidden');
    userBadge.classList.remove('hidden');
    userBadge.classList.add('inline-flex');
    userNameEl.textContent = `Halo, ${firstName}`;
  } else {
    loginBtn.classList.remove('hidden');
    userBadge.classList.add('hidden');
    userBadge.classList.remove('inline-flex');
  }
}

function logoutUser() {
  localStorage.removeItem('ruangpas_session');
  updateAuthUI();
  showToast('Anda telah keluar dari akun RuangPas.');
  if (window.location.pathname.includes('dasbor.html')) {
    window.location.href = 'index.html';
  }
}

function openClientDashboard() {
  const sessionRaw = localStorage.getItem('ruangpas_session');
  if (!sessionRaw) {
    showToast('Silakan masuk atau buat akun terlebih dahulu untuk mengakses Dasbor Klien.');
    openAuthModal('login');
    return;
  }
  const user = JSON.parse(sessionRaw);
  const dashModal = document.getElementById('dashboardModal');
  if (dashModal) {
    document.getElementById('dashClientWelcome').textContent = `Selamat Datang, ${user.name}`;
    document.getElementById('dashClientCompany').textContent = `${user.company || 'Klien RuangPas'} • NIB: ${user.nib || '9120304857123'}`;
    dashModal.classList.remove('hidden');
  } else {
    window.location.href = 'dasbor.html';
  }
}