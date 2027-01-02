/* بصرة زيزو: واجهة اللعبة (أونلاين + ضد الكمبيوتر من غير نت) */
/* © 2026 Omar Samy. All rights reserved. Basra Zizo (بصرة زيزو), game concept by Mohamed Hamdy (Zizo). Copying, redistributing or republishing this code, design or content without written permission is prohibited. */
(function () {
'use strict';
try { const fl = document.querySelector('link[data-fonts]'); if (fl) fl.media = 'all'; } catch (e) { /* تجاهل */ }
const G = window.BasraGame;
const $ = (s) => document.querySelector(s);

/* ---------- النصوص (عربي / English) ---------- */
const I18N = {
  ar: {
    badMove: 'النقلة دي مش مقبولة، اختار الكروت تاني', gZizo: 'بصرة زيزو', gZizoD: 'جوكر وقيم خاصة', gClassic: 'بصرة كوتشينة', gClassicD: 'القواعد المنتشرة', tagC: 'بصرة كوتشينة أونلاين · خلط موثّق ومفيش غش',
    rulesOfG: '📖 قواعد {g}', lobbyB: '🌐 غرف مفتوحة', mustCap: 'الأكل إجباري: اخترتلك أحسن أكلة، اضغط انزّل تاني أو عدّل اختيارك', specAll: '★ هياخد الأرض كلها', specQK: 'هياخد كل {r} على الأرض', rPtsC: 'نقط الولد والآس و2♣ و10♦', basraTagC: 'بصرة! +10 نقط', basraTagD: 'بصرة مزدوجة! +20 نقطة', ptsW: 'نقط خاصة', guestHint: 'سجّل دخول عشان نقطك وإحصائياتك تتحفظ', acctT: 'حسابي', tieNoteC: 'الكروت اتعادلت ({n} لكل واحد)، فنقط الكروت ({p}) اتأجلت للجولة الجاية.', tieNoteC1: 'الكروت اتعادلت ({n} لكل واحد) ومحدش أخد نقط الكروت.', carryT: 'نقط كروت مؤجلة من الجولة اللي فاتت',
    name: 'بصرة زيزو', by: 'من اختراع زيزو', tag: 'بصرة أونلاين · خلط موثّق ومفيش غش',
    yourName: 'اسمك (اختياري)', create: 'ابدأ غرفة', codePh: 'كود الغرفة', join: 'ادخل', or: 'أو',
    vsCpu: 'العب ضد الكمبيوتر', rules: 'القواعد', settings: 'الإعدادات', install: 'ثبّت التطبيق',
    stats: 'إحصائياتك وإنجازاتك', timer: 'مؤقت الدور', none: 'بدون',     backT: 'رجوع', leaveQ: 'ترجع للرئيسية؟', goHome: 'ارجع للرئيسية', leaveQP: 'اللعبة الحالية هتتقفل، والخصم هيعرف إنك مشيت.', stay: 'كمّل لعب', playFriend: 'العب معاه', invSent: 'اتبعتله دعوة', invFriends: 'ادعُ صاحب',
    goal: 'هدف الفوز', g1: 'بدون هدف (لعبة واحدة)', gPts: 'أول واحد يوصل {n} نقطة', gCustom: 'رقم تاني…', goalPh: 'اكتب الرقم (من 10 لـ 500)', searchPh: 'ابحث عن لاعب بالاسم', noRes: 'مفيش لاعب بالاسم ده', isFriend: 'صاحبك', isPending: 'مستني الرد', addF: 'أضف صاحب',
    guestN: 'ضيف {n}', badCode: 'اكتب كود الغرفة (4 حروف أو أرقام)',
    notfound: 'الغرفة مش موجودة. ممكن السيرفر كان نايم، ابدأ غرفة جديدة.', full: 'الغرفة مليانة.',
    busy: 'السيرفر مشغول دلوقتي، جرّب بعد شوية.', connecting: 'بنتصل…', connected: 'متصل', reconnecting: 'الاتصال انقطع، بنحاول نرجع…',
    you: 'إنت', opp: 'الخصم', cpu: 'الكمبيوتر', player: 'اللاعب {n}', yourTurn: 'دورك',     play: 'انزّل الكارت', clear: 'إلغاء الاختيار', best: 'اختار أكبر أكلة', hint: 'تلميح',
    cardsW: 'كروت', sumW: 'مجموع', basrasW: 'بصرات', deckLeft: 'باقي في الكوتشينة', floorEmpty: 'الأرض فاضية',
    waitStart: 'الأرض فاضية لحد ما اللعبة تبدأ', waiting: 'في انتظار اللاعب التاني',     copyLink: 'انسخ اللينك', copied: 'اتنسخ', invite: 'ادعُ بواتساب', share: 'مشاركة',
    inviteMsg: 'تعالى نلعب بصرة زيزو! كود الغرفة {code}', inviteMsgC: 'تعالى نلعب بصرة كوتشينة! كود الغرفة {code}', shareApp: 'شارك اللعبة', shareAppMsgZ: 'جرّب بصرة زيزو 🃏 لعبة بصرة أونلاين مجانًا من غير تحميل ولا تسجيل، وفيها جوكر وقواعد مختلفة. تعالى نلعب:', shareAppMsgC: 'جرّب بصرة كوتشينة 🃏 البصرة العادية اللي بنلعبها، أونلاين ومجانًا من غير تحميل ولا تسجيل. تعالى نلعب:',
    roundEnd: 'الجولة خلصت', roundNext: 'الجولة الجاية حالًا والورق اللي على الأرض زي ما هو · الهدف {n}',
    jokerHint: '★ الجوكر هياخد الأرض كلها',
    resumeT: 'عندك لعبة لسه شغالة', resumeB: 'كمّل اللعبة',
    newGame: 'لعبة جديدة', newMatch: 'ماتش جديد', leave: 'اخرج من الغرفة', noHand: 'إيدك فاضية',
    selSum: 'مجموع المحدد', cardVal: 'قيمة الكارت', noCap: 'مفيش أكل متاح دلوقتي',
    startedTurn: 'اللعبة بدأت. الدور على {who}.', lastDrop: '{who} نزّل الكارت على الأرض',
    lastTake: '{who} نزّل الكارت وخد {n} كروت', basraTag: 'بصرة! +5 نقط',         win: 'كسبت اللعبة', lose: '{who} كسب اللعبة', tieG: 'اللعبة خلصت بتعادل', matchWin: 'كسبت الماتش!', matchLose: '{who} كسب الماتش',
    fairShort: '✅ خلط موثّق', fairBad: '⚠️ فشل التحقق من الخلط', replayB: '🔁 شوف الجولة تاني', replayT: 'إعادة الجولة', rpMove: 'النقلة', rpStart: 'التوزيعة الأولى', rpFloor: 'الأرض', rpPlay: 'تشغيل', rpPause: 'إيقاف', rpTook: 'أخد', rpDrop: 'نزّل', rpBasra: 'بصرة!', fairHow: 'بصمة الخلط اتبعتت قبل ما الجولة تبدأ، والبذرة اتكشفت في الآخر. المتصفح بيعيد الخلط ويقارنه بكروتك.',
    rCards: 'الكروت', rCardPts: 'نقط الكروت (15)', rCardPtsC: 'نقط الكروت (30)', rSum: 'مجموع الكروت', rSumPts: 'نقط المجموع (10)', rBasras: 'البصرات', rScore: 'نقاط اللعبة', rTotal: 'المجموع الكلي',
    tieNote: 'الكروت اتعادلت ({n} لكل واحد)، فكل لاعب خد 7 نقط.', tieSumNote: 'المجموع اتعادل ({n} لكل واحد)، فكل لاعب خد 5 نقط.', goalTxt: 'الهدف {n} نقطة',
    sound: 'الصوت', vibrate: 'الاهتزاز', theme: 'المظهر', themeAuto: 'تلقائي', themeLight: 'فاتح', themeDark: 'داكن',
    table: 'ثيم الطاولة', tOnyx: 'أسود ملكي', tGreen: 'أخضر', tBlue: 'أزرق', tWood: 'خشب', tRoyal: 'ملكي', tRose: 'وردي', tNight: 'ليلي', cardSize: 'حجم الكروت', csNormal: 'عادي', csBig: 'كبير',
    hintOn: 'تفعيل زرار التلميح', celebrate: 'احتفال البصرة', language: 'اللغة', resetStats: 'مسح الإحصائيات', close: 'إغلاق',
    installTitle: 'تثبيت التطبيق', installBtn: 'ثبّت دلوقتي',
    installAndroid: 'أندرويد (Chrome): اضغط قايمة النقط التلاتة، وبعدها "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية".',
    installIos: 'آيفون (Safari): اضغط زرار المشاركة، وبعدها "إضافة إلى الشاشة الرئيسية".',
    installDesk: 'الكمبيوتر (Chrome أو Edge): اضغط أيقونة التثبيت في شريط العنوان.',
    sGames: 'ألعاب', sWins: 'فوز', sLosses: 'خسارة', sTies: 'تعادل', sBasras: 'بصرات', sStreak: 'أطول سلسلة فوز',
    achTitle: 'الإنجازات', a1: 'أول بصرة', a1d: 'اعمل بصرة لأول مرة', a2: 'تلات بصرات', a2d: 'تلات بصرات في لعبة واحدة',
    a9: 'خمسين انتصار', a9d: 'اكسب خمسين لعبة', a10: 'صائد البصرات', a10d: 'اعمل 50 بصرة', a11: 'سلسلة نار', a11d: 'اكسب 10 لعبات ورا بعض', a12: 'مئة لعبة', a12d: 'العب 100 لعبة',
    waBtn: 'واتساب', shareCard: 'شارك بطاقتك', cardSaved: 'الصورة اتحمّلت، ابعتها لأي حد', lvlT: 'مستواك', lvlNext: 'باقي {n} انتصار للمستوى الجاي', lvlMax: 'وصلت لأعلى مستوى', l0: 'مبتدئ', l1: 'لاعب', l2: 'محترف', l3: 'أستاذ', l4: 'أسطورة', cardWon: 'كسبت اللعبة', cardLost: 'خلّصت اللعبة', cardPlayer: 'بطاقة لاعب', cardCta: 'تعالى اتحداني',
    a5: 'عشر انتصارات', a5d: 'اكسب عشر لعبات', a6: 'لاعب مثابر', a6d: 'العب 25 لعبة', a7: 'صاحب البصرات', a7d: 'اعمل 10 بصرات إجمالًا', a8: 'غلبت صاحبك', a8d: 'اكسب لعبة أونلاين ضد لاعب حقيقي', dailyT: 'تحدي النهارده', dailyBonus: 'مكافأة', d0: 'اكسب لعبة', d1: 'اعمل بصرة', d2: 'العب 3 لعبات', dailyOk: 'تحدي النهارده اتحقق! 🎉',
    shareRes: 'خلّصت لعبة بصرة {a} - {b} على بصرة زيزو 🃏 تعالى العب معايا', shareResW: 'كسبت لعبة بصرة {a} - {b} على بصرة زيزو 🃏 تعالى اتحداني',
    inviteIn: '👋 صاحبك بيدعيك للعب في غرفة', inviteGo: 'ادخل دلوقتي',
    champM: '🏆 بطل الشهر اللي فات', champY: '🏆 بطل السنة اللي فاتت',
    bMonth: 'الشهر ده', bYear: 'السنة دي', updReady: '🔄 فيه نسخة جديدة من اللعبة', updNow: 'حدّث دلوقتي', bAll: 'الإجمالي (اللعبتين)', onlineG: 'أونلاين في {g}', onlineTot: 'إجمالي أونلاين (اللعبتين)', onlineNote: 'الإحصائيات المنفصلة بتبدأ من تحديث النهارده', devG: 'على جهازك في {g}',
    pubT: 'غرف مفتوحة', pubHost: 'خلّي الغرفة مفتوحة للكل', pubNone: 'مفيش غرف مفتوحة دلوقتي. اعمل غرفة وافتحها للكل وهتظهر هنا.', pubJoin: 'ادخل', pubTimerOff: 'من غير مؤقت', pubGoal: 'لحد {n}', pubOne: 'جولة واحدة',
    autoT: 'خلّي الكمبيوتر يلعب مكانك', autoOn: 'الكمبيوتر بيلعب مكانك، دوس 🤖 عشان ترجع تلعب', noTimerT: 'وقت الدور (أونلاين)', blockedT: 'اللاعبين المحظورين', blockedOpen: 'عرض القايمة', unblockB: 'فك الحظر', blockedNone: 'مفيش حد محظور', bannedMsg: 'حسابك محظور من اللعب الأونلاين', watchT: 'تفرّج على غرفة بالكود', specNote: 'بتتفرّج على الماتش · المتفرجين: {n}', specDone: 'الماتش خلص',
    cpuResumeT: 'عندك لعبة ضد الكمبيوتر لسه ماخلصتش',
    vol: 'مستوى الصوت', volL: 'واطي', volM: 'متوسط', volH: 'عالي',
    notifyFriend: '🔔 ادعيه بإشعار', pushT: 'إشعارات الدعوات والدور', pushOn: 'فعّل الإشعارات', pushDone: 'الإشعارات شغّالة ✅', pushDenied: 'الإشعارات مرفوضة من إعدادات المتصفح', pushNeedLogin: 'سجّل دخول الأول', pushNo: 'المتصفح ده مش بيدعم الإشعارات (على الآيفون ثبّت اللعبة على الشاشة الرئيسية الأول)',
    lvl: 'مستوى الكمبيوتر', lvE: 'سهل', lvN: 'عادي', lvH: 'صعب',
    tourBtn: '🏆 بطولة', tourT: 'بطولة 4 لاعبين', tourNew: 'اعمل بطولة جديدة', tourJoin: 'ادخل بالكود', tourInfo: 'أربع لاعبين: نصف نهائي ثم نهائي، كل ماتش لحد 50 نقطة.', tourWait: 'مستنيين لاعبين ({n}/4) · الكود:', tourShare: 'ابعت الكود لأصحابك', tourSemi: 'نصف النهائي', tourFinal: 'النهائي', tourChamp: '🏆 البطل: {n}', tourNextF: 'النهائي بيبدأ كمان لحظات…', tourBracket: 'الجدول', tourBack: '🏆 الجدول',
    reportBtn: '🚩 إبلاغ عن اللاعب', blockBtn: '🚫 حظر اللاعب', blockAsk: 'تحظر اللاعب ده؟ مش هيوصلك منه شات ولا إيموجي ولا دعوات.', reportedOk: 'وصلنا البلاغ، شكرًا', blockedOk: 'اتحظر اللاعب', blockNeedAcct: 'الحظر متاح بس للاعبين المسجّلين',
    a3: 'سلسلة خمسة', a3d: 'خمس انتصارات ورا بعض', a4: 'غلبت الكمبيوتر', a4d: 'اكسب لعبة ضد الكمبيوتر', unlocked: 'إنجاز جديد: {n}',
    chatT: 'الدردشة', chatPh: 'اكتب رسالة…', send: 'ابعت', rulesT: 'قواعد اللعبة', menu: 'القايمة', mute: 'كتم', leaveQ: 'تخرج من اللعبة؟',
    board: 'الترتيب', boardT: 'أفضل اللاعبين', pts: 'نقطة', chooseAv: 'اختار صورتك', boardOff: 'الترتيب لسه مش متفعّل', boardEmpty: 'لسه مفيش لاعبين في الترتيب', hideBoard: 'اخفي اسمي من الترتيب', boardLogin: 'سجّل دخول عشان تظهر في الترتيب', myPts: 'نقاطك',
    rematchWait: 'مستنيين صاحبك يوافق…', rematchAccept: '{who} عايز يلعب تاني، وافق',
    no: 'لأ', oppLeft: 'الخصم انقطع', youTimer: 'الوقت',
    about: 'عن اللعبة', aboutT: 'عن بصرة زيزو', aboutP1: 'بصرة زيزو لعبة كوتشينة مصرية لاتنين، بتلعبوها أونلاين من أي موبايل أو كمبيوتر بمجرد ما تبعت كود الغرفة لصاحبك.',
    aboutP2: 'فكرة اللعبة وقواعدها من اختراع {z}، واتعملت كموقع عشان الشلة تلعب سوا من أي مكان.', credit: 'فكرة اللعبة: {z}', free: 'مجانية بدون تسجيل', privacy: 'الموقع مش بيطلب أي حساب ولا بيحفظ غير اسمك وإعداداتك على جهازك.',
    google: 'الدخول بحساب Google', orEmail: 'أو بالإيميل', rename: 'غيّر اسمك', save: 'حفظ', account: 'حسابي', login: 'تسجيل الدخول', signup: 'حساب جديد', email: 'الإيميل', password: 'الباسورد (6 حروف على الأقل)', username: 'اسم اللاعب (3 إلى 14 حرف أو رقم)',
    logout: 'تسجيل الخروج', friends: 'الأصحاب', random: 'العب مع حد عشوائي', searching: 'بندوّر على خصم…', cancel: 'إلغاء', addFriend: 'ضيف صاحب',     add: 'إضافة', accept: 'قبول', decline: 'رفض', remove: 'حذف', requests: 'طلبات الصداقة', noFriends: 'لسه مفيش أصحاب. ضيف حد باسمه.', invitedYou: '{n} دعاك للعب', joinNow: 'ادخل',
    online: 'أونلاين', offline: 'أوفلاين', hello: 'أهلاً {n}', accountHint: 'سجّل حساب عشان تتحفظ إحصائياتك وتضيف أصحابك. اللعب بالكود شغال من غير حساب.', onlineStats: 'إحصائياتك على الحساب',
    e_exists: 'الإيميل ده متسجل قبل كده', e_badlogin: 'الإيميل أو الباسورد غلط', e_weakpw: 'الباسورد ضعيف، اكتب 6 حروف على الأقل', e_bademail: 'الإيميل مش صحيح', e_rate: 'محاولات كتير، جرّب بعد شوية',
    e_generic: 'حصلت مشكلة، جرّب تاني', e_badname: 'الاسم لازم يكون من حرفين لـ24 حرف', e_nametaken: 'الاسم ده مأخوذ، اختار غيره', e_confirm: 'اتبعتلك رسالة تأكيد على الإيميل، أكدها وبعدين سجّل دخول',
    e_nouser: 'مفيش لاعب بالاسم ده', e_self: 'ده اسمك إنت', e_dupe: 'الطلب ده موجود بالفعل', requestSent: 'اتبعت طلب الصداقة', loading: 'بنحمّل…', noInvite: 'ادخل غرفة الأول وبعدين ادعُ صاحبك'
  },
  en: {
    badMove: 'That move is not allowed, pick the cards again', gZizo: 'Basra Zizo', gZizoD: 'Joker and special values', gClassic: 'Classic Basra', gClassicD: 'The common rules', tagC: 'Online Classic Basra · provably fair shuffle, no cheating',
    rulesOfG: '📖 {g} rules', lobbyB: '🌐 Open rooms', mustCap: 'Capturing is compulsory: I picked the best capture, tap Play again or change it', specAll: '★ Takes the whole floor', specQK: 'Takes every {r} on the floor', rPtsC: 'Jacks, Aces, 2♣ and 10♦ points', basraTagC: 'Basra! +10 points', basraTagD: 'Double basra! +20 points', ptsW: 'pts', guestHint: 'Log in to keep your points and stats', acctT: 'My account', tieNoteC: 'Cards tied ({n} each), so the card points ({p}) carry over to the next round.', tieNoteC1: 'Cards tied ({n} each), so nobody gets the card points.', carryT: 'Card points carried over from the last round',
    name: 'Basra Zizo', by: 'Invented by Zizo', tag: 'Online Basra · provably fair shuffle, no cheating',
    yourName: 'Your name (optional)', create: 'Create a room', codePh: 'Room code', join: 'Join', or: 'or',
    vsCpu: 'Play vs computer', rules: 'Rules', settings: 'Settings', install: 'Install app',
    stats: 'Stats & achievements', timer: 'Turn timer', none: 'Off',     backT: 'Back', leaveQ: 'Go back to the home screen?', goHome: 'Go home', leaveQP: 'The current game will end and your opponent will see you left.', stay: 'Keep playing', playFriend: 'Play now', invSent: 'Invite sent', invFriends: 'Invite a friend',
    goal: 'Win goal', g1: 'No goal (single game)', gPts: 'First to {n} points', gCustom: 'Custom…', goalPh: 'Enter a number (10 to 500)', searchPh: 'Search players by name', noRes: 'No player with that name', isFriend: 'Friend', isPending: 'Pending', addF: 'Add friend',
    guestN: 'Guest {n}', badCode: 'Enter the room code (4 characters)',
    notfound: 'Room not found. The server may have been asleep, create a new room.', full: 'The room is full.',
    busy: 'The server is busy, try again soon.', connecting: 'Connecting…', connected: 'Online', reconnecting: 'Connection lost, retrying…',
    you: 'You', opp: 'Opponent', cpu: 'Computer', player: 'Player {n}', yourTurn: 'Your turn',     play: 'Play card', clear: 'Clear selection', best: 'Pick best capture', hint: 'Hint',
    cardsW: 'cards', sumW: 'total', basrasW: 'basras', deckLeft: 'left in deck', floorEmpty: 'Floor is empty',
    waitStart: 'The floor is empty until the game starts', waiting: 'Waiting for the other player',     copyLink: 'Copy link', copied: 'Copied', invite: 'Invite on WhatsApp', share: 'Share',
    inviteMsg: "Let's play Basra Zizo! Room code {code}", inviteMsgC: "Let's play Classic Basra! Room code {code}", shareApp: 'Share the game', shareAppMsgZ: 'Try Basra Zizo 🃏 free online Basra, no download or sign-up, with a Joker and twisted rules. Come play:', shareAppMsgC: 'Try Classic Basra 🃏 the Basra we all play, free online, no download or sign-up. Come play:',
    roundEnd: 'Round over', roundNext: 'Next round starting, floor cards stay · goal {n}',
    jokerHint: '★ Joker takes the whole floor',
    resumeT: 'You have a game in progress', resumeB: 'Resume game',
    newGame: 'New game', newMatch: 'New match', leave: 'Leave room', noHand: 'Your hand is empty',
    selSum: 'Selected total', cardVal: 'Card value', noCap: 'No capture available now',
    startedTurn: "Game started. It's {who}'s turn.", lastDrop: '{who} dropped the card on the floor',
    lastTake: '{who} played and took {n} cards', basraTag: 'Basra! +5 points',         win: 'You won the game', lose: '{who} won the game', tieG: 'The game ended in a tie', matchWin: 'You won the match!', matchLose: '{who} won the match',
    fairShort: '✅ Verified shuffle', fairBad: '⚠️ Shuffle verification failed', replayB: '🔁 Replay the round', replayT: 'Round replay', rpMove: 'Move', rpStart: 'Initial deal', rpFloor: 'Floor', rpPlay: 'Play', rpPause: 'Pause', rpTook: 'took', rpDrop: 'dropped', rpBasra: 'Basra!', fairHow: 'The shuffle fingerprint was sent before the round started and the seed is revealed at the end. Your browser redoes the shuffle and compares it with your cards.',
    rCards: 'Cards', rCardPts: 'Card points (15)', rCardPtsC: 'Card points (30)', rSum: 'Cards total', rSumPts: 'Total points (10)', rBasras: 'Basras', rScore: 'Game points', rTotal: 'Total',
    tieNote: 'Cards tied ({n} each), so each player gets 7 points.', tieSumNote: 'Totals tied ({n} each), so each player gets 5 points.', goalTxt: 'Goal {n} points',
    sound: 'Sound', vibrate: 'Vibration', theme: 'Appearance', themeAuto: 'Auto', themeLight: 'Light', themeDark: 'Dark',
    table: 'Table theme', tOnyx: 'Royal black', tGreen: 'Green', tBlue: 'Blue', tWood: 'Wood', tRoyal: 'Royal', tRose: 'Rose', tNight: 'Night', cardSize: 'Card size', csNormal: 'Normal', csBig: 'Large',
    hintOn: 'Enable hint button', celebrate: 'Basra celebration', language: 'Language', resetStats: 'Reset stats', close: 'Close',
    installTitle: 'Install the app', installBtn: 'Install now',
    installAndroid: 'Android (Chrome): open the three-dot menu, then "Install app" or "Add to Home screen".',
    installIos: 'iPhone (Safari): tap the Share button, then "Add to Home Screen".',
    installDesk: 'Desktop (Chrome or Edge): click the install icon in the address bar.',
    sGames: 'Games', sWins: 'Wins', sLosses: 'Losses', sTies: 'Ties', sBasras: 'Basras', sStreak: 'Best win streak',
    achTitle: 'Achievements', a1: 'First Basra', a1d: 'Make your first basra', a2: 'Triple Basra', a2d: 'Three basras in one game',
    a9: 'Fifty wins', a9d: 'Win fifty games', a10: 'Basra hunter', a10d: 'Make 50 basras', a11: 'On fire', a11d: 'Win 10 games in a row', a12: 'Hundred games', a12d: 'Play 100 games',
    waBtn: 'WhatsApp', shareCard: 'Share your card', cardSaved: 'Image saved, send it to anyone', lvlT: 'Your level', lvlNext: '{n} more wins to next level', lvlMax: 'Top level reached', l0: 'Rookie', l1: 'Player', l2: 'Pro', l3: 'Master', l4: 'Legend', cardWon: 'I won the game', cardLost: 'Game finished', cardPlayer: 'Player card', cardCta: 'Come challenge me',
    a5: 'Ten wins', a5d: 'Win ten games', a6: 'Dedicated', a6d: 'Play 25 games', a7: 'Basra master', a7d: 'Make 10 basras in total', a8: 'Beat a friend', a8d: 'Win an online game against a real player', dailyT: 'Daily challenge', dailyBonus: 'Bonus', d0: 'Win a game', d1: 'Make a basra', d2: 'Play 3 games', dailyOk: 'Daily challenge complete! 🎉',
    shareRes: 'Finished a Basra game {a} - {b} on Basra Zizo 🃏 come play with me', shareResW: 'Won a Basra game {a} - {b} on Basra Zizo 🃏 come challenge me',
    inviteIn: '👋 A friend invited you to room', inviteGo: 'Join now',
    champM: '🏆 Last month\'s champion', champY: '🏆 Last year\'s champion',
    bMonth: 'This month', bYear: 'This year', updReady: '🔄 A new version is available', updNow: 'Update now', bAll: 'All time (both games)', onlineG: 'Online in {g}', onlineTot: 'Online total (both games)', onlineNote: 'Separate stats start counting from today’s update', devG: 'On your device in {g}',
    pubT: 'Open rooms', pubHost: 'Open this room to everyone', pubNone: 'No open rooms right now. Create one and open it to everyone.', pubJoin: 'Join', pubTimerOff: 'No timer', pubGoal: 'To {n}', pubOne: 'Single round',
    autoT: 'Let the computer play for you', autoOn: 'The computer is playing for you, tap 🤖 to take over', noTimerT: 'Turn timer (online)', blockedT: 'Blocked players', blockedOpen: 'Show list', unblockB: 'Unblock', blockedNone: 'No one is blocked', bannedMsg: 'Your account is banned from online play', watchT: 'Watch a room by code', specNote: 'Spectating · viewers: {n}', specDone: 'The match is over',
    cpuResumeT: 'You have an unfinished game vs the computer',
    vol: 'Volume', volL: 'Low', volM: 'Medium', volH: 'High',
    notifyFriend: '🔔 Invite by notification', pushT: 'Invite and turn notifications', pushOn: 'Enable notifications', pushDone: 'Notifications are on ✅', pushDenied: 'Notifications are blocked in browser settings', pushNeedLogin: 'Sign in first', pushNo: 'This browser does not support notifications (on iPhone, add the game to the Home Screen first)',
    lvl: 'Computer level', lvE: 'Easy', lvN: 'Normal', lvH: 'Hard',
    tourBtn: '🏆 Tournament', tourT: '4-player tournament', tourNew: 'Create a tournament', tourJoin: 'Join by code', tourInfo: 'Four players: semi-finals then a final, each match to 50 points.', tourWait: 'Waiting for players ({n}/4) · Code:', tourShare: 'Send the code to your friends', tourSemi: 'Semi-final', tourFinal: 'Final', tourChamp: '🏆 Champion: {n}', tourNextF: 'The final starts in a moment…', tourBracket: 'Bracket', tourBack: '🏆 Bracket',
    reportBtn: '🚩 Report player', blockBtn: '🚫 Block player', blockAsk: 'Block this player? You will no longer get their chat, reactions or invites.', reportedOk: 'Report received, thanks', blockedOk: 'Player blocked', blockNeedAcct: 'Blocking is only for signed-in players',
    a3: 'Streak of five', a3d: 'Win five games in a row', a4: 'Beat the computer', a4d: 'Win a game against the computer', unlocked: 'Achievement unlocked: {n}',
    chatT: 'Chat', chatPh: 'Type a message…', send: 'Send', rulesT: 'Game rules', menu: 'Menu', mute: 'Mute', leaveQ: 'Leave the game?',
    board: 'Ranking', boardT: 'Top players', pts: 'pts', chooseAv: 'Choose your picture', boardOff: 'Ranking is not enabled yet', boardEmpty: 'No players ranked yet', hideBoard: 'Hide my name from the ranking', boardLogin: 'Sign in to appear in the ranking', myPts: 'Your points',
    rematchWait: 'Waiting for your opponent…', rematchAccept: '{who} wants a rematch, accept',
    no: 'No', oppLeft: 'Opponent disconnected', youTimer: 'Time',
    about: 'About', aboutT: 'About Basra Zizo', aboutP1: 'Basra Zizo is an Egyptian two-player card game you can play online from any phone or computer, just by sending your friend the room code.',
    aboutP2: 'The game idea and its rules were invented by {z}. It was built as a website so friends can play together from anywhere.', credit: 'Game idea: {z}', free: 'Free, no sign-up', privacy: 'The site asks for no account and only stores your name and settings on your device.',
    google: 'Continue with Google', orEmail: 'or with email', rename: 'Change name', save: 'Save', account: 'Account', login: 'Sign in', signup: 'Sign up', email: 'Email', password: 'Password (at least 6 characters)', username: 'Player name (3 to 14 letters or digits)',
    logout: 'Sign out', friends: 'Friends', random: 'Play a random opponent', searching: 'Looking for an opponent…', cancel: 'Cancel', addFriend: 'Add a friend',     add: 'Add', accept: 'Accept', decline: 'Decline', remove: 'Remove', requests: 'Friend requests', noFriends: 'No friends yet. Add someone by name.', invitedYou: '{n} invited you to play', joinNow: 'Join',
    online: 'Online', offline: 'Offline', hello: 'Hello {n}', accountHint: 'Create an account to save your stats and add friends. Playing with a room code works without one.', onlineStats: 'Your account stats',
    e_exists: 'This email is already registered', e_badlogin: 'Wrong email or password', e_weakpw: 'Weak password, use at least 6 characters', e_bademail: 'Invalid email', e_rate: 'Too many attempts, try again soon',
    e_generic: 'Something went wrong, try again', e_badname: 'Name must be 2 to 24 characters', e_nametaken: 'That name is taken, pick another', e_confirm: 'We sent a confirmation email. Confirm it, then sign in',
    e_nouser: 'No player with that name', e_self: 'That is your own name', e_dupe: 'This request already exists', requestSent: 'Friend request sent', loading: 'Loading…', noInvite: 'Join a room first, then invite your friend'
  }
};
const RULESC = {
  ar: [
    'الكروت: 52 كارت من غير جوكر. الآس 1، ومن 2 لـ10 بقيمتهم. الولد والبنت والشايب كروت خاصة.',
    'التوزيع: 4 كروت لكل لاعب و4 مكشوفة على الأرض (الولد وسبعة الديناري مابينزلوش على الأرض أول الجولة). لما الإيدين تخلص بيتوزع 4 4 لحد ما الكوتشينة تخلص، والأرض مابتتملاش تاني. اللاعب اللي بيبدأ بيتبدّل كل جولة.',
    'الكارت الرقم (من الآس لـ10) ياخد كل الكروت اللي بنفس رقمه على الأرض، وكمان أي مجموعة كروت أرقام مجموعها يساوي رقم كارتك. تقدر تاخد أكتر من مجموعة في نفس الدور: حددهم من الأرض وهيتلوّنوا.',
    'البنت ياخد البنات بس، والشايب ياخد الشيّاب بس.',
    'الولد ياخد الأرض كلها من غير ما تحدد حاجة (ومش بصرة). وسبعة الديناري ياخد الأرض كلها كمان. لو الأرض فاضية الاتنين بيفضلوا على الأرض.',
    'الأكل إجباري: لو الكارت اللي نزّلته ينفع ياكل لازم ياكل، ومينفعش تنزّله على الأرض.',
    'البصرة: لو أخدت الأرض كلها بأي كارت غير الولد تبقى بصرة = 10 نقط. سبعة الديناري بيعمل بصرة بس لو الأرض كانت كروت أرقام مجموعها 10 أو أقل. الولد مابيعملش بصرة، إلا لو أخد ولد واحد لوحده على الأرض: بصرة مزدوجة = 20 نقطة.',
    'الحساب آخر الجولة: اللي معاه كروت أكتر ياخد 30 نقطة (لو اتعادلتوا 26 و26 الـ30 بتتأجل وتتضاف للي يكسب الكروت في الجولة الجاية). وكل بصرة = 10 نقط. مفيش نقط للولد ولا الآس ولا 2♣ ولا 10♦.',
    'النهاية: الكروت اللي فاضلة على الأرض آخر الجولة بتروح لآخر واحد أكل (من غير بصرة). الهدف أول واحد يوصل 121 (أو 51 أو 101 أو أي رقم تحدده). ومن غير هدف تبقى جولة واحدة.'
  ],
  en: [
    'Cards: 52 cards, no joker. Ace is 1, 2 to 10 are face value. Jack, Queen and King are special.',
    'Deal: 4 cards each and 4 face-up on the floor (a Jack or the 7♦ never starts on the floor). When hands run out, 4 more each until the deck is gone; the floor is never refilled. The starting player alternates every round.',
    'A numbered card (Ace to 10) takes every floor card of the same number, plus any group of numbered cards adding up to its number. You may take several groups in one turn: pick them on the floor and they get coloured.',
    'A Queen takes only Queens, and a King takes only Kings.',
    'A Jack takes the whole floor without picking anything (not a basra). The 7♦ also takes the whole floor. On an empty floor they just stay there.',
    'Capturing is compulsory: a card that can capture must capture, you cannot drop it on the floor.',
    'Basra: taking the whole floor with any card except a Jack is a basra = 10 points. The 7♦ makes a basra only if the floor held numbered cards adding up to 10 or less. A Jack makes no basra, except a Jack taking a single lone Jack: a double basra = 20 points.',
    'Scoring at the end of a round: most cards gets 30 points (26-26 tie: the 30 carries over to the next round’s majority), plus 10 points per basra. No points for Jacks, Aces, 2♣ or 10♦.',
    'Ending: cards left on the floor go to the last player who captured (no basra). The goal is first to 121 (or 51, 101 or your own number). With no goal, it is a single round.'
  ]
};
const RULES = {
  ar: [
    'الكروت: 52 كارت + جوكر واحد. الجوكر بيقش الأرض كلها لما تنزله (من غير ما تختار حاجة، ومش بصرة)، وما بيطلعش على الأرض أول اللعبة. الآس 1، ومن 2 لـ10 بقيمهم، البنت 5، الشايب 10، الولد 20.',
    'التوزيع: 4 كروت لكل لاعب و5 كروت مكشوفة على الأرض. كل ما إيد اللاعبين تفضى، يتوزع 4 لكل واحد تاني (آخر توزيعة ممكن تبقى أقصر)، وكروت الأرض مش بتتجمع.',
    'الدور: اللاعب ينزل كارت من إيده. لو على الأرض مجموعة من كارتين أو أكتر مجموعهم يساوي قيمة الكارت، بتتاخد المجموعة دي لصالحه، ومعاها أي كارت على الأرض بنفس قيمة الكارت.',
    'لو مفيش مجموعة بالمجموع ده، الكارت يفضل على الأرض ومفيش رسالة خطأ. كارت واحد بنفس القيمة لوحده مش كفاية.',
    'تقدر تاخد أكتر من مجموعة في نفس الدور: كل مجموعة مجموعها يساوي قيمة كارتك (مثال: بكارت 7 تاخد 3+4 و2+5 مع أي 7 على الأرض). اللعبة بتلوّن كل مجموعة بلون، وبتنفذ بس لو كل المختار متقسّم صح.',
    'البصرة: لو الكش فضّى الأرض كلها، دي بصرة = 5 نقط.',
    'الحساب: اللي كسب كروت أكتر ياخد 15 نقطة. واللي مجموع قيم كروته أكبر ياخد 10 نقط (الآس 1، ومن 2 لـ10 بقيمتهم، والبنت 5، والشايب 10، والولد 20، والجوكر 0). ومع كل بصرة 5 نقط. لو اتعادلتوا في الكروت كل واحد ياخد 7، ولو اتعادلتوا في المجموع كل واحد ياخد 5.',
    'النهاية: الجولة تخلص لما الكوتشينة تخلص، والكروت اللي فاضلة على الأرض محدش بياخدها. لو حددت هدف (مثلًا 100) ومحدش وصله، الجولة الجاية بتبدأ لوحدها: ورق الأرض زي ما هو والباقي يتخلط ويتوزع (آخر توزيعة ممكن تبقى أقصر)، والنقط بتتجمع لحد ما حد يوصل الهدف.'
  ],
  en: [
    'Cards: 52 cards + one joker. The joker takes the whole floor when played (no selection needed, not a basra) and never starts on the floor. Ace is 1, 2 to 10 are face value, Queen 5, King 10, Jack 20.',
    'Dealing: 4 cards to each player and 5 face-up on the floor. Whenever both hands are empty, 4 more are dealt to each (the last deal may be shorter). Floor cards are never collected.',
    'Turn: play a card from your hand. If the floor has a group of two or more cards adding up to the value of your card, that group is yours, plus any floor card with the same value as your card.',
    'If no group matches, the card stays on the floor with no error message. A single floor card of the same value is not enough on its own.',
    'You can capture several groups in one turn: each group must add up to your card’s value (e.g. with a 7: 3+4 and 2+5, plus any 7 on the floor). Each group gets its own colour, and the move only counts if everything you picked splits correctly.',
    'Basra: if your capture clears the whole floor, that is a basra = 5 points.',
    'Scoring: whoever captured more cards gets 15 points, and whoever has the higher total card value gets 10 (Ace 1, 2–10 face value, Queen 5, King 10, Jack 20, Joker 0). Each basra is 5 points. If cards tie each player gets 7; if totals tie each gets 5.',
    'End: a round ends when the deck runs out; cards left on the floor go to nobody. If you set a goal (say 100) and nobody reached it, the next round starts automatically: floor cards stay, the rest are reshuffled and dealt (the last deal may be shorter), and scores add up until someone hits the goal.'
  ]
};

/* ---------- تخزين وإعدادات ---------- */
let toSent = '';
const store = {
  get(k, d) { try { const v = localStorage.getItem('bz.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('bz.' + k, JSON.stringify(v)); } catch (e) { /* تجاهل */ } }
};
let settings = Object.assign(
  { sound: true, vol: 'mid', vibrate: true, theme: 'dark', table: 'onyx', cards: 'normal', lvl: 'normal', game: 'zizo', timerMode: '30', toMode: 'smart', hint: false, celebrate: true, lang: null },
  store.get('settings', {})
);
// التصميم الفخم (أسود وذهبي): مرة واحدة بس بنحوّل الإعدادات القديمة، وبعدها اللاعب يختار اللي يعجبه
if (!settings.lux) { settings.lux = 1; settings.table = 'onyx'; if (settings.theme === 'auto') settings.theme = 'dark'; }
// العربي هو الافتراضي دايمًا، ومتتغيرش غير لو اللاعب اختار بنفسه
if (!settings.langChosen || !settings.lang) settings.lang = 'ar';
const zeroSt = () => ({ games: 0, wins: 0, losses: 0, ties: 0, basras: 0, streak: 0, best: 0 });
let stats = Object.assign({ games: 0, wins: 0, losses: 0, ties: 0, basras: 0, streak: 0, best: 0, ach: {} }, store.get('stats', {}));
/* إحصائيات كل لعبة لوحدها: اللي كان متسجّل قبل الفصل بيتحسب لبصرة زيزو */
if (!stats.by) { const z = zeroSt(); Object.keys(z).forEach((k) => { z[k] = stats[k] || 0; }); stats.by = { zizo: z, classic: zeroSt() }; }
const byV = (v) => (stats.by[v] = Object.assign(zeroSt(), stats.by[v]));
let lang = settings.lang;
const t = (k, p) => {
  let s = (I18N[lang] && I18N[lang][k]) || I18N.ar[k] || k;
  if (p) for (const x in p) s = s.split('{' + x + '}').join(p[x]);
  return s;
};
function applySettings() {
  lang = settings.lang;
  const el = document.documentElement;
  el.lang = lang; el.dir = lang === 'ar' ? 'rtl' : 'ltr';
  if (settings.theme === 'auto') el.removeAttribute('data-theme'); else el.dataset.theme = settings.theme;
  el.dataset.table = settings.table; el.dataset.cards = settings.cards;
  document.title = t('name');
  store.set('settings', settings);
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const AUTO_MS = 5000; // الفاصل بين الجولات لما الهدف لسه ما اتحققش
const rnd = (n) => { const b = new Uint32Array(1); crypto.getRandomValues(b); return b[0] % n; };
const hex = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => b.toString(16).padStart(2, '0')).join('');
let token = store.get('token', null);
if (!token) { token = hex(); store.set('token', token); }
let playerName = store.get('name', '');

/* ---------- صوت واهتزاز ---------- */
let actx = null;
function tone(f, d, type, vol, delay) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + (delay || 0);
    o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, (vol || 0.07) * ({ low: 0.35, mid: 1, high: 1.7 }[settings.vol] || 1)), t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + d + 0.02);
  } catch (e) { /* مفيش صوت */ }
}
function jokerFx() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const fx = $('#fx'); if (!fx) return;
  const d = document.createElement('div'); d.className = 'jflash'; fx.appendChild(d); setTimeout(() => d.remove(), 900);
}
function sfx(kind) {
  if (!settings.sound) return;
  if (kind === 'drop') tone(300, 0.07, 'triangle', 0.08);
  else if (kind === 'take') { tone(520, 0.08, 'sine'); tone(780, 0.12, 'sine', 0.07, 0.07); }
  else if (kind === 'basra') [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'sine', 0.08, i * 0.09));
  else if (kind === 'turn') { tone(660, 0.14, 'sine', 0.12); tone(880, 0.2, 'sine', 0.12, 0.14); }
  else if (kind === 'win') [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.2, 'triangle', 0.08, i * 0.11));
  else if (kind === 'pick') tone(440, 0.04, 'sine', 0.05);
  else if (kind === 'deal') [0, 1, 2].forEach((i) => tone(240 + i * 40, 0.05, 'triangle', 0.05, i * 0.07));
  else if (kind === 'msg') { tone(700, 0.06, 'sine', 0.06); tone(920, 0.08, 'sine', 0.05, 0.06); }
  else if (kind === 'joker') { for (let i = 0; i < 8; i++) tone(300 + i * 130, 0.1, 'sawtooth', 0.04, i * 0.05); tone(1568, 0.3, 'sine', 0.08, 0.42); }
  else if (kind === 'lose') [392, 330, 262].forEach((f, i) => tone(f, 0.22, 'triangle', 0.07, i * 0.14));
}
const buzz = (p) => { if (settings.vibrate && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* تجاهل */ } } };

