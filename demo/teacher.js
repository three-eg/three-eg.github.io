/* Three · أدوات المدرس: مجموعة PDF + شيت الطلبة والدخل
   كل حاجة بتشتغل على الجهاز نفسه: الملفات مبتترفعش لأي سيرفر، والبيانات محفوظة في حساب المدرس على الجهاز. */

/* ---------- مساعدات ---------- */
function tAr(n){ return String(n==null?'':n).replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
function tEsc(t){ return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function tMoney(n){ n = Number(n||0); return tAr(n.toLocaleString('en-US')) + ' ج.م'; }
function tId(){ return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2,6); }

/* ---------- PDF ---------- */
var PDF_LIB_URL = 'vendor/pdf-lib.min.js';
var pdfReady = false, pdfLoading = null, pdfOp = '', pdfFiles = [];
function pdfLoadLib(){
  if (pdfReady) return Promise.resolve();
  if (pdfLoading) return pdfLoading;
  pdfLoading = new Promise(function(res, rej){
    if (window.PDFLib) { pdfReady = true; res(); return; }
    var s = document.createElement('script');
    s.src = PDF_LIB_URL;
    s.onload = function(){ pdfReady = true; res(); };
    s.onerror = function(){ pdfLoading = null; rej(new Error('مش قادر أحمّل أداة الـPDF. اتأكد من النت وجرب تاني.')); };
    document.head.appendChild(s);
  });
  return pdfLoading;
}
function pdfPick(op){
  pdfOp = op; pdfFiles = [];
  var box = document.getElementById('pdfPanel');
  var titles = {merge:'دمج أكتر من PDF في ملف واحد', extract:'استخراج صفحات معيّنة', del:'حذف صفحات', rotate:'تدوير صفحات', images:'صور ← PDF', scan:'سكان بالكاميرا ← PDF'};
  var html = '<div class="ptitle">' + (titles[op] || 'أداة PDF') + '</div>';
  if (op === 'merge'){
    html += '<div class="pdrop"><label class="pfile">اختار ملفات PDF (تقدر تختار أكتر من ملف)<input type="file" accept="application/pdf" multiple onchange="pdfSetFiles(this)"></label><div class="pnote">الملفات بتترتب بنفس ترتيب اختيارها.</div></div>';
  } else if (op === 'scan'){
    html += '<div class="pdrop"><button class="pfile" type="button" onclick="scanOpen()">افتح الكاميرا وصوّر الصفحات</button>'
      + '<video id="scanVid" playsinline autoplay muted style="display:none;width:100%;border-radius:14px;margin-top:10px;background:#000"></video>'
      + '<div id="scanBar" style="display:none;gap:8px;margin-top:8px"><button class="cta" style="margin-top:0;height:46px;font-size:13px" type="button" onclick="scanShot()">صوّر الصفحة</button>'
      + '<button class="cta ghost" style="margin-top:8px;height:42px;font-size:12.5px" type="button" onclick="scanStop()">اقفل الكاميرا</button></div>'
      + '<div class="pnote">الكاميرا بتشتغل جوه الصفحة نفسها. صوّر صفحة ورا صفحة، وكل صورة هتبقى صفحة في الـPDF.</div>'
      + '<div id="scanThumbs" class="scan-thumbs"></div>'
      + '<div class="pnote" id="scanCount"></div></div>';
  } else if (op === 'images'){
    html += '<div class="pdrop"><label class="pfile">اختار صور (JPG/PNG)'
      + '<input type="file" accept="image/*" multiple onchange="pdfSetFiles(this)"></label>'
      + '<div class="pnote">كل صورة هتبقى صفحة في الـPDF.</div></div>';
  } else {
    html += '<div class="pdrop"><label class="pfile">اختار ملف PDF<input type="file" accept="application/pdf" onchange="pdfSetFiles(this)"></label></div>';
    if (op === 'extract' || op === 'del'){
      html += '<div class="afield" style="margin-top:12px"><label for="pdfRange">الصفحات</label><input id="pdfRange" type="text" placeholder="مثال: 1-3,5,8" dir="ltr"></div>';
    }
    if (op === 'rotate'){
      html += '<div class="afield" style="margin-top:12px"><label for="pdfRange">الصفحات (سيبه فاضي = كل الصفحات)</label><input id="pdfRange" type="text" placeholder="مثال: 1,2,5" dir="ltr"></div>'
        + '<div class="afield"><label for="pdfAngle">زاوية التدوير</label><select id="pdfAngle"><option value="90">٩٠°</option><option value="180">١٨٠°</option><option value="270">٢٧٠°</option></select></div>';
    }
  }
  html += '<button class="cta" style="margin-top:14px" onclick="pdfRun()">اعمل الملف</button>'
    + '<div class="pmsg" id="pdfMsg" hidden></div>'
    + '<div class="pres" id="pdfRes" hidden></div>';
  box.innerHTML = html;
  document.getElementById('pdfPanelWrap').hidden = false;
  box.scrollIntoView({behavior:'smooth', block:'start'});
}
function pdfSetFiles(inp){
  pdfFiles = Array.prototype.slice.call(inp.files || []);
  var m = document.getElementById('pdfMsg');
  if (!m) return;
  m.hidden = false;
  m.textContent = pdfFiles.length ? ('اتاختار ' + tAr(pdfFiles.length) + ' ملف: ' + pdfFiles.map(function(f){ return f.name; }).join('، ')) : 'مفيش ملفات.';
}
function pdfParseRanges(txt, total){
  var out = [], parts = String(txt||'').split(',');
  parts.forEach(function(p){
    p = p.trim(); if (!p) return;
    var m = p.match(/^(\d+)\s*-\s*(\d+)$/);
    if (m){ var a = +m[1], b = +m[2]; if (a > b){ var t = a; a = b; b = t; } for (var i=a;i<=b;i++) if (i>=1 && i<=total) out.push(i-1); }
    else if (/^\d+$/.test(p)){ var n = +p; if (n>=1 && n<=total) out.push(n-1); }
  });
  return out;
}
function pdfSave(bytes, name){
  var blob = new Blob([bytes], {type:'application/pdf'});
  var url = URL.createObjectURL(blob);
  var res = document.getElementById('pdfRes');
  res.hidden = false;
  res.innerHTML = '<a class="cta" style="display:flex;align-items:center;justify-content:center;text-decoration:none" href="' + url + '" download="' + tEsc(name) + '">نزّل الملف</a>'
    + '<div class="pnote">' + tEsc(name) + ' · ' + tAr(Math.round(blob.size/1024)) + ' كيلوبايت</div>';
  var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
}
function pdfRun(){
  var msg = document.getElementById('pdfMsg'), res = document.getElementById('pdfRes');
  function fail(t){ msg.hidden = false; msg.textContent = t; }
  if (!pdfFiles.length){ fail('اختار ملف الأول.'); return; }
  msg.hidden = false; msg.textContent = 'بشتغل…';
  res.hidden = true;
  pdfLoadLib().then(function(){
    var L = window.PDFLib;
    var isPdf = pdfOp === 'merge' || pdfOp === 'extract' || pdfOp === 'del' || pdfOp === 'rotate';
    if (isPdf && pdfOp !== 'merge'){
      var bad = pdfFiles.filter(function(f){ return f.type && f.type.indexOf('pdf') < 0; });
      if (bad.length){ fail('الملف لازم يكون PDF.'); return; }
    }
    var readFile = function(f){ return f.arrayBuffer(); };
    if (pdfOp === 'merge'){
      return Promise.all(pdfFiles.map(readFile)).then(function(bufs){
        return L.PDFDocument.create().then(function(out){
          return bufs.reduce(function(chain, b){
            return chain.then(function(){
              return L.PDFDocument.load(b, {ignoreEncryption:true}).then(function(src){
                return out.copyPages(src, src.getPageIndices()).then(function(pages){ pages.forEach(function(p){ out.addPage(p); }); });
              });
            });
          }, Promise.resolve()).then(function(){ return out.save(); });
        });
      }).then(function(bytes){ pdfSave(bytes, 'three-merge.pdf'); msg.textContent = 'خلص.'; });
    }
    if (pdfOp === 'extract' || pdfOp === 'del' || pdfOp === 'rotate'){
      return readFile(pdfFiles[0]).then(function(buf){
        return L.PDFDocument.load(buf, {ignoreEncryption:true}).then(function(src){
          var total = src.getPageCount();
          var range = (document.getElementById('pdfRange') || {}).value || '';
          var idx = range.trim() ? pdfParseRanges(range, total) : [];
          if (pdfOp === 'extract'){
            if (!idx.length){ throw new Error('اكتب أرقام صفحات صح، الملف فيه ' + tAr(total) + ' صفحة.'); }
            return L.PDFDocument.create().then(function(out){
              return out.copyPages(src, idx).then(function(pages){ pages.forEach(function(p){ out.addPage(p); }); return out.save(); });
            }).then(function(bytes){ pdfSave(bytes, 'three-pages.pdf'); msg.textContent = 'خلص.'; });
          }
          if (pdfOp === 'del'){
            if (!idx.length){ throw new Error('اكتب أرقام الصفحات اللي عايز تحذفها.'); }
            if (idx.length >= total){ throw new Error('مينفعش تحذف كل الصفحات.'); }
            var keep = []; for (var i=0;i<total;i++) if (idx.indexOf(i) < 0) keep.push(i);
            return L.PDFDocument.create().then(function(out){
              return out.copyPages(src, keep).then(function(pages){ pages.forEach(function(p){ out.addPage(p); }); return out.save(); });
            }).then(function(bytes){ pdfSave(bytes, 'three-deleted.pdf'); msg.textContent = 'خلص.'; });
          }
          var ang = +(document.getElementById('pdfAngle') || {}).value || 90;
          var target = idx.length ? idx : src.getPageIndices();
          target.forEach(function(i){ var p = src.getPage(i); p.setRotation(L.degrees((p.getRotation().angle + ang) % 360)); });
          return src.save().then(function(bytes){ pdfSave(bytes, 'three-rotated.pdf'); msg.textContent = 'خلص.'; });
        });
      });
    }
    if (pdfOp === 'images' || pdfOp === 'scan'){
      var imgs = (pdfOp === 'scan') ? scanShots.slice() : pdfFiles.filter(function(f){ return !f.type || f.type.indexOf('image') === 0; });
      if (!imgs.length){ throw new Error(pdfOp === 'scan' ? 'صوّر صفحة الأول.' : 'اختار صور.'); }
      return L.PDFDocument.create().then(function(out){
        return imgs.reduce(function(chain, f){
          return chain.then(function(){
            return f.arrayBuffer().then(function(buf){
              var emb = (f.type === 'image/png') ? out.embedPng(buf) : out.embedJpg(buf);
              return emb.then(function(img){
                var page = out.addPage([595.28, 841.89]);
                var pw = page.getWidth() - 40, ph = page.getHeight() - 40;
                var sc = Math.min(pw / img.width, ph / img.height);
                var w = img.width * sc, h = img.height * sc;
                page.drawImage(img, { x: (page.getWidth()-w)/2, y: (page.getHeight()-h)/2, width: w, height: h });
              });
            });
          });
        }, Promise.resolve()).then(function(){ return out.save(); });
      }).then(function(bytes){ pdfSave(bytes, 'three-scan.pdf'); msg.textContent = 'خلص.'; scanStop(); });
    }
  }).catch(function(e){ fail(e && e.message ? e.message : 'حصلت مشكلة. جرب تاني.'); });
}


/* ---------- السكان بالكاميرا (getUserMedia) ---------- */
var scanStream = null, scanShots = [];
function scanOpen(){
  var v = document.getElementById('scanVid');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
    var m = document.getElementById('pdfMsg'); if (m){ m.hidden = false; m.textContent = 'المتصفح ده مش بيدعم الكاميرا هنا. استخدم «صور ← PDF» واختار صور من الجهاز.'; }
    return;
  }
  navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }).then(function(st){
    scanStream = st;
    if (!v) return;
    v.srcObject = st; v.style.display = 'block'; v.play().catch(function(){});
    var bar = document.getElementById('scanBar'); if (bar) bar.style.display = 'grid';
  }).catch(function(){
    var m = document.getElementById('pdfMsg'); if (m){ m.hidden = false; m.textContent = 'مش قادر أفتح الكاميرا. اسمح بالكاميرا من إعدادات المتصفح أو استخدم «صور ← PDF».'; }
  });
}
function scanStop(){
  if (scanStream){ scanStream.getTracks().forEach(function(t){ t.stop(); }); scanStream = null; }
  var v = document.getElementById('scanVid'); if (v){ v.style.display = 'none'; v.srcObject = null; }
  var bar = document.getElementById('scanBar'); if (bar) bar.style.display = 'none';
}
function scanShot(){
  var v = document.getElementById('scanVid');
  if (!v || !v.videoWidth){ return; }
  var c = document.createElement('canvas');
  c.width = v.videoWidth; c.height = v.videoHeight;
  c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
  c.toBlob(function(blob){
    if (!blob) return;
    scanShots.push(new File([blob], 'scan-' + (scanShots.length + 1) + '.jpg', { type: 'image/jpeg' }));
    var box = document.getElementById('scanThumbs');
    if (box){
      var im = document.createElement('img');
      im.src = URL.createObjectURL(blob);
      im.className = 'scan-thumb';
      box.appendChild(im);
    }
    var n = document.getElementById('scanCount');
    if (n) n.textContent = 'صوّرت ' + tAr(scanShots.length) + ' صفحة. اضغط «اعمل الملف» تحت لما تخلص.';
  }, 'image/jpeg', 0.85);
}

