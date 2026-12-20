import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const { customer, items } = await req.json();
    if (!customer?.name || !customer?.phone || !Array.isArray(items) || !items.length) return json({ error: 'bad' }, 400);
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data } = await sb.from('products').select('id,name,price,status').in('id', items.map((i: any) => i.id));
    let total = 0; const lines: string[] = [];
    for (const i of items) {
      const p = data?.find((x: any) => x.id === i.id); const q = Math.min(Math.max(parseInt(i.qty) || 0, 1), 99);
      if (!p || p.status !== 'available') return json({ error: 'unavailable' }, 409);
      total += p.price * q; lines.push(`• ${p.name} × ${q} = ${p.price * q}`);
    }
    await sb.from('orders').insert({ customer, items, total });
    const text = `🛒 Yangi buyurtma / Новый заказ\n👤 ${customer.name}\n📞 ${customer.phone}\n🚚 ${customer.delivery}${customer.address ? ' — ' + customer.address : ''}\n💳 ${customer.payment}\n\n${lines.join('\n')}\n\nJami: ${total} söm`;
    const r = await fetch(`https://api.telegram.org/bot${Deno.env.get('TELEGRAM_BOT_TOKEN')}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: Deno.env.get('TELEGRAM_CHAT_ID'), text }) });
    if (!r.ok) return json({ error: 'telegram' }, 502);
    return json({ ok: true });
  } catch (e) { return json({ error: String(e) }, 500); }
});
