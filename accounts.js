'use strict';
/* التعامل مع Supabase من السيرفر: التحقق من المستخدم وتسجيل النتائج */
const DEFAULT_URL = 'https://cajwfqzinvuzogvypgpi.supabase.co';
const DEFAULT_KEY = 'sb_publishable_3kDdFxPNxBVRvBmSXGPh0A_sU15MO0_';

/* env: متغيرات البيئة (SUPABASE_URL و SUPABASE_PUBLISHABLE_KEY و SUPABASE_SERVICE_KEY) */
function createAccounts(env) {
env = env || {};
const URL_ = (env.SUPABASE_URL || DEFAULT_URL).replace(/\/$/, '');
const PUB = env.SUPABASE_PUBLISHABLE_KEY || DEFAULT_KEY;
const SECRET = env.SUPABASE_SERVICE_KEY || '';

/* مفاتيح Supabase الجديدة (sb_secret_...) مش JWT، فبتتبعت في apikey بس. المفاتيح القديمة (JWT) بتتبعت كمان في Authorization */
function svcHeaders() {
  const h = { apikey: SECRET, 'content-type': 'application/json' };
  if (!SECRET.startsWith('sb_')) h.authorization = 'Bearer ' + SECRET;
  return h;
}
async function call(path, opt) {
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 8000);
  try { return await fetch(URL_ + path, Object.assign({ signal: ctl.signal }, opt)); } finally { clearTimeout(tm); }
}

/* بيرجّع { id, username } لو التوكن سليم، أو null */
async function verify(jwt) {
  if (typeof jwt !== 'string' || jwt.length < 20 || jwt.length > 4000) return null;
  try {
    const h = { apikey: PUB, authorization: 'Bearer ' + jwt };
    const r = await call('/auth/v1/user', { headers: h });
    if (!r.ok) return null;
    const u = await r.json();
    if (!u || !u.id) return null;
    let username = (u.user_metadata && u.user_metadata.username) || '', avatar = '';
    let p = await call('/rest/v1/profiles?select=username,avatar,hide_board&id=eq.' + encodeURIComponent(u.id), { headers: h });
    if (!p.ok) p = await call('/rest/v1/profiles?select=username,avatar&id=eq.' + encodeURIComponent(u.id), { headers: h });
    if (!p.ok) p = await call('/rest/v1/profiles?select=username&id=eq.' + encodeURIComponent(u.id), { headers: h }); // قبل تشغيل ملف النقاط
    let hide = false;
    if (p.ok) { const rows = await p.json(); if (rows[0]) { hide = !!rows[0].hide_board; if (rows[0].username) username = rows[0].username; if (/^a\d{1,2}$/.test(rows[0].avatar || '')) avatar = rows[0].avatar; } }
    return { id: u.id, username: String(username || 'لاعب').slice(0, 24), avatar: avatar, hide: hide };
  } catch (e) { return null; }
}

/* تحديث إحصائيات لاعب (محتاج المفتاح السري، ومن غيره الدالة بتتجاهل بهدوء) */
async function recordResult(uid, res) {
  if (!SECRET) return false;
  const h = svcHeaders();
  try {
    const r = await call('/rest/v1/stats?select=*&user_id=eq.' + encodeURIComponent(uid), { headers: h });
    if (!r.ok) return false;
    const s = (await r.json())[0]; if (!s) return false;
    const streak = res.outcome === 'win' ? s.streak + 1 : res.outcome === 'loss' ? 0 : s.streak;
    const patch = {
      games: s.games + 1, wins: s.wins + (res.outcome === 'win' ? 1 : 0), losses: s.losses + (res.outcome === 'loss' ? 1 : 0),
      ties: s.ties + (res.outcome === 'tie' ? 1 : 0), basras: s.basras + res.basras, streak: streak, best_streak: Math.max(s.best_streak, streak)
    };
    const w = await call('/rest/v1/stats?user_id=eq.' + encodeURIComponent(uid), { method: 'PATCH', headers: h, body: JSON.stringify(patch) });
    return w.ok;
  } catch (e) { return false; }
}

/* إضافة (أو خصم) نقاط للاعب، بحد أدنى صفر. بترجّع المجموع الجديد أو null */
async function addPoints(uid, delta) {
  if (!SECRET || !Number.isInteger(delta)) return null;
  const h = svcHeaders();
  try {
    const r = await call('/rest/v1/stats?select=points&user_id=eq.' + encodeURIComponent(uid), { headers: h });
    if (!r.ok) return null;
    const row = (await r.json())[0]; if (!row || typeof row.points !== 'number') return null;
    const total = Math.max(0, row.points + delta);
    const w = await call('/rest/v1/stats?user_id=eq.' + encodeURIComponent(uid), { method: 'PATCH', headers: h, body: JSON.stringify({ points: total }) });
    return w.ok ? total : null;
  } catch (e) { return null; }
}

