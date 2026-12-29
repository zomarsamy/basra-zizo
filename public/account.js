/* © 2026 Omar Samy. All rights reserved. Basra Zizo (بصرة زيزو). Unauthorized copying or republishing is prohibited. */
/* حسابات اللاعبين: تسجيل، أصحاب، إحصائيات (بتكلم Supabase مباشرة بمفتاح عام، والحماية بـ RLS) */
(function () {
'use strict';
let cfg = null, sess = null, me = null;
const KEY = 'bz.acct';
/* الاسم: أي حروف أو أرقام أو رموز، من حرفين لـ24 حرف، من غير تكرار (الفرق بين الكبير والصغير مش بيتحسب) */
const NAME_RE = { test: (n) => typeof n === 'string' && n === n.trim() && [...n].length >= 2 && [...n].length <= 24 && !/[\u0000-\u001f\u007f<>]/.test(n) };
const likeEsc = (n) => n.replace(/[\\%_*]/g, (m) => '\\' + m);
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
const save = (s) => { try { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY); } catch (e) { /* تجاهل */ } };

async function raw(path, opt, auth) {
  const h = Object.assign({ apikey: cfg.key, 'content-type': 'application/json' }, (opt && opt.headers) || {});
  if (auth) h.authorization = 'Bearer ' + auth;
  const r = await fetch(cfg.url + path, Object.assign({}, opt, { headers: h }));
  let body = null; try { body = await r.json(); } catch (e) { /* مفيش رد */ }
  return { ok: r.ok, status: r.status, body };
}
function setSession(b) {
  sess = { access: b.access_token, refresh: b.refresh_token, exp: Date.now() + (b.expires_in || 3600) * 1000 - 60000 };
  save(sess);
}
let refreshing = null;
async function token() {
  if (!sess) return null;
  if (Date.now() < sess.exp) return sess.access;
  /* طلب تجديد واحد بس في نفس الوقت: توكن التجديد بيشتغل مرة واحدة، ولو اتبعت مرتين التاني بيفشل وكان بيطلّعك */
  if (!refreshing) refreshing = (async () => {
    try {
      const r = await raw('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: sess.refresh }) });
      if (r.ok && r.body && r.body.access_token) { setSession(r.body); return sess.access; }
      if (r.status === 400 || r.status === 401 || r.status === 403) { sess = null; me = null; save(null); }
      return null;
    } catch (e) { return null; } /* مفيش نت: نسيب الجلسة زي ما هي */
    finally { refreshing = null; }
  })();
  return refreshing;
}
async function rest(path, opt) {
  const t = await token(); if (!t) throw new Error('auth');
  const r = await raw('/rest/v1/' + path, opt, t);
  if (!r.ok) throw new Error((r.body && (r.body.message || r.body.error)) || 'error');
  return r.body;
}
function errCode(r) {
  const m = String((r.body && (r.body.msg || r.body.error_description || r.body.message)) || '').toLowerCase();
  if (/database error/.test(m)) return 'nametaken';
  if (/already|registered|exists/.test(m)) return 'exists';
  if (/invalid login|credentials/.test(m)) return 'badlogin';
  if (/password/.test(m)) return 'weakpw';
  if (/email/.test(m)) return 'bademail';
  if (/rate|too many|seconds/.test(m)) return 'rate';
  return 'generic';
}
async function loadMe() {
  const t = await token(); if (!t) return null;
  const u = await raw('/auth/v1/user', null, t);
  if (!u.ok) { sess = null; save(null); return null; }
  let p;
  try { p = await rest('profiles?select=username,avatar,hide_board&id=eq.' + u.body.id); } catch (e) { p = await rest('profiles?select=username&id=eq.' + u.body.id); } // لو ملف النقاط لسه ما اتشغلش
  me = { id: u.body.id, email: u.body.email, username: (p[0] && p[0].username) || (u.body.user_metadata && u.body.user_metadata.username) || 'لاعب',
    avatar: (p[0] && /^a\d{1,2}$/.test(p[0].avatar || '') ? p[0].avatar : ''), hideBoard: !!(p[0] && p[0].hide_board), points: 0, pointsOn: false };
  /* الاسم اتقصّ لـ14 حرف عند التسجيل (قيد قديم في قاعدة البيانات): نرجّعه كامل */
  const mu = u.body.user_metadata && u.body.user_metadata.username;
  if (mu && me.username.length === 14 && mu.length > 14 && mu.startsWith(me.username) && NAME_RE.test(mu)) { try { await rest('profiles?id=eq.' + me.id, { method: 'PATCH', body: JSON.stringify({ username: mu }) }); me.username = mu; } catch (e) { /* مأخوذ */ } }
  try { const st = await rest('stats?select=points&user_id=eq.' + me.id); if (st[0] && typeof st[0].points === 'number') { me.points = st[0].points; me.pointsOn = true; } } catch (e) { /* النقاط مش متفعّلة */ }
  return me;
}

const Account = {
  nameOk: (n) => NAME_RE.test(n),
  get user() { return me; },
  /* الدخول بجوجل: بنحوّل المستخدم لـ Supabase، ويرجع لنفس الصفحة والتوكن في الـ hash */
  signInGoogle() {
    location.href = cfg.url + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(location.origin + '/');
  },
  async rename(name) {
    if (!NAME_RE.test(name)) return { err: 'badname' };
    try { await rest('profiles?id=eq.' + me.id, { method: 'PATCH', body: JSON.stringify({ username: name }) }); } catch (e) { return { err: 'nametaken' }; }
    me.username = name; return { ok: true };
  },
  async init() {
    try { const r = await fetch('/config.json'); cfg = await r.json(); } catch (e) { return null; }
    const h = new URLSearchParams(location.hash.slice(1));
    if (h.get('access_token')) {
      setSession({ access_token: h.get('access_token'), refresh_token: h.get('refresh_token'), expires_in: +h.get('expires_in') || 3600 });
      history.replaceState(null, '', location.pathname + location.search);
    } else if (h.get('error_description')) history.replaceState(null, '', location.pathname + location.search);
    sess = sess || load(); if (!sess) return null;
    try { return await loadMe(); } catch (e) { return null; }
  },
  token,
  async signUp(email, pw, username) {
    if (!NAME_RE.test(username)) return { err: 'badname' };
    const dup = await raw('/rest/v1/profiles?select=id&username=ilike.' + encodeURIComponent(likeEsc(username)) + '&limit=1', null, null);
    // القراءة محتاجة تسجيل دخول، فلو رجع خطأ صلاحيات نسيب الفحص للقاعدة (فهرس فريد)
    if (dup.ok && dup.body && dup.body.length) return { err: 'nametaken' };
    const r = await raw('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email, password: pw, data: { username } }) });
    if (!r.ok) return { err: errCode(r) };
    if (!r.body.access_token) return { err: 'confirm' };
    setSession(r.body); await loadMe(); return { ok: true };
  },
  async signIn(email, pw) {
    const r = await raw('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password: pw }) });
    if (!r.ok) return { err: errCode(r) };
    setSession(r.body); await loadMe(); return { ok: true };
  },
  async signOut() {
    const t = sess && sess.access; sess = null; me = null; save(null);
    if (t) { try { await raw('/auth/v1/logout', { method: 'POST' }, t); } catch (e) { /* تجاهل */ } }
  },
  setPoints(total) { if (me) { me.points = total; me.pointsOn = true; } },
  async setAvatar(id) {
    if (!/^a\d{1,2}$/.test(id)) return { err: 'generic' };
    try { await rest('profiles?id=eq.' + me.id, { method: 'PATCH', body: JSON.stringify({ avatar: id }) }); } catch (e) { return { err: 'generic', detail: String(e.message || e) }; }
    me.avatar = id; return { ok: true };
  },
  async setHideBoard(v) {
    try { await rest('profiles?id=eq.' + me.id, { method: 'PATCH', body: JSON.stringify({ hide_board: !!v }) }); } catch (e) { return { err: 'generic' }; }
    me.hideBoard = !!v; return { ok: true };
  },
  async leaderboard() {
    try { return await rest('rpc/top_players', { method: 'POST', body: JSON.stringify({ lim: 30 }) }); } catch (e) { return null; }
  },
  async stats() { const r = await rest('stats?select=*&user_id=eq.' + me.id); return r[0] || null; },
  async friends() {
    const rows = await rest('friendships?select=id,requester,addressee,status');
    const ids = Array.from(new Set(rows.map((x) => (x.requester === me.id ? x.addressee : x.requester))));
    const names = {};
    if (ids.length) (await rest('profiles?select=id,username&id=in.(' + ids.join(',') + ')')).forEach((p) => { names[p.id] = p.username; });
    return rows.map((x) => {
      const other = x.requester === me.id ? x.addressee : x.requester;
      return { id: x.id, uid: other, name: names[other] || '؟', status: x.status, incoming: x.addressee === me.id && x.status === 'pending' };
    });
  },
  async addFriend(username) {
    if (!NAME_RE.test(username)) return { err: 'badname' };
    const p = await rest('profiles?select=id,username&username=ilike.' + encodeURIComponent(likeEsc(username)) + '&limit=1');
    if (!p[0]) return { err: 'nouser' };
    if (p[0].id === me.id) return { err: 'self' };
    try { await rest('friendships', { method: 'POST', body: JSON.stringify({ requester: me.id, addressee: p[0].id }) }); } catch (e) { return { err: 'dupe' }; }
    return { ok: true };
  },
  async search(q) {
    const clean = String(q).replace(/[^\p{L}\p{N}_]/gu, '').slice(0, 14);
    if (clean.length < 2) return [];
    return rest('profiles?select=id,username&username=ilike.' + encodeURIComponent('*' + clean + '*') + '&id=neq.' + me.id + '&limit=8');
  },
  async addFriendById(uid) {
    if (!/^[0-9a-f-]{36}$/i.test(uid) || uid === me.id) return { err: 'generic' };
    try { await rest('friendships', { method: 'POST', body: JSON.stringify({ requester: me.id, addressee: uid }) }); } catch (e) { return { err: 'dupe' }; }
    return { ok: true };
  },
  accept: (id) => rest('friendships?id=eq.' + id, { method: 'PATCH', body: JSON.stringify({ status: 'accepted' }) }),
  remove: (id) => rest('friendships?id=eq.' + id, { method: 'DELETE' })
};
window.BasraAccount = Account;
})();
