/* =============================================
   LAB MAYA PIPAS – JAVASCRIPT
   ============================================= */

'use strict';

// ============ STATE ============
const appState = {
  loggedIn: false,
  currentUser: '',
  currentSection: 'home',
  visited: {},
  t1Done: false,
  t2Done: false,
  quizStarted: false,
  quizIndex: 0,
  quizScore: 0,
  quizAnswers: [],
  simStep: -1,
};

const sectionLabels = {
  home:      'Beranda',
  biodiesel: 'Pengertian Biodiesel',
  bahan:     'Bahan & Peralatan',
  apd:       'Persiapan APD',
  tahap1:    'Proses Tahap 1 – Esterifikasi',
  tahap2:    'Proses Tahap 2 – Transesterifikasi',
  pencucian: 'Proses Pencucian Biodiesel',
  hasil:     'Hasil Pengolahan',
  simulasi:  'Simulasi Interaktif',
  kuis:      'Kuis Interaktif',
};

// ============ LOGIN ============
function handleLogin(e) {
  e.preventDefault();
  const user = document.getElementById('username').value.trim();
  const pass = document.getElementById('password').value.trim();
  const errEl = document.getElementById('login-error');

  if (user.length > 0 && pass.length > 0) {
    errEl.classList.add('hidden');
    appState.loggedIn = true;
    appState.currentUser = user;
    document.getElementById('topbar-user').textContent = user;
    document.getElementById('page-login').classList.add('hidden');
    document.getElementById('page-login').classList.remove('active');
    document.getElementById('page-app').classList.remove('hidden');
    document.getElementById('page-app').classList.add('active');
    showSection('home');
    showToast(`✅ Selamat datang, ${user}! Semangat belajar!`);
  } else {
    errEl.classList.remove('hidden');
  }
}

function togglePassword() {
  const pw = document.getElementById('password');
  const icon = document.getElementById('pw-icon');
  if (pw.type === 'password') {
    pw.type = 'text';
    icon.className = 'fas fa-eye-slash';
  } else {
    pw.type = 'password';
    icon.className = 'fas fa-eye';
  }
}

function handleLogout() {
  if (!confirm('Apakah kamu yakin ingin keluar?')) return;
  appState.loggedIn = false;
  appState.visited = {};
  appState.t1Done = false;
  appState.t2Done = false;
  appState.simStep = -1;
  document.getElementById('page-app').classList.add('hidden');
  document.getElementById('page-app').classList.remove('active');
  document.getElementById('page-login').classList.remove('hidden');
  document.getElementById('page-login').classList.add('active');
  document.getElementById('username').value = '';
  document.getElementById('password').value = '';
  document.getElementById('login-error').classList.add('hidden');
  showToast('👋 Kamu telah keluar. Sampai jumpa!');
}

