const $ = id => document.getElementById(id);
function el(tag, text, cls) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}
function link(href, text, cls) {
  const a = el('a', text, cls);
  a.href = href;
  return a;
}

let cars = [];
try { cars = JSON.parse(localStorage.getItem('cars')) || []; } catch {}

// ===== الموديلات =====
function showModels(type) {
  $('modelsGrid').replaceChildren(...models
    .filter(m => type === 'الكل' || m[1] === type)
    .map(([name, kind]) => {
      const a = link('#model/' + encodeURIComponent(name), '', 'card tap');
      a.append(el('h3', name), el('small', kind));
      return a;
    }));
}
['الكل', ...new Set(models.map(m => m[1]))].forEach((type, i) => {
  const b = el('button', type, i === 0 ? 'active' : '');
  b.onclick = () => {
    document.querySelectorAll('#filters button').forEach(x => x.classList.toggle('active', x === b));
    showModels(type);
  };
  $('filters').append(b);
});

// ===== الأعطال =====
function showFaults() {
  const q = $('faultSearch').value.trim();
  const found = faults.filter(f => f.join(' ').includes(q));
  $('faultList').replaceChildren(...found.map(([name, level, cause, effect, tip]) => {
    const d = el('details');
    d.append(el('summary', name, level), el('p', 'السبب: ' + cause), el('p', 'التأثير: ' + effect), el('p', 'النصيحة: ' + tip));
    return d;
  }));
  if (!found.length) $('faultList').append(el('p', 'مفيش عطل بالكلمة دي'));
}

// ===== السوق =====
const price = c => Number(c.price).toLocaleString('ar-EG') + ' جنيه';
function photo(c) {
  const img = el('img');
  img.src = c.photo;
  img.alt = c.model;
  return img;
}
function showCars() {
  const q = $('carSearch').value.trim().toLowerCase();
  const found = cars.filter(c => (c.model + ' ' + c.city).toLowerCase().includes(q));
  $('listings').replaceChildren(...found.map(c => {
    const a = link('#car/' + c.id, '', 'card tap');
    if (c.photo) a.append(photo(c));
    a.append(el('h3', c.model + ' ' + c.year), el('small', price(c)), el('p', c.city));
    return a;
  }));
  if (!found.length) $('listings').append(el('p', 'مفيش إعلانات'));
}

// ===== صفحات التفاصيل =====
function showDetail(type, key) {
  const box = el('div', '', 'card');
  if (type === 'model') {
    const m = models.find(x => x[0] === key);
    if (!m) return false;
    const chips = el('div', '', 'chips');
    chips.append(...variants[key].split('،').map(v => el('span', v.trim())));
    box.append(el('h3', m[0]), el('small', m[1]), el('p', m[2]), chips);
  } else {
    const c = cars.find(x => String(x.id) === key);
    if (!c) return false;
    if (c.photo) box.append(photo(c));
    box.append(el('h3', c.model + ' ' + c.year), el('small', price(c)),
      el('p', Number(c.km).toLocaleString('ar-EG') + ' كم - ' + c.city), el('p', c.desc),
      link('tel:' + c.phone, 'اتصل ' + c.phone, 'main-btn call'));
  }
  $('detail').replaceChildren(link(type === 'model' ? '#models' : '#buy', 'رجوع', 'back'), box);
  return true;
}

// ===== التنقل (زرار الرجوع في أندرويد بيشتغل معاه) =====
function route() {
  const [page, key] = location.hash.slice(1).split('/');
  let id = ['models', 'faults', 'buy', 'sell'].includes(page) ? page : 'models';
  if ((page === 'model' || page === 'car') && showDetail(page, decodeURIComponent(key || ''))) id = 'detail';
  const tab = page === 'car' ? 'buy' : page === 'model' || id === 'models' ? 'models' : id;
  document.querySelectorAll('section').forEach(s => s.hidden = s.id !== id);
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('active', a.hash === '#' + tab));
  scrollTo(0, 0);
}

// ===== إضافة إعلان =====
// بنصغر الصورة عشان تتحفظ على الموبايل
async function shrink(file) {
  const bmp = await createImageBitmap(file);
  const canvas = el('canvas');
  canvas.width = Math.min(600, bmp.width);
  canvas.height = bmp.height * canvas.width / bmp.width;
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.7);
}
models.forEach(m => $('model').append(el('option', m[0])));
$('model').prepend(new Option('اختار الموديل', ''));
$('model').value = '';
$('sellForm').addEventListener('submit', async e => {
  e.preventDefault();
  const car = { id: Date.now() };
  ['model','year','price','km','city','phone','desc'].forEach(k => car[k] = $(k).value.trim());
  const file = $('photo').files[0];
  if (file) try { car.photo = await shrink(file); } catch { alert('الصورة ما اتقرتش، الإعلان هيتنشر من غيرها'); }
  cars.unshift(car);
  try { localStorage.setItem('cars', JSON.stringify(cars)); }
  catch { alert('مساحة التخزين مليانة، الإعلان مش هيتحفظ'); }
  $('sellForm').reset();
  $('carSearch').value = '';
  showCars();
  location.hash = 'buy';
});

$('faultSearch').addEventListener('input', showFaults);
$('carSearch').addEventListener('input', showCars);
addEventListener('hashchange', route);
showModels('الكل');
showFaults();
showCars();
route();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
