function getHijriYear() {
  try {
    const parts = new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura', {
      year: 'numeric'
    }).formatToParts(new Date());
    const year = parts.find(p => p.type === 'year' || p.type === 'relatedYear');
    if (year) {
      const digits = year.value.replace(/\D/g, '');
      if (digits) return digits;
    }
  } catch (e) {
    // fallback di bawah
  }
  const diff = Date.now() - Date.UTC(622, 6, 16);
  return String(Math.floor(diff / (354.367 * 86400000)) + 1);
}

const quotes = [
  [
    "Mata bisa salah melihat,",
    "telinga bisa salah mendengar,",
    "mulut bisa salah berbicara,",
    "hati dapat salah sangka.",
    "Maka, maafkanlah segala kesalahan",
    "baik yang disengaja maupun tidak."
  ],
  [
    "Idul Fitri bukan tentang baju baru,",
    "tapi tentang hati yang kembali suci",
    "dan saling memaafkan.",
    "Mohon maaf lahir dan batin."
  ],
  [
    "Seperti bulan yang kembali terang,",
    "semoga hati kita kembali bersih",
    "dan penuh keberkahan.",
    `Selamat Idul Fitri 1 Syawal ${getHijriYear()} H.`
  ],
  [
    "Takbir berkumandang membawa kemenangan,",
    "setelah sebulan menahan diri.",
    "Semoga amal ibadah kita diterima",
    "dan dosa kita diampuni.",
    "Selamat Idul Fitri!"
  ],
  [
    "Kesalahan adalah fitrah manusia,",
    "memaafkan adalah kemuliaan.",
    "Dengan penuh ketulusan,",
    "aku memohon maaf lahir dan batin."
  ],
  [
    "Ramadan pergi membawa ampunan,",
    "Syawal datang membawa harapan.",
    "Semoga cahaya Idul Fitri",
    "menyinari setiap langkah kita.",
    "Selamat Hari Raya Idul Fitri!"
  ],
  [
    "Minal aidzin wal faidzin,",
    "semoga kita termasuk orang-orang",
    "yang kembali fitrah.",
    "Mohon maaf atas segala khilaf."
  ]
];

const card = document.getElementById('card');
const detailsHeader = document.getElementById('details-header');
const yearEl = document.getElementById('hijri-year');
const coverYearEl = document.getElementById('cover-year');
const coverYearSvg = document.getElementById('cover-year-svg');
const recipientEl = document.getElementById('recipient-name');
const senderEl = document.getElementById('sender-name');
const greetingLine = document.getElementById('greeting-line');
const closingLine = document.getElementById('closing-line');
const signatureLine = document.getElementById('signature-line');
const quoteEl = document.getElementById('quote');
const shuffleBtn = document.getElementById('shuffle');
const music = document.getElementById('music');

const openShareBtn = document.getElementById('open-share');
const shareModal = document.getElementById('share-modal');
const closeShareBtn = document.getElementById('close-share');
const shareFromInput = document.getElementById('share-from');
const shareToInput = document.getElementById('share-to');
const shareLinkInput = document.getElementById('share-link');
const copyLinkBtn = document.getElementById('copy-link');
const nativeShareBtn = document.getElementById('native-share');
const shareFeedback = document.getElementById('share-feedback');

const SENDER_PARAMS = ['dari', 'nama', 'from'];
const RECIPIENT_PARAMS = ['kepada', 'to', 'name'];
const ALL_PERSONAL_PARAMS = [...SENDER_PARAMS, ...RECIPIENT_PARAMS];
const DEFAULT_SENDER = 'Cecep Maulana';
const DEFAULT_RECIPIENT = 'my friend';

function getFirstParam(keys) {
  const params = new URLSearchParams(window.location.search);
  for (const key of keys) {
    const raw = params.get(key);
    if (raw && raw.trim()) {
      return raw.trim().slice(0, 40);
    }
  }
  return '';
}

function getSenderName() {
  return getFirstParam(SENDER_PARAMS);
}

function getRecipientName() {
  return getFirstParam(RECIPIENT_PARAMS);
}

function isSharedLink() {
  return getSenderName().length > 0 || getRecipientName().length > 0;
}

function applySharedMode() {
  const shared = isSharedLink();
  document.body.classList.toggle('shared-view', shared);
  if (shared) {
    if (shuffleBtn) shuffleBtn.hidden = true;
    if (openShareBtn) openShareBtn.hidden = true;
    if (shareModal) shareModal.hidden = true;
  }
  updateResponsiveLayout();
  return shared;
}

