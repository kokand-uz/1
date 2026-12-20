const KEY = 'mevamix-cart'; let items = JSON.parse(localStorage.getItem(KEY) || '{}');
const save = () => localStorage.setItem(KEY, JSON.stringify(items));
export const Cart = {
  all: () => Object.values(items),
  add(p) { items[p.id] = items[p.id] ? { ...items[p.id], qty: items[p.id].qty + 1 } : { id: p.id, name: p.name, price: p.price, qty: 1 }; save(); },
  change(id, d) { if (!items[id]) return; items[id].qty += d; if (items[id].qty <= 0) delete items[id]; save(); },
  remove(id) { delete items[id]; save(); },
  clear() { items = {}; save(); },
  count: () => Object.values(items).reduce((a, i) => a + i.qty, 0),
  total: () => Object.values(items).reduce((a, i) => a + i.qty * i.price, 0),
};