/* ---------- رسم الكروت ---------- */
const SUITS = ['h', 'd', 's', 'c'];
const ZIZO = { ar: 'محمد حمدي (زيزو)', en: 'Mohamed Hamdy (Zizo)' };
const SUIT_AR = ['كوبة', 'ديناري', 'سباتي', 'هاس'], SUIT_EN = ['Hearts', 'Diamonds', 'Spades', 'Clubs'];
const RL = { 1: 'A', 11: 'J', 12: '5', 13: 'K' }, RLC = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
/* اللعبة الحالية: جوه الماتش من الحالة، وعلى الرئيسية من اختيار اللاعب. كل لعبة ليها قواعدها لوحدها */
let S = null;
const curV = () => (S ? (S.variant || 'zizo') : (settings.game === 'classic' ? 'classic' : 'zizo'));
const VR = () => G.rules(curV());
const GOALS = { zizo: [50, 100, 150, 200], classic: [51, 101, 121] }, DEFGOAL = { zizo: 0, classic: 121 };
const savedGoal = () => store.get('goal.' + curV(), curV() === 'zizo' ? store.get('goal', 0) : DEFGOAL.classic);
const L = 34, C = 50, R = 66, L2 = 34, R2 = 66, T = 32, M = 70, B = 108, R4 = [32, 57.33, 82.67, 108];
const LAYOUT = {
  2: [[C, T], [C, B]], 3: [[C, T], [C, M], [C, B]], 4: [[L, T], [R, T], [L, B], [R, B]],
  5: [[L, T], [R, T], [C, M], [L, B], [R, B]], 6: [[L, T], [R, T], [L, M], [R, M], [L, B], [R, B]],
  7: [[L, T], [R, T], [C, 51], [L, M], [R, M], [L, B], [R, B]],
  8: [[L, T], [R, T], [C, 51], [L, M], [R, M], [C, 89], [L, B], [R, B]],
  9: [[L2, R4[0]], [R2, R4[0]], [L2, R4[1]], [R2, R4[1]], [L2, R4[2]], [R2, R4[2]], [L2, R4[3]], [R2, R4[3]], [C, M]],
  10: [[L2, R4[0]], [R2, R4[0]], [L2, R4[1]], [R2, R4[1]], [L2, R4[2]], [R2, R4[2]], [L2, R4[3]], [R2, R4[3]], [C, 44.7], [C, 95.3]]
};
const faceCache = {};
function faceSVG(id) {
  const CL = curV() === 'classic', fk = (CL ? 'c' : 'z') + id;
  if (faceCache[fk]) return faceCache[fk];
  if (id === G.JOKER) {
    const star = (cx, cy, R, r, fill) => { let pts = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R; pts += (cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1) + ' '; } return '<polygon points="' + pts + '" fill="' + fill + '"/>'; };
    const out = '<svg class="card" viewBox="0 0 100 140" role="img" aria-label="' + (lang === 'ar' ? 'جوكر' : 'Joker') + '"><rect class="cf" x=".5" y=".5" width="99" height="139" rx="8"/><rect class="gf" x="2.2" y="2.2" width="95.6" height="135.6" rx="6.3"/>' +
      '<rect x="12" y="14" width="76" height="112" rx="5" fill="#f7f0dc" stroke="#b8923a" stroke-width="1.2"/>' +
      star(50, 58, 30, 13, '#15120c') + star(50, 58, 17, 7, '#e8b92f') +
      '<circle cx="30" cy="100" r="6" fill="#b8923a"/><circle cx="50" cy="106" r="6" fill="#e8b92f"/><circle cx="70" cy="100" r="6" fill="#8a6d1d"/>' +
      '<g class="cr">' + star(10.5, 20, 7, 3, '#15120c') + '</g><g transform="rotate(180 50 70)">' + star(10.5, 20, 7, 3, '#15120c') + '</g></svg>';
    faceCache[fk] = out; return out;
  }
  const RLx = CL ? RLC : RL, s = G.suitOf(id), r = G.rankOf(id), cls = s < 2 ? 'cr' : 'cb', sym = SUITS[s];
  const corner = '<text x="10.5" y="23" text-anchor="middle" class="rk' + (r === 10 ? ' r10' : '') + '">' + (RLx[r] || r) + '</text><use href="#su-' + sym + '" x="3" y="26" width="15" height="15"/>';
  let inner;
  if (r === 1) inner = '<use href="#su-' + sym + '" x="21" y="41" width="58" height="58"/>';
  else if (r > 10) {
    const fig = r === 13 ? 'k' : r === 12 ? (CL ? 'cq' : 'q') : (CL ? 'cj' : 'j');
    // نص الكارت العلوي: الشخصية + رمز النوع، والنص السفلي نسخة مقلوبة منه
    if (!CL && (fig === 'j' || fig === 'q')) {
      // الأسد والعروسة: رسمة واحدة كاملة على الكارت كله، ومكتوب اسمها فوق
      inner = '<rect x="20" y="12" width="60" height="116" rx="2" fill="#f7f0dc" stroke="currentColor" stroke-width="1"/>' +
        '<g transform="translate(20 15)"><use href="#fig-' + fig + '"/></g>' +
        '<text class="lbl" x="50" y="19.4" text-anchor="middle">' + (fig === 'j' ? 'أسد' : 'عروسة') + '</text>' +
        '<use href="#su-' + sym + '" x="22.5" y="14.5" width="11" height="11"/>';
    } else {
      const half = '<g transform="translate(20 12)"><use href="#fig-' + fig + '"/><use href="#su-' + sym + '" x="2.5" y="2.5" width="13" height="13"/></g>';
      inner = '<rect x="20" y="12" width="60" height="116" rx="2" fill="#f7f0dc" stroke="currentColor" stroke-width="1"/>' +
        half + '<g transform="rotate(180 50 70)">' + half + '</g>' +
        '<line x1="20" y1="70" x2="80" y2="70" stroke="#2b2430" stroke-width=".4"/>';
    }
  } else {
    const ps = r >= 9 ? 18 : r >= 7 ? 22 : 25, hp = ps / 2;
    // الرموز اللي في النص السفلي مقلوبة لكل الأنواع، زي أي كوتشينة تقليدية
    inner = LAYOUT[r].map((p) => '<use href="#su-' + sym + '" x="' + (p[0] - hp) + '" y="' + (p[1] - hp) + '" width="' + ps + '" height="' + ps + '"' +
      (p[1] > 70 ? ' transform="rotate(180 ' + p[0] + ' ' + p[1] + ')"' : '') + '/>').join('');
  }
  const label = (RLx[r] || r) + ' ' + (lang === 'ar' ? SUIT_AR[s] : SUIT_EN[s]);
  const out = '<svg class="card" viewBox="0 0 100 140" role="img" aria-label="' + label + '"><rect class="cf" x=".5" y=".5" width="99" height="139" rx="8"/><rect class="gf" x="2.2" y="2.2" width="95.6" height="135.6" rx="6.3"/>' +
    '<g class="' + cls + '">' + corner + '</g><g class="' + cls + '" transform="rotate(180 50 70)">' + corner + '</g><g class="' + cls + '">' + inner + '</g></svg>';
  faceCache[fk] = out; return out;
}
// ضهر الكارت: إطار مزدوج وشبكة معينات، من غير أي كتابة
const BACK = '<svg class="card" viewBox="0 0 100 140" aria-hidden="true"><rect class="bkface" x=".5" y=".5" width="99" height="139" rx="8"/>' +
  '<rect class="bkline" x="5" y="5" width="90" height="130" rx="5"/><rect class="bkline2" x="9" y="9" width="82" height="122" rx="3"/>' +
  '<rect x="12" y="12" width="76" height="116" fill="url(#arab)"/><rect class="bkline" x="12" y="12" width="76" height="116" rx="1"/></svg>';