function updateResponsiveLayout() {
  const vv = window.visualViewport;
  const vw = Math.round(vv ? vv.width : (document.documentElement.clientWidth || window.innerWidth));
  const vh = Math.round(vv ? vv.height : (document.documentElement.clientHeight || window.innerHeight));
  const isShared = document.body.classList.contains('shared-view');

  // Cadangkan ruang bawah untuk tombol "Bagikan Kartu" bila tampil
  let bottomReserve = 0;
  if (!isShared && openShareBtn) {
    const btnHeight = openShareBtn.offsetHeight || 40;
    const btnBottom = Math.min(24, Math.max(10, vh * 0.028));
    bottomReserve = btnHeight + btnBottom + 10;
  }

  const availW = Math.max(160, vw - 24);
  const availH = Math.max(160, vh - bottomReserve - 24);

  // Skala kartu tertutup (300x400 + margin bevel 3D)
  const closedScale = Math.min(1.15, availW / 320, availH / 420);

  // Skala satu halaman (300x400) untuk HP potret agar teks tetap besar & jelas
  const mobileOpenScale = Math.min(1.25, availW / 312, availH / 412);

  // Pada layar HP potret (lebar <= 640px & potret), fokuskan halaman kanan (isi teks);
  // lembar kiri (inside.svg) dibiarkan terpotong ke kiri layar tanpa memunculkan scroll.
  const isMobilePortrait = vw <= 640 && vh >= vw;

  let rotateDeg = 15;
  let openScale;
  let openShiftX = '124px';

  if (isMobilePortrait) {
    rotateDeg = 0;
    openShiftX = '0px';
    openScale = mobileOpenScale;
  } else {
    if (vh < 460) {
      rotateDeg = 0;
    } else if (vw < 820 || vh < 620) {
      rotateDeg = 8;
    }
    const rad = (rotateDeg * Math.PI) / 180;
    // Lebar & tinggi bentangan terbuka termasuk proyeksi perspektif sisi kiri yang mendekat ke kamera
    const spreadW = 564;
    const spreadH = 446;
    const rotW = spreadW * Math.cos(rad) + spreadH * Math.sin(rad);
    const rotH = spreadW * Math.sin(rad) + spreadH * Math.cos(rad);
    openScale = Math.min(1.15, availW / (rotW * 1.02), availH / (rotH * 1.02));
  }

  const root = document.documentElement.style;
  root.setProperty('--bottom-reserve', `${bottomReserve.toFixed(1)}px`);
  root.setProperty('--closed-scale', closedScale.toFixed(4));
  root.setProperty('--mobile-open-scale', mobileOpenScale.toFixed(4));
  root.setProperty('--open-scale', openScale.toFixed(4));
  root.setProperty('--open-rotate', `${rotateDeg}deg`);
  root.setProperty('--open-shift-x', openShiftX);
}

function applyPersonalization() {
  const recipient = getRecipientName();
  const sender = getSenderName();
  if (recipientEl) {
    recipientEl.textContent = recipient || DEFAULT_RECIPIENT;
  }
  if (senderEl) {
    senderEl.textContent = sender || DEFAULT_SENDER;
  }
  return { recipient, sender };
}

function updateHijriYear() {
  const year = getHijriYear();
  const recipient = getRecipientName();
  const sender = getSenderName();
  yearEl.textContent = `(${year} H)`;
  coverYearEl.textContent = `${year} H`;
  if (coverYearSvg) {
    coverYearSvg.setAttribute('aria-label', `${year} H`);
  }
  let title = `Selamat Hari Raya Idul Fitri ${year} H`;
  if (recipient) title += ` untuk ${recipient}`;
  if (sender) title += ` dari ${sender}`;
  document.title = title;
}

function buildShareUrl(from, to) {
  const url = new URL(window.location.href);
  url.hash = '';
  ALL_PERSONAL_PARAMS.forEach(key => url.searchParams.delete(key));
  const cleanFrom = (from || '').trim().slice(0, 40);
  const cleanTo = (to || '').trim().slice(0, 40);
  if (cleanFrom) {
    url.searchParams.set('dari', cleanFrom);
  }
  if (cleanTo) {
    url.searchParams.set('kepada', cleanTo);
  }
  return url.toString();
}

function updateShareLink() {
  if (shareLinkInput) {
    const fromVal = shareFromInput ? shareFromInput.value : '';
    const toVal = shareToInput ? shareToInput.value : '';
    shareLinkInput.value = buildShareUrl(fromVal, toVal);
  }
}

function showShareFeedback(msg) {
  if (!shareFeedback) return;
  shareFeedback.textContent = msg;
}