// ============ NAVIGATION ============
function showSection(id) {
  // Hide all sections
  document.querySelectorAll('.section').forEach(s => {
    s.classList.remove('active');
    s.classList.add('hidden');
  });

  // Show target
  const target = document.getElementById('sec-' + id);
  if (!target) return;
  target.classList.remove('hidden');
  target.classList.add('active');

  // Update sidebar active
  document.querySelectorAll('.sidebar-menu li').forEach(li => li.classList.remove('active'));
  const menuEl = document.getElementById('menu-' + id);
  if (menuEl) menuEl.classList.add('active');

  // Update topbar title
  document.getElementById('topbar-title').textContent = sectionLabels[id] || id;

  // Track visited
  appState.visited[id] = true;
  appState.currentSection = id;

  // Update progress
  updateProgress();

  // Close sidebar on mobile
  document.getElementById('sidebar').classList.remove('open');

  // Scroll to top
  document.querySelector('.main-content').scrollTo({ top: 0, behavior: 'smooth' });
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Section-specific actions
  if (id === 'home') renderProgressGrid();
  if (id === 'simulasi') initSimVisual();
  if (id === 'kuis') resetQuizDisplay();
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// ============ PROGRESS ============
function updateProgress() {
  const sections = ['biodiesel', 'bahan', 'apd', 'tahap1', 'tahap2', 'pencucian', 'hasil', 'simulasi', 'kuis'];
  const visited = sections.filter(s => appState.visited[s]).length;
  const pct = Math.round((visited / sections.length) * 100);
  const fill = document.getElementById('sidebar-prog');
  const label = document.getElementById('sidebar-prog-label');
  if (fill) fill.style.width = pct + '%';
  if (label) label.textContent = pct + '%';

  if (pct === 100 && !appState._notifiedComplete) {
    appState._notifiedComplete = true;
    setTimeout(() => showToast('🎉 Selamat! Kamu telah menyelesaikan semua materi!'), 600);
  }
}

function renderProgressGrid() {
  const grid = document.getElementById('progress-grid');
  if (!grid) return;
  const items = [
    { key: 'biodiesel', label: '📗 Pengertian Biodiesel' },
    { key: 'bahan',     label: '🧪 Bahan & Peralatan' },
    { key: 'apd',       label: '🦺 Persiapan APD' },
    { key: 'tahap1',    label: '🔥 Esterifikasi' },
    { key: 'tahap2',    label: '⚗️ Transesterifikasi' },
    { key: 'pencucian', label: '💧 Proses Pencucian' },
    { key: 'hasil',     label: '🫙 Hasil Pengolahan' },
    { key: 'simulasi',  label: '🎮 Simulasi Interaktif' },
    { key: 'kuis',      label: '📝 Kuis' },
  ];
  grid.innerHTML = items.map(item => {
    const done = appState.visited[item.key];
    return `
      <div class="prog-item" onclick="showSection('${item.key}')" style="cursor:pointer">
        <div class="prog-item-label">${item.label}</div>
        <div class="prog-item-bar">
          <div class="prog-item-fill ${done ? 'done' : ''}" style="width:${done ? '100' : '0'}%"></div>
        </div>
        <div class="prog-item-pct">${done ? '✅ Selesai' : '⏳ Belum dibuka'}</div>
      </div>
    `;
  }).join('');
}

// ============ MODAL ============
function openModal(id) {
  document.getElementById(id).classList.remove('hidden');
}
function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

// ============ PROCESS SIMULATION (Tahap 1 & 2) ============
function startProcess(type) {
  const statusEl = document.getElementById('process-' + type + '-status');
  const fillEl = document.getElementById('status-fill-' + type);
  const textEl = document.getElementById('status-text-' + type);
  const btnEl = document.getElementById('btn-start-' + type);

  if (btnEl) btnEl.disabled = true;
  statusEl.classList.remove('hidden');

  const steps = type === 't1'
    ? [
        { pct: 10, msg: '🫙 Menganalisis kadar FFA pada minyak jelantah...' },
        { pct: 25, msg: '⚗️ Menambahkan metanol ke dalam wadah reaksi...' },
        { pct: 40, msg: '🧪 Menambahkan katalis asam (H₂SO₄)...' },
        { pct: 55, msg: '🔥 Proses pemanasan dan pengadukan berlangsung...' },
        { pct: 70, msg: '📉 Kadar FFA mulai menurun...' },
        { pct: 85, msg: '🧫 Menguji kadar FFA kembali...' },
        { pct: 95, msg: '✅ Kadar FFA berhasil diturunkan di bawah 2%!' },
        { pct: 100, msg: '🎉 Tahap 1 (Esterifikasi) selesai! Minyak siap untuk Tahap 2.' },
      ]
    : [
        { pct: 10, msg: '✅ Minyak hasil esterifikasi siap diproses...' },
        { pct: 20, msg: '⚗️ Melarutkan KOH ke dalam metanol (kalium metoksida)...' },
        { pct: 35, msg: '🫙 Mencampurkan larutan KOH-metanol ke dalam minyak...' },
        { pct: 50, msg: '🔄 Reaksi transesterifikasi berlangsung...' },
        { pct: 65, msg: '⚗️ Trigliserida berubah menjadi metil ester dan gliserol...' },
        { pct: 78, msg: '🔀 Memisahkan lapisan biodiesel dan gliserol...' },
        { pct: 90, msg: '🧴 Gliserol mengendap di bagian bawah...' },
        { pct: 100, msg: '🎉 Tahap 2 selesai! Biodiesel berhasil diproduksi!' },
      ];

  let i = 0;
  function runStep() {
    if (i >= steps.length) {
      if (type === 't1') {
        appState.t1Done = true;
        activateFlowchart('fc1');
        showToast('✅ Esterifikasi selesai! Lanjutkan ke Tahap 2.');
      } else {
        appState.t2Done = true;
        activateFlowchart('fc2');
        showToast('🎉 Biodiesel berhasil diproduksi! Lihat Hasil Pengolahan.');
      }
      if (btnEl) btnEl.disabled = false;
      return;
    }
    fillEl.style.width = steps[i].pct + '%';
    textEl.textContent = steps[i].msg;
    i++;
    setTimeout(runStep, 700);
  }
  runStep();
}

function activateFlowchart(id) {
  const nodes = document.querySelectorAll(`#${id} .fc-node`);
  const lines = document.querySelectorAll(`#${id} .fc-arrow-line`);
  nodes.forEach((n, idx) => {
    setTimeout(() => n.classList.add('active-fc'), idx * 300);
  });
  lines.forEach((l, idx) => {
    setTimeout(() => l.classList.add('active-line'), idx * 300 + 150);
  });
}

// ============ SIMULATION ============
const simStates = [
  {
    step: 0,
    pct: 0,
    label: 'Siap Dimulai',
    liquidColor: 'linear-gradient(180deg, rgba(230,180,80,0.9), rgba(200,140,40,0.9))',
    liquidH: '0%',
    desc: '<p>Tekan <strong>Mulai Simulasi</strong> untuk memulai proses pembuatan biodiesel secara virtual.</p>',
    arrows: '',
    products: '',
  },
  {
    step: 0,
    pct: 10,
    label: '🫙 Minyak Jelantah',
    liquidColor: 'linear-gradient(180deg, rgba(230,180,80,0.9), rgba(200,140,40,0.9))',
    liquidH: '55%',
    desc: '<p>🫙 <strong>Bahan Baku: Minyak Jelantah</strong></p><p>Minyak jelantah bekas masak mengandung trigliserida dan kadar asam lemak bebas (FFA) yang tinggi. Minyak ini perlu diolah dalam dua tahap sebelum menjadi biodiesel.</p>',
    arrows: '',
    products: '',
  },
  {
    step: 1,
    pct: 40,
    label: '🔥 Esterifikasi',
    liquidColor: 'linear-gradient(180deg, rgba(255,220,100,0.9), rgba(220,160,40,0.9))',
    liquidH: '50%',
    desc: '<p>🔥 <strong>Tahap 1: Esterifikasi</strong></p><p>Metanol dan katalis asam ditambahkan ke minyak. Reaksi kimia menurunkan kadar FFA dari minyak jelantah. Setelah proses ini, minyak siap untuk tahap berikutnya.</p><p>⚗️ FFA + CH₃OH → Ester + H₂O</p>',
    arrows: '⬇️',
    products: '',
  },
  {
    step: 2,
    pct: 70,
    label: '⚗️ Transesterifikasi',
    liquidColor: 'linear-gradient(180deg, rgba(100,200,150,0.9), rgba(45,134,83,0.9))',
    liquidH: '55%',
    desc: '<p>⚗️ <strong>Tahap 2: Transesterifikasi</strong></p><p>Metanol dan katalis KOH ditambahkan. Trigliserida bereaksi membentuk metil ester (biodiesel) dan gliserol. Reaksi berlangsung dengan pengadukan dan pemanasan terkontrol.</p><p>🧪 Trigliserida + 3CH₃OH → 3 Metil Ester + Gliserol</p>',
    arrows: '⬇️',
    products: '',
  },
  {
    step: 3,
    pct: 85,
    label: '🔀 Pemisahan',
    liquidColor: 'linear-gradient(180deg, rgba(100,200,150,0.9), rgba(45,134,83,0.9))',
    liquidH: '60%',
    desc: '<p>🔀 <strong>Pemisahan Biodiesel & Gliserol</strong></p><p>Campuran hasil reaksi dimasukkan ke corong pisah. Karena perbedaan densitas, lapisan biodiesel (lebih ringan) berada di atas, sedangkan gliserol (lebih berat) mengendap di bawah.</p>',
    arrows: '⬇️ 🔀',
    products: '<div style="display:flex;gap:8px"><div style="background:rgba(255,230,100,0.8);padding:8px 12px;border-radius:8px;font-size:0.75rem;color:#1a2e1e;font-weight:700">⛽ Biodiesel</div></div>',
  },
  {
    step: 4,
    pct: 100,
    label: '✅ Biodiesel Jadi!',
    liquidColor: 'linear-gradient(180deg, rgba(80,180,120,0.9), rgba(45,134,83,1))',
    liquidH: '65%',
    desc: '<p>🎉 <strong>Produk Akhir Berhasil!</strong></p><p>✅ <strong>Biodiesel (Metil Ester)</strong> – Bahan bakar nabati siap pakai yang dapat digunakan pada mesin diesel.</p><p>🧴 <strong>Gliserol</strong> – Produk samping bernilai ekonomis untuk industri sabun, kosmetik, dan farmasi.</p>',
    arrows: '',
    products: '<div style="display:flex;gap:8px;flex-wrap:wrap"><div style="background:rgba(255,230,100,0.9);padding:10px 16px;border-radius:10px;font-size:0.82rem;color:#1a2e1e;font-weight:700">⛽ Biodiesel</div><div style="background:rgba(180,150,100,0.8);padding:10px 16px;border-radius:10px;font-size:0.82rem;color:#1a2e1e;font-weight:700">🧴 Gliserol</div></div>',
  },
];

let simCurrentIdx = 0;

function initSimVisual() {
  simCurrentIdx = 0;
  renderSim(0);
  updateSimSteps(-1);
}

function renderSim(idx) {
  const s = simStates[idx];
  const liquid = document.getElementById('sim-liquid');
  const label = document.getElementById('sim-label');
  const fill = document.getElementById('sim-prog-fill');
  const pct = document.getElementById('sim-prog-pct');
  const desc = document.getElementById('sim-desc');
  const arrows = document.getElementById('sim-arrows');
  const products = document.getElementById('sim-products');

  if (liquid) {
    liquid.style.height = s.liquidH;
    liquid.style.background = s.liquidColor;
  }
  if (label) label.textContent = s.label;
  if (fill) fill.style.width = s.pct + '%';
  if (pct) pct.textContent = s.pct + '%';
  if (desc) desc.innerHTML = s.desc;
  if (arrows) arrows.textContent = s.arrows;
  if (products) products.innerHTML = s.products;
}

function updateSimSteps(currentStep) {
  for (let i = 0; i <= 4; i++) {
    const el = document.getElementById('ss-' + i);
    if (!el) continue;
    el.classList.remove('active', 'done');
    if (i < currentStep) el.classList.add('done');
    else if (i === currentStep) el.classList.add('active');
  }
}

function simAction(action) {
  switch (action) {
    case 'start':
      simCurrentIdx = 1;
      renderSim(1);
      updateSimSteps(0);
      showToast('🧪 Simulasi dimulai! Minyak jelantah sebagai bahan baku.');
      break;
    case 't1':
      if (simCurrentIdx < 1) { showToast('⚠️ Tekan Mulai Simulasi terlebih dahulu!'); return; }
      simCurrentIdx = 2;
      renderSim(2);
      updateSimSteps(1);
      showToast('🔥 Tahap 1: Esterifikasi sedang berlangsung...');
      break;
    case 't2':
      if (simCurrentIdx < 2) { showToast('⚠️ Jalankan Tahap 1 terlebih dahulu!'); return; }
      simCurrentIdx = 3;
      renderSim(3);
      updateSimSteps(2);
      showToast('⚗️ Tahap 2: Transesterifikasi sedang berlangsung...');
      break;
    case 'result':
      if (simCurrentIdx < 3) { showToast('⚠️ Jalankan Tahap 2 terlebih dahulu!'); return; }
      if (simCurrentIdx === 3) {
        simCurrentIdx = 4;
        renderSim(4);
        updateSimSteps(3);
        setTimeout(() => {
          simCurrentIdx = 5;
          renderSim(5);
          updateSimSteps(4);
          showToast('🎉 Simulasi selesai! Biodiesel berhasil diproduksi.');
        }, 800);
      } else {
        renderSim(5);
        updateSimSteps(4);
      }
      break;
    case 'reset':
      simCurrentIdx = 0;
      renderSim(0);
      updateSimSteps(-1);
      showToast('🔄 Simulasi direset. Tekan Mulai untuk memulai lagi.');
      break;
  }
}

// ============ QUIZ DATA ============
const quizData = [
  {
    q: 'Apa yang dimaksud dengan biodiesel?',
    opts: [
      'Bahan bakar dari minyak bumi yang telah dimurnikan',
      'Bahan bakar nabati yang dibuat dari minyak nabati atau lemak melalui proses kimia',
      'Campuran bensin dan solar dalam perbandingan tertentu',
      'Bahan bakar gas alam yang dipadatkan',
    ],
    ans: 1,
    exp: 'Biodiesel adalah bahan bakar nabati yang dibuat dari minyak nabati, lemak hewani, atau minyak jelantah melalui proses kimia (transesterifikasi). Biodiesel bersifat dapat diperbarui dan ramah lingkungan.',
  },
  {
    q: 'Apa yang dimaksud dengan B100 dalam konteks biodiesel?',
    opts: [
      'Campuran 100% solar fosil tanpa biodiesel',
      'Biodiesel murni 100% tanpa campuran solar fosil',
      'Campuran 100 liter biodiesel dengan 1 liter solar',
      'Biodiesel yang sudah diproses sebanyak 100 kali',
    ],
    ans: 1,
    exp: 'B100 berarti biodiesel murni 100% tanpa campuran solar fosil. Huruf "B" singkatan dari biodiesel, dan angka "100" menunjukkan persentase kandungan biodiesel dalam campuran bahan bakar.',
  },
  {
    q: 'Bahan baku utama yang umum digunakan dalam pembuatan biodiesel adalah...',
    opts: [
      'Minyak bumi dan gas alam',
      'Alkohol dan asam sulfat',
      'Minyak nabati, lemak hewani, atau minyak jelantah',
      'Air dan karbon dioksida',
    ],
    ans: 2,
    exp: 'Bahan baku utama biodiesel adalah minyak nabati (kelapa sawit, kedelai, bunga matahari), lemak hewani, atau minyak jelantah bekas masak. Bahan-bahan ini mengandung trigliserida yang diubah menjadi metil ester melalui transesterifikasi.',
  },
  {
    q: 'Apa tujuan utama proses esterifikasi dalam pembuatan biodiesel?',
    opts: [
      'Mengubah trigliserida menjadi biodiesel',
      'Memisahkan biodiesel dari gliserol',
      'Menurunkan kadar asam lemak bebas (FFA) pada minyak',
      'Meningkatkan viskositas minyak agar lebih kental',
    ],
    ans: 2,
    exp: 'Proses esterifikasi bertujuan untuk menurunkan kadar asam lemak bebas (FFA) pada minyak, terutama minyak jelantah. FFA yang tinggi dapat menyebabkan pembentukan sabun (saponifikasi) pada proses transesterifikasi berikutnya.',
  },
  {
    q: 'Apa tujuan utama proses transesterifikasi?',
    opts: [
      'Menghilangkan air dari minyak jelantah',
      'Mengubah trigliserida menjadi metil ester (biodiesel) dan gliserol',
      'Menaikkan kadar FFA dalam minyak',
      'Mencampurkan biodiesel dengan solar fosil',
    ],
    ans: 1,
    exp: 'Transesterifikasi adalah proses inti pembuatan biodiesel. Reaksi ini mengubah trigliserida dalam minyak menjadi tiga molekul metil ester (biodiesel) dan satu molekul gliserol, menggunakan bantuan metanol dan katalis KOH.',
  },
  {
    q: 'Apa fungsi metanol (CH₃OH) dalam proses pembuatan biodiesel?',
    opts: [
      'Sebagai pewarna untuk membedakan biodiesel dan gliserol',
      'Sebagai bahan bakar untuk memanaskan reaktor',
      'Bereaksi dengan FFA atau trigliserida untuk membentuk ester',
      'Sebagai pelarut untuk membersihkan peralatan laboratorium',
    ],
    ans: 2,
    exp: 'Metanol (CH₃OH) berfungsi sebagai reaktan yang bereaksi langsung dengan asam lemak bebas (pada esterifikasi) dan trigliserida (pada transesterifikasi) untuk membentuk metil ester. Metanol dipilih karena rantai karbonnya pendek sehingga reaksi berlangsung efisien.',
  },
  {
    q: 'Apa fungsi KOH (Kalium Hidroksida) dalam proses transesterifikasi?',
    opts: [
      'Sebagai bahan bakar yang menghasilkan panas reaksi',
      'Sebagai katalis basa yang mempercepat reaksi transesterifikasi',
      'Sebagai produk akhir yang dicampurkan ke biodiesel',
      'Sebagai pewarna untuk menandai lapisan gliserol',
    ],
    ans: 1,
    exp: 'KOH berfungsi sebagai katalis basa yang mempercepat reaksi transesterifikasi dengan menurunkan energi aktivasi. KOH larut dalam metanol membentuk kalium metoksida (CH₃OK) sebelum dicampurkan ke minyak.',
  },
  {
    q: 'Apa yang dimaksud dengan Asam Lemak Bebas (FFA)?',
    opts: [
      'Lemak yang terdapat dalam daging hewan dan ikan',
      'Asam lemak yang terlepas dari molekul trigliserida akibat hidrolisis',
      'Minyak jelantah yang sudah digunakan lebih dari 10 kali',
      'Asam yang digunakan untuk membersihkan peralatan laboratorium',
    ],
    ans: 1,
    exp: 'Asam Lemak Bebas (Free Fatty Acid/FFA) adalah asam lemak yang terlepas dari molekul trigliserida dalam minyak, terutama akibat proses hidrolisis. Kadar FFA tinggi terdapat pada minyak jelantah yang sudah dipakai berulang kali.',
  },
  {
    q: 'Mengapa gliserol terbentuk sebagai produk samping dalam proses transesterifikasi?',
    opts: [
      'Karena KOH bereaksi dengan air yang ada dalam minyak',
      'Karena metanol mengendap di dasar reaktor setelah reaksi selesai',
      'Karena trigliserida terdiri dari molekul gliserol yang mengikat tiga rantai asam lemak, dan gliserol terlepas saat metanol memutus ikatan ester tersebut',
      'Karena minyak jelantah mengandung gliserol dalam jumlah besar',
    ],
    ans: 2,
    exp: 'Trigliserida memiliki struktur molekul berupa gliserol yang mengikat tiga rantai asam lemak melalui ikatan ester. Ketika metanol memutus ketiga ikatan ester tersebut (dengan bantuan katalis KOH), molekul gliserol terlepas dan mengendap di bagian bawah reaktor sebagai produk samping.',
  },
  {
    q: 'Manakah yang merupakan manfaat biodiesel bagi lingkungan?',
    opts: [
      'Meningkatkan kadar CO₂ di atmosfer untuk mempercepat pertumbuhan tanaman',
      'Menghasilkan limbah beracun yang dapat didaur ulang menjadi pupuk',
      'Mengurangi emisi gas rumah kaca, dapat diperbarui, dan biodegradable',
      'Membutuhkan lebih banyak lahan pertanian sehingga mengurangi kepadatan kota',
    ],
    ans: 2,
    exp: 'Biodiesel memberikan manfaat lingkungan yang nyata: mengurangi emisi CO₂ dan gas rumah kaca, berasal dari sumber yang dapat diperbarui (tumbuhan/minyak), bersifat biodegradable, mengandung sulfur sangat rendah, dan dapat memanfaatkan limbah minyak jelantah.',
  },
];

// ============ QUIZ FUNCTIONS ============
let quizCurrentQ = 0;
let quizScore = 0;
let quizAnswerLog = [];

function startQuiz() {
  quizCurrentQ = 0;
  quizScore = 0;
  quizAnswerLog = [];
  document.getElementById('quiz-start-screen').classList.add('hidden');
  document.getElementById('quiz-result-screen').classList.add('hidden');
  document.getElementById('quiz-question-screen').classList.remove('hidden');
  renderQuestion(0);
}

function resetQuizDisplay() {
  document.getElementById('quiz-start-screen').classList.remove('hidden');
  document.getElementById('quiz-question-screen').classList.add('hidden');
  document.getElementById('quiz-result-screen').classList.add('hidden');
}

function retryQuiz() {
  startQuiz();
}

function renderQuestion(idx) {
  const q = quizData[idx];
  document.getElementById('q-num').textContent = `Soal ${idx + 1} / ${quizData.length}`;
  document.getElementById('q-prog').style.width = ((idx / quizData.length) * 100) + '%';
  document.getElementById('q-score-live').textContent = `Skor: ${quizScore}`;
  document.getElementById('q-text').textContent = q.q;
  document.getElementById('btn-next-q').style.display = 'none';

  const expBox = document.getElementById('q-explanation');
  expBox.classList.add('hidden');
  expBox.textContent = '';

  const opts = document.getElementById('q-options');
  const letters = ['A', 'B', 'C', 'D'];
  opts.innerHTML = q.opts.map((opt, i) => `
    <button class="option-btn" onclick="selectAnswer(${i})" id="opt-${i}">
      <span class="opt-letter">${letters[i]}</span>
      <span>${opt}</span>
    </button>
  `).join('');
}

function selectAnswer(chosen) {
  const q = quizData[quizCurrentQ];
  const correct = q.ans;

  // Disable all options
  document.querySelectorAll('.option-btn').forEach(btn => {
    btn.disabled = true;
  });

  const chosenBtn = document.getElementById('opt-' + chosen);
  const correctBtn = document.getElementById('opt-' + correct);

  if (chosen === correct) {
    chosenBtn.classList.add('correct');
    quizScore++;
    showToast('✅ Jawaban benar! +10 poin');
  } else {
    chosenBtn.classList.add('wrong');
    correctBtn.classList.add('correct');
    showToast('❌ Kurang tepat. Pelajari pembahasannya!');
  }

  // Log answer
  quizAnswerLog.push({
    q: quizCurrentQ,
    chosen,
    correct,
    ok: chosen === correct,
  });

  // Show explanation
  const expBox = document.getElementById('q-explanation');
  expBox.innerHTML = `<strong>💡 Pembahasan:</strong> ${q.exp}`;
  expBox.classList.remove('hidden');

  // Update live score
  document.getElementById('q-score-live').textContent = `Skor: ${quizScore}`;

  // Show next button
  const nextBtn = document.getElementById('btn-next-q');
  if (quizCurrentQ < quizData.length - 1) {
    nextBtn.textContent = 'Soal Berikutnya ';
    nextBtn.innerHTML += '<i class="fas fa-arrow-right"></i>';
  } else {
    nextBtn.textContent = 'Lihat Hasil Kuis ';
    nextBtn.innerHTML += '<i class="fas fa-chart-bar"></i>';
  }
  nextBtn.style.display = 'inline-flex';
}

function nextQuestion() {
  quizCurrentQ++;
  if (quizCurrentQ < quizData.length) {
    renderQuestion(quizCurrentQ);
  } else {
    showQuizResult();
  }
}

function showQuizResult() {
  document.getElementById('quiz-question-screen').classList.add('hidden');
  document.getElementById('quiz-result-screen').classList.remove('hidden');

  const total = quizData.length;
  const pct = Math.round((quizScore / total) * 100);

  // Trophy
  let trophy = '🏆';
  let msg = '';
  if (pct === 100) {
    trophy = '🏆';
    msg = 'Sempurna! Kamu menguasai seluruh materi biodiesel! Luar biasa!';
  } else if (pct >= 80) {
    trophy = '🥇';
    msg = 'Sangat bagus! Pemahamanmu sudah sangat baik. Terus semangat!';
  } else if (pct >= 60) {
    trophy = '🥈';
    msg = 'Bagus! Kamu sudah cukup memahami materi. Pelajari kembali materi yang belum dikuasai.';
  } else if (pct >= 40) {
    trophy = '🥉';
    msg = 'Lumayan! Masih ada beberapa materi yang perlu dipelajari kembali.';
  } else {
    trophy = '📚';
    msg = 'Jangan menyerah! Pelajari ulang semua materi dan coba kembali.';
  }

  document.getElementById('result-trophy').textContent = trophy;
  document.getElementById('score-display').innerHTML = `${quizScore} / ${total} <span style="font-size:1.2rem;font-weight:400;color:var(--text-light);">(${pct}%)</span>`;
  document.getElementById('score-msg').textContent = msg;

  // Answer review
  const reviewEl = document.getElementById('answer-review');
  reviewEl.innerHTML = quizAnswerLog.map((log, i) => `
    <div class="review-item ${log.ok ? 'ok' : 'bad'}">
      <span class="rev-icon">${log.ok ? '✅' : '❌'}</span>
      <div class="rev-text">
        <strong>Soal ${i + 1}:</strong> ${quizData[i].q.substring(0, 55)}...
        ${!log.ok ? `<br><small>Jawaban benar: ${['A','B','C','D'][log.correct]}</small>` : ''}
      </div>
    </div>
  `).join('');

  if (pct >= 70) showToast(`🎉 Selamat! Kamu mendapat skor ${pct}%!`);
  else showToast(`📚 Skor kamu ${pct}%. Pelajari lagi yuk!`);
}

// ============ TOAST ============
let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3500);
}