function cardHTML(id, o) {
  o = o || {};
  const cls = 'c' + (o.act ? ' act' : '') + (o.sel ? ' sel' : '') + (o.armed ? ' armed' : '') + (o.ok ? ' ok' : '') + (o.hint ? ' hint' : '') + (o.pop ? ' pop' : '') + (o.g ? ' g' + o.g : '');
  const a = o.act ? ' role="button" tabindex="0" data-act="' + o.act + '" data-id="' + id + '"' : '';
  return '<div class="' + cls + '" data-cid="' + id + '"' + (o.g ? ' data-g="' + o.g + '"' : '') + a + '><div class="face">' + faceSVG(id) + '</div>' + (VR().label(id) ? '<span class="val">' + VR().label(id) + '</span>' : '') + '</div>';
}
const backs = (n) => n ? Array.from({ length: n }, () => '<span class="bk">' + BACK + '</span>').join('') : '<span class="none">—</span>';

/* ---------- الحالة ---------- */

let mode = null;            // 'online' | 'local' | null
let sel = new Set(), armed = null, hintShow = null, note = '', busy = false;
let ws = null, wsOpen = false, wsQueue = [], connState = 'connecting', retry = 0;
let inviteAfter = null;
let pending = null;         // طلب اتبعت لحد ما نرد عليه (إنشاء أو دخول)
let chat = [], unread = 0, homeErr = '';
let searching = false, onlineIds = new Set(), friendsCache = null;
let deadlineAt = 0, tickId = null, deferredInstall = null;

/* ---------- اتصال أونلاين ---------- */
function connect() {
  try { ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'); } catch (e) { return; }
  ws.onopen = () => {
    wsOpen = true; retry = 0; connState = 'connected';
    wsReady = false; updateConn();
    const A = window.BasraAccount;
    if (A && A.user) {
      A.token().then((jwt) => { if (jwt) ws.send(JSON.stringify({ t: 'auth', jwt: jwt })); else flushReady(); }, flushReady);
      setTimeout(flushReady, 4000);
    } else flushReady();
  };
  ws.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } onServer(m); };
  ws.onclose = () => { wsOpen = false; wsReady = false; connState = 'reconnecting'; updateConn(); setTimeout(connect, Math.min(1000 * (++retry), 5000)); };
  ws.onerror = () => { try { ws.close(); } catch (e) { /* تجاهل */ } };
}
let wsReady = false;
function flushReady() {
  if (wsReady || !wsOpen) return;
  wsReady = true;
  wsQueue.splice(0).forEach((m) => ws.send(m));
  const ts = store.get('tourSess', null); if (ts) ws.send(JSON.stringify({ t: 'tjoin', code: ts.code, token: token, name: tourName() }));
  const sess = store.get('session', null);
  if (sess && mode === 'online' && !pending && !S) ws.send(JSON.stringify({ t: 'join', code: sess.code, token: token, name: playerName }));
}
function netSend(m) {
  const s = JSON.stringify(m);
  if (wsOpen && wsReady) ws.send(s); else wsQueue.push(s);
}
setInterval(() => { if (wsOpen) ws.send('{"t":"ping"}'); }, 25000);

function onServer(m) {
  if (m.t === 'board') { const e = $('#brd'); if (e && m.period === boardTab && (m.v || 'zizo') === boardV) e.innerHTML = (m.champ ? '<div class="champ">' + t(m.period === 'year' ? 'champY' : 'champM') + ': <b>' + esc(m.champ.username) + '</b> · ' + m.champ.points + ' ' + t('pts') + '</div>' : '') + (m.rows.length ? boardRows(m.rows, AU() && AU().username) : '<p class="sub">' + t('boardEmpty') + '</p>'); return; }
  if (m.t === 'mystats') { onlineG = m.s || {}; paintOnline(); return; }
  if (m.t === 'lobby') { lobbyRender(m.rooms || []); return; }
  if (m.t === 'state') { if ($('#modal') && $('#modal').dataset.kind === 'tour') closeModal(); pending = null; if (searching) { searching = false; closeModal(); } mode = 'online'; store.set('session', { code: m.code }); if (!m.spec && m.code !== toSent) { toSent = m.code; setTimeout(() => netSend({ t: 'topref', v: settings.toMode || 'smart' }), 250); } onState(m); }
  else if (m.t === 'err') {
    pending = null;
    if (m.code === 'notfound') store.set('session', null);
    if (inviteCode) { inviteCode = ''; pendingCode = ''; try { history.replaceState(null, '', location.pathname); } catch (e) { /* تجاهل */ } }
    if (!S) { mode = null; homeErr = t(m.code === 'full' ? 'full' : m.code === 'busy' ? 'busy' : 'notfound'); render(); }
    else toast(t(m.code === 'full' ? 'full' : 'notfound'));
    if (S && m.code === 'notfound') { S = null; mode = null; render(); }
  }
  else if (m.t === 'points') {
    if (window.BasraAccount) window.BasraAccount.setPoints(m.total);
    toast((m.delta > 0 ? '⭐ +' : '⭐ ') + m.delta + ' ' + t('pts') + ' · ' + m.total);
    if (!S) render();
  }
  else if (m.t === 'authed' || m.t === 'autherr') { flushReady(); const bl = Object.keys(store.get('blockedN', {})).concat(store.get('blocked', [])); if (bl.length) netSend({ t: 'blocklist', ids: Array.from(new Set(bl)) }); }
  else if (m.t === 'tstate') onTour(m);
  else if (m.t === 'reported') toast(t('reportedOk'));
  else if (m.t === 'blockerr') toast(t('blockNeedAcct'));
  else if (m.t === 'blocked') { const bn = store.get('blockedN', {}); bn[m.uid] = m.name || '—'; store.set('blockedN', bn); store.set('blocked', Object.keys(bn).slice(-200)); toast(t('blockedOk')); }
  else if (m.t === 'banned') { toast(t('bannedMsg')); }
  else if (m.t === 'queued') { searching = true; openModal('queue', '<h2>' + t('searching') + '</h2><button class="btn" data-act="unqueue">' + t('cancel') + '</button>'); }
  else if (m.t === 'presence') { onlineIds = new Set(m.online); if ($('#modal').dataset.kind === 'friends') renderFriends(); }
  else if (m.t === 'invite') openModal('invite', '<h2>' + t('invitedYou', { n: esc(m.from) }) + '</h2><div class="actions"><button class="btn primary" data-act="acceptinvite" data-code="' + esc(m.code) + '">' + t('joinNow') + '</button><button class="btn" data-act="close">' + t('decline') + '</button></div>');
  else if (m.t === 'react') { floatEmoji(m.e, false); sfx('msg'); }
  else if (m.t === 'chat') { sfx('msg');
    chat.push(m); if (chat.length > 30) chat.shift();
    floatChat(m);
    if ($('#modal') && !$('#modal').hidden && $('#modal').dataset.kind === 'chat') renderChat(); else { unread++; updateBadge(); }
  }
}