function openShareModal() {
  if (!shareModal) return;
  if (shareFromInput && !shareFromInput.value) {
    shareFromInput.value = getSenderName();
  }
  if (shareToInput && !shareToInput.value) {
    shareToInput.value = getRecipientName();
  }
  updateShareLink();
  showShareFeedback('');
  shareModal.hidden = false;
  if (shareFromInput) {
    shareFromInput.focus();
  }
}

function closeShareModal() {
  if (!shareModal) return;
  shareModal.hidden = true;
}

async function copyShareLink() {
  const url = shareLinkInput ? shareLinkInput.value : buildShareUrl('', '');
  let copied = false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(url);
      copied = true;
    }
  } catch (e) {
    copied = false;
  }
  if (!copied && shareLinkInput) {
    shareLinkInput.focus();
    shareLinkInput.select();
    try {
      copied = document.execCommand('copy');
    } catch (e) {
      copied = false;
    }
  }
  showShareFeedback(copied ? 'Link berhasil disalin!' : 'Gagal menyalin, salin manual dari kotak di atas.');
}

async function shareViaDevice() {
  const from = shareFromInput ? shareFromInput.value.trim().slice(0, 40) : '';
  const to = shareToInput ? shareToInput.value.trim().slice(0, 40) : '';
  const url = buildShareUrl(from, to);
  const year = getHijriYear();
  const title = `Selamat Hari Raya Idul Fitri ${year} H`;
  let text = `Assalamualaikum, Selamat Hari Raya Idul Fitri ${year} H, mohon maaf lahir dan batin.`;
  if (to && from) {
    text = `Assalamualaikum ${to}, ada kartu ucapan Idul Fitri ${year} H dari ${from}!`;
  } else if (to) {
    text = `Assalamualaikum ${to}, ada kartu ucapan Idul Fitri ${year} H untukmu!`;
  } else if (from) {
    text = `Assalamualaikum, ada kartu ucapan Idul Fitri ${year} H dari ${from}!`;
  }

  try {
    await navigator.share({ title, text, url });
    showShareFeedback('Kartu siap dibagikan!');
  } catch (e) {
    if (e && e.name !== 'AbortError') {
      copyShareLink();
    }
  }
}

let lastQuote = -1;
let writeTimers = [];
let writeSteps = [];

function cancelWriting() {
  writeTimers.forEach(id => clearTimeout(id));
  writeTimers = [];
  writeSteps.forEach(({ el }) => el.classList.remove('is-current'));
}

function resetWriting() {
  cancelWriting();
  if (detailsHeader) detailsHeader.classList.remove('is-visible');
  writeSteps.forEach(({ el }) => {
    el.classList.remove('is-visible', 'is-current');
  });
}

function showAllWritten() {
  cancelWriting();
  writeSteps.forEach(({ el }) => {
    el.classList.add('is-visible');
    el.classList.remove('is-current');
  });
  if (detailsHeader) detailsHeader.classList.add('is-visible');
}

function getCharDelay(ch) {
  if (ch === '.' || ch === '!' || ch === '?') return 320;
  if (ch === ',' || ch === ';') return 220;
  return 75;
}

function appendCharSpans(parent, text, steps, linePause = 0) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  words.forEach((word, wIdx) => {
    if (wIdx > 0) {
      const space = document.createElement('span');
      space.className = 'write-char';
      space.textContent = ' ';
      parent.appendChild(space);
      steps.push({ el: space, delay: 45, cursor: true });
    }
    const group = document.createElement('span');
    group.className = 'write-word-group';
    const chars = Array.from(word);
    chars.forEach((ch, cIdx) => {
      const span = document.createElement('span');
      span.className = 'write-char';
      span.textContent = ch;
      group.appendChild(span);
      const isLastOfLine = wIdx === words.length - 1 && cIdx === chars.length - 1;
      const delay = isLastOfLine && linePause ? linePause : getCharDelay(ch);
      steps.push({ el: span, delay, cursor: true });
    });
    parent.appendChild(group);
  });
}

