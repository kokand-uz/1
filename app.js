import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { CFG } from './config.js';
import { heroScene, productViewer } from './three-scene.js';
import { Cart } from './cart.js';
import { intro, revealCards, drawer, bump, magnetic } from './animations.js';
const sb = createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
const CATS = ['Mevalar', 'Şirinliklar', 'İçimliklar', 'Savatlar'];
const T = {
  uz: { nav_catalog: 'Katalog', nav_contact: 'Aloqa', hero_title: 'Meva dunyosi', hero_sub: 'Eng sara mevalar eşigingizgaça.', hero_btn: 'Xaridni boşlash', catalog: 'Katalog', cart: 'Savat', total: 'Jami:', checkout: 'Buyurtma berish', delivery: 'Yetkazib berish', pickup: 'Özi olib ketish', cash: 'Naqd pul', transfer: 'Bank ötkazmasi', send: 'Yuborish', cancel: 'Bekor qilish', name: 'Ismingiz', phone: 'Telefon', address: 'Manzil', all: 'Hammasi', add: 'Savatga', new: 'YANGI', soldout: 'TUGAGAN', unavailable: 'MAVJUD EMAS', sum: 'söm', ok: 'Buyurtma yuborildi!', err: 'Xatolik, qayta urinib köring', empty: 'Savat boş' },
  ru: { nav_catalog: 'Каталог', nav_contact: 'Контакты', hero_title: 'Мир свежих фруктов', hero_sub: 'Лучшие фрукты с доставкой до двери.', hero_btn: 'Начать покупки', catalog: 'Каталог', cart: 'Корзина', total: 'Итого:', checkout: 'Оформить заказ', delivery: 'Доставка', pickup: 'Самовывоз', cash: 'Наличными', transfer: 'Банковский перевод', send: 'Отправить', cancel: 'Отмена', name: 'Ваше имя', phone: 'Телефон', address: 'Адрес', all: 'Все', add: 'В корзину', new: 'НОВИНКА', soldout: 'РАСПРОДАНО', unavailable: 'НЕТ В ПРОДАЖЕ', sum: 'сум', ok: 'Заказ отправлен!', err: 'Ошибка, попробуйте снова', empty: 'Корзина пуста' },
};
let lang = localStorage.lang || 'uz', cat = 'all', products = [];
const $ = s => document.querySelector(s), t = k => T[lang][k] || k, fmt = n => Number(n).toLocaleString('ru-RU') + ' ' + t('sum');
const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 2500); };
function applyLang() {
  document.documentElement.lang = lang; $('#lang').textContent = lang === 'uz' ? 'RU' : 'UZ';
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
  document.querySelectorAll('[data-p]').forEach(e => e.placeholder = t(e.dataset.p));
  renderFilters(); renderGrid(false); renderCart();
}
function renderFilters() {
  $('#filters').innerHTML = ['all', ...CATS].map(c => `<button class="pill ${c === cat ? 'on' : ''}" data-c="${c}">${c === 'all' ? t('all') : c}</button>`).join('');
  $('#filters').onclick = e => { if (e.target.dataset.c) { cat = e.target.dataset.c; renderFilters(); renderGrid(true); } };
}
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function renderGrid(anim) {
  const list = products.filter(p => cat === 'all' || p.category === cat);
  $('#grid').innerHTML = list.map(p => {
    const off = p.status !== 'available', b = p.status === 'soldout' ? `<span class="badge red">${t('soldout')}</span>` : p.status === 'unavailable' ? `<span class="badge gray">${t('unavailable')}</span>` : p.is_new ? `<span class="badge">${t('new')}</span>` : '';
    return `<article class="card glass ${off ? 'off' : ''}" data-id="${p.id}">${b}<div class="view">${p.image_url ? `<img src="${esc(p.image_url)}" alt="">` : '🍊'}</div><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p><div class="row"><span class="price">${fmt(p.price)}</span><button class="pill add" ${off ? 'disabled' : ''}>${t('add')}</button></div></article>`;
  }).join('');
  list.forEach(p => { if (p.model_url) productViewer($(`[data-id="${p.id}"] .view`), p.model_url); });
  if (anim) revealCards();
}
$('#grid').onclick = e => {
  const id = e.target.closest('.card')?.dataset.id; const p = products.find(x => x.id === id);
  if (e.target.classList.contains('add') && p && p.status === 'available') { Cart.add(p); renderCart(); bump(); toast('✓ ' + p.name); }
};
function renderCart() {
  $('#cart-count').textContent = Cart.count(); $('#total').textContent = fmt(Cart.total());
  $('#items').innerHTML = Cart.all().map(i => `<div class="it"><span>${esc(i.name)}<br><small>${fmt(i.price)}</small></span><span><button data-d="-1" data-id="${i.id}">−</button> ${i.qty} <button data-d="1" data-id="${i.id}">+</button> <button data-d="0" data-id="${i.id}">✕</button></span></div>`).join('') || `<p>${t('empty')}</p>`;
  $('#checkout').disabled = !Cart.count();
}
$('#items').onclick = e => { const d = e.target.dataset; if (!d.id) return; d.d === '0' ? Cart.remove(d.id) : Cart.change(d.id, +d.d); renderCart(); };
$('#cart-btn').onclick = () => drawer(true); $('#close').onclick = () => drawer(false);
$('#checkout').onclick = () => $('#dlg').showModal(); $('#cancel').onclick = () => $('#dlg').close();
$('#lang').onclick = () => { lang = lang === 'uz' ? 'ru' : 'uz'; localStorage.lang = lang; applyLang(); };
$('#form').onsubmit = async e => {
  e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
  const { error } = await sb.functions.invoke('order', { body: { customer: f, items: Cart.all().map(i => ({ id: i.id, qty: i.qty })) } });
  if (error) return toast(t('err'));
  Cart.clear(); renderCart(); $('#dlg').close(); drawer(false); toast(t('ok'));
};
async function load() {
  const { data } = await sb.from('products').select('*').order('created_at', { ascending: false });
  products = data || []; renderGrid(true);
}
sb.channel('products').on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, load).subscribe();
applyLang(); heroScene($('#hero-canvas')); intro(); magnetic(); load();
