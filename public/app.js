import { SAMPLES } from './sample.js';
import { LANGUAGE_LIST } from './languages.js';

const $ = (s) => document.querySelector(s);
const TEXT = {
  en: { title: 'Your prescription', patient: 'Patient', prescriber: 'Doctor', date: 'Date', written: 'Written in', meds: 'Medicines', dose: 'Dose', duration: 'Duration', morning: 'Morning', afternoon: 'Afternoon', night: 'Night', notes: 'Other notes', check: 'What to check', ask: 'Ask your pharmacist', sample: 'Sample report with made-up data', print: 'Print or save as PDF', download: 'Download report', disclaimer: 'This is an automated reading and may contain mistakes. Compare it with your original prescription. Do not start, stop or change any medicine without your doctor or pharmacist.' },
  hi: { title: 'आपका पर्चा', patient: 'मरीज़', prescriber: 'डॉक्टर', date: 'तारीख', written: 'मूल भाषा', meds: 'दवाएँ', dose: 'खुराक', duration: 'अवधि', morning: 'सुबह', afternoon: 'दोपहर', night: 'रात', notes: 'अन्य निर्देश', check: 'क्या जाँचें', ask: 'फार्मासिस्ट से पूछें', sample: 'काल्पनिक डेटा वाली नमूना रिपोर्ट', print: 'प्रिंट करें या PDF बनाएँ', download: 'रिपोर्ट डाउनलोड करें', disclaimer: 'यह स्वचालित रूप से पढ़ी गई जानकारी है और इसमें गलती हो सकती है। इसे मूल पर्चे से मिलाएँ। डॉक्टर या फार्मासिस्ट से पूछे बिना कोई दवा शुरू, बंद या बदलें नहीं।' },
  fr: { title: 'Votre ordonnance', patient: 'Patient', prescriber: 'Médecin', date: 'Date', written: 'Rédigée en', meds: 'Médicaments', dose: 'Dose', duration: 'Durée', morning: 'Matin', afternoon: 'Après-midi', night: 'Nuit', notes: 'Autres consignes', check: 'Points à vérifier', ask: 'Demandez à votre pharmacien', sample: 'Exemple avec des données fictives', print: 'Imprimer ou enregistrer en PDF', download: 'Télécharger le rapport', disclaimer: 'Cette lecture automatique peut contenir des erreurs. Comparez-la avec votre ordonnance. Ne commencez, n’arrêtez et ne modifiez aucun traitement sans votre médecin ou pharmacien.' },
};
const DEMO = {
  en: ['Paracetamol: morning, afternoon, night, 3 days', 'Cetirizine: at bedtime, 5 days', 'Name unclear: ask your pharmacist'],
  hi: ['पैरासिटामोल: सुबह, दोपहर, रात, 3 दिन', 'सेटिरिज़िन: सोते समय, 5 दिन', 'नाम अस्पष्ट: फार्मासिस्ट से पूछें'],
  fr: ['Paracétamol : matin, midi et soir, 3 jours', 'Cétirizine : au coucher, 5 jours', 'Nom illisible : demandez au pharmacien'],
};
const ICONS = {
  morning: 'M4 22h24M9 22a7 7 0 0 1 14 0M16 6v5M7 12l3 3M25 12l-3 3',
  afternoon: 'M16 10a6 6 0 1 0 .1 0M16 3v3M16 26v3M3 16h3M26 16h3M7 7l2 2M23 23l2 2M7 25l2-2M23 9l2-2',
  night: 'M22 21A10 10 0 0 1 13 6a10 10 0 1 0 13 13 10 10 0 0 1-4 2z',
};

// Builds elements with textContent only, so model output is never read as HTML.
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  Object.assign(node, props);
  node.append(...children.filter(Boolean));
  return node;
}

function icon(path) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 32 32');
  svg.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', path);
  svg.append(p);
  return svg;
}