// ============ KEYBOARD SHORTCUTS ============
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
    document.getElementById('sidebar').classList.remove('open');
  }
});

// ============ INIT ============
document.addEventListener('DOMContentLoaded', () => {
  // Show login page by default
  document.getElementById('page-login').classList.add('active');
  document.getElementById('page-login').classList.remove('hidden');
  document.getElementById('page-app').classList.add('hidden');

  // Enter key on login
  document.getElementById('username').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('password').focus();
  });

  // Click outside sidebar on mobile to close
  document.querySelector('.main-content')?.addEventListener('click', () => {
    if (window.innerWidth <= 900) {
      document.getElementById('sidebar').classList.remove('open');
    }
  });

  console.log('%cLAB MAYA PIPAS 🌿', 'color:#2d8653;font-size:1.5rem;font-weight:bold');
  console.log('%cVersi 1.0 – Media Edukasi Biodiesel', 'color:#666;font-size:0.9rem');
});

// ============ ILUSTRASI INTERAKTIF TAHAP 1 ============
function showT1Step(idx) {
  for (let i = 0; i <= 3; i++) {
    const g = document.getElementById('t1-s' + i);
    const btn = document.getElementById('t1-btn-' + i);
    const dot = document.getElementById('t1-dot-' + i);
    if (!g) continue;
    if (i === idx) {
      g.setAttribute('visibility', 'visible');
      if (btn) { btn.classList.add('active'); }
      if (dot) { dot.classList.add('active'); }
    } else {
      g.setAttribute('visibility', 'hidden');
      if (btn) { btn.classList.remove('active'); }
      if (dot) { dot.classList.remove('active'); }
    }
  }
}

