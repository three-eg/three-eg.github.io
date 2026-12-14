# كيف ننشر على GitHub (بدون git push)

`git push` مش شغال هنا: `tools vault write-file` بيرجّع مسار بس الملف مش بيتكتب،
وواجهة رفع الملفات في GitHub بتضيف بادئة رقم للاسم وترفض أي ملف كبير (HTTP 400).

الطريق الشغال: **محرر GitHub نفسه** من المتصفح (cloud browser، config-c مسجل دخول).

1. `tools cloud_browser_scheduler acquire --config config-c --url "https://github.com/thespacetimeeg/spacetime/edit/main/<file>"`
2. `read-page --json` واستخرج الـref من `textbox "Editing <name> file contents"`.
3. `form-input --ref <ref> --value-file /downloads/gh-pages/<file>` — **الحد ٢٦٢١٤٥ بايت**، فأي ملف أكبر لازم يتقسّم.
4. `button "Commit changes..."` → `textbox "Commit message"` → `button "Commit changes"` الأخير في الـdialog.
5. اتأكد من ظهور `link "Commit xxxxxxx"` في الصفحة.
6. ملفات جديدة: نفس الخطوات بس من `https://github.com/thespacetimeeg/spacetime/new/main?filename=<name>`.

## حجم الملفات
- `spacetime.html` لازم يفضل صغير: الصور بتتولد في `assets-a.js` … `assets-d.js` (base64) عبر سكربت التقسيم،
  والصفحة بتقراها من `window.IMG` (المفاتيح k0..k12) قبل السكربت الرئيسي.
- `build_all.py` بيعمل embed للصور بمقاسات: أغلفة ٣٠٠px/٧٤، خرائط ٨٢٠px/٦٦.
- أي تعديل على الخرائط أو الأغلفة = إعادة بناء + إعادة تقسيم assets + رفع الملفات المتغيرة.

## ملاحظة عن git المحلي
آخر كوميت محلي (febe8a1) مش مطابق للريموت (bfbb03e) لأن النشر اتعمل من المحرر.
قبل أي `git` شغل: `git fetch origin && git reset --hard origin/main`.
