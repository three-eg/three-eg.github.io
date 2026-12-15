/* Three · اختبر نفسك — ورقة امتحان من بنك الأسئلة (quiz.js)
   البنك: صف ← وحدة ← درس ← أسئلة. بيقبل الشكلين:
   {q_ar, options_ar, correct, explain_ar, answer_ar} أو {q, options, answer, explain, type_ar} */
(function(){
'use strict';

var QTYPES = [
  {id:'mcq',       ar:'اختيار من متعدد'},
  {id:'truefalse', ar:'صواب وخطأ'},
  {id:'complete',  ar:'أكمل'},
  {id:'explain',   ar:'بم تفسر'},
  {id:'justify',   ar:'علل'},
  {id:'results',   ar:'ما النتائج المترتبة'},
  {id:'relation',  ar:'ما العلاقة بين'},
  {id:'evidence',  ar:'دلل على صحة أو خطأ'},
  {id:'whatif',    ar:'ماذا يحدث إذا'},
  {id:'whatifnot', ar:'ماذا يحدث إذا لم'},
  {id:'concept',   ar:'ما المقصود بـ'},
  {id:'equation',  ar:'وضح بالمعادلات الرمزية'},
  {id:'match',     ar:'توصيل'},
  {id:'map',       ar:'أسئلة الخريطة'}
];
var ALIAS = {why:'explain', result:'results', result_of:'results', tf:'truefalse', true_false:'truefalse',
             evidence:'evidence', what_if:'whatif', what_if_not:'whatifnot', if_not:'whatifnot',
             meaning:'concept', define:'concept', fill:'complete', symbols:'equation', figure:'map'};
var MARKS = {mcq:1, truefalse:1, complete:1, explain:2, justify:2, results:2, relation:2, evidence:2,
             whatif:2, whatifnot:2, concept:1, equation:2, match:2, map:2};
var LETTERS = ['أ','ب','ج','د','هـ','و','ز','ح'];
var LOGO = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M22 50 L70 26 L74 38 L23 52 Z" fill="#fff"/><circle cx="72" cy="32" r="6" fill="#fff"/><path d="M22 50 L82 44 L82 56 L22 52 Z" fill="#E4692A"/><circle cx="82" cy="50" r="6" fill="#E4692A"/><path d="M23 48 L74 62 L70 74 L22 50 Z" fill="#fff"/></svg>';

var Q = { types:[], mode:'practice', count:10, paper:null };

function tAr(n){ return window.toAr ? window.toAr(n) : String(n); }
function esc(t){ return window.esc2 ? window.esc2(t) : String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function el(id){ return document.getElementById(id); }
function shuffle(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function flat(t){
  if (Array.isArray(t)) return t.map(flat).join(' · ');
  return String(t==null?'':t);
}

function qtypeOf(q){
  var t = String((q && q.type) || '').toLowerCase().replace(/[\s-]+/g,'_');
  t = ALIAS[t] || t;
  if (!t) t = qopts(q).length >= 2 ? 'mcq' : 'open';
  return t;
}
function qopts(q){
  var o = q && (q.options_ar || q.options);
  if (Array.isArray(o) && o.length) return o;
  if (q && qtypeOf && qtypeOf(q) === 'truefalse') return ['صواب','خطأ'];
  return [];
}
function isChoice(q){ return qopts(q).length >= 2; }
function qtext(q){ return (q && (q.q_ar || q.q || q.question_ar)) || ''; }
function qexplain(q){ return flat(q && (q.explain_ar || q.explain)); }
function qmodel(q){
  if (!q) return '';
  if (Array.isArray(q.pairs) && q.pairs.length) return q.pairs.map(function(p){ return p[0] + ' — ' + p[1]; }).join('\n');
  return flat(q.answer_ar || q.answer || (typeof q.correct === 'string' ? q.correct : ''));
}
function qlabel(q){
  if (q && q.type_ar) return q.type_ar;
  var t = qtypeOf(q);
  for (var i=0;i<QTYPES.length;i++) if (QTYPES[i].id === t) return QTYPES[i].ar;
  return t === 'open' ? 'سؤال مقالي' : 'سؤال';
}
function qmarks(q){ var t=qtypeOf(q); return MARKS[t] || (isChoice(q)?1:2); }
function qcorrectIndex(q){
  var opts = qopts(q);
  if (opts.length < 2) return -1;
  var c = (q.correct !== undefined && q.correct !== null && q.correct !== '') ? q.correct : q.answer_ar || q.answer;
  if (typeof c === 'number' && c >= 0 && c < opts.length) return c;
  if (typeof c === 'string'){
    var i = opts.indexOf(c);
    if (i >= 0) return i;
    var n = parseInt(c, 10);
    if (!isNaN(n) && n >= 0 && n < opts.length) return n;
  }
  return 0;
}

/* ---------- البنك ---------- */
function bankPool(){
  try {
    if (window.state && window.state.lesson && window.bankFor){
      var p = window.bankFor(window.state.lesson, window.gradeIdOf(window.state.lesson));
      if (p && p.length) return p;
    }
  } catch(e){}
  return [];
}
function groupsOf(pool){
  var g = {};
  pool.forEach(function(q){ var t = qtypeOf(q); g[t] = (g[t]||0) + 1; });
  return g;
}

/* ---------- شاشة الإعداد ---------- */
function chip(box, label, on, extra, cb){
  var b = document.createElement('button');
  b.type = 'button';
  b.className = 'opt' + (on ? ' on' : '');
  b.innerHTML = label + (extra ? ' <span class="qcnt">' + extra + '</span>' : '');
  b.onclick = cb;
  box.appendChild(b);
}
function quizSync(){
  var chips = el('qtypes');
  if (!chips) return;
  var pool = bankPool();
  var g = groupsOf(pool);
  var avail = Object.keys(g);

  Q.types = Q.types.filter(function(t){ return avail.indexOf(t) >= 0; });
  if (!Q.types.length) Q.types = avail.slice();

  chips.innerHTML = '';
  if (!avail.length){
    chips.innerHTML = '<div class="note" style="margin:0">البنك لسه فاضي للدرس ده. أول ما يوصل ملف الأسئلة هتلاقي الأنواع هنا وتقدر تختار منها.</div>';
  } else {
    QTYPES.forEach(function(t){
      if (!g[t.id]) return;
      chip(chips, t.ar, Q.types.indexOf(t.id) >= 0, tAr(g[t.id]), function(){
        var i = Q.types.indexOf(t.id);
        if (i >= 0) Q.types.splice(i,1); else Q.types.push(t.id);
        quizSync();
      });
    });
    avail.forEach(function(id){
      if (QTYPES.some(function(t){ return t.id === id; })) return;
      chip(chips, id, Q.types.indexOf(id) >= 0, tAr(g[id]), function(){
        var i = Q.types.indexOf(id);
        if (i >= 0) Q.types.splice(i,1); else Q.types.push(id);
        quizSync();
      });
    });
  }

  var mode = el('qmode');
  if (mode){
    mode.innerHTML = '';
    chip(mode, 'تدريب — تصحيح وتفسير فوري', Q.mode === 'practice', '', function(){ Q.mode='practice'; quizSync(); });
    chip(mode, 'امتحان — التصحيح في الآخر', Q.mode === 'exam', '', function(){ Q.mode='exam'; quizSync(); });
  }

  var num = el('qnum');
  if (num){
    num.innerHTML = '';
    [5,10,15,20].forEach(function(n){
      chip(num, tAr(n), Q.count === n, '', function(){ Q.count=n; quizSync(); });
    });
    chip(num, 'كل الأسئلة', Q.count === 'all', '', function(){ Q.count='all'; quizSync(); });
  }

  var chosen = pool.filter(function(q){ return Q.types.indexOf(qtypeOf(q)) >= 0; });
  var cnt = el('qcount');
  if (cnt){
    cnt.textContent = pool.length
      ? (tAr(chosen.length) + ' سؤال متاح' + (Q.count === 'all' ? '' : ' · هيتاخد ' + tAr(Math.min(Q.count, chosen.length))))
      : 'البنك لسه فاضي';
  }
  var btn = el('startBtn');
  if (btn && !btn.hidden) btn.disabled = !pool.length;
}

/* ---------- بدء الورقة ---------- */
function startPaper(){
  var pool = bankPool();
  if (!pool.length){
    alert('لسه مفيش أسئلة للدرس ده في البنك. أول ما يوصل ملف الأسئلة هتشتغل الورقة على طول.');
    return;
  }
  var chosen = pool.filter(function(q){ return Q.types.indexOf(qtypeOf(q)) >= 0; });
  if (!chosen.length){ alert('مفيش أسئلة من الأنواع اللي اخترتها. اختار نوع تاني.'); return; }

  var seen = {}, uniq = [];
  chosen.forEach(function(q){
    var k = q.id || qtext(q);
    if (!k || seen[k]) return;
    seen[k] = 1; uniq.push(q);
  });
  var n = Q.count === 'all' ? uniq.length : Math.min(Q.count, uniq.length);
  var pick = shuffle(uniq).slice(0, n);

  Q.paper = { qs: pick, mode: Q.mode, answers: {}, revealed: {}, self: {}, score: 0, finished: false, started: Date.now() };
  renderPaper();
  if (window.go) window.go('paper');
}

function paperMeta(){
  var S = null, G = null;
  try { S = window.curSubj(); G = window.curGrade(); } catch(e){}
  var lesson = '';
  try { lesson = window.state && window.state.lesson ? window.lessonTitle(window.state.lesson) : ''; } catch(e){}
  var term = (window.state && window.state.term === 't2') ? 'الترم التاني' : 'الترم الأول';
  return {
    subject: (S && S.name_ar) || 'الدراسات الاجتماعية',
    grade: (G && G.name_ar) || '',
    term: term,
    lesson: lesson
  };
}


function wmItem(pos){
  return '<span class="wmi ' + pos + '">'
    + '<span class="wmlogo">' + LOGO + '</span>'
    + '<b>الزمكان · The Spacetime</b>'
    + '<i>نسخة الطالب — مش للطباعة أو التوزيع</i>'
    + '</span>';
}
function wmHtml(){
  var pos = ['tl','tr','ml','mr','bl','br'];
  return '<div class="wm back">' + pos.map(wmItem).join('') + '</div>';
}
function wmFront(){
  var pos = ['tl','tr','ml','mr','bl','br'];
  return '<div class="wm front">' + pos.map(wmItem).join('') + '</div>';
}

function renderPaper(){
  var P = Q.paper; if (!P) return;
  var m = paperMeta();
  var total = P.qs.reduce(function(a,q){ return a + qmarks(q); }, 0);
  var title = el('pqTitle');
  if (title) title.textContent = (m.lesson ? m.lesson : 'امتحان') + ' — ورقة امتحان';

  var head = ''
    + '<div class="phead">'
    +   '<div class="pbrand"><span class="pmark">' + LOGO + '</span>'
    +     '<span class="pname"><b>الزمكان</b><i>The Spacetime</i></span></div>'
    +   '<div class="pttl"><h1>' + esc(m.lesson || 'امتحان') + '</h1>'
    +     '<p>' + esc(m.subject) + (m.grade ? ' · ' + esc(m.grade) : '') + ' · ' + esc(m.term) + '</p>'
    +     '<p class="psmall">عدد الأسئلة: ' + tAr(P.qs.length) + ' · الدرجة النهائية: ' + tAr(total) + '</p>'
    +   '</div>'
    + '</div>'
    + '<div class="pfields"><span>الاسم: ......................................</span><span>الصف: ....................</span><span>التاريخ: ....................</span></div>';

  var cols = P.qs.map(function(q,i){ return '<td>' + tAr(i+1) + '</td>'; }).join('');
  var mk = P.qs.map(function(q){ return '<td>' + tAr(qmarks(q)) + '</td>'; }).join('');
  var table = '<table class="pmarks"><tr><th>رقم السؤال</th>' + cols + '<th>المجموع</th></tr>'
            + '<tr><th>الدرجة</th>' + mk + '<td class="ptot">' + tAr(total) + '</td></tr></table>';

  var body = P.qs.map(function(q, i){ return qBlock(q, i, P); }).join('');

  var sheet = el('pqSheet');
  if (!sheet) return;
  sheet.innerHTML = wmHtml()
    + '<div class="sheetIn">'
    + head + table
    + '<div class="pqbody">' + body + '</div>'
    + '<div class="pfoot"><span>الزمكان · thespacetime</span><span>' + (P.mode === 'exam' ? 'وضع الامتحان' : 'وضع التدريب') + '</span></div>'
    + '</div>'
    + wmFront();

  var st = el('pStatus');
  if (st) st.textContent = (P.mode === 'exam' ? 'وضع الامتحان' : 'وضع التدريب') + ' · ' + tAr(P.qs.length) + ' أسئلة · ' + tAr(total) + ' درجة';
  var fin = el('pFinish');
  if (fin) fin.hidden = (P.mode !== 'exam' || P.finished);
  var rev = el('pReview');
  if (rev){ rev.hidden = !P.finished; if (P.finished) rev.innerHTML = reviewHtml(P); }
  paintScore();
  setTimeout(fitPaper, 0);
}

function qBlock(q, i, P){
  var mk = qmarks(q);
  var body = '';
  if (isChoice(q)){
    var ci = qcorrectIndex(q);
    var opts = qopts(q);
    body = '<div class="pchoices">' + opts.map(function(o, j){
      var cls = 'pchoice';
      if (P.mode === 'practice' && P.revealed[i]) {
        if (j === ci) cls += ' right';
        else if (P.answers[i] === j) cls += ' wrong';
      } else if (P.answers[i] === j) cls += ' sel';
      return '<button type="button" class="' + cls + '" data-q="' + i + '" data-o="' + j + '">'
        + '<span class="pc">' + (LETTERS[j] || (j+1)) + '</span><span class="pt">' + esc(o) + '</span></button>';
    }).join('') + '</div>';
  } else if (Array.isArray(q.pairs) && q.pairs.length){
    body = '<table class="pmatch">'
      + '<tr><th>الأول</th><th>التوصيل</th><th>الثاني</th></tr>'
      + q.pairs.map(function(p, j){
          return '<tr><td>' + tAr(j+1) + ') ' + esc(p[0]) + '</td><td class="pl">.......</td><td>' + (LETTERS[j] || (j+1)) + ') ' + esc(p[1]) + '</td></tr>';
        }).join('')
      + '</table>'
      + (P.mode === 'practice' ? '<button type="button" class="pbtn small" data-show="' + i + '">اعرض الإجابة النموذجية</button>' : '');
  } else {
    var lines = Math.max(2, Math.min(5, mk + 1));
    body = '<div class="plines" data-n="' + lines + '">' + new Array(lines).fill('<span></span>').join('') + '</div>'
      + '<textarea class="pans" data-q="' + i + '" rows="' + lines + '" placeholder="اكتب إجابتك هنا…"></textarea>'
      + (P.mode === 'practice'
          ? '<button type="button" class="pbtn small" data-show="' + i + '">اعرض الإجابة النموذجية</button>'
          : '');
  }
  return '<div class="qitem" data-i="' + i + '">'
    + '<div class="qh"><span class="qn">' + tAr(i+1) + '</span><span class="qtype">' + esc(qlabel(q)) + '</span>'
    +   '<span class="qm">' + tAr(mk) + ' درجة</span></div>'
    + '<div class="qtx">' + esc(qtext(q)) + '</div>'
    + body
    + '<div class="pfb" id="pfb-' + i + '"></div>'
    + '</div>';
}

/* ---------- التفاعل ---------- */
function bindPaper(){
  var sheet = el('pqSheet'); if (!sheet || sheet.dataset.bound === '1') return;
  sheet.dataset.bound = '1';
  sheet.addEventListener('click', function(ev){
    var b = ev.target && ev.target.closest ? ev.target.closest('.pchoice, .pbtn, .pself') : null;
    if (!b) return;
    var P = Q.paper; if (!P || P.finished) return;
    if (b.classList.contains('pchoice')) pickOption(parseInt(b.dataset.q,10), parseInt(b.dataset.o,10));
    else if (b.dataset.show !== undefined) revealOpen(parseInt(b.dataset.show,10));
    else if (b.dataset.mark !== undefined) selfMark(parseInt(b.dataset.mark,10), b.dataset.self === 'ok');
  });
  sheet.addEventListener('input', function(ev){
    var t = ev.target;
    if (t && t.classList && t.classList.contains('pans')){
      var P = Q.paper; if (!P) return;
      P.answers[parseInt(t.dataset.q,10)] = t.value;
    }
  });
}

function pickOption(i, j){
  var P = Q.paper, q = P.qs[i];
  if (!q) return;
  if (P.mode === 'practice' && P.revealed[i]) return;
  P.answers[i] = j;
  if (P.mode === 'practice'){
    P.revealed[i] = true;
    var ci = qcorrectIndex(q);
    var fb = el('pfb-' + i);
    if (fb){
      var ok = (j === ci);
      fb.className = 'pfb on ' + (ok ? 'ok' : 'no');
      fb.innerHTML = '<b>' + (ok ? 'إجابة صحيحة' : 'الإجابة الصح: ' + (LETTERS[ci] || (ci+1))) + '</b>'
        + (qexplain(q) ? '<span>' + esc(qexplain(q)) + '</span>' : '');
    }
    paintChoices(i);
    paintScore();
  } else {
    paintChoices(i);
  }
}

function paintChoices(i){
  var P = Q.paper, q = P.qs[i];
  var box = el('pqSheet');
  if (!box) return;
  var wrap = box.querySelector('.qitem[data-i="' + i + '"]');
  if (!wrap) return;
  var ci = isChoice(q) ? qcorrectIndex(q) : -1;
  Array.prototype.forEach.call(wrap.querySelectorAll('.pchoice'), function(b){
    var j = parseInt(b.dataset.o, 10);
    b.className = 'pchoice';
    if (P.mode === 'practice' && P.revealed[i]){
      if (j === ci) b.classList.add('right');
      else if (P.answers[i] === j) b.classList.add('wrong');
    } else if (P.answers[i] === j) b.classList.add('sel');
  });
}

function revealOpen(i){
  var P = Q.paper, q = P.qs[i];
  if (!q || P.revealed[i]) return;
  P.revealed[i] = true;
  var fb = el('pfb-' + i);
  if (!fb) return;
  fb.className = 'pfb on';
  fb.innerHTML = (qmodel(q) ? '<b>الإجابة النموذجية</b><span>' + esc(qmodel(q)) + '</span>' : '')
    + (qexplain(q) ? '<b>التفسير</b><span>' + esc(qexplain(q)) + '</span>' : '')
    + '<div class="pselfbox"><span>إجابتك كانت صح؟</span>'
    +   '<button type="button" class="pself" data-self="ok" data-mark="' + i + '">صح</button>'
    +   '<button type="button" class="pself" data-self="no" data-mark="' + i + '">غلط</button></div>';
}

function selfMark(i, ok){
  var P = Q.paper;
  P.self[i] = ok;
  var fb = el('pfb-' + i);
  if (fb){
    var box = fb.querySelector('.pselfbox');
    if (box) box.innerHTML = '<span class="pselfdone">' + (ok ? 'محسوبة صح' : 'محسوبة غلط') + '</span>';
  }
  paintScore();
}

function scoreOf(P){
  var right = 0, total = 0, graded = 0;
  P.qs.forEach(function(q, i){
    var m = qmarks(q);
    total += m;
    if (isChoice(q)){
      graded += m;
      if (P.answers[i] === qcorrectIndex(q)) right += m;
    } else if (P.self[i] === true){
      graded += m; right += m;
    } else if (P.self[i] === false){
      graded += m;
    }
  });
  return { right: right, total: total, graded: graded };
}

function paintScore(){
  var P = Q.paper; if (!P) return;
  var s = scoreOf(P);
  var chipEl = el('pScore');
  if (chipEl) chipEl.textContent = tAr(s.right) + ' / ' + tAr(s.total);
}

function finishPaper(){
  var P = Q.paper; if (!P || P.finished) return;
  P.finished = true;
  var s = scoreOf(P);
  P.score = s.right;
  try { if (window.progAdd && window.state) window.progAdd(window.state.lesson, s.right, s.total); } catch(e){}
  var rev = el('pReview');
  if (rev){ rev.hidden = false; rev.innerHTML = reviewHtml(P); rev.scrollIntoView({behavior:'smooth', block:'start'}); }
  var fin = el('pFinish'); if (fin) fin.hidden = true;
  var st = el('pStatus'); if (st) st.textContent = 'خلصت · ' + tAr(s.right) + ' / ' + tAr(s.total);
  paintScore();
}

function reviewHtml(P){
  var s = scoreOf(P);
  var rows = P.qs.map(function(q, i){
    var ci = isChoice(q) ? qcorrectIndex(q) : -1;
    var mine = P.answers[i];
    var ok = isChoice(q) ? (mine === ci) : P.self[i] === true;
    var bad = isChoice(q) ? (mine !== undefined && mine !== ci) : P.self[i] === false;
    var ansTxt = isChoice(q) ? ((LETTERS[ci] || (ci+1)) + ') ' + (qopts(q)[ci] || '')) : (qmodel(q) || '—');
    return '<div class="rrow ' + (ok ? 'ok' : (bad ? 'no' : '')) + '">'
      + '<div class="rh"><span class="qn">' + tAr(i+1) + '</span><span class="qtype">' + esc(qlabel(q)) + '</span>'
      +   '<span class="rm">' + (ok ? '✓' : (bad ? '✕' : '—')) + '</span></div>'
      + '<div class="rtx">' + esc(qtext(q)) + '</div>'
      + '<div class="rans"><b>الإجابة:</b> ' + esc(ansTxt) + '</div>'
      + (qexplain(q) ? '<div class="rexp"><b>التفسير:</b> ' + esc(qexplain(q)) + '</div>' : '')
      + '</div>';
  }).join('');
  return '<div class="rcard"><div class="rscore">' + tAr(s.right) + ' / ' + tAr(s.total) + '</div>'
    + '<div class="rnote">الدرجة محسوبة من أسئلة الاختيار' + (s.graded < s.total ? ' والأسئلة اللي صححتها بنفسك' : '') + '.</div></div>'
    + rows;
}


function fitPaper(){
  var wrap = document.querySelector('#s-paper .paperwrap');
  var sheet = el('pqSheet');
  if (!wrap || !sheet) return;
  var W = 793.7; /* 210mm @96dpi */
  var avail = (wrap.clientWidth || 0) - 2;
  var k = avail > 40 ? Math.min(1, avail / W) : 1;
  sheet.style.setProperty('--pk', String(Math.round(k*1000)/1000));
  sheet.style.marginRight = '0';
}

function paperPrint(){ window.print(); }
function paperPdf(){
  var t = el('pToast');
  if (t){
    t.hidden = false;
    t.textContent = 'من نافذة الطباعة اختار «حفظ كـ PDF» وهيطلعلك ملف الورقة.';
    setTimeout(function(){ t.hidden = true; }, 6000);
  }
  setTimeout(function(){ window.print(); }, 350);
}
function paperAgain(){ Q.paper = null; if (window.go) window.go('quiz'); quizSync(); }

window.quizSync = quizSync;
window.startPaper = startPaper;
window.paperPrint = paperPrint;
window.paperPdf = paperPdf;
window.paperAgain = paperAgain;
window.finishPaper = finishPaper;

function boot(){ bindPaper(); quizSync(); }
document.addEventListener('DOMContentLoaded', boot);
if (document.readyState !== 'loading') boot();
})();