// ============ ILUSTRASI INTERAKTIF TAHAP 2 ============
function showT2Step(idx) {
  for (let i = 0; i <= 3; i++) {
    const g = document.getElementById('t2-s' + i);
    const btn = document.getElementById('t2-btn-' + i);
    const dot = document.getElementById('t2-dot-' + i);
    if (!g) continue;
    if (i === idx) {
      g.setAttribute('visibility', 'visible');
      if (btn) { btn.classList.add('active'); }
      if (dot) { dot.classList.add('active'); }
    } else {
      g.setAttribute('visibility', 'hidden');
      if (btn) { btn.classList.remove('active'); }
      if (dot) { dot.classList.remove('active'); }
    }
  }
}

// Auto-play slideshow saat masuk section tahap1 / tahap2
(function patchShowSection() {
  const origShow = showSection;
  window.showSection = function(id) {
    origShow(id);
    if (id === 'tahap1') {
      showT1Step(0);
    }
    if (id === 'tahap2') {
      showT2Step(0);
    }
  };
})();

// ============ APD SYSTEM ============
let apdChecked = new Set();
let apdPendingProcess = null;

// Peta: nomor APD → layer SVG yang ditampilkan + ikon badge + pesan
const APD_MAP = {
  1: { layer: 'apd-layer-kacamata',  badge: '🥽', label: 'Kacamata',   msg: '👍 Kacamata pelindung dipasang!' },
  2: { layer: 'apd-layer-helm',      badge: '⛑️', label: 'Helm',       msg: '👍 Helm safety dipasang!' },
  3: { layer: 'apd-layer-jaslab',    badge: '🥼', label: 'Jas Lab',    msg: '👍 Jas laboratorium dipakai!' },
  4: { layer: 'apd-layer-masker',    badge: '😷', label: 'Masker',     msg: '👍 Masker respirator dipasang!' },
  5: { layer: 'apd-layer-sepatu',    badge: '🥾', label: 'Sepatu',     msg: '👍 Sepatu safety dipakai!' },
  6: { layer: 'apd-layer-sarung',    badge: '🧤', label: 'Sarung Tgn', msg: '👍 Sarung tangan nitril dipakai!' },
};

