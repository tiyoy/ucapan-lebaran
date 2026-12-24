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
    "Selamat Idul Fitri 1 Syawal."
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
const yearEl = document.getElementById('hijri-year');
const coverYearEl = document.getElementById('cover-year');
const coverYearSvg = document.getElementById('cover-year-svg');
const recipientEl = document.getElementById('recipient-name');
const senderEl = document.getElementById('sender-name');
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
  return shared;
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
  let text = `Selamat Hari Raya Idul Fitri ${year} H, mohon maaf lahir dan batin.`;
  if (to && from) {
    text = `Halo ${to}, ada kartu ucapan Idul Fitri ${year} H dari ${from}!`;
  } else if (to) {
    text = `Halo ${to}, ada kartu ucapan Idul Fitri ${year} H untukmu!`;
  } else if (from) {
    text = `Ada kartu ucapan Idul Fitri ${year} H dari ${from}!`;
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

function showRandomQuote() {
  let index;
  do {
    index = Math.floor(Math.random() * quotes.length);
  } while (quotes.length > 1 && index === lastQuote);
  lastQuote = index;

  quoteEl.innerHTML = '';
  quotes[index].forEach(line => {
    const p = document.createElement('p');
    p.textContent = line;
    quoteEl.appendChild(p);
  });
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
    playMusicImmediately();
  } else if (music) {
    music.pause();
  }
  card.classList.toggle('open');
}

card.addEventListener('click', toggleBook);

shuffleBtn.addEventListener('click', e => {
  e.stopPropagation();
  showRandomQuote();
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

applySharedMode();
applyPersonalization();
updateHijriYear();
showRandomQuote();
updateShareLink();