function medicine(m, t, i) {
  const line = (label, value) => value && el('p', {}, el('strong', { textContent: `${label}: ` }), value);
  const day = m.times?.length && el('div', { className: 'day' }, ...['morning', 'afternoon', 'night'].map((k) => {
    const on = m.times.includes(k);
    const slot = el('div', { className: `slot ${k}${on ? ' on' : ''}` }, icon(ICONS[k]), t[k]);
    slot.setAttribute('aria-label', `${t[k]}: ${on ? '✓' : '–'}`);
    return slot;
  }));
  const item = el('li', { className: `med${m.unclear ? ' unclear' : ''}` },
    el('div', {}, el('h3', { textContent: [m.name, m.strength].filter(Boolean).join(' ') }),
      line(t.dose, [m.dose, m.frequency].filter(Boolean).join(', ')), line(t.duration, m.duration),
      m.instructions && el('p', { textContent: m.instructions })),
    day);
  item.style.animationDelay = `${i * 0.12}s`;
  return item;
}

const RTL = ['ar', 'fa', 'he', 'ur'];

function sheetFor({ read, review, sample }, language, fileName) {
  // Built-in headings first, then the Safety agent's translations, then English.
  const t = { ...TEXT.en, ...(TEXT[language] ?? review.labels) };
  const meta = [['patient', read.patient], ['prescriber', read.prescriber], ['date', read.date], ['written', read.original_language]]
    .filter(([, value]) => value)
    .map(([k, value]) => el('div', {}, el('dt', { textContent: `${t[k]}:` }), el('dd', { textContent: value })));
  const section = (title, items, tag, make) => items?.length
    ? [el('h3', { textContent: title }), el(tag, { className: tag === 'ul' ? 'observations' : '' }, ...items.map(make))] : [];
  return el('article', { className: 'sheet', lang: language, dir: RTL.includes(language) ? 'rtl' : 'ltr' },
    sample && el('p', { className: 'sample-flag', textContent: t.sample }),
    fileName && el('p', { className: 'file-flag', textContent: fileName, dir: 'auto' }),
    el('h2', { textContent: t.title }), el('dl', { className: 'meta' }, ...meta),
    el('p', { textContent: review.summary }),
    el('h3', { textContent: t.meds }), el('ol', { className: 'meds' }, ...read.medicines.map((m, i) => medicine(m, t, i))),
    ...section(t.notes, read.other_notes, 'ol', (n) => el('li', { textContent: n })),
    ...section(t.check, review.observations, 'ul', (o) => el('li', { className: `level-${o.level}`, textContent: o.text })),
    ...section(t.ask, review.questions, 'ol', (q) => el('li', { textContent: q })),
    el('p', { className: 'disclaimer', textContent: t.disclaimer }),
    !TEXT[language] && el('p', { className: 'disclaimer', lang: 'en', dir: 'ltr', textContent: TEXT.en.disclaimer }));
}

function showReports(sheets, language) {
  const report = $('#report');
  if (!sheets.length) { report.hidden = true; return; }
  const t = TEXT[language] ?? TEXT.en;
  const tools = el('div', { className: 'tools' },
    el('button', { className: 'button primary', type: 'button', textContent: t.print, onclick: () => print() }),
    el('button', { className: 'button ghost', type: 'button', textContent: t.download, onclick: () => download(sheets, language) }));
  report.replaceChildren(...sheets, tools);
  report.hidden = false;
}

