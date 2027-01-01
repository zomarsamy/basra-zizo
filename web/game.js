/* © 2026 Omar Samy. All rights reserved. Basra Zizo (بصرة زيزو). Unauthorized copying or republishing is prohibited. */
/* قواعد لعبة البصرة، مشتركة بين السيرفر والمتصفح */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BasraGame = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var HAND = 4; // كروت كل لاعب في التوزيعة
  var JOKER = 52; // الجوكر (زيزو بس): بيقش الأرض كلها
  var BIG = 99; // قيمة الكروت اللي مش بتدخل في مجموع (ولد/بنت/شايب في الكوتشينة)
  var rankOf = function (id) { return id === JOKER ? 0 : id % 13 + 1; };
  var suitOf = function (id) { return id === JOKER ? 4 : (id / 13) | 0; };
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ===== أدوات مشتركة بين اللعبتين، كلها بتاخد دالة القيمة val ===== */
  // بيقسّم الكروت المحددة لمجموعات، كل واحدة مجموعها بالظبط t. null لو مش ممكن.
  function partition(ids, t, val) {
    var n = ids.length; if (!n) return null;
    var vals = ids.map(val), sum = 0, q;
    for (q = 0; q < n; q++) { if (vals[q] >= t) return null; sum += vals[q]; }
    if (sum % t) return null;
    var order = ids.map(function (_, i) { return i; }).sort(function (a, b) { return vals[b] - vals[a]; });
    var used = new Array(n).fill(false), groups = [];
    function fill(pos, need, cur) {
      if (need === 0) return true;
      for (var j = pos; j < order.length; j++) {
        var k = order[j];
        if (!used[k] && vals[k] <= need) {
          used[k] = true; cur.push(ids[k]);
          if (fill(j + 1, need - vals[k], cur)) return true;
          cur.pop(); used[k] = false;
        }
      }
      return false;
    }
    function rec() {
      var first = -1;
      for (var j = 0; j < order.length; j++) { if (!used[order[j]]) { first = order[j]; break; } }
      if (first < 0) return true;
      used[first] = true;
      var cur = [ids[first]];
      if (fill(0, t - vals[first], cur)) {
        groups.push(cur.slice());
        if (rec()) return true;
        groups.pop();
        cur.forEach(function (c) { used[ids.indexOf(c)] = false; });
        return false;
      }
      used[first] = false; return false;
    }
    return rec() ? groups : null;
  }
  // كل المجموعات (بالـindex) اللي مجموعها v من كروت الأرض
  function groupsOf(floor, v, val) {
    var idx = [];
    floor.forEach(function (c, i) { if (val(c) < v) idx.push(i); });
    idx.sort(function (a, b) { return val(floor[b]) - val(floor[a]); });
    var res = [], cur = [];
    (function dfs(start, sum) {
      if (sum === v) { res.push(cur.slice()); return; }
      if (res.length > 3000) return;
      for (var k = start; k < idx.length; k++) {
        var x = val(floor[idx[k]]);
        if (sum + x <= v) { cur.push(idx[k]); dfs(k + 1, sum + x); cur.pop(); }
      }
    })(0, 0);
    return res;
  }
  /* توزيعة: 4 لكل واحد، وآخر توزيعة ممكن تبقى أقصر بس بالتساوي بين الاتنين */
  function dealHands(d, starter) {
    var n = Math.min(d.length, 2 * HAND), second = Math.ceil(n / 2), first = n - second;
    var a = d.splice(0, first), b = d.splice(0, second); // a للّي بيبدأ، b للتاني
    return starter === 0 ? [a, b] : [b, a];
  }
  function shuffle(d, randInt) {
    for (var k = d.length - 1; k > 0; k--) { var j = randInt(k + 1); var t = d[k]; d[k] = d[j]; d[j] = t; }
    return d;
  }
  function deck(n) { var d = []; for (var i = 0; i < n; i++) d.push(i); return d; }
  function baseState(variant, gameNo, d, floor, starter, total, carry) {
    var hs = dealHands(d, starter);
    return {
      v: variant, rev: 1, gameNo: gameNo, status: 'playing', deck: d, floor: floor, hands: hs,
      capt: [0, 0], sum: [0, 0], basra: [0, 0], turn: starter, starter: starter, last: null,
      total: total ? total.slice() : [0, 0], carry: carry || 0
    };
  }

  /* ===== محرك عام: القواعد كلها جاية من cfg، وكل لعبة ليها cfg لوحدها (مفيش خلط) ===== */
  function makeRules(cfg) {
    var val = cfg.val;
    var same = function (a, b) { return val(a) === val(b); };

    function groupSelection(floor, sel, v) {
      var seen = {}, ids = [];
      sel.forEach(function (c) { if (floor.indexOf(c) >= 0 && val(c) < BIG && val(c) !== v && !seen[c]) { seen[c] = 1; ids.push(c); } });
      var full = partition(ids, v, val);
      if (full) {
        /* ترتيب ثابت: المجموعة اللي أول كارت فيها اتختار الأول تاخد أول لون */
        full.sort(function (x, y) { return Math.min.apply(null, x.map(function (c) { return ids.indexOf(c); })) - Math.min.apply(null, y.map(function (c) { return ids.indexOf(c); })); });
        return { groups: full, rest: [] };
      }
      var groups = [], cur = [], sum = 0;
      ids.forEach(function (c) {
        cur.push(c); sum += val(c);
        if (sum === v) { groups.push(cur); cur = []; sum = 0; }
      });
      return { groups: groups, rest: cur };
    }

    // الكروت اللي هتتاخد من الأرض لو نزّلت card وإنت مختار sel.
    function captureOf(floor, card, sel) {
      var sp = cfg.special(floor, card); if (sp) return sp;
      var v = val(card), seen = {}, ids = [];
      sel.forEach(function (c) { if (floor.indexOf(c) >= 0 && val(c) < BIG && val(c) !== v && !seen[c]) { seen[c] = 1; ids.push(c); } });
      var eq = floor.filter(function (c) { return val(c) === v; });
      if (!ids.length) return cfg.eqAlone ? eq : [];
      if (!partition(ids, v, val)) return [];
      return ids.concat(eq);
    }

    // أكبر أكلة ممكنة لو نزّلت card: مجموعات منفصلة بأكبر عدد كروت + كروت نفس القيمة
    function bestCapture(floor, card) {
      var sp = cfg.special(floor, card); if (sp) return sp;
      var v = val(card), groups = groupsOf(floor, v, val), best = [], bestCount = 0;
      var eq = floor.filter(function (c) { return val(c) === v; });
      if (!groups.length) return cfg.eqAlone ? eq : [];
      groups = groups.slice(0, 400);
      var masks = groups.map(function (g) { return g.reduce(function (m, i) { return m | (1 << i); }, 0); });
      (function go(start, mask, count, chosen) {
        if (count > bestCount) { bestCount = count; best = chosen.slice(); }
        for (var k = start; k < groups.length; k++) {
          if (!(masks[k] & mask)) { chosen.push(k); go(k + 1, mask | masks[k], count + groups[k].length, chosen); chosen.pop(); }
        }
      })(0, 0, 0, []);
      if (!bestCount) return [];
      var ids = [];
      best.forEach(function (k) { groups[k].forEach(function (i) { ids.push(floor[i]); }); });
      return ids.concat(eq);
    }

    function scoresOf(g) { return cfg.scores(g); }

    function applyPlay(s, seat, card, sel) {
      var n = clone(s); n.rev = s.rev + 1;
      var hi = n.hands[seat].indexOf(card); if (hi < 0) return null;
      var before = n.floor.slice();
      var took = captureOf(n.floor, card, sel || []);
      /* في الكوتشينة الأكل إجباري: كارت ينفع ياكل مينفعش يترمي */
      if (cfg.mandatory && !took.length && bestCapture(n.floor, card).length) return null;
      n.hands[seat].splice(hi, 1);
      var basra = false;
      if (took.length) {
        n.floor = n.floor.filter(function (c) { return took.indexOf(c) < 0; });
        n.capt[seat] += took.length + 1;
        n.sum[seat] += cfg.pts(card) + took.reduce(function (a, c) { return a + cfg.pts(c); }, 0);
        var bv = !n.floor.length ? cfg.basra(before, card) : 0;
        if (bv) { n.basra[seat] += bv === true ? 1 : bv; basra = true; }
        if (cfg.sweepEnd) n.lastCap = seat;
      } else { n.floor.push(card); }
      n.last = { by: seat, card: card, took: took, basra: basra };
      n.turn = n.hands[1 - seat].length ? 1 - seat : seat;
      if (!n.hands[0].length && !n.hands[1].length) {
        if (n.deck.length > 0) { n.hands = dealHands(n.deck, n.starter); n.turn = n.hands[1 - seat].length ? 1 - seat : seat; }
        else {
          n.status = 'done';
          if (cfg.sweepEnd && n.floor.length && n.lastCap != null) {
            /* باقي الأرض بيروح لآخر واحد أكل (من غير بصرة) */
            var lc = n.lastCap;
            n.endTake = { by: lc, cards: n.floor.slice() };
            n.capt[lc] += n.floor.length;
            n.sum[lc] += n.floor.reduce(function (a, c) { return a + cfg.pts(c); }, 0);
            n.floor = [];
          }
          var r = scoresOf(n);
          if (r.carry) n.nextCarry = r.carry;
          n.total = [n.total[0] + r.sc[0], n.total[1] + r.sc[1]];
        }
      }
      return n;
    }

    var R = {
      name: cfg.name, VAL: val, PTS: cfg.pts, partition: function (ids, t) { return partition(ids, t, val); },
      groupSelection: groupSelection, captureOf: captureOf, bestCapture: bestCapture, scoresOf: scoresOf, applyPlay: applyPlay,
      isBasra: cfg.basra, label: cfg.label, special: cfg.special, eqAlone: !!cfg.eqAlone
    };
    cfg.extend(R);
    return R;
  }

  /* ===================== بصرة زيزو ===================== */
  /* الآس 1، من 2 لـ10 بقيمتهم، البنت 5، الشايب 10، الولد (الأسد) 20، الجوكر بيقش الأرض. الأكل بالمجموع بس. */
  var ZVAL = function (id) { if (id === JOKER) return 1000; var r = rankOf(id); return r === 11 ? 20 : r === 12 ? 5 : r === 13 ? 10 : r; };
  var ZPTS = function (id) { return id === JOKER ? 0 : ZVAL(id); };
  var Z = makeRules({
    name: 'zizo', val: ZVAL, pts: ZPTS, eqAlone: false, mandatory: false, sweepEnd: false,
    special: function (floor, card) { return card === JOKER ? floor.slice() : null; },
    basra: function (before, card) { return card !== JOKER; },
    scores: function (g) {
      /* كروت أكتر = 15، مجموع قيم الكروت أكتر = 10، كل بصرة = 5. التعادل بيتقسم (7 و5) */
      var cp = [0, 0], sp = [0, 0], tie = false, tieSum = false;
      if (g.capt[0] > g.capt[1]) cp[0] = 15; else if (g.capt[1] > g.capt[0]) cp[1] = 15; else { cp = [7, 7]; tie = true; }
      if (g.sum[0] > g.sum[1]) sp[0] = 10; else if (g.sum[1] > g.sum[0]) sp[1] = 10; else { sp = [5, 5]; tieSum = true; }
      return { sc: [cp[0] + sp[0] + g.basra[0] * 5, cp[1] + sp[1] + g.basra[1] * 5], cp: cp, sp: sp, tie: tie, tieSum: tieSum };
    },
    label: function (id) { return id === JOKER ? '★' : String(ZVAL(id)); },
    extend: function (R) {
      R.JOKER = JOKER; R.goals = [0, 50, 100, 150, 200]; R.defGoal = 100;
      R.hintFor = function (floor, hand) {
        var best = null;
        hand.forEach(function (c) {
          var take = R.bestCapture(floor, c);
          if (c === JOKER && floor.length < 3) take = []; // الجوكر مايتصرفش على أرض فاضية تقريبًا
          if (take.length) {
            var sc = take.length + 1 + (take.length === floor.length ? 10 : 0);
            if (!best || sc > best.sc) best = { card: c, take: take, sc: sc };
          }
        });
        if (best) return { card: best.card, take: best.take, capture: true };
        var low = hand[0];
        hand.forEach(function (c) { if (ZVAL(c) < ZVAL(low)) low = c; });
        if (low === JOKER && hand.length > 1) low = hand.filter(function (c) { return c !== JOKER; })[0];
        return { card: low, take: [], capture: false };
      };
      /* مستوى الكمبيوتر: easy بيغلط كتير، normal زي المساعد، hard بيختار كارت الرمي الأقل خطر */
      R.botFor = function (floor, hand, level) {
        var h = R.hintFor(floor, hand);
        if (level === 'easy') {
          if (Math.random() < 0.45) { var c = hand[Math.floor(Math.random() * hand.length)]; if (c !== JOKER || hand.length === 1) return { card: c, take: [], capture: false }; }
          return h;
        }
        if (level === 'hard' && !h.capture) {
          var bestC = null, bestR = 1e9;
          hand.forEach(function (c) {
            if (c === JOKER) return;
            var f2 = floor.concat([c]), risk = 0;
            for (var r = 0; r < 13; r++) if (R.bestCapture(f2, r).length) risk++;
            risk = risk + ZVAL(c);
            if (risk < bestR) { bestR = risk; bestC = c; }
          });
          if (bestC != null) return { card: bestC, take: [], capture: false };
        }
        return h;
      };
      R.freshGame = function (starter, gameNo, total, randInt) {
        var d = shuffle(deck(52), randInt);
        var fl = d.splice(0, 5); // 5 على الأرض (والباقي 48 يتقسم بالتساوي). الجوكر مايطلعش على الأرض أول اللعبة
        d.splice(randInt(d.length + 1), 0, JOKER);
        return baseState('zizo', gameNo, d, fl, starter, total);
      };
      // اللعبة الجاية في نفس الماتش: الورق اللي على الأرض يفضل، والباقي يتخلط ويتوزع.
      R.nextGame = function (prevFloor, starter, gameNo, total, randInt) {
        var inFloor = {}; prevFloor.forEach(function (c) { inFloor[c] = 1; });
        var d = deck(53).filter(function (i) { return !inFloor[i]; });
        shuffle(d, randInt);
        // لو الباقي عدد فردي، كارت عشوائي (مش الجوكر) بيتشال عشان التوزيع يتقسم بالتساوي ومحدش ياخد دور زيادة
        if (d.length % 2) { var bi; do { bi = randInt(d.length); } while (d[bi] === JOKER); d.splice(bi, 1); }
        return baseState('zizo', gameNo, d, prevFloor.slice(), starter, total);
      };
    }
  });

  /* ===================== بصرة كوتشينة (العادية) ===================== */
  /* 52 ورقة من غير جوكر. الأرقام (آس=1 لـ10) بتاكل زيها وأي مجموعة مجموعها بقيمتها، البنت تاكل بنات، الشايب ياكل شيّاب،
     الولد ياكل الأرض كلها، وسبعة الديناري ياكل الأرض كلها. الأكل إجباري. */
  var SEVEN_D = 19, TEN_D = 22, TWO_C = 40;
  var CVAL = function (id) { var r = id % 13 + 1; return r > 10 ? BIG : r; };
  var isJack = function (id) { return id % 13 === 10; };
  var CPTS = function (id) { return isJack(id) || id % 13 === 0 ? 1 : id === TWO_C ? 2 : id === TEN_D ? 3 : 0; };
  var C = makeRules({
    name: 'classic', val: CVAL, pts: function () { return 0; }, eqAlone: true, mandatory: true, sweepEnd: true,
    special: function (floor, card) {
      if (isJack(card) || card === SEVEN_D) return floor.slice();
      var r = card % 13;
      if (r === 11 || r === 12) return floor.filter(function (c) { return c % 13 === r; }); // البنت بتاكل بنات والشايب شيّاب
      return null;
    },
    basra: function (before, card) {
      /* الولد اللي ياخد ولد لوحده على الأرض = بصرة مزدوجة (20 نقطة) */
      if (isJack(card)) return before.length === 1 && isJack(before[0]) ? 2 : false;
      if (card === SEVEN_D) { var s = 0; for (var i = 0; i < before.length; i++) { if (CVAL(before[i]) >= BIG) return false; s += CVAL(before[i]); } return s <= 10; }
      return true;
    },
    scores: function (g) {
      /* الكروت الأكتر = 30 (لو اتعادلتوا 26 و26 الـ30 بتتأجل للجولة الجاية) + كل بصرة 10 (والبصرة المزدوجة 20). مفيش نقط للكروت الخاصة */
      var pot = 30 + (g.carry || 0), cp = [0, 0], tie = false;
      if (g.capt[0] > g.capt[1]) cp[0] = pot; else if (g.capt[1] > g.capt[0]) cp[1] = pot; else tie = true; /* 26 و26: الـ30 بتتأجل للجولة الجاية */
      return { sc: [cp[0] + g.basra[0] * 10, cp[1] + g.basra[1] * 10], cp: cp, sp: [0, 0], tie: tie, tieSum: false, carry: tie ? pot : 0 };
    },
    label: function (id) { var r = id % 13 + 1; return id === SEVEN_D || isJack(id) ? '★' : r > 10 ? '' : String(r); },
    extend: function (R) {
      R.JOKER = -1; R.goals = [0, 51, 101, 121]; R.defGoal = 121;
      var worth = function (ids) { return ids.reduce(function (a, c) { return a + CPTS(c); }, 0); };
      R.hintFor = function (floor, hand) {
        var best = null;
        hand.forEach(function (c) {
          var take = R.bestCapture(floor, c);
          if (!take.length) return;
          var bas = take.length === floor.length && R.isBasra(floor, c);
          var big = isJack(c) || c === SEVEN_D;
          var sc = take.length + 1 + worth(take.concat([c])) * 4 + (bas ? 20 : 0) - (big && !bas && take.length < 3 ? 4 : 0);
          if (!best || sc > best.sc) best = { card: c, take: take, sc: sc };
        });
        if (best) return { card: best.card, take: best.take, capture: true };
        /* مفيش أكل: ارمي أرخص كارت ومتضيّعش الولد وسبعة الديناري */
        var pick = null, pr = 1e9;
        hand.forEach(function (c) {
          var p = (isJack(c) || c === SEVEN_D ? 50 : 0) + CPTS(c) * 6 + (CVAL(c) < BIG ? CVAL(c) : 11);
          if (p < pr) { pr = p; pick = c; }
        });
        return { card: pick, take: [], capture: false };
      };
      R.botFor = function (floor, hand, level) {
        var h = R.hintFor(floor, hand);
        if (level === 'easy') {
          var free = hand.filter(function (c) { return !R.bestCapture(floor, c).length; });
          if (Math.random() < 0.4 && free.length === hand.length) { return { card: hand[Math.floor(Math.random() * hand.length)], take: [], capture: false }; }
          return h;
        }
        if (level === 'hard' && !h.capture) {
          var bestC = null, bestR = 1e9;
          hand.forEach(function (c) {
            var f2 = floor.concat([c]), risk = 0;
            for (var v = 1; v <= 10; v++) if (R.bestCapture(f2, v - 1).length) risk++;
            risk = risk * 2 + CPTS(c) * 6 + (isJack(c) || c === SEVEN_D ? 40 : 0) + (CVAL(c) < BIG ? CVAL(c) * 0.1 : 1);
            if (risk < bestR) { bestR = risk; bestC = c; }
          });
          if (bestC != null) return { card: bestC, take: [], capture: false };
        }
        return h;
      };
      /* 4 على الأرض (الولد وسبعة الديناري مابينزلوش أول اللعبة) و4 لكل لاعب، والباقي بيتوزع 4 4 */
      R.freshGame = function (starter, gameNo, total, randInt, carry) {
        var d = shuffle(deck(52), randInt), fl = d.splice(0, 4);
        for (var i = 0; i < fl.length; i++) {
          if (isJack(fl[i]) || fl[i] === SEVEN_D) {
            var bad = fl[i], k;
            do { k = randInt(d.length); } while (isJack(d[k]) || d[k] === SEVEN_D);
            fl[i] = d[k]; d[k] = bad;
          }
        }
        return baseState('classic', gameNo, d, fl, starter, total, carry);
      };
      /* الأرض مبتتورّثش بين الجولات، فكل جولة توزيعة جديدة */
      R.nextGame = function (prevFloor, starter, gameNo, total, randInt, carry) { return R.freshGame(starter, gameNo, total, randInt, carry); };
    }
  });

  var RULES = { zizo: Z, classic: C };
  function rules(v) { return v === 'classic' ? C : Z; }
  function rulesOf(g) { return rules(g && (g.v || g.variant)); }

  /* SHA-256 صغير ومتزامن: بيستخدمه السيرفر والمتصفح عشان إثبات الخلط العادل */
  var K256 = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  function sha256hex(str) {
    var b = [], i, c;
    for (i = 0; i < str.length; i++) {
      c = str.charCodeAt(i);
      if (c < 128) b.push(c);
      else if (c < 2048) b.push(192 | c >> 6, 128 | c & 63);
      else b.push(224 | c >> 12, 128 | c >> 6 & 63, 128 | c & 63);
    }
    var l = b.length; b.push(128);
    while (b.length % 64 !== 56) b.push(0);
    var hi = Math.floor(l * 8 / 4294967296), lo = (l * 8) >>> 0;
    b.push(hi >>> 24 & 255, hi >>> 16 & 255, hi >>> 8 & 255, hi & 255, lo >>> 24 & 255, lo >>> 16 & 255, lo >>> 8 & 255, lo & 255);
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19], w = new Array(64);
    var rr = function (x, n) { return x >>> n | x << 32 - n; };
    for (var o = 0; o < b.length; o += 64) {
      for (i = 0; i < 16; i++) w[i] = (b[o + 4 * i] << 24 | b[o + 4 * i + 1] << 16 | b[o + 4 * i + 2] << 8 | b[o + 4 * i + 3]) | 0;
      for (i = 16; i < 64; i++) {
        var s0 = rr(w[i - 15], 7) ^ rr(w[i - 15], 18) ^ w[i - 15] >>> 3, s1 = rr(w[i - 2], 17) ^ rr(w[i - 2], 19) ^ w[i - 2] >>> 10;
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      var a = H[0], bb = H[1], cc = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var S1 = rr(e, 6) ^ rr(e, 11) ^ rr(e, 25), ch = e & f ^ ~e & g, t1 = (h + S1 + ch + K256[i] + w[i]) | 0;
        var S0 = rr(a, 2) ^ rr(a, 13) ^ rr(a, 22), mj = a & bb ^ a & cc ^ bb & cc, t2 = (S0 + mj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = cc; cc = bb; bb = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + bb) | 0; H[2] = (H[2] + cc) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(function (x) { return ('00000000' + (x >>> 0).toString(16)).slice(-8); }).join('');
  }
  /* عشوائي مُحدَّد بالبذرة: نفس البذرة = نفس الخلط بالظبط، فأي حد يقدر يتحقق منه */
  function seededRand(seed) {
    var k = 0;
    return function (n) { return parseInt(sha256hex(seed + ':' + (k++)).slice(0, 8), 16) % n; };
  }
  function dealFromProof(p) {
    var r = seededRand(p.seed), R = rules(p.variant);
    return p.kind === 'next' ? R.nextGame(p.prevFloor, p.starter, p.gameNo, p.total, r, p.carry) : R.freshGame(p.starter, p.gameNo, p.total, r, p.carry);
  }
  /* بيرجّع كل حالات الجولة من أولها: التوزيعة الأولى ثم كل نقلة */
  function replayStates(p, moves) {
    var R = rules(p.variant), st = [dealFromProof(p)];
    for (var i = 0; i < moves.length; i++) {
      var nx = R.applyPlay(st[st.length - 1], moves[i][0], moves[i][1], moves[i][2]);
      if (!nx) return null;
      st.push(nx);
    }
    return st;
  }

  /* الواجهة القديمة (بصرة زيزو) فاضلة زي ما هي، واللعبتين متاحين من rules(variant) */
  return {
    JOKER: JOKER, rankOf: rankOf, suitOf: suitOf, VAL: Z.VAL, PTS: Z.PTS, partition: Z.partition, groupSelection: Z.groupSelection, captureOf: Z.captureOf, nextGame: Z.nextGame,
    bestCapture: Z.bestCapture, hintFor: Z.hintFor, botFor: Z.botFor, freshGame: Z.freshGame, scoresOf: Z.scoresOf, applyPlay: Z.applyPlay,
    rules: rules, rulesOf: rulesOf, RULES: RULES, SEVEN_D: SEVEN_D, TEN_D: TEN_D, TWO_C: TWO_C,
    sha256hex: sha256hex, seededRand: seededRand, dealFromProof: dealFromProof, replayStates: replayStates
  };
});