const APD_LABELS_STATUS = [
  'Belum siap... 😰',
  'Mulai pakai APD! 😐',
  'Lumayan... 🙂',
  'Terus! Hampir... 😊',
  'Bagus sekali! 😄',
  'Hampir selesai! 😁',
  'Siap bekerja! 🦺✅',
];

function checkAPD(processType) {
  apdPendingProcess = processType;
  if (apdChecked.size === 6) { proceedAfterAPD(); return; }
  showToast('🦺 Pakai APD lengkap dulu sebelum memulai!');
  showSection('apd');
}

function resetAPD() {
  apdChecked.clear();

  // Reset semua checklist item
  for (let i = 1; i <= 6; i++) {
    const item = document.getElementById('apd-' + i);
    if (item) item.classList.remove('checked');
    const checkIcon = document.getElementById('apd-check-' + i);
    if (checkIcon) checkIcon.innerHTML = '<i class="fas fa-circle apd-uncheck"></i>';

    // Sembunyikan semua layer APD pada karakter
    const layer = document.getElementById(APD_MAP[i]?.layer);
    if (layer) layer.setAttribute('opacity', '0');
  }

  // Reset ekspresi karakter
  _setCharExpression(false);

  // Kosongkan badge
  const badgeWrap = document.getElementById('apd-char-items');
  if (badgeWrap) badgeWrap.innerHTML = '';

  // Reset label
  const lbl = document.getElementById('apd-char-label');
  if (lbl) lbl.textContent = APD_LABELS_STATUS[0];

  updateAPDProgress();
}