/* أرقام للأدمن: عدد اللاعبين المسجّلين والجدد وأعلى الترتيب (أسماء مستعارة بس، من غير إيميلات) */
async function adminStats() {
  if (!SECRET) return null;
  const h = svcHeaders();
  const cnt = async (q) => { try { const r = await call('/rest/v1/profiles?select=id' + q, { headers: Object.assign({ prefer: 'count=exact', range: '0-0' }, h) }); const m = /\/(\d+)/.exec(r.headers.get('content-range') || ''); return m ? +m[1] : null; } catch (e) { return null; } };
  const day = 86400000, since = (d) => '&created_at=gte.' + encodeURIComponent(new Date(Date.now() - d * day).toISOString());
  const out = { players: await cnt(''), new24h: await cnt(since(1)), new7d: await cnt(since(7)), games: null, top: [] };
  try {
    const r = await call('/rest/v1/stats?select=games,points,wins,user_id&order=points.desc&limit=5', { headers: h });
    if (r.ok) {
      const rows = await r.json();
      const ids = rows.map((x) => x.user_id).join(',');
      const pr = ids ? await call('/rest/v1/profiles?select=id,username&id=in.(' + ids + ')', { headers: h }) : null;
      const names = {}; if (pr && pr.ok) (await pr.json()).forEach((p) => { names[p.id] = p.username; });
      out.top = rows.map((x) => ({ name: names[x.user_id] || '—', points: x.points || 0, wins: x.wins || 0, games: x.games || 0 }));
    }
    const g = await call('/rest/v1/stats?select=games', { headers: h });
    if (g.ok) out.games = (await g.json()).reduce((t, x) => t + (x.games || 0), 0);
  } catch (e) { /* تجاهل */ }
  return out;
}

/* قايمة كل المستخدمين للأدمن (بحث بالاسم، 30 في الصفحة) */
async function adminUsers(q, off) {
  if (!SECRET) return null;
  const h = svcHeaders();
  q = String(q || '').replace(/[^\p{L}\p{N} _.-]/gu, '').slice(0, 24); off = Math.max(0, Math.min(100000, +off || 0));
  try {
    const path = '/rest/v1/profiles?select=id,username,avatar,created_at,hide_board&order=created_at.desc&limit=30&offset=' + off + (q ? '&username=ilike.' + encodeURIComponent('*' + q + '*') : '');
    const r = await call(path, { headers: Object.assign({ prefer: 'count=exact' }, h) });
    if (!r.ok) return null;
    const total = +((/\/(\d+)/.exec(r.headers.get('content-range') || '') || [])[1] || 0);
    const rows = await r.json();
    const ids = rows.map((x) => x.id).join(',');
    const st = {};
    if (ids) { const sr = await call('/rest/v1/stats?select=user_id,games,wins,points&user_id=in.(' + ids + ')', { headers: h }); if (sr.ok) (await sr.json()).forEach((x) => { st[x.user_id] = x; }); }
    return { total: total, users: rows.map((x) => ({ id: x.id, name: x.username, avatar: x.avatar || '', created: x.created_at, hidden: !!x.hide_board, points: (st[x.id] || {}).points || 0, games: (st[x.id] || {}).games || 0, wins: (st[x.id] || {}).wins || 0 })) };
  } catch (e) { return null; }
}
/* بروفايل لاعب واحد للأدمن: بيانات الحساب + الإحصائيات */
async function adminUser(uid) {
  if (!SECRET || typeof uid !== 'string' || !/^[0-9a-f-]{36}$/i.test(uid)) return null;
  const h = svcHeaders(), out = { id: uid };
  try {
    const [p, s, a] = await Promise.all([
      call('/rest/v1/profiles?select=username,avatar,created_at,hide_board&id=eq.' + uid, { headers: h }),
      call('/rest/v1/stats?select=*&user_id=eq.' + uid, { headers: h }),
      call('/auth/v1/admin/users/' + uid, { headers: h })
    ]);
    if (p.ok) { const x = (await p.json())[0]; if (x) { out.name = x.username; out.avatar = x.avatar || ''; out.created = x.created_at; out.hidden = !!x.hide_board; } }
    if (s.ok) out.stats = (await s.json())[0] || null;
    if (a.ok) { const x = await a.json(); out.email = x.email || ''; out.lastSignIn = x.last_sign_in_at || ''; out.provider = (x.app_metadata && x.app_metadata.provider) || ''; }
    return out.name ? out : null;
  } catch (e) { return null; }
}

/* فحص جاهزية قاعدة البيانات (بيرجّع true/false بس، من غير أي بيانات أو أسرار) */
async function diag() {
  const out = { secretSet: !!SECRET, serviceKeyWorks: false, profilesAvatar: false, profilesHideBoard: false, statsPoints: false, topPlayersRpc: false };
  if (!SECRET) return out;
  const h = svcHeaders();
  const ok = async (path, opt) => { try { return (await call(path, Object.assign({ headers: h }, opt || {}))).ok; } catch (e) { return false; } };
  try {
    const r = await call('/rest/v1/profiles?select=id&limit=1', { headers: h });
    out.status = r.status; out.keyPrefix = SECRET.slice(0, 7); out.keyLen = SECRET.length; out.jwtStyle = !SECRET.startsWith('sb_');
    if (!r.ok) { const t = await r.text(); out.error = t.slice(0, 160); }
  } catch (e) { out.error = 'fetch: ' + String(e.message || e).slice(0, 80); }
  out.serviceKeyWorks = out.status === 200;
  out.profilesAvatar = await ok('/rest/v1/profiles?select=avatar&limit=1');
  out.profilesHideBoard = await ok('/rest/v1/profiles?select=hide_board&limit=1');
  out.statsPoints = await ok('/rest/v1/stats?select=points&limit=1');
  out.topPlayersRpc = await ok('/rest/v1/rpc/top_players', { method: 'POST', body: JSON.stringify({ lim: 1 }) });
  return out;
}

return { verify, recordResult, addPoints, diag, adminStats, adminUsers, adminUser, config: { url: URL_, key: PUB }, canRecord: !!SECRET };
}

module.exports = { createAccounts };
