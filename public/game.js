/* قواعد لعبة البصرة، مشتركة بين السيرفر والمتصفح */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BasraGame = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var rankOf = function (id) { return id % 13 + 1; };
  var suitOf = function (id) { return (id / 13) | 0; };
  // الآس 1، من 2 لـ10 بقيمهم، البنت 5، الشايب 10، الولد 20
  var VAL = function (id) { var r = rankOf(id); return r === 11 ? 20 : r === 12 ? 5 : r === 13 ? 10 : r; };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  // هل الأرقام دي تتقسم لمجموعات، كل واحدة مجموعها بالظبط t
  function canPartition(a, t) {
    var n = a.length; if (!n) return false;
    var s = a.reduce(function (x, y) { return x + y; }, 0);
    if (s % t) return false;
    for (var q = 0; q < n; q++) { if (a[q] >= t) return false; }
    var used = new Array(n).fill(false);
    function fill(from, need) {
      if (need === 0) return rec();
      for (var j = from; j < n; j++) {
        if (!used[j] && a[j] <= need) { used[j] = true; if (fill(j + 1, need - a[j])) return true; used[j] = false; }
      }
      return false;
    }
    function rec() {
      var i = used.indexOf(false);
      if (i < 0) return true;
      used[i] = true;
      if (fill(i + 1, t - a[i])) return true;
      used[i] = false; return false;
    }
    return rec();
  }

  // الكروت اللي هتتاخد من الأرض لو نزّلت card وإنت مختار sel.
  // لازم المحدد يكون مجموعة واحدة مجموعها بالظبط قيمة الكارت. فاضية لو مش مظبوط.
  function captureOf(floor, card, sel) {
    var v = VAL(card), seen = {}, group = [], sum = 0;
    sel.forEach(function (c) {
      if (floor.indexOf(c) >= 0 && VAL(c) !== v && !seen[c]) { seen[c] = 1; group.push(c); sum += VAL(c); }
    });
    if (group.length < 2 || sum !== v) return [];
    var same = floor.filter(function (c) { return VAL(c) === v; });
    return group.concat(same);
  }

  // كل المجموعات اللي مجموعها v من كروت الأرض
  function groupsOf(floor, v) {
    var idx = [];
    floor.forEach(function (c, i) { if (VAL(c) < v) idx.push(i); });
    idx.sort(function (a, b) { return VAL(floor[b]) - VAL(floor[a]); });
    var res = [], cur = [];
    (function dfs(start, sum) {
      if (sum === v) { res.push(cur.slice()); return; }
      if (res.length > 4000) return;
      for (var k = start; k < idx.length; k++) {
        var val = VAL(floor[idx[k]]);
        if (sum + val <= v) { cur.push(idx[k]); dfs(k + 1, sum + val); cur.pop(); }
      }
    })(0, 0);
    return res;
  }

  // أكبر مجموعة واحدة ممكنة لو نزّلت card (ومعاها كروت نفس القيمة)
  function bestCapture(floor, card) {
    var v = VAL(card), groups = groupsOf(floor, v), best = null;
    groups.forEach(function (g) { if (!best || g.length > best.length) best = g; });
    if (!best) return [];
    var ids = best.map(function (i) { return floor[i]; });
    floor.forEach(function (c) { if (VAL(c) === v) ids.push(c); });
    return ids;
  }

  // تلميح: أفضل كارت ينزل، والكروت اللي تتاخد من الأرض
  function hintFor(floor, hand) {
    var best = null;
    hand.forEach(function (c) {
      var take = bestCapture(floor, c);
      if (take.length) {
        var sc = take.length + 1 + (take.length === floor.length ? 10 : 0);
        if (!best || sc > best.sc) best = { card: c, take: take, sc: sc };
      }
    });
    if (best) return { card: best.card, take: best.take, capture: true };
    var low = hand[0];
    hand.forEach(function (c) { if (VAL(c) < VAL(low)) low = c; });
    return { card: low, take: [], capture: false };
  }

  function freshGame(starter, gameNo, total, randInt) {
    var d = []; for (var i = 0; i < 52; i++) d.push(i);
    for (var k = 51; k > 0; k--) { var j = randInt(k + 1); var t = d[k]; d[k] = d[j]; d[j] = t; }
    var h0 = d.splice(0, 4), h1 = d.splice(0, 4), fl = d.splice(0, 4);
    return {
      rev: 1, gameNo: gameNo, status: 'playing', deck: d, floor: fl, hands: [h0, h1],
      capt: [0, 0], basra: [0, 0], turn: starter, starter: starter, last: null,
      total: total ? total.slice() : [0, 0]
    };
  }

  function scoresOf(g) {
    var sc = [g.basra[0] * 10, g.basra[1] * 10], tie = false;
    if (g.capt[0] > g.capt[1]) sc[0] += 20;
    else if (g.capt[1] > g.capt[0]) sc[1] += 20;
    else { sc[0] += 10; sc[1] += 10; tie = true; }
    return { sc: sc, tie: tie };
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
      if (!n.floor.length) { n.basra[seat]++; basra = true; }
    } else { n.floor.push(card); }
    n.last = { by: seat, card: card, took: took, basra: basra };
    n.turn = 1 - seat;
    if (!n.hands[0].length && !n.hands[1].length) {
      if (n.deck.length > 0) { n.hands = [n.deck.splice(0, 4), n.deck.splice(0, 4)]; }
      else {
        n.status = 'done';
        var r = scoresOf(n);
        n.total = [n.total[0] + r.sc[0], n.total[1] + r.sc[1]];
      }
    }
    return n;
  }

  return {
    rankOf: rankOf, suitOf: suitOf, VAL: VAL, canPartition: canPartition, captureOf: captureOf,
    bestCapture: bestCapture, hintFor: hintFor, freshGame: freshGame, scoresOf: scoresOf, applyPlay: applyPlay
  };
});