/* ---------- اللعب ضد الكمبيوتر (محلي، بدون إنترنت) ---------- */
const CPU_CHAT = { ar: ['ماشي 😄', 'لعبة حلوة', 'ركز بقى 😅', 'هههه', 'دورك يا بطل', 'مش هسيبك تكسب بسهولة'], en: ['Okay 😄', 'Nice game', 'Focus now 😅', 'Haha', 'Your move', 'I won\'t make it easy'] };
const Local = {
  g: null, gameNo: 0, starter: 0, target: 0, names: ['', ''], matchOver: false, timer: null, auto: false,
  start(name, target, variant) {
    this.variant = variant === 'classic' ? 'classic' : 'zizo'; this.R = G.rules(this.variant);
    this.names = [name, t('cpu')]; this.target = target; this.gameNo = 0; this.starter = 0; this.matchOver = false; this.g = null; this.auto = false;
    this.newGame();
  },
  newGame() {
    const total = this.g && !this.matchOver ? this.g.total : [0, 0];
    const keep = this.g && this.g.status === 'done' && !this.matchOver; // الماتش لسه شغال: ورق الأرض يفضل زي ما هو
    if (this.gameNo > 0) this.starter = 1 - this.starter;
    clearTimeout(this.autoT);
    this.gameNo++; this.matchOver = false;
    const sb = new Uint8Array(16); crypto.getRandomValues(sb);
    this.proof = { variant: this.variant, carry: keep && this.target > 0 ? (this.g.nextCarry || 0) : 0, seed: Array.from(sb, (x) => ('0' + x.toString(16)).slice(-2)).join(''), kind: keep ? 'next' : 'fresh', prevFloor: keep ? this.g.floor.slice() : [], starter: this.starter, gameNo: this.gameNo, total: total.slice() };
    this.moves = [];
    this.g = G.dealFromProof(this.proof);
    this.emit(); this.schedule();
  },
  view() {
    const g = this.g;
    const v = {
      t: 'state', variant: this.variant, carry: g.carry || 0, code: 'LOCAL', you: 0, names: this.names, online: [true, true], bot: true, timer: 0, target: this.target, remain: 0,
      status: g.status, gameNo: this.gameNo, rev: g.rev, turn: g.turn, floor: g.floor, hand: g.hands[0], oppCount: g.hands[1].length,
      deck: g.deck.length, capt: g.capt, sum: g.sum, basra: g.basra, total: g.total, last: g.last, starter: g.starter, matchOver: this.matchOver, avatars: [(AU() && AU().avatar) || '', ''], autos: [!!this.auto, false],
      auto: g.status === 'done' && this.target > 0 && !this.matchOver
    };
    if (g.status === 'done') { v.scores = this.R.scoresOf(g); v.endTake = g.endTake || null; if (this.proof) { v.proof = this.proof; v.moves = this.moves || []; } }
    return JSON.parse(JSON.stringify(v));
  },
  emit() { onState(this.view()); this.persist(); },
  /* حفظ لعبة الكمبيوتر عشان ترجع لو قفلت الصفحة (بتتمسح لما تخرج بنفسك أو اللعبة تخلص) */
  persist() {
    const g = this.g;
    if (!g || (g.status === 'done' && (this.target === 0 || this.matchOver))) { store.set('cpuSave', null); return; }
    store.set('cpuSave', { variant: this.variant, g: g, proof: this.proof || null, moves: this.moves || [], gameNo: this.gameNo, starter: this.starter, target: this.target, names: this.names, ts: Date.now() });
  },
  restore(sv) {
    this.variant = sv.variant === 'classic' ? 'classic' : 'zizo'; this.R = G.rules(this.variant);
    this.g = sv.g; this.proof = sv.proof || null; this.moves = sv.moves || []; this.gameNo = sv.gameNo; this.starter = sv.starter; this.target = sv.target; this.names = sv.names; this.matchOver = false;
    this.emit(); this.schedule();
    if (this.g.status === 'done' && this.target > 0) { const g0 = this.g; this.autoT = setTimeout(() => { if (this.g === g0) this.newGame(); }, 2000); }
  },
  play(seat, card, selArr) {
    const g = this.g; if (!g || g.status !== 'playing' || g.turn !== seat || g.hands[seat].indexOf(card) < 0) return;
    const next = this.R.applyPlay(g, seat, card, selArr || []); if (!next) { if (seat === 0) { toast(t('badMove')); this.emit(); } return; }
    this.g = next; if (this.moves) this.moves.push([seat, card, (selArr || []).slice()]);
    if (next.status === 'done' && this.target > 0) { const tt = next.total; this.matchOver = Math.max(tt[0], tt[1]) >= this.target && tt[0] !== tt[1]; }
    this.emit(); this.schedule();
    if (next.status === 'done' && this.target > 0 && !this.matchOver) {
      clearTimeout(this.autoT);
      this.autoT = setTimeout(() => { if (this.g === next) this.newGame(); }, AUTO_MS);
    }
  },
  schedule() {
    clearTimeout(this.timer);
    if (this.g && this.g.status === 'playing' && (this.g.turn === 1 || this.auto)) {
      this.timer = setTimeout(() => {
        const sd = this.g.turn; const h = this.R.botFor(this.g.floor, this.g.hands[sd], sd === 1 ? settings.lvl : 'normal'); this.play(sd, h.card, h.take);
      }, 1000 + rnd(700));
    }
  },
  handle(m) {
    if (m.t === 'play') this.play(0, m.card, m.sel);
    else if (m.t === 'newgame' && this.g && this.g.status === 'done') this.newGame();
    else if (m.t === 'react') {
      if (rnd(3) === 0) setTimeout(() => { if (mode === 'local') onServer({ t: 'react', from: 1, e: ['👍', '😂', '😮', '👏', '🔥', '😅'][rnd(6)] }); }, 700 + rnd(900));
    } else if (m.t === 'chat') {
      const text = String(m.text || '').trim().slice(0, 120); if (!text) return;
      onServer({ t: 'chat', from: 0, text, ts: Date.now() });
      if (rnd(2) === 0) setTimeout(() => { if (mode === 'local') onServer({ t: 'chat', from: 1, text: CPU_CHAT[lang][rnd(CPU_CHAT[lang].length)], ts: Date.now() }); }, 1200 + rnd(1500));
    }
  },
  stop() { clearTimeout(this.timer); clearTimeout(this.autoT); this.g = null; }
};
function send(m) { if (mode === 'local') Local.handle(m); else netSend(m); }

/* ---------- استقبال الحالة ---------- */
let rec = null, lastRound = null, rp = null;
function verifyRound(ns, key) {
  if (!rec || rec.key !== key || !rec.commit) return null;
  const p = ns.proof;
  if (G.sha256hex(p.seed) !== rec.commit) return 'bad';
  const st = G.replayStates(p, ns.moves || []);
  if (!st) return 'bad';
  const init = st[0], end = st[st.length - 1], j = JSON.stringify;
  if (rec.floor && (j(init.floor) !== j(rec.floor) || (!ns.spec && j(init.hands[ns.you]) !== j(rec.hand)))) return 'bad';
  if (end.capt.join() !== ns.capt.join() || end.sum.join() !== ns.sum.join() || end.basra.join() !== ns.basra.join()) return 'bad';
  return 'ok';
}
function trackRound(ns) {
  const key = ns.code + ':' + ns.gameNo;
  if (ns.status === 'playing' && ns.commit) {
    if (!rec || rec.key !== key) rec = { key: key, commit: ns.commit, floor: null, hand: null };
    if (ns.rev === 1 && !rec.floor) { rec.floor = ns.floor.slice(); rec.hand = ns.hand.slice(); }
  }
  if (ns.status === 'done' && ns.proof) {
    ns.vf = ns.commit ? verifyRound(ns, key) : null;
    lastRound = { proof: ns.proof, moves: ns.moves || [], names: ns.names.slice(), you: ns.you };
  }
}
function onState(ns) {
  const prev = S; S = ns; trackRound(ns);
  if (inviteCode) { inviteCode = ''; try { history.replaceState(null, '', location.pathname); } catch (e) { /* تجاهل */ } }
  if (inviteAfter && ns.status === 'waiting') { netSend({ t: 'invite', to: inviteAfter, code: ns.code }); toast(t('invSent')); inviteAfter = null; }
  const same = prev && prev.code === ns.code && prev.gameNo === ns.gameNo;
  deadlineAt = ns.remain ? Date.now() + ns.remain : 0;
  const myTurn = ns.status === 'playing' && ns.turn === ns.you && !ns.spec;
  if (!myTurn || !same || prev.rev !== ns.rev) { sel.clear(); armed = null; hintShow = null; }
  note = '';
  let cap = null;
  if (same && ns.rev > prev.rev && ns.last && ns.last.took.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) cap = snapCapture(ns.last, ns.you);
  if (same) {
    if (ns.rev > prev.rev && ns.last) {
      if (ns.last.card === G.JOKER) { sfx('joker'); jokerFx(); } else if (ns.last.took.length) sfx(ns.last.basra ? 'basra' : 'take'); else sfx('drop');
      if (ns.last.basra && settings.celebrate && !matchMedia('(prefers-reduced-motion: reduce)').matches) confetti();
    }
    if (ns.autos && prev.autos && ns.autos[ns.you] && !prev.autos[ns.you] && mode === 'online') toast(t('autoOn'));
    if (myTurn && (prev.turn !== ns.turn || prev.status !== 'playing')) { sfx('turn'); buzz([140, 70, 140]); if (document.hidden) { document.title = '🔔 ' + t('yourTurn'); turnNotify(); } }
    if (ns.status === 'done' && prev.status !== 'done' && !ns.auto) finishGame(ns);
  }
  render();
  if (cap) playCapture(cap);
}

/* ---------- حركة الأكل: الكارت ينزل والورق يتجمّع فوقه وبعدين يروح لصاحبه ---------- */
function snapCapture(L, you) {
  // بنلقط أماكن الكروت في الشاشة القديمة قبل ما تتمسح
  const grab = (sel) => { const e = document.querySelector(sel); return e ? e.getBoundingClientRect() : null; };
  const took = L.took.map((id) => ({ id: id, r: grab('#app .floor .c[data-cid="' + id + '"]') })).filter((x) => x.r);
  const mine = L.by === you;
  let from = mine ? grab('#app .hand .c[data-cid="' + L.card + '"]') : null, back = false;
  if (!from) { from = grab('#app .side:not(.me) .backs .bk'); back = true; }
  return { card: L.card, took: took, from: from, back: back, mine: mine };
}
function playCapture(c) {
  document.querySelectorAll('.fly').forEach((e) => e.remove());
  if (!c.from || !c.took.length) return;
  const w = c.took[0].r.width, h = c.took[0].r.height;
  const topLeft = (r) => ({ x: r.left + r.width / 2 - w / 2, y: r.top + r.height / 2 - h / 2 });
  const xs = c.took.map((o) => o.r.left + o.r.width / 2), ys = c.took.map((o) => o.r.top + o.r.height / 2);
  const G = { x: (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2 - w / 2, y: (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2 - h / 2 };
  const dEl = document.querySelector(c.mine ? '#app .sc.me' : '#app .sc:not(.me)');
  const D = dEl ? topLeft(dEl.getBoundingClientRect()) : G;
  const tr = (p, o) => 'translate(' + p.x + 'px,' + p.y + 'px)' + (o ? ' rotate(' + o.rot + 'deg) scale(' + (o.s || 1) + ')' : '');
  const mk = (id, z, withBack) => {
    const el = document.createElement('div'); el.className = 'fly';
    el.style.cssText = 'width:' + w + 'px;height:' + h + 'px;z-index:' + z;
    el.innerHTML = faceSVG(id) + (withBack ? '<span class="flyback">' + BACK + '</span>' : '');
    document.body.appendChild(el); return el;
  };
  const ease = 'cubic-bezier(.22,.8,.3,1)';
  const go = (el, kf, dur, delay) => el.animate(kf, { duration: dur, delay: delay || 0, easing: ease, fill: 'forwards' }).finished;
  const pEl = mk(c.card, 90, c.back), P = topLeft(c.from);
  const tEls = c.took.map((o, i) => { const e = mk(o.id, 80 + i, false); e.style.transform = tr(topLeft(o.r)); return e; });
  pEl.style.transform = tr(P);
  if (c.back) { const bk = pEl.querySelector('.flyback'); bk.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, fill: 'forwards' }); }
  const all = [pEl].concat(tEls);
  (async () => {
    try {
      // الأول: الكارت اللي اتلعب ينزل على الورق
      await go(pEl, [{ transform: tr(P) }, { transform: tr(G, { rot: 0, s: 1.04 }) }], 650);
      // تاني: الورق اللي هيتاكل يتحط فوقه واحدة واحدة
      pEl.style.zIndex = 70;
      await Promise.all(c.took.map((o, i) => go(tEls[i],
        [{ transform: tr(topLeft(o.r)) }, { transform: tr({ x: G.x + (i + 1) * 4, y: G.y - (i + 1) * 3 }, { rot: (i % 2 ? 1 : -1) * (2 + i), s: 1 }) }], 550, i * 170)));
      await new Promise((r) => setTimeout(r, 380));
      // تالت: الكومة كلها تروح لصاحبها
      await Promise.all(all.map((el, i) => go(el, [{ transform: getComputedStyle(el).transform, opacity: 1 }, { transform: tr(D, { rot: 0, s: 0.45 }), opacity: 0 }], 650, i * 45)));
    } catch (e) { /* الأنيميشن اتلغى */ }
    all.forEach((el) => el.remove());
  })();
}
/* تحدي النهارده: بيتغير كل يوم، ومكافأته +10 نقاط مرة في اليوم للمسجّلين */
const dayNo = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
function dailyState() { let d = store.get('daily', null); if (!d || d.day !== dayNo()) { d = { day: dayNo(), id: dayNo() % 3, p: 0, done: false }; store.set('daily', d); } return d; }
function dailyProgress(won, basras) {
  const d = dailyState(); if (d.done) return;
  if (d.id === 0 && won) d.p = 1; else if (d.id === 1 && basras > 0) d.p = 1; else if (d.id === 2) d.p++;
  const need = d.id === 2 ? 3 : 1;
  if (d.p >= need) { d.done = true; if (AU()) setTimeout(() => netSend({ t: 'daily', v: curV() }), 400); setTimeout(() => toast(t('dailyOk')), 4200); }
  store.set('daily', d);
}
function finishGame(ns) {
  const me = ns.you, o = 1 - me, sc = ns.scores.sc;
  const won = sc[me] > sc[o], lost = sc[me] < sc[o];
  const gv = (ns.variant || curV()) === 'classic' ? 'classic' : 'zizo', bs = byV(gv);
  stats.games++; stats.basras += ns.basra[me]; bs.games++; bs.basras += ns.basra[me];
  if (won) { stats.wins++; stats.streak++; stats.best = Math.max(stats.best, stats.streak); bs.wins++; bs.streak++; bs.best = Math.max(bs.best, bs.streak); sfx('win'); if (mode === 'local' && AU()) netSend({ t: 'cpuwin', v: gv }); }
  else if (lost) { stats.losses++; stats.streak = 0; bs.losses++; bs.streak = 0; sfx('lose'); }
  else { stats.ties++; bs.ties++; }
  const un = [];
  const grant = (id, cond) => { if (cond && !stats.ach[id]) { stats.ach[id] = Date.now(); un.push(id); } };
  grant('a1', stats.basras >= 1); grant('a2', ns.basra[me] >= 3); grant('a3', stats.streak >= 5); grant('a4', won && mode === 'local');
  grant('a5', stats.wins >= 10); grant('a6', stats.games >= 25); grant('a7', stats.basras >= 10); grant('a8', won && mode !== 'local');
  grant('a9', stats.wins >= 50); grant('a10', stats.basras >= 50); grant('a11', stats.streak >= 10); grant('a12', stats.games >= 100);
  dailyProgress(won, ns.basra[me]);
  store.set('stats', stats);
  un.forEach((id, i) => setTimeout(() => toast('🏆 ' + t('unlocked', { n: t(id) })), 900 + i * 2500));
}

/* ---------- واجهة ---------- */
const nameOf = (i) => (S.names[i] || t('player', { n: i + 1 }));
function connPill() {
  if (mode === 'local') return '';
  const k = connState === 'connected' ? 'connected' : connState === 'reconnecting' ? 'reconnecting' : 'connecting';
  return '<span class="pill" id="cs">' + t(k) + '</span>';
}
function updateConn() { const e = $('#cs'); if (e) e.textContent = t(connState === 'connected' ? 'connected' : connState === 'reconnecting' ? 'reconnecting' : 'connecting'); }
function updateBadge() { const b = $('#chatbadge'); if (b) { b.textContent = unread; b.hidden = !unread; } }