function buildWritableContent(quoteLines) {
  const steps = [];
  const recipient = getRecipientName() || DEFAULT_RECIPIENT;
  const sender = getSenderName() || DEFAULT_SENDER;

  if (greetingLine) {
    greetingLine.innerHTML = '';
    appendCharSpans(greetingLine, 'Dear', steps, 55);
    const space = document.createElement('span');
    space.className = 'write-char';
    space.textContent = ' ';
    greetingLine.appendChild(space);
    steps.push({ el: space, delay: 45, cursor: true });

    const recHolder = document.createElement('span');
    recHolder.id = 'recipient-name';
    greetingLine.appendChild(recHolder);
    appendCharSpans(recHolder, `${recipient},`, steps, 480);
  }

  if (quoteEl) {
    quoteEl.innerHTML = '';
    quoteLines.forEach((line, lineIdx) => {
      const p = document.createElement('p');
      const isLastLine = lineIdx === quoteLines.length - 1;
      appendCharSpans(p, line, steps, isLastLine ? 520 : 420);
      quoteEl.appendChild(p);
    });
  }

  if (closingLine) {
    closingLine.innerHTML = '';
    appendCharSpans(closingLine, 'Dari teman baikmu!', steps, 400);
  }

  if (signatureLine) {
    const stars = signatureLine.querySelectorAll('.sig-star');
    const leftStar = stars[0];
    const rightStar = stars[1];
    const holder = document.getElementById('sender-name') || document.createElement('span');
    holder.id = 'sender-name';
    holder.innerHTML = '';

    if (leftStar) {
      leftStar.classList.add('write-char');
      leftStar.classList.remove('is-visible', 'is-current');
      steps.push({ el: leftStar, delay: 240, cursor: false });
    }
    appendCharSpans(holder, sender, steps, 220);
    if (rightStar) {
      rightStar.classList.add('write-char');
      rightStar.classList.remove('is-visible', 'is-current');
      steps.push({ el: rightStar, delay: 260, cursor: false });
    }
  }

  writeSteps = steps;
}

function startWriting(initialDelay = 450) {
  cancelWriting();
  if (!writeSteps.length) return;

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    showAllWritten();
    return;
  }

  resetWriting();
  let elapsed = initialDelay;
  let prevCursorEl = null;

  writeSteps.forEach((step, idx) => {
    const isLast = idx === writeSteps.length - 1;
    const prevEl = prevCursorEl;
    const tId = setTimeout(() => {
      if (prevEl) prevEl.classList.remove('is-current');
      step.el.classList.add('is-visible');
      if (!isLast && step.cursor) {
        step.el.classList.add('is-current');
      }
    }, elapsed);
    writeTimers.push(tId);
    if (step.cursor) prevCursorEl = step.el;
    elapsed += step.delay;
  });

  // Hapus kursor di akhir setelah tanda tangan selesai ditulis,
  // lalu tampilkan judul & tahun Hijriah secara smooth fade-in.
  const doneId = setTimeout(() => {
    writeSteps.forEach(({ el }) => el.classList.remove('is-current'));
    if (detailsHeader) detailsHeader.classList.add('is-visible');
  }, elapsed);
  writeTimers.push(doneId);
}

function showRandomQuote(animate = false) {
  let index;
  do {
    index = Math.floor(Math.random() * quotes.length);
  } while (quotes.length > 1 && index === lastQuote);
  lastQuote = index;

  buildWritableContent(quotes[index]);
  if (animate && card.classList.contains('open')) {
    startWriting(80);
  } else if (card.classList.contains('open')) {
    showAllWritten();
  }
}

function playMusicImmediately() {
  if (!music) return;
  const playPromise = music.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch(() => {});
  }
}

function toggleBook() {
  const isOpening = !card.classList.contains('open');
  if (isOpening) {
    updateResponsiveLayout();
    playMusicImmediately();
    card.classList.add('open');
    startWriting(480);
  } else {
    if (music) music.pause();
    card.classList.remove('open');
    resetWriting();
  }
}

card.addEventListener('click', toggleBook);

shuffleBtn.addEventListener('click', e => {
  e.stopPropagation();
  showRandomQuote(true);
});

if (openShareBtn) {
  openShareBtn.addEventListener('click', e => {
    e.stopPropagation();
    openShareModal();
  });
}

if (closeShareBtn) {
  closeShareBtn.addEventListener('click', closeShareModal);
}

if (shareModal) {
  shareModal.addEventListener('click', e => {
    if (e.target === shareModal) closeShareModal();
  });
}

[shareFromInput, shareToInput].forEach(input => {
  if (input) {
    input.addEventListener('input', () => {
      updateShareLink();
      showShareFeedback('');
    });
  }
});

if (shareLinkInput) {
  shareLinkInput.addEventListener('click', () => {
    shareLinkInput.select();
  });
}

if (copyLinkBtn) {
  copyLinkBtn.addEventListener('click', copyShareLink);
}

if (nativeShareBtn && typeof navigator.share === 'function') {
  nativeShareBtn.hidden = false;
  nativeShareBtn.addEventListener('click', shareViaDevice);
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && shareModal && !shareModal.hidden) {
    closeShareModal();
  }
});

window.addEventListener('resize', updateResponsiveLayout);
window.addEventListener('orientationchange', () => {
  setTimeout(updateResponsiveLayout, 80);
});
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', updateResponsiveLayout);
}

applySharedMode();
applyPersonalization();
updateHijriYear();
showRandomQuote();
updateShareLink();
updateResponsiveLayout();