function toggleAPD(num) {
  const item = document.getElementById('apd-' + num);
  const checkEl = document.getElementById('apd-check-' + num);
  const layer = document.getElementById(APD_MAP[num]?.layer);
  if (!item) return;

  if (apdChecked.has(num)) {
    // Lepas APD
    apdChecked.delete(num);
    item.classList.remove('checked');
    if (checkEl) checkEl.innerHTML = '<i class="fas fa-circle apd-uncheck"></i>';
    if (layer) layer.setAttribute('opacity', '0');
  } else {
    // Pasang APD
    apdChecked.add(num);
    item.classList.add('checked');
    if (checkEl) checkEl.innerHTML = '<i class="fas fa-check-circle" style="color:var(--green-main)"></i>';
    // Tampilkan layer SVG dengan animasi
    if (layer) {
      layer.setAttribute('opacity', '0');
      requestAnimationFrame(() => {
        layer.style.transition = 'opacity 0.5s ease';
        layer.setAttribute('opacity', '1');
      });
    }
    // Toast per item
    showToast(APD_MAP[num].msg);
  }

  updateAPDProgress();
}

function updateAPDProgress() {
  const count = apdChecked.size;
  const total = 6;
  const pct   = Math.round((count / total) * 100);

  // Progress bar
  const fill  = document.getElementById('apd-prog-fill');
  const label = document.getElementById('apd-prog-label');
  if (fill)  fill.style.width = pct + '%';
  if (label) label.textContent = `${count} / ${total} APD terpasang`;

  // Status label karakter
  const charLabel = document.getElementById('apd-char-label');
  if (charLabel) charLabel.textContent = APD_LABELS_STATUS[count] || APD_LABELS_STATUS[6];

  // Badge yang sudah dipakai
  const badgeWrap = document.getElementById('apd-char-items');
  if (badgeWrap) {
    badgeWrap.innerHTML = '';
    apdChecked.forEach(n => {
      const b = document.createElement('span');
      b.className = 'apd-char-badge';
      b.textContent = APD_MAP[n]?.badge || '';
      badgeWrap.appendChild(b);
    });
  }

  // Ekspresi karakter
  _setCharExpression(count === total);

  // Warning / ready
  const warning = document.getElementById('apd-warning');
  const ready   = document.getElementById('apd-ready');
  const btn     = document.getElementById('btn-apd-lanjut');

  if (count === total) {
    if (warning) warning.classList.add('hidden');
    if (ready)   ready.classList.remove('hidden');
    if (btn)     btn.disabled = false;
    _triggerReadyAnimation();
  } else {
    if (warning) warning.classList.remove('hidden');
    if (ready)   ready.classList.add('hidden');
    if (btn)     btn.disabled = true;
  }
}