const AVATARS = ['🦁', '🐯', '🦊', '🐼', '🐸', '🐙', '🦄', '🐲', '🦅', '🐺', '🐱', '🦉'];
function avatarHTML(id, cls) {
  const i = /^a\d{1,2}$/.test(id || '') ? +id.slice(1) : -1;
  if (i < 0 || i >= AVATARS.length) return '';
  return '<span class="av ' + (cls || '') + '" style="--h:' + (i * 30) + '">' + AVATARS[i] + '</span>';
}
const AU = () => (window.BasraAccount && window.BasraAccount.user) || null;
function acctBar() {
  const u = AU();
  if (!u) return '<div class="acctbar guest"><span>' + t('guestHint') + '</span><button class="btn primary" data-act="authopen">' + t('login') + ' / ' + t('signup') + '</button></div>';
  const li = levelInfo(), pts = u.pointsOn ? ' · ⭐ ' + u.points + ' ' + t('pts') : '';
  return '<button class="acctbar" data-act="acct" aria-label="' + t('acctT') + '">' + (avatarHTML(u.avatar) || '<span class="av" style="--h:150">🙂</span>') +
    '<span class="ab-t"><b>' + t('hello', { n: esc(u.username) }) + '</b><small>' + li.icon + ' ' + li.name + pts + '</small></span><span class="ab-go" aria-hidden="true">' + (lang === 'ar' ? '‹' : '›') + '</span></button>';
}
function acctModal() {
  const u = AU(); if (!u) return;
  const li = levelInfo(), pts = u.pointsOn ? '<p class="ptsline">⭐ ' + u.points + ' ' + t('pts') + '</p>' : '';
  openModal('acct', '<h2>' + t('acctT') + '</h2><div class="acct"><button class="avbtn" data-act="avatars" aria-label="' + t('chooseAv') + '">' + (avatarHTML(u.avatar, 'big') || '<span class="av big" style="--h:150">🙂</span>') + '</button><p><b>' + t('hello', { n: esc(u.username) }) + '</b> <span class="lvtag">' + li.icon + ' ' + li.name + '</span></p>' + pts +
    '</div><div class="stack"><button class="btn" data-act="friends">' + t('friends') + '</button><button class="btn" data-act="stats">' + t('stats') + '</button><button class="btn" data-act="renameopen">' + t('rename') + '</button><button class="btn" data-act="logout">' + t('logout') + '</button></div>' + closeBtn());
}
function resumeCard() {
  const cs = store.get('cpuSave', null);
  if (cs && cs.g && Date.now() - cs.ts < 12 * 3600 * 1000) return '<div class="resume"><span>' + t('cpuResumeT') + '</span><button class="btn primary" data-act="cpuresume">' + t('resumeB') + '</button></div>';
  const r = store.get('resume', null);
  if (!r || !r.code || Date.now() - r.ts > 30 * 60 * 1000) return '';
  return '<div class="resume"><span>' + t('resumeT') + '</span><button class="btn primary" data-act="resume" data-code="' + esc(r.code) + '">' + t('resumeB') + '</button></div>';
}
function homeHTML() {
  const CL = curV() === 'classic', gv = curV();
  const fan = (CL ? [0, 19, 22] : [38, 12, 51]).map((id) => '<div class="c" style="--w:74px"><div class="face">' + faceSVG(id) + '</div></div>').join('');
  const gbtn = (v, k) => '<button role="tab" aria-selected="' + (gv === v) + '" class="' + (gv === v ? 'on' : '') + '" data-act="game" data-v="' + v + '"><b>' + t(k) + '</b><small>' + t(k + 'D') + '</small></button>';
  return '<main class="app home"><div class="tools"><button class="icon-btn" data-act="lang" aria-label="' + (lang === 'ar' ? 'English' : 'العربية') + '">' + (lang === 'ar' ? 'EN' : 'ع') + '</button></div>' +
    '<div class="fan" aria-hidden="true">' + fan + '</div>' +
    '<div class="brand"><h1>' + t('name') + '</h1><p>' + t(CL ? 'tagC' : 'tag') + '</p></div>' +
    '<div class="gsw" role="tablist">' + gbtn('zizo', 'gZizo') + gbtn('classic', 'gClassic') + '</div>' +
    '<section class="panel">' + (inviteCode ? '<div class="resume invite"><span>' + t('inviteIn') + ' <b>' + esc(inviteCode) + '</b></span><button class="btn primary" data-act="join">' + t('inviteGo') + '</button></div>' : resumeCard()) + acctBar() + (AU() ? '' : '<label class="f">' + t('yourName') + '<input type="text" id="nm" maxlength="24" autocomplete="nickname" placeholder="' + esc(guestName()) + '" value="' + esc(playerName) + '"></label>') +
    '<div class="row2"><label class="f">' + t('goal') + '<select id="gl"><option value="0">' + t('g1') + '</option>' + GOALS[gv].map((n) => '<option value="' + n + '">' + t('gPts', { n: n }) + '</option>').join('') + '<option value="c">' + t('gCustom') + '</option></select></label>' +
    '<label class="f tmr" title="' + esc(t('noTimerT')) + '">⏱<select data-set="timerMode" aria-label="' + esc(t('noTimerT')) + '">' + TIMER_OPTS().map((o) => '<option value="' + o[0] + '"' + (String(settings.timerMode) === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></label></div>' +
    '<input type="number" id="glc" min="10" max="500" inputmode="numeric" placeholder="' + t('goalPh') + '" hidden>' +
    '<button class="btn primary block" data-act="create">' + t('create') + '</button>' +
    '<div class="row2"><button class="btn" data-act="random">' + t('random') + '</button><button class="btn" data-act="cpu">' + t('vsCpu') + '</button></div>' +
    '<div class="sep">' + t('or') + '</div>' +
    '<div class="joinrow"><input type="text" id="cd" maxlength="4" placeholder="' + t('codePh') + '" autocapitalize="characters" autocomplete="off" value="' + esc(pendingCode) + '"><button class="btn" data-act="join">' + t('join') + '</button><button class="btn" data-act="watch" title="' + t('watchT') + '" aria-label="' + t('watchT') + '">👀</button></div>' +
    '<p class="err" id="herr">' + esc(homeErr) + '</p></section>' +
    '<nav class="links"><button class="btn" data-act="lobby">' + t('lobbyB') + '</button><button class="btn" data-act="board">' + t('board') + '</button><button class="btn" data-act="stats">' + t('stats') + '</button>' +
    (CL ? '' : '<button class="btn" data-act="tour">' + t('tourBtn') + '</button>') + '<button class="btn" data-act="shareapp">📣 ' + t('shareApp') + '</button><button class="btn" data-act="settings">' + t('settings') + '</button></nav>' +
    '<footer class="foot"><p><button class="lnk" data-act="rules">' + t('rulesOfG', { g: t(CL ? 'gClassic' : 'gZizo') }) + '</button> · <button class="lnk" data-act="about">' + t('about') + '</button> · <button class="lnk" data-act="install">' + t('install') + '</button></p>' +
    '<p>' + (CL ? '' : t('credit', { z: ZIZO[lang] }) + ' · ') + '<a class="lnk" href="/rules.html">' + (lang === 'ar' ? 'شرح مصوّر' : 'Visual guide') + '</a> · <a class="lnk" href="/privacy.html">' + (lang === 'ar' ? 'الخصوصية' : 'Privacy') + '</a> · <a class="lnk" href="/terms.html">' + (lang === 'ar' ? 'الشروط' : 'Terms') + '</a> · ' + t('free') + ' · © 2026</p></footer></main>';
}
let pendingCode = '', inviteCode = '';
try { const g0 = new URLSearchParams(location.search).get('g'); if (g0 === 'classic' || g0 === 'zizo') { settings.game = g0; store.set('settings', settings); } } catch (e) { /* تجاهل */ }
try { const qs = new URLSearchParams(location.search), q = qs.get('r') || qs.get('w'); if (q) pendingCode = q.toUpperCase().slice(0, 4); if (qs.get('r') && /^[A-Za-z0-9]{4}$/.test(qs.get('r'))) inviteCode = pendingCode; if (qs.get('w')) setTimeout(() => { const b = document.querySelector('[data-act="watch"]'); if (b) b.click(); }, 900); } catch (e) { /* تجاهل */ }

function lastHTML(s) {
  const who = s.last ? (s.last.by === s.you ? t('you') : nameOf(s.last.by)) : '';
  if (!s.last) return '<p>' + t('startedTurn', { who: s.turn === s.you ? t('you') : nameOf(s.turn) }) + '</p>';
  const nC = 1 + s.last.took.length + (s.last.took.length ? 1 : 0), avail = Math.min(innerWidth, 1040) - 40;
  const mw = Math.max(26, Math.min(innerWidth > 560 ? 62 : 48, Math.floor(avail / nC) - 4));
  const minis = '<span class="minis" style="--mw:' + mw + 'px"><span class="mini played">' + faceSVG(s.last.card) + '</span>' +
    (s.last.took.length ? '<span class="arrow">→</span>' + s.last.took.map((id) => '<span class="mini">' + faceSVG(id) + '</span>').join('') : '') + '</span>';
  const txt = s.last.took.length ? t('lastTake', { who: esc(who), n: s.last.took.length + 1 }) + (s.last.basra ? ' <span class="good">' + t(s.variant === 'classic' ? (s.last.card % 13 === 10 ? 'basraTagD' : 'basraTagC') : 'basraTag') + '</span>' : '') : t('lastDrop', { who: esc(who) });
  return minis + '<p>' + txt + '</p>';
}
function roundHTML(s) {
  const v = s.you, o = 1 - v, sc = s.scores.sc;
  return '<div class="round"><b>' + t('roundEnd') + '</b><span>' + esc(nameOf(v)) + ' +' + sc[v] + ' · ' + esc(nameOf(o)) + ' +' + sc[o] + '</span><span>' + t('roundNext', { n: s.target }) + '</span></div>';
}
function resultHTML(s) {
  const v = s.you, o = 1 - v, sc = s.scores.sc, tie = s.scores.tie, CL = s.variant === 'classic';
  let title;
  if (s.matchOver) title = s.total[v] > s.total[o] ? t('matchWin') : t('matchLose', { who: esc(nameOf(o)) });
  else title = sc[v] > sc[o] ? t('win') : sc[v] < sc[o] ? t('lose', { who: esc(nameOf(o)) }) : t('tieG');
    return '<div class="result"><h2><span>' + title + '</span><span class="rtools">' + (s.vf ? '<span class="vf ' + s.vf + '" title="' + esc(t('fairHow')) + '">' + t(s.vf === 'ok' ? 'fairShort' : 'fairBad') + '</span>' : '') + (!s.spec ? '<button class="icon-btn" data-act="shareres" aria-label="' + t('share') + '">📤</button>' : '') + (s.proof ? '<button class="icon-btn" data-act="replay" aria-label="' + t('replayB') + '" title="' + t('replayB') + '">🔁</button>' : '') + '</span></h2><table><thead><tr><th></th><th>' + esc(nameOf(v)) + '</th><th>' + esc(nameOf(o)) + '</th></tr></thead><tbody>' +
    '<tr><td>' + t('rCards') + '</td><td>' + s.capt[v] + '</td><td>' + s.capt[o] + '</td></tr>' +
    '<tr><td>' + t(CL ? 'rCardPtsC' : 'rCardPts') + '</td><td>' + s.scores.cp[v] + '</td><td>' + s.scores.cp[o] + '</td></tr>' +
    (CL ? '' :
      '<tr><td>' + t('rSum') + '</td><td>' + (s.sum || [0, 0])[v] + '</td><td>' + (s.sum || [0, 0])[o] + '</td></tr>' +
      '<tr><td>' + t('rSumPts') + '</td><td>' + s.scores.sp[v] + '</td><td>' + s.scores.sp[o] + '</td></tr>') +
    '<tr><td>' + t('rBasras') + '</td><td>' + s.basra[v] + ' × ' + (CL ? 10 : 5) + '</td><td>' + s.basra[o] + ' × ' + (CL ? 10 : 5) + '</td></tr>' +
    '<tr class="total"><td>' + t('rScore') + '</td><td>' + sc[v] + '</td><td>' + sc[o] + '</td></tr>' +
    '<tr><td>' + t('rTotal') + '</td><td>' + s.total[v] + '</td><td>' + s.total[o] + '</td></tr></tbody></table>' +
    (tie ? '<p class="note">' + (CL ? t(s.target > 0 ? 'tieNoteC' : 'tieNoteC1', { n: s.capt[0], p: s.scores.carry }) : t('tieNote', { n: s.capt[0] })) + '</p>' : '') + (s.scores.tieSum ? '<p class="note">' + t('tieSumNote', { n: s.sum[0] }) + '</p>' : '') +
    '<div class="actions">' + (s.tour ? '<button class="btn primary" data-act="tourview">' + t('tourBack') + '</button>' : '<button class="btn primary" data-act="newgame"' + (mode === 'online' && s.rematch && s.rematch[v] ? ' disabled' : '') + '>' + (mode === 'online' && s.rematch && s.rematch[v] ? t('rematchWait') : mode === 'online' && s.rematch && s.rematch[o] ? t('rematchAccept', { who: esc(nameOf(o)) }) : s.matchOver ? t('newMatch') : t('newGame')) + '</button>') + '</div></div>';
}
function inviteLink() { return location.origin + '/?r=' + S.code; }

function gameHTML() {
  const s = S, me = s.you, opp = 1 - me, playing = s.status === 'playing' || !!s.auto, myTurn = playing && s.turn === me && !s.spec;
  let pills = connState === 'connected' || mode === 'local' ? '' : connPill();
  if (mode === 'online' && !playing) pills += '<span class="pill code" data-act="copy">' + s.code + '</span>';
  if (s.status !== 'waiting') pills += '<span class="pill" title="' + t('deckLeft') + '">' + (s.variant === 'classic' ? '♠' : '🃏') + ' <b>' + s.deck + '</b></span>';
  if (s.carry) pills += '<span class="pill" title="' + t('carryT') + '">🎁 +' + s.carry + '</span>';
  if (s.target) pills += '<span class="pill">' + t('goalTxt', { n: s.target }) + '</span>';
  const tbar = s.timer && playing ? '<div class="tbar" id="tbar"><i id="tbi"></i></div>' : '';
  let h = '<main class="app game' + (playing ? ' playing' : '') + (playing && s.turn === me ? ' myturn' : '') + '"><header class="top"><button class="icon-btn backb" data-act="back" aria-label="' + t('backT') + '">' + (lang === 'ar' ? '→' : '←') + '</button><div class="tools">' + pills +
    '<button class="icon-btn" data-act="mute" aria-label="' + t('mute') + '">' + (settings.sound ? '🔊' : '🔇') + '</button>' +
    (mode && !s.spec && s.status === 'playing' ? '<button class="icon-btn' + ((s.autos && s.autos[me]) ? ' apon' : '') + '" data-act="autopilot" aria-label="' + t('autoT') + '" title="' + t('autoT') + '">🤖</button>' : '') +
    (mode && !s.spec ? '<button class="icon-btn" data-act="chat" aria-label="' + t('chatT') + '">💬<span class="dotb" id="chatbadge"' + (unread ? '' : ' hidden') + '>' + unread + '</span></button>' : '') +
    '<button class="icon-btn" data-act="menu" aria-label="' + t('menu') + '">☰</button></div></header>' + tbar;

  // لوحة النتيجة فوق: كروت وبصرات ومجموع كل لاعب
  const cell = (i, isMe) => '<div class="sc' + (isMe ? ' me' : '') + (playing && s.turn === i ? ' turn' : '') + '"><div class="r1">' + (playing && s.turn === i ? (isMe ? '<span class="tb me">🔔 ' + (lang === 'ar' ? 'دورك' : 'Your turn') + '</span>' : '<span class="tb">' + (lang === 'ar' ? 'بيلعب…' : 'Playing…') + '</span>') : '') + '<span class="dot' + (isMe || s.online[i] ? ' on' : '') + '"></span><b class="nm">' + (s.status === 'waiting' && !isMe ? '' : avatarHTML(s.avatars && s.avatars[i], 'sm')) + esc(s.status === 'waiting' && !isMe ? '—' : nameOf(i)) + (isMe && stats.streak >= 2 ? ' <span class="strk" title="' + t('sStreak') + '">🔥' + stats.streak + '</span>' : '') + '</b>' +
    (s.total[0] || s.total[1] ? '<span class="tot" title="' + t('rTotal') + '">Σ <b>' + s.total[i] + '</b></span>' : '') + '</div>' +
    '<div class="r2' + (s.variant === 'classic' ? ' two' : '') + '"><span>' + t('cardsW') + ' <b>' + s.capt[i] + '</b></span>' + (s.variant === 'classic' ? '' : '<span>' + t('sumW') + ' <b>' + (s.sum ? s.sum[i] : 0) + '</b></span>') + '<span>' + t('basrasW') + ' <b>' + s.basra[i] + '</b></span></div></div>';
  h += '<section class="score">' + cell(me, true) + cell(opp, false) + '</section>';

  h += '<section class="side opp"><div class="backs">' + (s.status === 'waiting' ? '' : backs(s.oppCount)) + '</div>' +
    (playing && s.last ? '<div class="lastmv' + (freshBanner ? ' fresh' : '') + '">' + lastHTML(s) + '</div>' : '') +
    (s.status !== 'waiting' && !s.online[opp] ? '<span class="chip warn">' + t('oppLeft') + '</span>' : '') + '</section>';

  // ألوان المجموعات: كل مجموعة مجموعها = قيمة الكارت بلون، والكروت المساوية ليها ألوان بعدها
  const hs = hintShow, gmap = {};
  let pendingSum = 0, nGroups = 0;
  const R = VR(), spArm = myTurn && armed != null ? R.special(s.floor, armed) : null;
  if (spArm) spArm.forEach((c) => { gmap[c] = 8; });
  else if (myTurn && (sel.size || (R.eqAlone && armed != null))) {
    const selArr = Array.from(sel);
    if (armed != null) {
      const gs = R.groupSelection(s.floor, selArr, R.VAL(armed));
      gs.groups.forEach((grp, i) => grp.forEach((c) => { gmap[c] = i + 1; }));
      nGroups = gs.groups.length;
      if (nGroups || R.eqAlone) s.floor.filter((c) => R.VAL(c) === R.VAL(armed)).forEach((c, k) => { gmap[c] = 8 - k; });
      pendingSum = gs.rest.reduce((x, c) => x + R.VAL(c), 0);
    } else pendingSum = selArr.reduce((x, c) => x + (R.VAL(c) < 99 ? R.VAL(c) : 0), 0);
  }
  const floorHTML = s.status === 'waiting' ? '<p class="empty">' + t('waitStart') + '</p>' : !s.floor.length ? '<p class="empty">' + t('floorEmpty') + '</p>' :
    s.floor.map((id) => cardHTML(id, { act: myTurn ? 'floor' : null, sel: sel.has(id) && !gmap[id], g: Math.min(gmap[id] || 0, 8), hint: !!(hs && hs.take.indexOf(id) >= 0), pop: prevFloor.size > 0 && !prevFloor.has(id) })).join('');
  let chips = '';
  if (myTurn && pendingSum) chips += '<span class="chip">' + t('selSum') + ': <b>' + pendingSum + '</b>' + (armed != null && !spArm ? ' / ' + R.VAL(armed) : '') + '</span>';
  if (myTurn && armed != null && !sel.size) chips += '<span class="chip">' + (spArm ? (R.name === 'classic' && armed % 13 > 10 && armed !== G.SEVEN_D && armed % 13 !== 10 ? t('specQK', { r: armed % 13 === 11 ? 'Q' : 'K' }) : t('specAll')) : t('cardVal') + ': <b>' + R.VAL(armed) + '</b>') + '</span>';
  h += '<section class="tbl"><div class="floor">' + floorHTML + '</div><div class="chips">' + chips + '</div></section>';
  prevFloor = new Set(s.floor);

  if (s.status === 'waiting' || s.status === 'done') {
    h += '<section class="banner' + (freshBanner ? ' fresh' : '') + '">';
    if (s.status === 'waiting') {
      const link = inviteLink();
      h += '<div class="codebox"><p>' + t('waiting') + '</p><div class="bigcode">' + s.code + '</div><div class="acts">' +
        (AU() ? '<button class="btn primary" data-act="friends">' + t('invFriends') + '</button>' : '') +
        '<button class="btn" data-act="copy">' + t('copyLink') + '</button>' +
        '<a class="btn" style="text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(t(curV() === 'classic' ? 'inviteMsgC' : 'inviteMsg', { code: s.code }) + ' ' + link) + '">' + t('invite') + '</a>' +
        '<button class="btn" data-act="share">' + t('share') + '</button><button class="btn" data-act="wa">💬 ' + t('waBtn') + '</button>' + '</div>' +
        (mode === 'online' && !s.bot ? '<label class="pubsw"><input type="checkbox" data-act="setpub"' + (s.pub ? ' checked' : '') + '> ' + t('pubHost') + '</label>' : '') + '</div>';
    } else h += s.spec ? '<p class="msg">' + t('specDone') + '</p>' : (s.auto ? roundHTML(s) : resultHTML(s));
    h += '</section>';
  }
  freshBanner = false;

  const validSet = new Set();
  if (myTurn && sel.size) s.hand.forEach((c) => { if (R.captureOf(s.floor, c, Array.from(sel)).length) validSet.add(c); });
  h += '<section class="side me">';
  if (s.spec) h += '<div class="specnote">👀 ' + t('specNote', { n: s.watchers || 1 }) + '<br><small>' + esc(s.names[0] || '') + ': ' + (s.myCount || 0) + ' · ' + esc(s.names[1] || '') + ': ' + (s.oppCount || 0) + ' ' + t('cardsW') + '</small></div>';
  else if (s.status !== 'waiting') {
    h += '<div class="rbar">' + REACTS.map((e) => '<button data-act="react" data-e="' + e + '" aria-label="' + e + '">' + e + '</button>').join('') + '</div>';
    h += '<div class="hand' + (myTurn ? '' : ' view') + '">' + (s.hand.length ? s.hand.map((id) =>
      cardHTML(id, { act: myTurn ? 'hand' : null, armed: armed === id, ok: validSet.has(id), hint: !!(hs && hs.card === id) })).join('') : '<p class="msg" style="padding:8px">' + t('noHand') + '</p>') + '</div>';
    if (myTurn) {
      h += '<div class="actions"><button class="btn primary" data-act="play"' + (armed == null ? ' disabled' : '') + '>' + t('play') + '</button>' +
        ((settings.hint || mode === 'local') ? '<button class="btn" data-act="hint">' + t('hint') + '</button>' : '') +
        '<button class="btn" data-act="clear"' + ((armed == null && !sel.size) ? ' disabled' : '') + '>' + t('clear') + '</button></div>';
    }
  }
  if (note) h += '<p class="note">' + esc(note) + '</p>';
  h += '</section>';
  return h + '</main>';
}
const REACTS = ['👍', '😂', '😮', '👏', '🔥', '😅', '👎', '🤪', '🤦', '🖕'];
let prevFloor = new Set(), freshBanner = false, lastRevShown = -1;

/* بيصغّر كروت الأرض لحد ما كلها تظهر من غير سكرول */
function fitFloor() {
  const f = document.querySelector('.app.playing .floor'); if (!f) return;
  const n = f.querySelectorAll('.c').length; if (!n) return;
  f.style.removeProperty('--w');
  const hc = document.querySelector('.hand .c'), base = Math.round((hc ? hc.getBoundingClientRect().width : 70) * 1.2);
  const cs = getComputedStyle(f), W = f.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), H = f.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const gx = 8, gy = 6;
  let w = base;
  for (; w > 28; w -= 2) {
    const cols = Math.max(1, Math.floor((W + gx) / (w + gx))), rows = Math.ceil(n / cols);
    if (rows * (w * 1.4 + 38 + gy) - gy <= H) break;
  }
  f.style.setProperty('--w', w + 'px');
}
window.addEventListener('resize', fitFloor);
/* شرح أول مرة: شريط إرشاد فوق الأرض في أول لعبة ضد الكمبيوتر (بيتخطى بزرار ✕) */
let coachPlays = 0;
function coach() {
  let e = $('#coach');
  const TK = tutoKey();
  const on = S && mode === 'local' && S.status === 'playing' && !store.get(TK, false);
  if (!on) { if (e) e.remove(); return; }
  if (!e) { e = document.createElement('div'); e.id = 'coach'; document.body.appendChild(e); }
  const k = myTurnNow() ? (armed == null ? 0 : (sel.size ? 2 : 1)) : 3;
  if (curV() === 'classic') {
    const R = VR(), sp = armed != null ? R.special(S.floor, armed) : null, star = armed != null && R.label(armed) === '★';
    const ar = lang === 'ar';
    const m1 = star ? (ar ? '★ الكارت ده بياخد الأرض كلها! اضغط عليه تاني عشان تنزله' : '★ This card takes the whole floor! Tap it again to play')
      : sp ? (ar ? '👑 الكارت ده بياخد كل الكروت اللي بنفس رقمه بس. اضغط عليه تاني' : '👑 This card only takes cards of the same rank. Tap it again')
      : (ar ? '🎯 اختار من الأرض كروت مجموعها زي رقم كارتك (الكارت اللي بنفس الرقم بياخده لوحده). ولو معاك أكلة لازم تاكل، واضغط تاني لو عايز أحسن أكلة تتختار' : '🎯 Pick floor cards adding up to your card (same-number cards are taken alone). If you can capture you must. Tap again for the best capture');
    const msgs = ar
      ? ['👆 اضغط على كارت من إيدك. لو ينفع ياكل لازم تاكل بيه (الأكل إجباري)', m1, '✅ حلو! اضغط على الكارت تاني عشان تلعب وتاخد الكروت', '⏳ دور الكمبيوتر… شوف هو عمل إيه في «تحليل آخر حركة»']
      : ['👆 Tap a card in your hand. If it can capture, you must capture (compulsory)', m1, '✅ Nice! Tap your card again to play and capture', '⏳ Computer’s turn… see its move in the last-move panel'];
    e.innerHTML = '<span>' + msgs[k] + '</span><button aria-label="x" data-act="tutoskip">✕</button>';
    return;
  }
  const msgs = lang === 'ar'
    ? ['👆 اضغط على كارت من إيدك عشان تختاره', '🎯 اختار من الأرض الكروت اللي مجموعها زي قيمة كارتك، أو اضغط على الكارت تاني عشان تنزله الأرض', '✅ حلو! اضغط على الكارت تاني عشان تلعب وتاخد الكروت', '⏳ دور الكمبيوتر… شوف هو عمل إيه في «تحليل آخر حركة»']
    : ['👆 Tap a card in your hand', '🎯 Tap floor cards that add up to your card, or tap it again to drop it', '✅ Nice! Tap your card again to play and capture', '⏳ Computer’s turn… see its move in the last-move panel'];
  e.innerHTML = '<span>' + msgs[k] + '</span><button aria-label="x" data-act="tutoskip">✕</button>';
}
const tutoKey = () => (curV() === 'classic' ? 'tutoC' : 'tuto');
/* تنبيه الدور لو الصفحة في الخلفية (بس لو اللاعب فعّل الإشعارات قبل كده) */
let updateReady = false;
function updBar() {
  let e = $('#upd');
  if (!updateReady) { if (e) e.remove(); return; }
  if (!e) { e = document.createElement('div'); e.id = 'upd'; document.body.appendChild(e); }
  e.innerHTML = '<span>' + t('updReady') + '</span><button class="btn primary" data-act="updnow">' + t('updNow') + '</button>';
}
function turnNotify() {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.ready.then((r) => r.showNotification(t('name'), { body: t('yourTurn') + ' 🃏', tag: 'turn', renotify: true, icon: '/icons/icon-192.png', data: { url: '/' }, dir: lang === 'ar' ? 'rtl' : 'ltr' })).catch(() => {});
  } catch (e) { /* تجاهل */ }
}
function myTurnNow() { return !!(S && S.turn === S.you && !S.spec); }
function render() {
  const app = $('#app');
  if (!S && updateReady) { location.reload(); return; }
  if (!S) { const ce = $('#coach'); if (ce) ce.remove(); app.innerHTML = homeHTML(); const g = $('#gl'); if (g) setGoalUI(savedGoal()); stopTick(); return; }
  const fl = app.querySelector('.floor'), st = fl ? fl.scrollTop : 0;
  if (S.rev !== lastRevShown) { freshBanner = true; lastRevShown = S.rev; }
  app.innerHTML = gameHTML(); guardBack(); fitFloor(); coach();
  const f2 = app.querySelector('.floor'); if (f2) f2.scrollTop = st;
  startTick();
}
function startTick() {
  stopTick();
  if (!S || !S.timer || S.status !== 'playing') return;
  const upd = () => {
    const left = Math.max(0, deadlineAt - Date.now()), e = $('#tmr'), b = $('#tbi');
    if (e) e.textContent = t('youTimer') + ' ' + Math.ceil(left / 1000);
    if (b) { b.style.width = Math.min(100, left / (S.timer * 10)) + '%'; b.parentNode.classList.toggle('low', left < 6000); }
  };
  upd(); tickId = setInterval(upd, 500);
}
function stopTick() { if (tickId) clearInterval(tickId); tickId = null; }