async function download(sheets, language) {
  // Inline the stylesheet so the saved file looks right without the site.
  const css = await (await fetch('/styles.css')).text();
  const html = `<!doctype html><html lang="${language}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>MediBridge report</title><style>${css}</style><body><div class="wrap section">${sheets.map((s) => s.outerHTML).join('')}</div>`;
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  el('a', { href: url, download: 'MediBridge_Report.html' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const MAX_FILES = 10;
const GAP_MS = 12_000; // two Gemini calls per file, kept under about 10 a minute
const form = $('#form');
const input = $('#file');
const drop = $('#drop');
let queue = []; // { file, state, note, sheet, language }
let busy = false;
let sampleShown = false;

form.language.append(...LANGUAGE_LIST.map(([code, english, own]) =>
  el('option', { value: code, textContent: own === english ? own : `${own} (${english})` })));

function fail(message) {
  $('#error').textContent = message;
  $('#error').hidden = !message;
}
function progress(step, message) {
  $('#pipeline').dataset.step = step;
  $('#status').textContent = message;
}
// Phone photos are large and n8n runs on a small computer, so shrink them in the browser first.
async function shrink(original) {
  if (!original.type.startsWith('image/')) return original;
  try {
    const bitmap = await createImageBitmap(original);
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && original.size <= 1024 * 1024) return original;
    const canvas = el('canvas', { width: Math.round(bitmap.width * scale), height: Math.round(bitmap.height * scale) });
    const g = canvas.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((done) => canvas.toBlob(done, 'image/jpeg', 0.85));
    return new File([blob], original.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' });
  } catch {
    return original; // the server checks the file again
  }
}

function drawQueue() {
  $('#queue').replaceChildren(...queue.map((item) => {
    const thumb = item.url && el('img', { src: item.url, alt: '' });
    return el('li', { className: `q-${item.state}` }, thumb || el('span', { className: 'pdf', textContent: 'PDF' }),
      el('span', { className: 'name', textContent: item.file.name, dir: 'auto' }),
      el('span', { className: 'state', textContent: item.note }));
  }));
}

async function choose(list) {
  if (busy || !list?.length) return;
  const total = list.length; // input.files empties when the input is reset
  const picked = [...list].slice(0, MAX_FILES);
  queue.forEach((item) => item.url && URL.revokeObjectURL(item.url));
  queue = await Promise.all(picked.map(async (original) => {
    const file = await shrink(original);
    const big = file.size > 3 * 1024 * 1024;
    return { file, state: big ? 'bad' : 'wait', note: big ? 'Larger than 3 MB' : 'Ready',
      url: file.type.startsWith('image/') ? URL.createObjectURL(file) : null };
  }));
  input.value = ''; // so the same files can be picked again
  fail(total > MAX_FILES ? `Only the first ${MAX_FILES} of ${total} files were added.` : '');
  $('#file-name').textContent = queue.length === 1 ? queue[0].file.name : `${queue.length} files chosen`;
  sampleShown = false;
  showReports([], form.language.value);
  progress('idle', '');
  drawQueue();
}

input.addEventListener('change', () => choose(input.files));
for (const type of ['dragenter', 'dragover']) drop.addEventListener(type, (e) => { e.preventDefault(); drop.classList.add('over'); });
for (const type of ['dragleave', 'drop']) drop.addEventListener(type, (e) => { e.preventDefault(); drop.classList.remove('over'); });
drop.addEventListener('drop', (e) => choose(e.dataTransfer.files));

async function analyze(file, language, say) {
  const body = new FormData();
  body.set('language', language);
  body.set('file', file);
  const res = await fetch('/api/analyze', { method: 'POST', body });
  if (!res.ok) {
    const error = new Error((await res.json().catch(() => ({}))).error ?? 'The server did not respond. Try again.');
    error.stop = res.status === 429 || res.status === 503;
    throw error;
  }
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  let result = null;
  for (;;) {
    const { value, done } = await reader.read();
    buffer += value ?? '';
    const lines = buffer.split('\n');
    buffer = lines.pop();
    for (const l of lines.filter(Boolean)) {
      const event = JSON.parse(l);
      if (event.error) {
        const error = new Error(event.error);
        error.stop = event.error.includes('quota');
        throw error;
      }
      if (event.step === 'wake') say('read', 'Connecting to the n8n workflow…');
      if (event.step === 'read') say('read', 'Reader agent is reading…');
      if (event.step === 'review') say('review', 'Safety agent is checking…');
      if (event.result) result = event.result;
    }
    if (done) break;
  }
  if (!result) throw new Error('The connection closed early. Try again.');
  return result;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const language = form.language.value;
  // Files already read in this language keep their report.
  const todo = queue.filter((item) => item.state !== 'bad' && !(item.state === 'done' && item.language === language));
  if (!queue.length) return fail('Add a photo or PDF of a prescription first.');
  if (!todo.length) return fail('These files are already read. Choose new files or another language.');
  fail('');
  sampleShown = false;
  busy = true;
  $('#go').disabled = true;
  todo.forEach((item) => Object.assign(item, { state: 'wait', note: 'Waiting', sheet: null }));
  const sheets = () => queue.filter((item) => item.sheet).map((item) => item.sheet);
  showReports(sheets(), language);
  $('#queue').scrollIntoView({ block: 'center' });
  let started = 0;
  let oldWorkflow = false;
  for (const [i, item] of todo.entries()) {
    const wait = started + GAP_MS - Date.now();
    if (started && wait > 0) await new Promise((done) => setTimeout(done, wait));
    started = Date.now();
    const say = (step, message) => {
      item.note = message;
      drawQueue();
      progress(step, `File ${i + 1} of ${todo.length}. ${message}`);
    };
    item.state = 'run';
    say('read', 'Sending…');
    try {
      const result = await analyze(item.file, language, say);
      if (!TEXT[language] && !result.review.labels) oldWorkflow = true;
      Object.assign(item, { state: 'done', language, note: 'Done', sheet: sheetFor(result, language, item.file.name) });
      showReports(sheets(), language);
    } catch (err) {
      Object.assign(item, { state: 'bad-run', note: err.message });
      if (err.stop) { fail(err.message); break; }
    }
    drawQueue();
  }
  todo.filter((item) => item.state === 'wait').forEach((item) => { item.note = 'Not read yet'; });
  drawQueue();
  const done = todo.filter((item) => item.state === 'done').length;
  progress(done ? 'done' : 'idle', `${done} of ${todo.length} reports ready.`);
  if (oldWorkflow) fail('n8n is still running the old workflow, so this language may not be used. Import the new workflow file into n8n.');
  else if (done < todo.length && $('#error').hidden) fail('Some files were not read. Press the button again to retry them.');
  busy = false;
  $('#go').disabled = false;
  if (done) $('#report').scrollIntoView({ block: 'start' });
});

function showSample() {
  if (busy) return;
  sampleShown = true;
  fail('');
  progress('done', '');
  const language = SAMPLES[form.language.value] ? form.language.value : 'en';
  showReports([sheetFor(SAMPLES[language], language)], language);
  $('#report').scrollIntoView({ block: 'start' });
}
document.querySelector('[data-sample]').addEventListener('click', showSample);
form.addEventListener('change', (e) => { if (e.target.name === 'language' && sampleShown) showSample(); });

function preview(language) {
  document.querySelectorAll('[data-demo]').forEach((n) => { n.textContent = DEMO[language][n.dataset.demo]; });
  document.querySelectorAll('[data-preview]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.preview === language));
  form.language.value = language;
  if (sampleShown) showSample();
}
document.querySelectorAll('[data-preview]').forEach((b) => b.addEventListener('click', () => preview(b.dataset.preview)));
preview('en');

for (let i = 0; i < 9; i += 1) {
  const c = document.createElement('i');
  c.style.cssText = `left:${(i * 11.7 + 3) % 97}%;animation-duration:${14 + (i % 4) * 5}s;animation-delay:-${i * 3}s`;
  $('.capsules').append(c);
}

fetch('/api/status').then((r) => r.json()).then(({ ready }) => {
  if (!ready) fail('Uploads are off until the server is set up. The sample report still works.');
}).catch(() => {});