function _setCharExpression(happy) {
  const eyesNormal = document.getElementById('char-eyes-normal');
  const eyesHappy  = document.getElementById('char-eyes-happy');
  const mouthNorm  = document.getElementById('char-mouth-normal');
  const mouthHappy = document.getElementById('char-mouth-happy');
  const blushL     = document.getElementById('char-blush-l');
  const blushR     = document.getElementById('char-blush-r');
  const warnBadge  = document.getElementById('char-warn-badge');
  const readyBadge = document.getElementById('char-ready-badge');

  if (happy) {
    if (eyesNormal)  eyesNormal.setAttribute('opacity', '0');
    if (eyesHappy)   eyesHappy.setAttribute('opacity', '1');
    if (mouthNorm)   mouthNorm.setAttribute('opacity', '0');
    if (mouthHappy)  mouthHappy.setAttribute('opacity', '1');
    if (blushL)      blushL.setAttribute('opacity', '0.6');
    if (blushR)      blushR.setAttribute('opacity', '0.6');
    if (warnBadge)   warnBadge.setAttribute('opacity', '0');
    if (readyBadge)  readyBadge.setAttribute('opacity', '1');
  } else {
    if (eyesNormal)  eyesNormal.setAttribute('opacity', '1');
    if (eyesHappy)   eyesHappy.setAttribute('opacity', '0');
    if (mouthNorm)   mouthNorm.setAttribute('opacity', '1');
    if (mouthHappy)  mouthHappy.setAttribute('opacity', '0');
    if (blushL)      blushL.setAttribute('opacity', '0');
    if (blushR)      blushR.setAttribute('opacity', '0');
    if (warnBadge)   warnBadge.setAttribute('opacity', '1');
    if (readyBadge)  readyBadge.setAttribute('opacity', '0');
  }
}