/* ---------- نوافذ ---------- */
function openModal(kind, html) {
  guardBack();
  const m = $('#modal'); m.dataset.kind = kind; m.hidden = false;
  m.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + html + '</div>';
}
function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; m.dataset.kind = ''; }
let lobbyT = null;
function lobbyStop() { clearInterval(lobbyT); lobbyT = null; }
function lobbyModal() {
  openModal('lobby', '<h2>' + t('pubT') + '</h2><div id="lobbylist" class="lobbylist"><p class="sub">…</p></div>' + closeBtn());
  const ask = () => { if (($('#modal') || {}).dataset && $('#modal').dataset.kind === 'lobby') netSend({ t: 'lobby' }); else lobbyStop(); };
  ask(); lobbyStop(); lobbyT = setInterval(ask, 4000);
}
function lobbyRender(rooms) {
  const el = $('#lobbylist'); if (!el) return;
  el.innerHTML = rooms.length ? rooms.map((r) => '<div class="lrow">' + (avatarHTML(r.avatar) || '<span class="av" style="--h:150">🙂</span>') + '<span class="lnm"><b>' + esc(r.name) + '</b><small>' + (r.variant === 'classic' ? t('gClassic') + ' · ' : '') + (r.target ? t('pubGoal', { n: r.target }) : t('pubOne')) + (r.notimer ? ' · ' + t('pubTimerOff') : (r.secs && r.secs !== 30 ? ' · ⏱ ' + r.secs + (lang === 'ar' ? ' ث' : 's') : '')) + '</small></span><button class="btn primary" data-act="joinpub" data-code="' + esc(r.code) + '">' + t('pubJoin') + '</button></div>').join('') : '<p class="sub">' + t('pubNone') + '</p>';
}
function rpStop() { if (rp && rp.timer) clearInterval(rp.timer); if (rp) rp.timer = null; }
function rpHTML() {
  const st = rp.states[rp.i], lr = lastRound, n = rp.states.length - 1, me = lr.you;
  const mini = (id) => cardHTML(id).replace('class="c"', 'class="c" style="--w:42px"');
  const row = (ids) => '<div class="rprow">' + (ids.length ? ids.map(mini).join('') : '<span class="none">—</span>') + '</div>';
  let what = t('rpStart');
  if (rp.i > 0) {
    const l = st.last, who = lr.names[l.by] || '';
    what = esc(who) + ' ' + (l.took.length ? t('rpTook') + ' ' + (l.took.length + 1) : t('rpDrop')) + (l.basra ? ' · ' + t('rpBasra') : '');
  }
  return '<h2>' + t('replayT') + '</h2><p class="sub rpwhat">' + t('rpMove') + ' ' + rp.i + ' / ' + n + ' — ' + what + '</p>' +
    '<div class="rpbox"><b>' + esc(lr.names[1 - me] || '') + '</b>' + row(st.hands[1 - me]) + '<b>' + t('rpFloor') + '</b>' + row(st.floor) + '<b>' + esc(lr.names[me] || '') + '</b>' + row(st.hands[me]) + '</div>' +
    '<div class="rpctl"><button class="btn" data-act="rpgo" data-d="start" aria-label="⏮">⏮</button><button class="btn" data-act="rpgo" data-d="-1" aria-label="◀">◀</button>' +
    '<button class="btn primary" data-act="rpgo" data-d="play">' + (rp.timer ? t('rpPause') : t('rpPlay')) + '</button>' +
    '<button class="btn" data-act="rpgo" data-d="1" aria-label="▶">▶</button><button class="btn" data-act="rpgo" data-d="end" aria-label="⏭">⏭</button></div>' + closeBtn();
}
function replayModal() {
  if (!lastRound) return;
  const states = G.replayStates(lastRound.proof, lastRound.moves); if (!states) return;
  rpStop(); rp = { states: states, i: 0, timer: null };
  openModal('replay', rpHTML());
}
function rpGo(d) {
  if (!rp) return;
  const n = rp.states.length - 1;
  if (d === 'play') {
    if (rp.timer) rpStop(); else { if (rp.i >= n) rp.i = 0; rp.timer = setInterval(() => { if (rp.i >= n) { rpStop(); } else rp.i++; rpRender(); }, 900); }
  } else {
    rpStop(); rp.i = d === 'start' ? 0 : d === 'end' ? n : Math.max(0, Math.min(n, rp.i + (+d)));
  }
  rpRender();
}
function rpRender() { const sh = document.querySelector('#modal[data-kind="replay"] .sheet'); if (sh && rp) sh.innerHTML = rpHTML(); }
const closeBtn = () => '<button class="btn" data-act="close">' + t('close') + '</button>';
function rulesModal() { openModal('rules', '<h2>' + t('rulesT') + ' · ' + t(curV() === 'classic' ? 'gClassic' : 'gZizo') + '</h2><ul>' + (curV() === 'classic' ? RULESC : RULES)[lang].map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' + closeBtn()); }
function aboutModal() {
  openModal('about', '<h2>' + t('aboutT') + '</h2><p>' + t('aboutP1') + '</p><p>' + t('aboutP2', { z: '<b>' + ZIZO[lang] + '</b>' }) + '</p><p class="sub">' + t('privacy') + '</p>' + closeBtn());
}
function setRow(label, ctl) { return '<div class="setrow"><span>' + label + '</span>' + ctl + '</div>'; }
const sw = (k) => '<input type="checkbox" data-set="' + k + '"' + (settings[k] ? ' checked' : '') + '>';
const TABLE_LOCK = { royal: 150, rose: 300, night: 500 };
const myPts = () => (AU() && AU().points) || 0;
const TO_OPTS = () => lang === 'ar' ? [['smart', 'الكمبيوتر يلعب حركة ذكية مكاني'], ['auto', 'الكمبيوتر يكمّل مكاني لحد ما أرجع'], ['min', 'يلعب أصغر ورقة بس']] : [['smart', 'Computer plays a smart move'], ['auto', 'Computer plays until I return'], ['min', 'Plays lowest card only']];
const TIMER_OPTS = () => [15, 20, 30, 45, 60, 90, 120].map((n) => [String(n), lang === 'ar' ? n + ' ثانية' : n + ' seconds']).concat([['none', lang === 'ar' ? 'بلا وقت' : 'No timer']]);
const sel2 = (k, opts) => '<select data-set="' + k + '">' + opts.map((o) => '<option value="' + o[0] + '"' + (settings[k] === o[0] ? ' selected' : '') + (k === 'table' && TABLE_LOCK[o[0]] && myPts() < TABLE_LOCK[o[0]] ? ' disabled' : '') + '>' + (k === 'table' && TABLE_LOCK[o[0]] && myPts() < TABLE_LOCK[o[0]] ? '🔒 ' + o[1] + ' (⭐' + TABLE_LOCK[o[0]] + ')' : o[1]) + '</option>').join('') + '</select>';
function settingsModal() {
  openModal('settings', '<h2>' + t('settings') + '</h2>' +
    setRow(t('sound'), sw('sound')) + setRow(t('vibrate'), sw('vibrate')) +
    setRow(t('theme'), sel2('theme', [['auto', t('themeAuto')], ['light', t('themeLight')], ['dark', t('themeDark')]])) +
    setRow(t('noTimerT'), sel2('timerMode', TIMER_OPTS())) +
    setRow(lang === 'ar' ? 'لو الوقت خلص ولعبتش' : 'If time runs out', sel2('toMode', TO_OPTS())) +
    setRow(t('blockedT'), '<button class="btn" data-act="blocked">' + t('blockedOpen') + ' (' + Object.keys(store.get('blockedN', {})).length + ')</button>') +
    setRow(t('pushT'), '<button class="btn" data-act="pushon">' + t('pushOn') + '</button>') +
    setRow(t('vol'), sel2('vol', [['low', t('volL')], ['mid', t('volM')], ['high', t('volH')]])) +
    setRow(t('lvl'), sel2('lvl', [['easy', t('lvE')], ['normal', t('lvN')], ['hard', t('lvH')]])) +
    setRow(t('table'), sel2('table', [['onyx', t('tOnyx')], ['green', t('tGreen')], ['blue', t('tBlue')], ['wood', t('tWood')], ['royal', t('tRoyal')], ['rose', t('tRose')], ['night', t('tNight')]])) +
    setRow(t('cardSize'), sel2('cards', [['normal', t('csNormal')], ['big', t('csBig')]])) +
    setRow(t('hintOn'), sw('hint')) + setRow(t('celebrate'), sw('celebrate')) +
    setRow(t('language'), sel2('lang', [['ar', 'العربية'], ['en', 'English']])) +
    '<button class="btn" data-act="resetstats">' + t('resetStats') + '</button>' + closeBtn());
}
function authModal(tab, err) {
  const su = tab === 'signup';
  openModal('auth', '<h2>' + t(su ? 'signup' : 'login') + '</h2><button class="btn gbtn block" data-act="google"><svg class="gl" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg><span>' + t('google') + '</span></button><div class="sep">' + t('orEmail') + '</div><div class="actions"><button class="btn' + (su ? '' : ' primary') + '" data-act="authtab" data-tab="login">' + t('login') + '</button><button class="btn' + (su ? ' primary' : '') + '" data-act="authtab" data-tab="signup">' + t('signup') + '</button></div>' +
    '<label class="f">' + t('email') + '<input type="email" id="ae" autocomplete="email" dir="ltr"></label>' +
    '<label class="f">' + t('password') + '<input type="password" id="ap" autocomplete="' + (su ? 'new-password' : 'current-password') + '" dir="ltr"></label>' +
    (su ? '<label class="f">' + t('username') + '<input type="text" id="au" maxlength="24" autocomplete="username"></label>' : '') +
    '<p class="err" id="aerr">' + esc(err || '') + '</p><button class="btn primary" data-act="authgo" data-tab="' + tab + '">' + t(su ? 'signup' : 'login') + '</button>' + closeBtn());
}
async function doAuth(tab) {
  const A = window.BasraAccount, em = $('#ae').value.trim(), pw = $('#ap').value, un = tab === 'signup' ? $('#au').value.trim() : '';
  const eb = $('#aerr'); eb.textContent = t('loading');
  const r = tab === 'signup' ? await A.signUp(em, pw, un) : await A.signIn(em, pw);
  if (r.err) { eb.textContent = t('e_' + r.err); return; }
  closeModal(); playerName = A.user.username; store.set('name', playerName); render();
  try { ws.close(); } catch (e) { /* هيتوصل تاني ويتوثق */ }
}
let searchT = 0, searchSeq = 0;
function onFriendSearch() {
  clearTimeout(searchT);
  const q = ($('#fname') ? $('#fname').value : '').trim();
  const box = $('#fres'); if (!box) return;
  if (q.length < 2) { box.innerHTML = ''; return; }
  const seq = ++searchSeq;
  searchT = setTimeout(async () => {
    let rows = [];
    try { rows = await window.BasraAccount.search(q); } catch (e) { rows = []; }
    if (seq !== searchSeq || !$('#fres')) return;
    const rel = {}; (friendsCache || []).forEach((x) => { rel[x.uid] = x.status === 'accepted' ? 'isFriend' : 'isPending'; });
    $('#fres').innerHTML = rows.length ? rows.map((p) => '<div class="setrow"><span>' + esc(p.username) + '</span>' +
      (rel[p.id] ? '<small>' + t(rel[p.id]) + '</small>' : '<button class="btn" data-act="fadd" data-uid="' + p.id + '">' + t('addF') + '</button>') + '</div>').join('') : '<p class="sub">' + t('noRes') + '</p>';
  }, 300);
}
async function doAddFriend(uid) {
  if (uid) {
    const r = await window.BasraAccount.addFriendById(uid);
    if (r.err) { toast(t('e_' + r.err)); return; }
    toast(t('requestSent')); friendsModal(); return;
  }
  const i = $('#fname'); if (!i || !i.value.trim()) return;
  const r = await window.BasraAccount.addFriend(i.value.trim());
  if (r.err) { toast(t('e_' + r.err)); return; }
  toast(t('requestSent')); friendsModal();
}
function friendsModal() {
  if (!AU()) { authModal('login'); return; }
  openModal('friends', '<h2>' + t('friends') + '</h2><div id="flist"><p>' + t('loading') + '</p></div>' +
    '<input type="search" id="fname" maxlength="14" autocomplete="off" placeholder="' + t('searchPh') + '"><div id="fres"></div>' + closeBtn());
  window.BasraAccount.friends().then((rows) => {
    friendsCache = rows; renderFriends();
    const ids = rows.filter((x) => x.status === 'accepted').map((x) => x.uid);
    if (ids.length) netSend({ t: 'presence', ids: ids });
  }, () => { const l = $('#flist'); if (l) l.textContent = t('e_generic'); });
}
function renderFriends() {
  const l = $('#flist'); if (!l || !friendsCache) return;
  const reqs = friendsCache.filter((x) => x.incoming), fr = friendsCache.filter((x) => x.status === 'accepted'), sent = friendsCache.filter((x) => x.status === 'pending' && !x.incoming);
  let h = '';
  if (reqs.length) h += '<h3>' + t('requests') + '</h3>' + reqs.map((x) => '<div class="setrow"><span>' + esc(x.name) + '</span><span><button class="btn" data-act="faccept" data-fid="' + x.id + '">' + t('accept') + '</button> <button class="btn" data-act="fremove" data-fid="' + x.id + '">' + t('decline') + '</button></span></div>').join('');
  h += fr.length ? fr.map((x) => '<div class="setrow"><span><span class="dot' + (onlineIds.has(x.uid) ? ' on' : '') + '"></span> ' + esc(x.name) + ' <small>' + t(onlineIds.has(x.uid) ? 'online' : 'offline') + '</small></span><span>' +
    ('<button class="btn' + (onlineIds.has(x.uid) ? ' primary' : '') + '" data-act="fplay" data-uid="' + x.uid + '">' + (onlineIds.has(x.uid) ? t('playFriend') : t('notifyFriend')) + '</button> ') + '<button class="btn" data-act="fremove" data-fid="' + x.id + '">' + t('remove') + '</button></span></div>').join('') : (reqs.length ? '' : '<p>' + t('noFriends') + '</p>');
  h += sent.map((x) => '<div class="setrow"><span>' + esc(x.name) + ' <small>…</small></span><button class="btn" data-act="fremove" data-fid="' + x.id + '">' + t('cancel') + '</button></div>').join('');
  l.innerHTML = h;
}
function avatarsModal() {
  openModal('avatars', '<h2>' + t('chooseAv') + '</h2><div class="avgrid">' + AVATARS.map((_, i) => '<button data-act="setav" data-id="a' + i + '">' + avatarHTML('a' + i, 'big') + '</button>').join('') + '</div>' +
    '<label class="chk"><input type="checkbox" id="hb"' + (AU() && AU().hideBoard ? ' checked' : '') + '> ' + t('hideBoard') + '</label>' + closeBtn());
}
let boardTab = 'month', boardV = 'zizo';
function boardRows(rows, mineName) {
  return rows.map((r, i) => '<div class="brow' + (r.username === mineName ? ' mine' : '') + '"><span class="rk">' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1) + '</span>' + (avatarHTML(r.avatar, 'sm') || '<span class="av sm" style="--h:150">🙂</span>') + '<b>' + esc(r.username) + '</b><span class="pp">' + r.points + ' ' + t('pts') + '</span></div>').join('');
}
function boardLoad() {
  const e = $('#brd'); if (!e) return;
  document.querySelectorAll('.btabs [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === boardTab));
  document.querySelectorAll('.btabs [data-bv]').forEach((b) => b.classList.toggle('on', b.dataset.bv === boardV));
  if (!AU()) { e.innerHTML = '<p class="sub">' + t('boardLogin') + '</p>'; return; }
  e.innerHTML = '<p class="sub">…</p>';
  if (boardTab === 'all') {
    window.BasraAccount.leaderboard().then((rows) => {
      const e2 = $('#brd'); if (!e2 || boardTab !== 'all') return;
      if (!rows) { e2.innerHTML = '<p class="sub">' + t('boardOff') + '</p>'; return; }
      e2.innerHTML = rows.length ? boardRows(rows.map((r) => ({ username: r.username, avatar: r.avatar, points: r.points })), AU().username) : '<p class="sub">' + t('boardEmpty') + '</p>';
    });
  } else netSend({ t: 'board', period: boardTab, v: boardV });
}
function boardModal() {
  boardV = curV();
  openModal('board', '<h2>' + t('boardT') + '</h2><div class="btabs"><button class="btn" data-act="bgame" data-bv="zizo">' + t('gZizo') + '</button><button class="btn" data-act="bgame" data-bv="classic">' + t('gClassic') + '</button></div><div class="btabs"><button class="btn" data-act="btab" data-tab="month">' + t('bMonth') + '</button><button class="btn" data-act="btab" data-tab="year">' + t('bYear') + '</button><button class="btn" data-act="btab" data-tab="all">' + t('bAll') + '</button></div><div id="brd" class="board"><p class="sub">…</p></div>' + closeBtn());
  boardLoad();
}
/* مستوى اللاعب حسب عدد انتصاراته */
const LEVELS = [[0, '🌱'], [5, '🃏'], [15, '⭐'], [40, '🎖️'], [100, '👑']];
function levelInfo() {
  let i = 0; LEVELS.forEach((l, k) => { if (stats.wins >= l[0]) i = k; });
  const nx = LEVELS[i + 1];
  return { i: i, icon: LEVELS[i][1], name: t('l' + i), left: nx ? nx[0] - stats.wins : 0, pct: nx ? Math.round((stats.wins - LEVELS[i][0]) / (nx[0] - LEVELS[i][0]) * 100) : 100 };
}
/* صورة قابلة للمشاركة (نتيجة لعبة أو بطاقة لاعب) بتترسم على canvas، من غير سيرفر */
async function makeCard(o) {
  try { await document.fonts.load('700 60px "Readex Pro"'); } catch (e) { /* تجاهل */ }
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1080; const x = c.getContext('2d');
  const F = '"Readex Pro", system-ui, sans-serif';
  const bg = x.createRadialGradient(540, 400, 60, 540, 540, 820); bg.addColorStop(0, '#2c2518'); bg.addColorStop(1, '#09090b');
  x.fillStyle = bg; x.fillRect(0, 0, 1080, 1080);
  const gold = x.createLinearGradient(0, 0, 1080, 300); gold.addColorStop(0, '#f6e27a'); gold.addColorStop(.5, '#d4af37'); gold.addColorStop(1, '#a8801f');
  x.strokeStyle = '#d4af37'; x.lineWidth = 8; x.beginPath(); x.roundRect(40, 40, 1000, 1000, 56); x.stroke();
  x.strokeStyle = 'rgba(212,175,55,.4)'; x.lineWidth = 2; x.beginPath(); x.roundRect(62, 62, 956, 956, 40); x.stroke();
  x.direction = lang === 'ar' ? 'rtl' : 'ltr'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = gold; x.font = '700 96px ' + F; x.fillText(t('name'), 540, 170);
  x.fillStyle = '#e8dcb8'; x.font = '600 52px ' + F; x.fillText(o.head, 540, 290);
  x.fillStyle = gold; x.font = '700 ' + (o.bigSize || 190) + 'px ' + F; x.fillText(o.big, 540, 460);
  x.fillStyle = '#f4ecd2'; x.font = '400 46px ' + F;
  o.lines.forEach((l, i) => x.fillText(l, 540, 620 + i * 78));
  x.fillStyle = '#d4af37'; x.font = '600 42px ' + F; x.fillText(o.cta, 540, 925);
  x.fillStyle = '#9a8c62'; x.font = '400 34px ' + F; x.direction = 'ltr'; x.fillText(location.host, 540, 985);
  return c;
}
async function shareCard(c, text, name) {
  const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
  if (!blob) return;
  const file = new File([blob], name + '.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], text: text + ' ' + location.origin + '/' }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name + '.png'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast(t('cardSaved'));
}
let statsV = null;
const statGrid = (o) => '<div class="stats">' + [['sGames', o.games], ['sWins', o.wins], ['sLosses', o.losses], ['sTies', o.ties], ['sBasras', o.basras], ['sStreak', o.best != null ? o.best : o.best_streak]].map((x) => '<div><b>' + (x[1] || 0) + '</b><span>' + t(x[0]) + '</span></div>').join('') + '</div>';
function statsModal() {
  if (!statsV) statsV = curV();
  const gn = t(statsV === 'classic' ? 'gClassic' : 'gZizo');
  const ach = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9', 'a10', 'a11', 'a12'].map((k) => [k, k + 'd']).map((a) =>
    '<div class="' + (stats.ach[a[0]] ? '' : 'locked') + '"><span>' + (stats.ach[a[0]] ? '🏆' : '🔒') + '</span><div><b>' + t(a[0]) + '</b><br><span class="sub">' + t(a[1]) + '</span></div></div>').join('');
  const dl = dailyState(), dneed = dl.id === 2 ? 3 : 1;
  const daily = '<div class="daily' + (dl.done ? ' ok' : '') + '"><b>🎯 ' + t('dailyT') + '</b><span>' + t('d' + dl.id) + ' (' + Math.min(dl.p, dneed) + '/' + dneed + ')' + (dl.done ? ' ✅' : ' · ' + t('dailyBonus') + ' ⭐10') + '</span></div>';
  const lv = levelInfo();
  openModal('stats', daily + '<h2>' + t('stats') + '</h2><div class="lvl"><b>' + lv.icon + ' ' + t('lvlT') + ': ' + lv.name + '</b><span class="bar"><i style="width:' + lv.pct + '%"></i></span><small>' + (lv.left ? t('lvlNext', { n: lv.left }) : t('lvlMax')) + '</small></div>' +
    '<div class="btabs"><button class="btn' + (statsV === 'zizo' ? ' on' : '') + '" data-act="sgame" data-v="zizo">' + t('gZizo') + '</button><button class="btn' + (statsV === 'classic' ? ' on' : '') + '" data-act="sgame" data-v="classic">' + t('gClassic') + '</button></div>' +
    '<h3 class="sh">' + t('devG', { g: gn }) + '</h3>' + statGrid(byV(statsV)) +
    '<button class="btn block" data-act="sharecard">🪪 ' + t('shareCard') + '</button><div id="ostats"></div><h2>' + t('achTitle') + '</h2><div class="ach">' + ach + '</div>' + closeBtn());
  if (AU()) { netSend({ t: 'mystats' }); Promise.resolve(window.BasraAccount.stats()).then((o) => { onlineTot = o; paintOnline(); }, () => {}); }
}
let onlineTot = null, onlineG = null;
function paintOnline() {
  const e = $('#ostats'); if (!e || !statsV) return;
  const g = (onlineG && onlineG[statsV]) || zeroSt();
  e.innerHTML = '<h3 class="sh">' + t('onlineG', { g: t(statsV === 'classic' ? 'gClassic' : 'gZizo') }) + '</h3>' + statGrid(g) + '<p class="sub">' + t('onlineNote') + '</p>' +
    (onlineTot ? '<h3 class="sh">' + t('onlineTot') + '</h3>' + statGrid(onlineTot) : '');
}
function blockedModal() {
  const bn = store.get('blockedN', {}), ids = Object.keys(bn);
  openModal('blocked', '<h2>' + t('blockedT') + '</h2>' + (ids.length ? ids.map((u) => '<div class="setrow"><span>' + esc(bn[u]) + '</span><button class="btn" data-act="unblock" data-uid="' + esc(u) + '">' + t('unblockB') + '</button></div>').join('') : '<p class="sub">' + t('blockedNone') + '</p>') + closeBtn());
}
/* ---------- إشعارات الدعوات ---------- */
async function enablePush() {
  try {
    if (!AU()) { toast(t('pushNeedLogin')); return; }
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) { toast(t('pushNo')); return; }
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { toast(t('pushDenied')); return; }
    const cfg = await (await fetch('/config.json')).json();
    if (!cfg.push) { toast(t('e_generic')); return; }
    const pad = '='.repeat((4 - cfg.push.length % 4) % 4), raw = atob((cfg.push + pad).replace(/-/g, '+').replace(/_/g, '/'));
    const key = Uint8Array.from(raw, (c) => c.charCodeAt(0));
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    netSend({ t: 'pushsub', sub: sub.toJSON() }); toast(t('pushDone'));
  } catch (e) { toast(t('e_generic')); }
}
/* ---------- بطولة ---------- */
let tour = null;
function tourName() { return window.BasraAccount && window.BasraAccount.user ? window.BasraAccount.user.username : (playerName || store.get('name', '') || guestName()); }
function tourModal() {
  const T = tour;
  if (!T) {
    openModal('tour', '<h2>' + t('tourT') + '</h2><p class="sub">' + t('tourInfo') + '</p><button class="btn primary block" data-act="tcreate">' + t('tourNew') + '</button>' +
      '<div class="joinrow"><input type="text" id="tcd" maxlength="4" placeholder="' + t('codePh') + '" autocapitalize="characters" autocomplete="off"><button class="btn" data-act="tjoin">' + t('tourJoin') + '</button></div>' + closeBtn());
    return;
  }
  const nm = (i) => (i == null ? '—' : esc(T.players[i] ? T.players[i].name : '—') + (i === T.you ? ' ⭐' : ''));
  const row = (lab, m) => '<div class="trow"><small>' + lab + '</small><span class="' + (m.w === m.a ? 'w' : m.w != null ? 'l' : '') + '">' + nm(m.a) + '</span><i>×</i><span class="' + (m.w === m.b ? 'w' : m.w != null ? 'l' : '') + '">' + nm(m.b) + '</span></div>';
  let body;
  if (T.stage === 'lobby') body = '<p class="sub">' + t('tourWait', { n: T.players.length }) + '</p><div class="tcode">' + T.code + '</div><p class="sub">' + t('tourShare') + '</p><div class="plist">' + T.players.map((p) => '<span>' + esc(p.name) + '</span>').join('') + '</div>';
  else {
    body = '<div class="bracket">' + T.semis.map((m, i) => row(t('tourSemi') + ' ' + (i + 1), m)).join('') + (T.final ? row(t('tourFinal'), T.final) : '<div class="trow"><small>' + t('tourFinal') + '</small><span>—</span><i>×</i><span>—</span></div>') + '</div>' +
      (T.stage === 'done' ? '<p class="champ">' + t('tourChamp', { n: nm(T.champ) }) + '</p>' : T.stage === 'final' && !(T.final && T.final.w != null) ? '<p class="sub">' + t('tourNextF') + '</p>' : '');
  }
  openModal('tour', '<h2>' + t('tourT') + '</h2>' + body + '<button class="btn" data-act="tleave">' + t('leave') + '</button>' + closeBtn());
}
function onTour(m) {
  const prev = tour; tour = m;
  store.set('tourSess', m.stage === 'done' ? null : { code: m.code });
  const open = $('#modal') && !$('#modal').hidden && $('#modal').dataset.kind === 'tour';
  if (!S || open) { if (!S || open) tourModal(); }
  else if (!prev || prev.stage !== m.stage) toast(t('tourBracket') + ': ' + (m.stage === 'final' ? t('tourFinal') : m.stage === 'done' ? t('tourChamp', { n: (m.players[m.champ] || {}).name || '' }) : t('tourSemi')));
}
function installModal() {
  openModal('install', '<h2>' + t('installTitle') + '</h2>' + (deferredInstall ? '<button class="btn primary" data-act="doinstall">' + t('installBtn') + '</button>' : '') +
    '<ul><li>' + t('installAndroid') + '</li><li>' + t('installIos') + '</li><li>' + t('installDesk') + '</li></ul>' + closeBtn());
}
function menuModal() {
  openModal('menu', '<h2>' + t('menu') + '</h2><button class="btn" data-act="rules">' + t('rules') + '</button><button class="btn" data-act="settings">' + t('settings') + '</button>' +
    (lastRound ? '<button class="btn" data-act="replay">' + t('replayB') + '</button>' : '') + '<button class="btn" data-act="stats">' + t('stats') + '</button><button class="btn" data-act="install">' + t('install') + '</button>' +
    '<button class="btn" data-act="about">' + t('about') + '</button><button class="btn" data-act="leave">' + t('leave') + '</button>' + closeBtn());
}
function chatModal() {
  unread = 0; updateBadge();
  openModal('chat', '<h2>' + t('chatT') + '</h2><div class="chat-list" id="clist"></div><form class="chat-send" id="cform"><input type="text" id="cin" maxlength="120" placeholder="' + t('chatPh') + '" autocomplete="off"><button class="btn primary" type="submit">' + t('send') + '</button></form>' + (mode === 'online' ? '<div class="modrow"><button class="btn" data-act="report">' + t('reportBtn') + '</button><button class="btn" data-act="block">' + t('blockBtn') + '</button></div>' : '') + closeBtn());
  renderChat();
}
function renderChat() {
  const l = $('#clist'); if (!l) return;
  l.innerHTML = chat.map((m) => '<div class="m ' + (m.from === S.you ? 'me' : 'them') + '"><small>' + esc(nameOf(m.from)) + '</small>' + esc(m.text) + '</div>').join('');
  l.scrollTop = l.scrollHeight;
}

/* ---------- تأثيرات ---------- */
let toastT = null;
function toast(msg) { const e = $('#toast'); e.textContent = msg; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { e.hidden = true; }, 2600); }
function floatChat(m) {
  if (!S || typeof m.from !== 'number') return;
  const mine = m.from === S.you, d = document.createElement('div'); d.className = 'fchat' + (mine ? ' mine' : '');
  const who = document.createElement('small'); who.textContent = mine ? t('you') : nameOf(m.from);
  const tx = document.createElement('span'); tx.textContent = m.text;
  d.appendChild(who); d.appendChild(tx);
  d.style.left = (8 + rnd(40)) + '%'; d.style.top = (mine ? 58 : 24) + '%';
  $('#fx').appendChild(d); setTimeout(() => d.remove(), 4200);
}
function floatEmoji(e, mine) {
  const d = document.createElement('div'); d.className = 'float'; d.textContent = e;
  d.style.left = (20 + rnd(60)) + '%'; d.style.top = (mine ? 62 : 20) + '%';
  $('#fx').appendChild(d); setTimeout(() => d.remove(), 2000);
}
function confetti() {
  const cols = ['#e2a42b', '#c6283b', '#2b7a6e', '#3f7fd6', '#fbfaf6'];
  for (let i = 0; i < 36; i++) {
    const d = document.createElement('div'); d.className = 'confetti'; d.style.left = rnd(100) + '%';
    d.style.background = cols[rnd(cols.length)]; d.style.animationDelay = (rnd(500) / 1000) + 's';
    $('#fx').appendChild(d); setTimeout(() => d.remove(), 3000);
  }
}
function copyText(txt) {
  const done = () => toast(t('copied'));
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, () => toast(txt)); else toast(txt);
}