/* ---------- شيت الطلبة والدخل ---------- */
function sheetKey(){ var a = curAcc(); return 'three_sheet_v1__' + (a ? a.id : 'guest'); }
function sheetLoad(){
  var d = null;
  try { d = JSON.parse(localStorage.getItem(sheetKey()) || 'null'); } catch(e){ d = null; }
  if (!d || typeof d !== 'object') d = {};
  if (!Array.isArray(d.groups)) d.groups = [];
  if (!Array.isArray(d.expenses)) d.expenses = [];
  d.groups.forEach(function(g){ if (!Array.isArray(g.students)) g.students = []; });
  return d;
}
function sheetSave(d){ try { localStorage.setItem(sheetKey(), JSON.stringify(d)); } catch(e){} }

function sheetRender(){
  var box = document.getElementById('sheetBody');
  if (!box) return;
  var d = sheetLoad();
  var expTotal = 0, colTotal = 0, dueTotal = 0, stTotal = 0;
  d.groups.forEach(function(g){
    var price = Number(g.price || 0);
    stTotal += g.students.length;
    g.students.forEach(function(s){ var p = Number(s.paid || 0); colTotal += p; dueTotal += Math.max(0, price - p); });
    expTotal += g.students.length * price;
  });
  var spend = d.expenses.reduce(function(a, e){ return a + Number(e.amount || 0); }, 0);
  var net = colTotal - spend;
  box.innerHTML =
    '<div class="scards">'
    + '<div class="scard"><span>طلبة</span><b>' + tAr(stTotal) + '</b></div>'
    + '<div class="scard"><span>المتوقع</span><b>' + tMoney(expTotal) + '</b></div>'
    + '<div class="scard"><span>اتحصّل</span><b>' + tMoney(colTotal) + '</b></div>'
    + '<div class="scard"><span>متبقي على الطلبة</span><b>' + tMoney(dueTotal) + '</b></div>'
    + '<div class="scard"><span>مصاريف</span><b>' + tMoney(spend) + '</b></div>'
    + '<div class="scard hl"><span>الصافي في إيدك</span><b>' + tMoney(net) + '</b></div>'
    + '</div>'
    + '<div class="sgroups">'
    + d.groups.map(function(g, gi){
      var gExp = g.students.length * Number(g.price || 0);
      var gCol = g.students.reduce(function(a, s){ return a + Number(s.paid || 0); }, 0);
      return '<div class="sgroup">'
        + '<div class="sghead"><div class="sgt"><b>' + tEsc(g.name) + '</b><span>' + tMoney(g.price) + ' للطالب · ' + tAr(g.students.length) + ' طالب · اتحصّل ' + tMoney(gCol) + ' من ' + tMoney(gExp) + '</span></div>'
        + '<button class="sdel" onclick="sheetDelGroup(' + gi + ')" aria-label="حذف المجموعة">✕</button></div>'
        + '<div class="srows">'
        + g.students.map(function(s, si){
          return '<div class="srow">'
            + '<input class="sname" value="' + tEsc(s.name) + '" placeholder="اسم الطالب" onchange="sheetEdit(' + gi + ',' + si + ',\'name\',this.value)">'
            + '<input class="sphone" value="' + tEsc(s.phone || '') + '" placeholder="الموبايل" inputmode="tel" onchange="sheetEdit(' + gi + ',' + si + ',\'phone\',this.value)">'
            + '<input class="spaid" type="number" min="0" step="1" value="' + Number(s.paid || 0) + '" onchange="sheetEdit(' + gi + ',' + si + ',\'paid\',this.value)">'
            + '<button class="sdel" onclick="sheetDelStudent(' + gi + ',' + si + ')" aria-label="حذف الطالب">✕</button>'
            + '</div>';
        }).join('')
        + '</div>'
        + '<div class="sadd"><input id="sn' + gi + '" placeholder="اسم الطالب الجديد"><input id="sp' + gi + '" placeholder="الموبايل"><button onclick="sheetAddStudent(' + gi + ')">ضيف</button></div>'
        + '</div>';
    }).join('')
    + '</div>'
    + '<div class="sgroup"><div class="sghead"><div class="sgt"><b>مجموعة جديدة</b><span>الاسم وسعر الطالب</span></div></div>'
    + '<div class="sadd"><input id="gName" placeholder="اسم المجموعة"><input id="gPrice" type="number" min="0" step="1" placeholder="سعر الطالب"><button onclick="sheetAddGroup()">ضيف مجموعة</button></div></div>'
    + '<div class="sgroup"><div class="sghead"><div class="sgt"><b>مصاريف</b><span>أي حاجة بتدفعها: مواصلات، طباعة، قاعة…</span></div></div>'
    + d.expenses.map(function(e, ei){
        return '<div class="srow"><input class="sname" value="' + tEsc(e.label) + '" onchange="sheetEditExp(' + ei + ',\'label\',this.value)">'
          + '<input class="spaid" type="number" min="0" step="1" value="' + Number(e.amount || 0) + '" onchange="sheetEditExp(' + ei + ',\'amount\',this.value)">'
          + '<button class="sdel" onclick="sheetDelExp(' + ei + ')" aria-label="حذف">✕</button></div>';
      }).join('')
    + '<div class="sadd"><input id="eLabel" placeholder="البند"><input id="eAmount" type="number" min="0" step="1" placeholder="المبلغ"><button onclick="sheetAddExp()">ضيف</button></div></div>'
    + '<div class="sheetfoot">'
    + '<button class="cta ghost" onclick="sheetCsv()">نزّل الشيت CSV</button>'
    + '<button class="cta ghost" onclick="sheetBackup()">نسخة احتياطية (JSON)</button>'
    + '<label class="cta ghost" style="display:flex;align-items:center;justify-content:center;cursor:pointer">رجّع نسخة احتياطية<input type="file" accept="application/json,.json" style="display:none" onchange="sheetRestore(this)"></label>'
    + '</div>';
}
function sheetAddGroup(){
  var n = (document.getElementById('gName').value || '').trim();
  var p = Number(document.getElementById('gPrice').value || 0);
  if (!n){ alert('اكتب اسم المجموعة'); return; }
  var d = sheetLoad();
  d.groups.push({ id: tId(), name: n, price: p, students: [] });
  sheetSave(d); sheetRender();
}
function sheetDelGroup(gi){
  var d = sheetLoad();
  if (!d.groups[gi]) return;
  if (!confirm('تحذف مجموعة «' + d.groups[gi].name + '» وكل طلبتها؟')) return;
  d.groups.splice(gi, 1); sheetSave(d); sheetRender();
}
function sheetAddStudent(gi){
  var d = sheetLoad(), g = d.groups[gi]; if (!g) return;
  var n = (document.getElementById('sn' + gi).value || '').trim();
  var ph = (document.getElementById('sp' + gi).value || '').trim();
  if (!n){ alert('اكتب اسم الطالب'); return; }
  g.students.push({ id: tId(), name: n, phone: ph, paid: 0 });
  sheetSave(d); sheetRender();
}
function sheetDelStudent(gi, si){
  var d = sheetLoad(), g = d.groups[gi]; if (!g || !g.students[si]) return;
  g.students.splice(si, 1); sheetSave(d); sheetRender();
}
function sheetEdit(gi, si, field, val){
  var d = sheetLoad(), g = d.groups[gi]; if (!g || !g.students[si]) return;
  g.students[si][field] = (field === 'paid') ? Number(val || 0) : val;
  sheetSave(d); sheetRender();
}
function sheetAddExp(){
  var l = (document.getElementById('eLabel').value || '').trim();
  var a = Number(document.getElementById('eAmount').value || 0);
  if (!l){ alert('اكتب اسم البند'); return; }
  var d = sheetLoad(); d.expenses.push({ id: tId(), label: l, amount: a });
  sheetSave(d); sheetRender();
}
function sheetEditExp(ei, field, val){
  var d = sheetLoad(); if (!d.expenses[ei]) return;
  d.expenses[ei][field] = (field === 'amount') ? Number(val || 0) : val;
  sheetSave(d); sheetRender();
}
function sheetDelExp(ei){
  var d = sheetLoad(); d.expenses.splice(ei, 1); sheetSave(d); sheetRender();
}
function tDownload(name, text, type){
  var blob = new Blob(['\ufeff' + text], {type: type || 'text/plain;charset=utf-8'});
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
}
function sheetCsv(){
  var d = sheetLoad(), rows = [['المجموعة','سعر الطالب','الطالب','الموبايل','اتدفع']];
  d.groups.forEach(function(g){ g.students.forEach(function(s){ rows.push([g.name, g.price, s.name, s.phone || '', s.paid || 0]); }); });
  rows.push([]); rows.push(['المصاريف','','','','']);
  d.expenses.forEach(function(e){ rows.push([e.label, e.amount, '', '', '']); });
  tDownload('three-sheet.csv', rows.map(function(r){ return r.map(function(c){ return '"' + String(c).replace(/"/g,'""') + '"'; }).join(','); }).join('\n'), 'text/csv;charset=utf-8');
}
function sheetBackup(){
  var d = sheetLoad();
  d.savedAt = new Date().toISOString();
  tDownload('three-sheet-backup.json', JSON.stringify(d, null, 1), 'application/json');
}
function sheetRestore(inp){
  var f = (inp.files || [])[0]; if (!f) return;
  var r = new FileReader();
  r.onload = function(){
    try {
      var d = JSON.parse(r.result);
      if (!d || !Array.isArray(d.groups)) throw new Error('bad');
      if (!confirm('ده هيستبدل الشيت اللي على الجهاز. تكمل؟')) return;
      d.groups.forEach(function(g){ if (!Array.isArray(g.students)) g.students = []; });
      if (!Array.isArray(d.expenses)) d.expenses = [];
      sheetSave(d); sheetRender();
    } catch(e){ alert('الملف مش نسخة شيت صح.'); }
  };
  r.readAsText(f);
}
