// جيم مصطفى — المحرك بيتحمّل من فولدر الدرايف "جيم مصطفى — ملفات التطبيق" (أحدث نسخة من كل ملف)
var FOLDER='PUT_DRIVE_FOLDER_ID'; // القيمة الحقيقية موجودة في مشروع Apps Script نفسه
var SHEET_ID='PUT_SHEET_ID'; // القيمة الحقيقية موجودة في مشروع Apps Script نفسه
function _fid(name){
  var c=CacheService.getScriptCache(), k='fid_'+name, v=c.get(k); if(v) return v;
  var it=DriveApp.getFolderById(FOLDER).getFilesByName(name), best=null;
  while(it.hasNext()){ var f=it.next(); if(f.isTrashed()) continue; if(!best||f.getDateCreated()>best.getDateCreated()) best=f; }
  if(!best) throw new Error('الملف مش موجود: '+name);
  c.put(k,best.getId(),300); return best.getId();
}
function _src(name){ return DriveApp.getFileById(_fid(name)).getBlob().getDataAsString('UTF-8'); }
(0, eval)(_src('server.js'));
_ss = function(){ return SpreadsheetApp.openById(SHEET_ID); };

function install(){ var s=_install(); Logger.log('تمام — قناة التنبيهات: '+s.ntfy_topic); }
function doGet(e){ return _doGet(e, function(){ return _src('app.html').replace('/*FIGJS*/', _src('fig.js')).replace('/*VIEW3D*/', _src('view3d.js')); }); }
function doPost(e){ return _doPost(e); }
// بيجهّز المفتاح السري ويطبعه
function showKey(){ clearCache(); Logger.log('KEY='+_ensureKey()); }
function api(fn, args){ return _api(fn, args); }
function tick(){ _tick(); }
// شغّلها بعد أي تحديث علشان التطبيق ياخد الملفات الجديدة فورًا
function clearCache(){ CacheService.getScriptCache().removeAll(['fid_server.js','fid_app.html','fid_fig.js','fid_view3d.js']); }
function selfTest(){ clearCache(); var h=doGet({}).getContent(); Logger.log('html '+h.length+' | 3d '+(h.indexOf('var V3')>0)+' | finish '+(h.indexOf('finishTr')>0)); }
function _scopes(){ SpreadsheetApp.openById(SHEET_ID); DriveApp.getFileById(''); UrlFetchApp.fetch(''); ScriptApp.getProjectTriggers(); }