/* ---------- أفعال ---------- */
// اسم الضيف: رقم عشوائي بيتحفظ مرة واحدة، واللاعب مش مضطر يكتب أي اسم
const guestName = () => {
  let n = store.get('guest', 0);
  if (!n) { n = 100 + Math.floor(Math.random() * 900); store.set('guest', n); }
  return t('guestN', { n: n });
};
function readName() {
  if (window.BasraAccount && window.BasraAccount.user) { playerName = window.BasraAccount.user.username; return playerName; }
  const el = $('#nm'); const v = el ? el.value.trim().slice(0, 24) : playerName;
  if (v) { playerName = v; store.set('name', v); return v; }
  playerName = guestName(); return playerName;
}
function doPlayCard(id) {
  if (busy || !S) return;
  { const R = VR();
    if (R.name === 'classic' && !R.captureOf(S.floor, id, Array.from(sel)).length) {
      const bc = R.bestCapture(S.floor, id);
      if (bc.length) {
        /* الأكل إجباري: من غير اختيار بناخد أحسن أكلة على طول، ولو اختيارك غلط بنصلّحه ونستنى تأكيدك */
        const had = sel.size; sel.clear(); bc.forEach((c) => sel.add(c));
        if (had) { armed = id; hintShow = null; sfx('pick'); render(); toast(t('mustCap')); return; }
      }
    } } busy = true; setTimeout(() => { busy = false; }, 250);
  const take = Array.from(sel); sel.clear(); armed = null; hintShow = null;
  if (mode === 'local' && !store.get(tutoKey(), false) && ++coachPlays >= 4) { store.set(tutoKey(), true); coachPlays = 0; toast(lang === 'ar' ? '🎓 تمام، إنت جاهز! بالتوفيق' : '🎓 You’re ready! Good luck'); }
  send({ t: 'play', card: id, sel: take });
}
function readGoal() {
  const g = $('#gl'); if (!g) return 0;
  if (g.value === 'c') { const n = parseInt($('#glc').value, 10); return n >= 10 && n <= 500 ? n : 0; }
  return +g.value || 0;
}
function setGoalUI(n) {
  const g = $('#gl'), c = $('#glc'); if (!g) return;
  if ([0].concat(GOALS[curV()]).indexOf(n) >= 0) { g.value = String(n); c.hidden = true; } else { g.value = 'c'; c.value = n; c.hidden = false; }
}
function backAction() {
  if (S && S.status === 'playing') {
    openModal('leave', '<h2>' + t('leaveQ') + '</h2><p>' + t('leaveQP') + '</p><div class="actions"><button class="btn primary" data-act="leave">' + t('goHome') + '</button><button class="btn" data-act="stay">' + t('stay') + '</button></div>');
  } else leaveGame();
}
function guardBack() { if (!history.state || history.state.k !== 'g') { try { history.pushState({ k: 'g' }, ''); } catch (e) { /* تجاهل */ } } }
window.addEventListener('popstate', () => {
  const m = $('#modal');
  if (m && !m.hidden) { closeModal(); if (S) guardBack(); return; }
  if (S) { guardBack(); backAction(); }
});
function leaveGame() {
  if (mode === 'online' && S) { if (S.status === 'playing' && S.code && !S.spec) store.set('resume', { code: S.code, ts: Date.now() }); netSend({ t: 'leave' }); }
  store.set('session', null); store.set('cpuSave', null); Local.stop(); S = null; mode = null; chat = []; unread = 0; prevFloor = new Set(); homeErr = '';
  closeModal(); history.replaceState(null, '', location.pathname); render();
}

