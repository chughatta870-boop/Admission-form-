const $ = id => document.getElementById(id);
const form = $('form'), canvas = $('paper'), ctx = canvas.getContext('2d');
const KEY = 'adm124_records';
let editId = null;

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const store = list => {
  try { localStorage.setItem(KEY, JSON.stringify(list)); return true; }
  catch { toast('Save nahi hua: storage full ya band hai'); return false; }
};
const data = () => Object.fromEntries(new FormData(form));
const dmy = v => v ? v.split('-').reverse().join('-') : '';

function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(t.timer); t.timer = setTimeout(() => t.classList.remove('show'), 2500);
}

/* ---- DOB in words ---- */
const ones = ['', 'One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
const tens = ['', '', 'Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
const ord = ['', 'First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Tenth','Eleventh','Twelfth','Thirteenth','Fourteenth','Fifteenth','Sixteenth','Seventeenth','Eighteenth','Nineteenth','Twentieth','Twenty First','Twenty Second','Twenty Third','Twenty Fourth','Twenty Fifth','Twenty Sixth','Twenty Seventh','Twenty Eighth','Twenty Ninth','Thirtieth','Thirty First'];
const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const two = n => n < 20 ? ones[n] : (tens[Math.floor(n / 10)] + ' ' + ones[n % 10]).trim();
function dateWords(v) {
  const [y, m, d] = v.split('-').map(Number);
  if (!y || y < 1900) return '';
  const year = y >= 2000 ? ('Two Thousand ' + two(y - 2000)).trim() : 'Nineteen Hundred ' + two(y - 1900);
  return `${ord[d]} ${months[m - 1]} ${year}`.trim();
}

/* ---- Form drawing (A4) ---- */
function text(t, x, y, size, o = {}) {
  ctx.font = `${o.bold ? 'bold ' : ''}${size}px "Times New Roman", serif`;
  ctx.textAlign = o.align || 'left'; ctx.direction = 'ltr'; ctx.fillStyle = o.color || '#000';
  ctx.fillText(t, x, y, o.max);
  return ctx.measureText(t).width;
}
function line(x1, y1, x2, y2, dotted) {
  ctx.beginPath(); ctx.setLineDash(dotted ? [3, 5] : []); ctx.lineWidth = 2; ctx.strokeStyle = '#222';
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]);
}
function field(label, value, x, end, y, extra = '') {
  let w = text(label, x, y, 30, { bold: true });
  if (extra) w += text(' ' + extra, x + w, y, 30) ;
  const start = x + w + 14;
  line(start, y + 6, end, y + 6, true);
  if (value) text(value, start + 8, y, 31, { color: '#0b2a7a', max: end - start - 12 });
}
function urdu(t, x, y, size, bold) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px "Noto Nastaliq Urdu", serif`;
  ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.fillStyle = '#000';
  ctx.fillText(t, x, y, 1040);
  return ctx.measureText(t).width;
}
function emblem(x, y) {
  ctx.lineWidth = 3; ctx.strokeStyle = '#222';
  ctx.beginPath(); ctx.arc(x, y, 42, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - 5);
  ctx.quadraticCurveTo(x - 14, y - 18, x - 28, y - 10); ctx.lineTo(x - 28, y + 18);
  ctx.quadraticCurveTo(x - 14, y + 10, x, y + 22);
  ctx.quadraticCurveTo(x + 14, y + 10, x + 28, y + 18); ctx.lineTo(x + 28, y - 10);
  ctx.quadraticCurveTo(x + 14, y - 18, x, y - 5); ctx.lineTo(x, y + 22); ctx.stroke();
}
function draw(d) {
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1240, 1754);
  ctx.strokeStyle = '#222'; ctx.lineWidth = 2;
  ctx.strokeRect(30, 25, 1180, 1700); ctx.strokeRect(40, 35, 1160, 1680);
  text('Government High School Chak No. 124 NB Sillanwali, Sargodha', 620, 105, 46, { bold: true, align: 'center', max: 1110 });
  line(70, 165, 555, 165); line(685, 165, 1170, 165); emblem(620, 165);
  ctx.strokeRect(275, 222, 690, 90); ctx.strokeRect(282, 229, 676, 76);
  text('ADMISSION FORM', 620, 289, 66, { bold: true, align: 'center' });
  const L = 72, R = 1168;
  field('Name', d.name, L, R, 385);
  field('Father Name', d.father, L, 785, 451); field('Cast', d.cast, 812, R, 451);
  field('Address', d.address, L, R, 517);
  field('Guardian Name', d.guardian, L, R, 583, 'if any');
  field('DOB', dmy(d.dob), L, 585, 649, '(in digits)'); field('DOB', d.dobw, 625, R, 649, '(in words)');
  field('Admission Date', dmy(d.adate), L, 590, 715); field('Enrollment Number', d.enroll, 625, R, 715);
  field('B-Form No.', d.bform, L, 720, 781);
  field('CNIC No.', d.cnic, L, 730, 847);
  field('Phone No.', d.phone, L, 730, 913);
  field('Father Profession', d.prof, L, 665, 979); field('Monthly Income', d.income, 692, R, 979);
  [['New Admission', 'new', 1045], ['Re-Admission', 're', 1111]].forEach(([label, v, y]) => {
    text(label, L, y, 30, { bold: true }); ctx.lineWidth = 2; ctx.strokeRect(310, y - 28, 36, 36);
    if (d.type === v) text('✓', 328, y + 3, 40, { bold: true, align: 'center', color: '#0b2a7a' });
  });
  field('Class', d.cls, 694, R, 1045);

  ctx.strokeRect(70, 1150, 1100, 350);
  urdu('بیان حلفی', 710, 1205, 42, true);
  line(280, 1190, 460, 1190); line(780, 1190, 960, 1190);
  let x = 1145;
  x -= urdu('میں مسمیٰ', x, 1280, 31) + 12;
  line(x - 380, 1288, x, 1288, true);
  const who = d.guardian || d.father;
  if (who) { ctx.textAlign = 'center'; ctx.direction = 'inherit'; ctx.fillStyle = '#0b2a7a'; ctx.fillText(who, x - 190, 1278, 370); }
  urdu('والد / سرپرست حلفاً بیان کرتا ہوں کہ', x - 392, 1280, 31);
  urdu('اوپر درج تمام کوائف جو میں نے بتائے ہیں بالکل درست ہیں۔ بچے کی تاریخ پیدائش', 1145, 1346, 31);
  urdu('بی فارم کے مطابق درست درج کی گئی ہے۔ اگر کوئی کوائف غلط ثابت ہوئے تو میں خود', 1145, 1412, 31);
  urdu('ذمہ دار ہوں گا۔', 1145, 1475, 31);

  [['Sign Father/Guardian', 220], ['Thumb Impression', 620], ['Head Master Sign & Stamp', 1000]].forEach(([t, cx]) => {
    text(t, cx, 1580, 29, { bold: true, align: 'center' });
    line(cx - 145, 1640, cx + 145, 1640, true);
  });
  text('M Ijaz · GHS 124/NB', 620, 1695, 20, { align: 'center', color: '#888' });
}

/* ---- Records ---- */
function fill(r) {
  form.reset(); editId = r ? r.id : null;
  if (r) for (const el of form.elements) if (el.name) el.value = r[el.name] || (el.name === 'type' ? 'new' : '');
  form.querySelector('.primary').textContent = editId ? 'Update' : 'Save';
  draw(data());
}
function save() {
  const list = load(), id = editId || Date.now();
  const rec = { ...data(), id }, i = list.findIndex(r => r.id === id);
  i < 0 ? list.unshift(rec) : list[i] = rec;
  if (!store(list)) return;
  editId = id; form.querySelector('.primary').textContent = 'Update';
  render(); toast('Form save ho gaya');
}
function render() {
  const list = load(), q = $('search').value.toLowerCase();
  $('count').textContent = list.length;
  const ul = $('list'); ul.textContent = '';
  const found = list.filter(r => [r.name, r.father, r.enroll, r.phone, r.cls].join(' ').toLowerCase().includes(q));
  if (!found.length) ul.textContent = 'Koi record nahi mila.';
  for (const r of found) {
    const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('small'), box = document.createElement('div');
    b.textContent = r.name;
    s.textContent = `Father: ${r.father || '-'} | Class: ${r.cls || '-'} | No: ${r.enroll || '-'}`;
    for (const [act, label] of [['edit', 'Edit'], ['share', 'Share'], ['download', 'Download'], ['delete', 'Delete']]) {
      const btn = document.createElement('button');
      btn.textContent = label; if (act === 'delete') btn.className = 'del';
      btn.onclick = () => action(act, r);
      box.append(btn);
    }
    li.append(b, s, box); ul.append(li);
  }
}

/* ---- Actions ---- */
const blobNow = () => new Promise(res => canvas.toBlob(res, 'image/png'));
const fileName = d => `Admission-${(d.name || 'blank').trim().replace(/[\\/:*?"<>|\s]+/g, '_')}.png`;
function saveFile(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
async function action(act, r) {
  if (act === 'edit') { fill(r); show('form'); return; }
  if (act === 'new') { fill(); return; }
  if (act === 'delete') {
    if (!confirm(`${r.name} ka form delete karen?`)) return;
    store(load().filter(x => x.id !== r.id));
    if (editId === r.id) fill();
    render(); toast('Delete ho gaya'); return;
  }
  const d = r || data();
  draw(d);
  if (act === 'print') { window.print(); return; }
  const blob = await blobNow(), name = fileName(d);
  draw(data());
  if (act === 'download') { saveFile(blob, name); toast('Download ho gaya'); return; }
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Admission Form' }); }
    catch (e) { if (e.name !== 'AbortError') toast('Share nahi hua, Download use karen'); }
  } else { saveFile(blob, name); toast('Share support nahi, file download ho gayi'); }
}
function show(view) {
  $('formView').hidden = view !== 'form'; $('listView').hidden = view !== 'list';
  $('tabForm').classList.toggle('on', view === 'form');
  $('tabList').classList.toggle('on', view === 'list');
  scrollTo(0, 0);
}

/* ---- Events ---- */
form.onsubmit = e => { e.preventDefault(); save(); };
form.oninput = e => {
  const el = e.target;
  if (el.name === 'dob') form.elements.dobw.value = dateWords(el.value);
  if (el.name === 'bform' || el.name === 'cnic') {
    const n = el.value.replace(/\D/g, '').slice(0, 13);
    el.value = [n.slice(0, 5), n.slice(5, 12), n.slice(12)].filter(Boolean).join('-');
  }
  draw(data());
};
form.querySelectorAll('[data-act]').forEach(b => b.onclick = () => action(b.dataset.act));
$('tabForm').onclick = () => show('form');
$('tabList').onclick = () => show('list');
$('search').oninput = render;
$('backup').onclick = () => saveFile(new Blob([JSON.stringify(load())], { type: 'application/json' }), 'admission-backup.json');
$('restore').onchange = async e => {
  try {
    const incoming = JSON.parse(await e.target.files[0].text());
    if (!Array.isArray(incoming) || !incoming.every(r => r && r.id)) throw 0;
    const map = new Map([...load(), ...incoming].map(r => [r.id, r]));
    if (store([...map.values()])) toast('Backup restore ho gaya');
    render();
  } catch { toast('Ye sahi backup file nahi hai'); }
  e.target.value = '';
};

fill(); render();
if (new URLSearchParams(location.search).get('action') === 'saved') show('list');
const redraw = () => draw(data());
if (document.fonts) Promise.all([
  document.fonts.load('31px "Noto Nastaliq Urdu"', 'بیان'),
  document.fonts.load('bold 42px "Noto Nastaliq Urdu"', 'بیان')
]).then(redraw, redraw);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
