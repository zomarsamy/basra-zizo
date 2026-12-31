/* © 2026 Omar Samy. All rights reserved. Basra Zizo (بصرة زيزو). Unauthorized copying or republishing is prohibited. */
/* قواعد لعبة البصرة، مشتركة بين السيرفر والمتصفح */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BasraGame = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var HAND = 4; // كروت كل لاعب في التوزيعة
  var JOKER = 52; // الجوكر: بيقش الأرض كلها
  var rankOf = function (id) { return id === JOKER ? 0 : id % 13 + 1; };
  var suitOf = function (id) { return id === JOKER ? 4 : (id / 13) | 0; };
  // الآس 1، من 2 لـ10 بقيمهم، البنت 5، الشايب 10، الولد 20
  var VAL = function (id) { if (id === JOKER) return 1000; var r = rankOf(id); return r === 11 ? 20 : r === 12 ? 5 : r === 13 ? 10 : r; };

  /* قيمة الكارت في المجموع: آس 1، من 2 لـ10 بقيمتهم، بنت 5، شايب 10، ولد (أسد) 20، الجوكر 0 */
  var PTS = function (id) { return id === JOKER ? 0 : VAL(id); };
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  // بيقسّم الكروت المحددة لمجموعات، كل واحدة مجموعها بالظبط t (كل كارت في مجموعة واحدة). null لو مش ممكن.
  function partition(ids, t) {
    var n = ids.length; if (!n) return null;
    var vals = ids.map(VAL), sum = 0, q;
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

  // بيقسّم اللي اللاعب حدده لمجموعات كاملة (كل مجموعة لونها) + اللي لسه مش مكتمل
  function groupSelection(floor, sel, v) {
    var seen = {}, ids = [];
    sel.forEach(function (c) { if (floor.indexOf(c) >= 0 && VAL(c) !== v && !seen[c]) { seen[c] = 1; ids.push(c); } });
    var full = partition(ids, v);
    if (full) {
      /* ترتيب ثابت: المجموعة اللي أول كارت فيها اتختار الأول تاخد أول لون */
      full.sort(function (x, y) { return Math.min.apply(null, x.map(function (c) { return ids.indexOf(c); })) - Math.min.apply(null, y.map(function (c) { return ids.indexOf(c); })); });
      return { groups: full, rest: [] };
    }
    var groups = [], cur = [], sum = 0;
    ids.forEach(function (c) {
      cur.push(c); sum += VAL(c);
      if (sum === v) { groups.push(cur); cur = []; sum = 0; } else if (sum > v) { /* المجموعة دي فاسدة، تفضل معلّقة */ }
    });
    return { groups: groups, rest: cur };
  }

  // الكروت اللي هتتاخد من الأرض لو نزّلت card وإنت مختار sel.
  // المحدد لازم يتقسّم لمجموعات كل واحدة مجموعها بالظبط قيمة الكارت، ومعاها كل كارت قيمته زي الكارت.
  function captureOf(floor, card, sel) {
    if (card === JOKER) return floor.slice();
    var v = VAL(card), seen = {}, ids = [];
    sel.forEach(function (c) { if (floor.indexOf(c) >= 0 && VAL(c) !== v && !seen[c]) { seen[c] = 1; ids.push(c); } });
    if (!ids.length || !partition(ids, v)) return [];
    return ids.concat(floor.filter(function (c) { return VAL(c) === v; }));
  }

  // كل المجموعات (بالـindex) اللي مجموعها v من كروت الأرض
  function groupsOf(floor, v) {
    var idx = [];
    floor.forEach(function (c, i) { if (VAL(c) < v) idx.push(i); });
    idx.sort(function (a, b) { return VAL(floor[b]) - VAL(floor[a]); });
    var res = [], cur = [];
    (function dfs(start, sum) {
      if (sum === v) { res.push(cur.slice()); return; }
      if (res.length > 3000) return;
      for (var k = start; k < idx.length; k++) {
        var val = VAL(floor[idx[k]]);
        if (sum + val <= v) { cur.push(idx[k]); dfs(k + 1, sum + val); cur.pop(); }
      }
    })(0, 0);
    return res;
  }

  // أكبر أكلة ممكنة لو نزّلت card: مجموعات منفصلة بأكبر عدد كروت + كروت نفس القيمة
  function bestCapture(floor, card) {
    if (card === JOKER) return floor.slice();
    var v = VAL(card), groups = groupsOf(floor, v), best = [], bestCount = 0;
    if (!groups.length || floor.length > 14) {
      if (!groups.length) return [];
      groups = groups.slice(0, 400);
    }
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
    floor.forEach(function (c) { if (VAL(c) === v) ids.push(c); });
    return ids;
  }

  // تلميح: أفضل كارت ينزل، والكروت اللي تتاخد من الأرض
  // مستوى الكمبيوتر: easy بيغلط كتير، normal زي المساعد، hard بيختار كارت الرمي اللي أقل خطر
  function botFor(floor, hand, level) {
    var h = hintFor(floor, hand);
    if (level === 'easy') {
      if (Math.random() < 0.45) { var c = hand[Math.floor(Math.random() * hand.length)]; if (c !== JOKER || hand.length === 1) return { card: c, take: [], capture: false }; }
      return h;
    }
    if (level === 'hard' && !h.capture) {
      var bestC = null, bestR = 1e9;
      hand.forEach(function (c) {
        if (c === JOKER) return;
        var f2 = floor.concat([c]), risk = 0;
        for (var r = 0; r < 13; r++) if (bestCapture(f2, r).length) risk++;
        risk = risk + VAL(c);
        if (risk < bestR) { bestR = risk; bestC = c; }
      });
      if (bestC != null) return { card: bestC, take: [], capture: false };
    }
    return h;
  }

  function hintFor(floor, hand) {
    var best = null;
    hand.forEach(function (c) {
      var take = bestCapture(floor, c);
      if (c === JOKER && floor.length < 3) take = []; // الجوكر مايتصرفش على أرض فاضية تقريبًا
      if (take.length) {
        var sc = take.length + 1 + (take.length === floor.length ? 10 : 0);
        if (!best || sc > best.sc) best = { card: c, take: take, sc: sc };
      }
    });
    if (best) return { card: best.card, take: best.take, capture: true };
    var low = hand[0];
    hand.forEach(function (c) { if (VAL(c) < VAL(low)) low = c; });
    if (low === JOKER && hand.length > 1) low = hand.filter(function (c) { return c !== JOKER; })[0];
    return { card: low, take: [], capture: false };
  }

  function freshGame(starter, gameNo, total, randInt) {
    var d = []; for (var i = 0; i < 52; i++) d.push(i);
    for (var k = 51; k > 0; k--) { var j = randInt(k + 1); var t = d[k]; d[k] = d[j]; d[j] = t; }
    var fl = d.splice(0, 5); // 5 على الأرض (والباقي 48 يتقسم بالتساوي). الجوكر مايطلعش على الأرض أول اللعبة
    d.splice(randInt(d.length + 1), 0, JOKER);
    var hs0 = dealHands(d, starter), h0 = hs0[0], h1 = hs0[1];
    return {
      rev: 1, gameNo: gameNo, status: 'playing', deck: d, floor: fl, hands: [h0, h1],
      capt: [0, 0], sum: [0, 0], basra: [0, 0], turn: starter, starter: starter, last: null,
      total: total ? total.slice() : [0, 0]
    };
  }

  // اللعبة الجاية في نفس الماتش: الورق اللي على الأرض يفضل، والباقي يتخلط ويتوزع.
  /* توزيعة: 4 لكل واحد، وآخر توزيعة ممكن تبقى أقصر بس بالتساوي بين الاتنين */
  function dealHands(d, starter) {
    var n = Math.min(d.length, 2 * HAND), second = Math.ceil(n / 2), first = n - second;
    var a = d.splice(0, first), b = d.splice(0, second); // a للّي بيبدأ، b للتاني
    return starter === 0 ? [a, b] : [b, a];
  }
  function nextGame(prevFloor, starter, gameNo, total, randInt) {
    var inFloor = {}; prevFloor.forEach(function (c) { inFloor[c] = 1; });
    var d = []; for (var i = 0; i < 53; i++) { if (!inFloor[i]) d.push(i); }
    for (var k = d.length - 1; k > 0; k--) { var j = randInt(k + 1); var t = d[k]; d[k] = d[j]; d[j] = t; }
    var floor = prevFloor.slice(); // ورق الأرض يتحط أول اللعبة بس، الباقي كله يتوزع
    // لو الباقي عدد فردي، كارت عشوائي (مش الجوكر) بيتشال عشان التوزيع يتقسم بالتساوي ومحدش ياخد دور زيادة
    if (d.length % 2) { var bi; do { bi = randInt(d.length); } while (d[bi] === JOKER); d.splice(bi, 1); }
    var hs = dealHands(d, starter);
    var h0 = hs[0], h1 = hs[1];
    return {
      rev: 1, gameNo: gameNo, status: 'playing', deck: d, floor: floor, hands: [h0, h1],
      capt: [0, 0], sum: [0, 0], basra: [0, 0], turn: starter, starter: starter, last: null,
      total: total ? total.slice() : [0, 0]
    };
  }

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
    var r = seededRand(p.seed);
    return p.kind === 'next' ? nextGame(p.prevFloor, p.starter, p.gameNo, p.total, r) : freshGame(p.starter, p.gameNo, p.total, r);
  }
  /* بيرجّع كل حالات الجولة من أولها: التوزيعة الأولى ثم كل نقلة */
  function replayStates(p, moves) {
    var st = [dealFromProof(p)];
    for (var i = 0; i < moves.length; i++) {
      var nx = applyPlay(st[st.length - 1], moves[i][0], moves[i][1], moves[i][2]);
      if (!nx) return null;
      st.push(nx);
    }
    return st;
  }

  function scoresOf(g) {
    /* كروت أكتر = 15، مجموع قيم الكروت أكتر = 10، كل بصرة = 5. التعادل بيتقسم (7 و5) */
    var cp = [0, 0], sp = [0, 0], tie = false, tieSum = false;
    if (g.capt[0] > g.capt[1]) cp[0] = 15; else if (g.capt[1] > g.capt[0]) cp[1] = 15; else { cp = [7, 7]; tie = true; }
    if (g.sum[0] > g.sum[1]) sp[0] = 10; else if (g.sum[1] > g.sum[0]) sp[1] = 10; else { sp = [5, 5]; tieSum = true; }
    return { sc: [cp[0] + sp[0] + g.basra[0] * 5, cp[1] + sp[1] + g.basra[1] * 5], cp: cp, sp: sp, tie: tie, tieSum: tieSum };
  }

  function applyPlay(s, seat, card, sel) {
    var n = clone(s); n.rev = s.rev + 1;
    var hi = n.hands[seat].indexOf(card); if (hi < 0) return null;
    n.hands[seat].splice(hi, 1);
    var took = captureOf(n.floor, card, sel || []);
    var basra = false;
    if (took.length) {
      n.floor = n.floor.filter(function (c) { return took.indexOf(c) < 0; });
      n.capt[seat] += took.length + 1;
      n.sum[seat] += PTS(card) + took.reduce(function (a, c) { return a + PTS(c); }, 0);
      if (!n.floor.length && card !== JOKER) { n.basra[seat]++; basra = true; }
    } else { n.floor.push(card); }
    n.last = { by: seat, card: card, took: took, basra: basra };
    n.turn = n.hands[1 - seat].length ? 1 - seat : seat;
    if (!n.hands[0].length && !n.hands[1].length) {
      if (n.deck.length > 0) { n.hands = dealHands(n.deck, n.starter); n.turn = n.hands[1 - seat].length ? 1 - seat : seat; }
      else {
        n.status = 'done';
        var r = scoresOf(n);
        n.total = [n.total[0] + r.sc[0], n.total[1] + r.sc[1]];
      }
    }
    return n;
  }

  return {
    JOKER: JOKER, rankOf: rankOf, suitOf: suitOf, VAL: VAL, PTS: PTS, partition: partition, groupSelection: groupSelection, captureOf: captureOf, nextGame: nextGame,
    bestCapture: bestCapture, hintFor: hintFor, botFor: botFor, freshGame: freshGame, scoresOf: scoresOf, applyPlay: applyPlay,
    sha256hex: sha256hex, seededRand: seededRand, dealFromProof: dealFromProof, replayStates: replayStates
  };
});