document.addEventListener('click', (e) => {
  if (e.target.id === 'modal') { closeModal(); return; }
  const el = e.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act, id = el.dataset.id != null ? +el.dataset.id : null;
  const myTurn = !!(S && S.status === 'playing' && S.turn === S.you && !S.spec);
  switch (act) {
    case 'lang': settings.lang = lang === 'ar' ? 'en' : 'ar'; settings.langChosen = true; applySettings(); Object.keys(faceCache).forEach((k) => delete faceCache[k]); render(); break;
    case 'game': {
      const nm = $('#nm'); if (nm) { playerName = nm.value.trim(); store.set('name', playerName); }
      settings.game = el.dataset.v === 'classic' ? 'classic' : 'zizo'; applySettings(); render(); break;
    }
    case 'acct': acctModal(); break;
    case 'create': {
      const n = readName(); if (!n) break;
      const goal = readGoal(); store.set('goal.' + curV(), goal);
      mode = 'online'; pending = 'create'; homeErr = '';
      netSend({ t: 'create', variant: curV(), token: token, name: n, target: goal, notimer: settings.timerMode === 'none', secs: settings.timerMode === 'none' ? 0 : +settings.timerMode || 30 }); break;
    }
    case 'resume': {
      const n = readName(); if (!n) break;
      store.set('resume', null); mode = 'online'; pending = 'join'; homeErr = '';
      netSend({ t: 'join', code: el.dataset.code, token: token, name: n }); break;
    }
    case 'join': {
      const n = readName(); if (!n) break;
      const c = $('#cd').value.trim().toUpperCase();
      if (c.length !== 4) { homeErr = t('badCode'); $('#herr').textContent = homeErr; break; }
      mode = 'online'; pending = 'join'; homeErr = '';
      netSend({ t: 'join', code: c, token: token, name: n }); break;
    }
    case 'random': {
      const n = readName(); if (!n) break;
      mode = 'online'; pending = 'queue'; homeErr = '';
      netSend({ t: 'queue', variant: curV(), token: token, name: n, notimer: settings.timerMode === 'none', secs: settings.timerMode === 'none' ? 0 : +settings.timerMode || 30 }); break;
    }
    case 'unqueue': searching = false; netSend({ t: 'unqueue' }); mode = null; pending = null; closeModal(); break;
    case 'acceptinvite': { const c = el.dataset.code; closeModal(); if (S) leaveGame(); mode = 'online'; pending = 'join'; netSend({ t: 'join', code: c, token: token, name: playerName || (AU() && AU().username) || '' }); break; }
    case 'authopen': authModal('login'); break;
    case 'google': window.BasraAccount.signInGoogle(); break;
    case 'renameopen': openModal('rename', '<h2>' + t('rename') + '</h2><label class="f"><input type="text" id="rn" maxlength="24" value="' + esc(AU().username) + '"></label><p class="err" id="rerr"></p><button class="btn primary" data-act="renamego">' + t('save') + '</button>' + closeBtn()); break;
    case 'renamego': window.BasraAccount.rename($('#rn').value.trim()).then((r) => { if (r.err) { $('#rerr').textContent = t('e_' + r.err); return; } playerName = AU().username; store.set('name', playerName); closeModal(); render(); try { ws.close(); } catch (x) { /* هيتوثق تاني */ } }); break;
    case 'authtab': authModal(el.dataset.tab); break;
    case 'authgo': doAuth(el.dataset.tab); break;
    case 'logout': window.BasraAccount.signOut().then(() => { friendsCache = null; try { ws.close(); } catch (x) { /* تجاهل */ } render(); }); break;
    case 'friends': friendsModal(); break;
    case 'fadd': doAddFriend(el.dataset.uid); break;
    case 'faccept': window.BasraAccount.accept(el.dataset.fid).then(friendsModal, () => toast(t('e_generic'))); break;
    case 'fremove': window.BasraAccount.remove(el.dataset.fid).then(friendsModal, () => toast(t('e_generic'))); break;
    case 'fplay': {
      const uid = el.dataset.uid;
      if (S && mode === 'online' && S.status === 'waiting') { netSend({ t: 'invite', to: uid, code: S.code }); toast(t('invSent')); closeModal(); break; }
      if (S) { toast(t('noInvite')); break; }
      const n = readName(); if (!n) break;
      closeModal(); inviteAfter = uid;
      mode = 'online'; pending = 'create'; homeErr = '';
      netSend({ t: 'create', variant: curV(), token: token, name: n, target: savedGoal(), notimer: settings.timerMode === 'none', secs: settings.timerMode === 'none' ? 0 : +settings.timerMode || 30 }); break;
    }
    case 'back': backAction(); break;
    case 'stay': closeModal(); break;
    case 'cpuresume': { const sv = store.get('cpuSave', null); if (!sv) break; mode = 'local'; chat = []; Local.restore(sv); break; }
    case 'cpu': {
      const n = readName(); if (!n) break;
      mode = 'local'; chat = []; store.set('goal.' + curV(), readGoal()); Local.start(n, readGoal(), curV()); break;
    }
    case 'report': send({ t: 'report', reason: 'chat' }); break;
    case 'block': if (confirm(t('blockAsk'))) send({ t: 'block' }); break;
    case 'autopilot':
      if (mode === 'local') { Local.auto = !Local.auto; Local.emit(); Local.schedule(); }
      else netSend({ t: 'autopilot', on: !(S && S.autos && S.autos[S.you]) });
      break;
    case 'watch': { const c = (($('#cd') || {}).value || '').trim().toUpperCase(); if (!c) break; mode = 'online'; pending = 'watch'; homeErr = ''; netSend({ t: 'watch', code: c }); break; }
    case 'blocked': blockedModal(); break;
    case 'unblock': { const bn = store.get('blockedN', {}); delete bn[el.dataset.uid]; store.set('blockedN', bn); store.set('blocked', Object.keys(bn)); netSend({ t: 'blocklist', ids: Object.keys(bn) }); blockedModal(); break; }
    case 'pushon': enablePush(); break;
    case 'updnow': location.reload(); break;
    case 'tour': tourModal(); break;
    case 'tcreate': { const n = readName(); netSend({ t: 'tcreate', token: token, name: n }); break; }
    case 'tjoin': { const c = ($('#tcd') || {}).value; if (c) { const n = readName(); netSend({ t: 'tjoin', code: c.trim().toUpperCase(), token: token, name: n }); } break; }
    case 'tleave': netSend({ t: 'tleave' }); tour = null; store.set('tourSess', null); closeModal(); break;
    case 'tourview': tourModal(); break;
    case 'tutoskip': store.set(tutoKey(), true); coach(); break;
    case 'floor': if (myTurn) { if (sel.has(id)) sel.delete(id); else sel.add(id); hintShow = null; render(); } break;
    case 'hand': if (myTurn) { if (armed === id) doPlayCard(id); else { armed = id; hintShow = null; sfx('pick'); render(); } } break;
    case 'play': if (myTurn && armed != null) doPlayCard(armed); break;
    case 'clear': sel.clear(); armed = null; hintShow = null; render(); break;
    case 'hint': if (myTurn) { hintShow = VR().hintFor(S.floor, S.hand); if (!hintShow.capture) toast(t('noCap')); render(); } break;
    case 'newgame': send({ t: 'newgame' }); break;
    case 'reactmenu': openModal('react', '<div class="reactgrid">' + ['👍', '😂', '😮', '👏', '🔥', '😅', '👎', '🤪', '🤦', '🖕'].map((e) => '<button data-act="react" data-e="' + e + '" aria-label="' + e + '">' + e + '</button>').join('') + '</div>' + closeBtn()); break;
    case 'react': send({ t: 'react', e: el.dataset.e }); floatEmoji(el.dataset.e, true); break;
    case 'copy': copyText(inviteLink()); break;
    case 'share': if (navigator.share) navigator.share({ title: t('name'), text: t(curV() === 'classic' ? 'inviteMsgC' : 'inviteMsg', { code: S.code }), url: inviteLink() }).catch(() => {}); else window.open('https://wa.me/?text=' + encodeURIComponent(t(curV() === 'classic' ? 'inviteMsgC' : 'inviteMsg', { code: S.code }) + ' ' + inviteLink()), '_blank', 'noopener'); break;
    case 'shareapp': { const v = curV(), url = location.origin + '/?g=' + v, msg = t(v === 'classic' ? 'shareAppMsgC' : 'shareAppMsgZ');
      if (navigator.share) navigator.share({ title: t(v === 'classic' ? 'gClassic' : 'gZizo'), text: msg, url: url }).catch(() => {}); else window.open('https://wa.me/?text=' + encodeURIComponent(msg + ' ' + url), '_blank', 'noopener'); break; }
    case 'wa': window.open('https://wa.me/?text=' + encodeURIComponent(t(curV() === 'classic' ? 'inviteMsgC' : 'inviteMsg', { code: S.code }) + ' ' + inviteLink()), '_blank', 'noopener'); break;
    case 'sharecard': { const lv = levelInfo(); const nm = AU() ? AU().username : (store.get('name', '') || '');
      makeCard({ head: t('cardPlayer') + (nm ? ' · ' + nm : ''), big: lv.icon + ' ' + lv.name, bigSize: 150, lines: [t('sWins') + ': ' + stats.wins + '   ·   ' + t('sGames') + ': ' + stats.games, t('sBasras') + ': ' + stats.basras + '   ·   ' + t('sStreak') + ': ' + stats.best], cta: t('cardCta') }).then((c) => shareCard(c, t('cardCta'), 'basra-zizo-card')); break; }
    case 'mute': settings.sound = !settings.sound; store.set('settings', settings); render(); break;
    case 'chat': chatModal(); break;
    case 'menu': menuModal(); break;
    case 'rules': rulesModal(); break;
    case 'settings': settingsModal(); break;
    case 'stats': statsV = null; statsModal(); break;
    case 'board': boardModal(); break;
    case 'avatars': avatarsModal(); break;
    case 'setav': window.BasraAccount.setAvatar(el.dataset.id).then((r) => { if (r.ok) { closeModal(); render(); } else toast(t('e_generic') + (r.detail ? ' — ' + r.detail.slice(0, 70) : '')); }); break;
    case 'install': installModal(); break;
    case 'about': aboutModal(); break;
    case 'doinstall': if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; closeModal(); } break;
    case 'resetstats': stats = { games: 0, wins: 0, losses: 0, ties: 0, basras: 0, streak: 0, best: 0, ach: {}, by: { zizo: zeroSt(), classic: zeroSt() } }; store.set('stats', stats); statsModal(); break;
    case 'leave': leaveGame(); break;
    case 'close': rpStop(); lobbyStop(); closeModal(); break;
    case 'lobby': lobbyModal(); break;
    case 'shareres': { const v = S.you, o = 1 - v, sc = S.scores.sc, w = sc[v] > sc[o];
      makeCard({ head: w ? t('cardWon') : t('cardLost'), big: sc[v] + ' - ' + sc[o], lines: [t('rCards') + ': ' + S.capt[v] + ' - ' + S.capt[o], (S.variant === 'classic' ? t('rBasras') + ': ' + S.basra[v] + ' - ' + S.basra[o] : t('rSum') + ': ' + (S.sum || [0, 0])[v] + ' - ' + (S.sum || [0, 0])[o]), t('rBasras') + ': ' + S.basra[v] + ' - ' + S.basra[o]], cta: t('cardCta') })
        .then((c) => shareCard(c, t(w ? 'shareResW' : 'shareRes', { a: sc[v], b: sc[o] }), 'basra-zizo-result')); break; }
    case 'btab': boardTab = el.dataset.tab; boardLoad(); break;
    case 'bgame': boardV = el.dataset.bv; boardLoad(); break;
    case 'sgame': statsV = el.dataset.v; statsModal(); break;
    case 'setpub': netSend({ t: 'setpublic', on: el.checked }); break;
    case 'joinpub': { lobbyStop(); closeModal(); const ci = $('#cd'); if (ci) { ci.value = el.dataset.code; const jb = document.querySelector('[data-act="join"]'); if (jb) jb.click(); } break; }
    case 'replay': replayModal(); break;
    case 'rpgo': rpGo(el.dataset.d); break;
    default: break;
  }
});
document.addEventListener('input', (e) => { if (e.target.id === 'fname') onFriendSearch(); });
document.addEventListener('change', (e) => {
  if (e.target.id === 'gl') { const c = $('#glc'); c.hidden = e.target.value !== 'c'; if (!c.hidden) c.focus(); return; }
  const k = e.target.dataset && e.target.dataset.set; if (!k) return;
  settings[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; if (k === 'toMode' && mode === 'online') netSend({ t: 'topref', v: settings.toMode });
  if (k === 'lang') settings.langChosen = true;
  applySettings();
  if (k === 'lang') { Object.keys(faceCache).forEach((x) => delete faceCache[x]); settingsModal(); }
  render();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) { document.title = t('name'); try { navigator.serviceWorker.getNotifications({ tag: 'turn' }).then((l) => l.forEach((n) => n.close())); } catch (e) { /* تجاهل */ } }
  try { if ('serviceWorker' in navigator && !document.hidden) navigator.serviceWorker.getRegistration().then((r) => r && r.update()); } catch (e) { /* تجاهل */ }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'hb' && window.BasraAccount) window.BasraAccount.setHideBoard(e.target.checked);
});
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'cform') return;
  e.preventDefault();
  const i = $('#cin'), v = i.value.trim(); if (!v) return;
  send({ t: 'chat', text: v }); i.value = '';
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.c[data-act]')) { e.preventDefault(); e.target.click(); }
  if (e.key === 'Enter' && e.target.id === 'cd') { const b = document.querySelector('[data-act="join"]'); if (b) b.click(); }
});
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; });

/* ---------- تشغيل ---------- */
applySettings();
if ('serviceWorker' in navigator) {
  const hadSW = !!navigator.serviceWorker.controller; let reloaded = false;
  /* لما نسخة جديدة تتفعّل، نعمل تحديث تلقائي (بس لو مش في نص لعبة) عشان محدّش يفضل على ملفات قديمة مخلوطة */
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadSW || reloaded) return;
    if (S && S.status === 'playing') { updateReady = true; updBar(); return; } /* في نص لعبة: مش هنقطعها، بنعرض شريط تحديث */
    reloaded = true; location.reload();
  });
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}
const sess = store.get('session', null);
if (sess && sess.code) { mode = 'online'; }
render();
connect();
if (window.BasraAccount) window.BasraAccount.init().then((u) => { if (u) { playerName = u.username; if (!S) render(); try { ws.close(); } catch (e) { /* هيتوصل ويتوثق */ } } });
})();