function _triggerReadyAnimation() {
  // Buat karakter "loncat" sekali
  const svg = document.getElementById('apd-char-svg');
  if (!svg) return;
  svg.style.transition = 'transform 0.2s ease';
  svg.style.transform = 'translateY(-10px) scale(1.04)';
  setTimeout(() => {
    svg.style.transform = 'translateY(0) scale(1)';
  }, 220);
}

function proceedAfterAPD() {
  const type = apdPendingProcess;
  apdPendingProcess = null;
  const sec = { t1: 'tahap1', t2: 'tahap2', cuci: 'pencucian' }[type];
  if (!sec) { showSection('tahap1'); return; }
  showToast('🛡️ APD lengkap! Proses dimulai dengan aman.');
  showSection(sec);
  startProcess(type);
}

// Perbarui tampilan karakter saat halaman APD dibuka
(function patchShowSectionAPD() {
  const prev = window.showSection;
  window.showSection = function(id) {
    prev(id);
    if (id === 'apd') updateAPDProgress();
  };
})();

// ============ PROSES PENCUCIAN ============
// Tambah ke fungsi startProcess yang sudah ada
const origStartProcess = startProcess;
window.startProcess = function(type) {
  if (type === 'cuci') {
    const statusEl = document.getElementById('process-cuci-status');
    const fillEl   = document.getElementById('status-fill-cuci');
    const textEl   = document.getElementById('status-text-cuci');

    statusEl.classList.remove('hidden');

    const steps = [
      { pct: 10,  msg: '💧 Menyiapkan air hangat (40–50°C)...' },
      { pct: 25,  msg: '🫙 Menambahkan air ke biodiesel dan mengaduk perlahan...' },
      { pct: 40,  msg: '⏳ Didiamkan hingga lapisan terpisah...' },
      { pct: 55,  msg: '🧪 Membuang air cucian lapisan bawah...' },
      { pct: 65,  msg: '🔄 Pencucian ke-2: menambahkan air bersih lagi...' },
      { pct: 75,  msg: '📊 Mengukur pH air cucian...' },
      { pct: 85,  msg: '🌡️ Pengeringan: memanaskan biodiesel pada 65–70°C...' },
      { pct: 95,  msg: '💨 Menguapkan sisa air dari biodiesel...' },
      { pct: 100, msg: '🎉 Pencucian selesai! Biodiesel bersih siap untuk pengujian kualitas.' },
    ];

    let i = 0;
    function runStep() {
      if (i >= steps.length) {
        showToast('✅ Biodiesel bersih! Lanjutkan ke Hasil Pengolahan.');
        appState.visited['pencucian'] = true;
        updateProgress();
        return;
      }
      fillEl.style.width = steps[i].pct + '%';
      textEl.textContent = steps[i].msg;
      i++;
      setTimeout(runStep, 650);
    }
    runStep();
    return;
  }
  origStartProcess(type);
};

// ============ ILUSTRASI INTERAKTIF: PENCUCIAN ============
function showCWStep(idx) {
  for (let i = 0; i <= 3; i++) {
    const g   = document.getElementById('cw-s' + i);
    const btn = document.getElementById('cw-btn-' + i);
    const dot = document.getElementById('cw-dot-' + i);
    if (!g) continue;
    if (i === idx) {
      g.setAttribute('visibility', 'visible');
      if (btn) btn.classList.add('active');
      if (dot) dot.classList.add('active');
    } else {
      g.setAttribute('visibility', 'hidden');
      if (btn) btn.classList.remove('active');
      if (dot) dot.classList.remove('active');
    }
  }
}

// Patch showSection to init CW illustration
const prevShowSection = window.showSection;
window.showSection = function(id) {
  prevShowSection(id);
  if (id === 'pencucian') showCWStep(0);
};

// Update sectionLabels
sectionLabels['pencucian'] = 'Proses Pencucian Biodiesel';
