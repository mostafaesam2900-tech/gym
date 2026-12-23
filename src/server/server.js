// ===== Mostafa Health — السيرفر (Apps Script، بيتقرا من فولدر الدرايف) =====
var TZ='Africa/Cairo';
var S={ING:'الخامات', MEAL:'الوجبات', ALT:'البدايل', DAYS:'أيام التمرين', EX:'التمارين', WLOG:'سجل التمرين', BW:'سجل الوزن', SET:'الإعدادات'};
function _ss(){ return SpreadsheetApp.getActiveSpreadsheet(); }
function _sh(n){ return _ss().getSheetByName(n); }
// الصفوف بأسماء الأعمدة، فترتيب الأعمدة في الشيت مش بيفرق
function _tbl(n){ var sh=_sh(n); if(!sh||sh.getLastRow()<2) return []; var v=sh.getRange(1,1,sh.getLastRow(),sh.getLastColumn()).getValues(), h=v.shift(); return v.map(function(r,i){ var o={_i:i}; h.forEach(function(k,j){ o[String(k).trim()]=r[j]; }); o._e=r.join('')===''; return o; }).filter(function(o){ return !o._e; }); }
function _num(v){ var x=parseFloat(v); return isNaN(x)?0:x; }
function _date(v){ if(!v) return null; var d=v instanceof Date? v : new Date(v); return isNaN(d.getTime())? null : d; }
function _fd(d,f){ return Utilities.formatDate(d,TZ,f||'yyyy-MM-dd'); }
function _settings(){ var o={}; _tbl(S.SET).forEach(function(r){ o[r['المفتاح']]=r['القيمة']; }); return o; }
function _setSetting(k,v){ var sh=_sh(S.SET), row=_tbl(S.SET).filter(function(r){ return r['المفتاح']===k; })[0]; if(row) sh.getRange(row._i+2,2).setValue(v); else sh.appendRow([k,v,'']); }
function _tzOffset(){ var z=Utilities.formatDate(new Date(),TZ,'XXX'); return z==='Z'?'+00:00':z; }

// ---------- قراءة ----------
function _boot2(){
  var st=_settings(), b={now:Date.now()};
  b.st={phase:_num(st.phase)||1, phase_start:st.phase_start instanceof Date? _fd(st.phase_start) : String(st.phase_start||''), pull_target:_num(st.pull_target)||5, dip_target:_num(st.dip_target)||8, cycle:String(st.cycle||''), tubes:String(st.tubes||'')};
  try{ b.st.sheet_url=_ss().getUrl(); }catch(e){}
  b.ing=_tbl(S.ING).map(function(r){ return {id:r['id'],name:r['الخامة'],unit:r['الوحدة'],kcal:_num(r['سعرات']),p:_num(r['بروتين']),c:_num(r['كارب']),f:_num(r['دهون'])}; });
  b.meals=[]; b.items=[]; var seen={};
  _tbl(S.MEAL).forEach(function(r){ var id=r['id الوجبة']; if(!seen[id]){ seen[id]=1; b.meals.push({id:id,name:r['اسم الوجبة'],order:_num(r['الترتيب']),timing:r['التوقيت']}); } b.items.push({meal:id,dt:r['نوع اليوم'],key:r['id البند'],ing:r['id الخامة'],qty:_num(r['الكمية'])}); });
  b.alts=_tbl(S.ALT).map(function(r){ return {key:r['id البند'],alt:r['رقم البديل'],name:r['اسم البديل'],ing:r['id الخامة'],qty:_num(r['الكمية'])}; });
  b.days=_tbl(S.DAYS).map(function(r){ var w=r['رقم اليوم (الأحد=0)']; return {id:r['id اليوم'],ord:_num(r['الترتيب'])||(_num(w)+1)%7+1,title:r['العنوان'],desc:r['الوصف'],warm:r['التسخين']}; });
  b.ex=_tbl(S.EX).map(function(r){ return {day:r['id اليوم'],order:_num(r['الترتيب']),id:r['id التمرين'],name:r['التمرين'],muscle:r['العضلة'],sets:_num(r['مجموعات']),rmin:_num(r['تكرار من']),rmax:_num(r['تكرار لحد']),rest:String(r['راحة (دقيقة)']),type:r['النوع'],inc:_num(r['زيادة الحمل (كجم)']),pose:r['الرسمة'],cues:String(r['نقاط التكنيك']).split('|').map(function(x){ return x.trim(); }).filter(String),bad:r['غلط شائع']}; });
  b.wlog=_tbl(S.WLOG).slice(-4000).map(function(r){ var d=_date(r['التاريخ والوقت']); return d? {id:String(r['id']),ts:d.getTime(),day:r['id اليوم'],ex:r['id التمرين'],type:r['نوع المجموعة'],w:_num(r['الوزن (كجم)']),r:_num(r['العدّات / الثواني'])} : null; }).filter(Boolean);
  b.bw=_tbl(S.BW).map(function(r){ var d=_date(r['التاريخ']); return d? {date:_fd(d),w:_num(r['الوزن (كجم)'])} : null; }).filter(Boolean);
  return b;
}
// ---------- مزامنة: كل تسجيل له رقم ثابت، فمستحيل يتكرر ----------
var TUBE=['أصفر','أخضر','أحمر','أزرق','أسود'], MINI=['أخضر','أزرق','أصفر','أحمر','أسود'];
function _band(type,w){ type=String(type); if(type.indexOf('حبل')===0) return TUBE.filter(function(c,i){ return w>>i&1; }).join(' + '); if(type.indexOf('أستك')===0) return MINI[w-1]||''; return ''; }
var SET_TYPES=['عمل','فردي','سلبي','مساعدة','اختبار'];
function _sync(a){
  var ops=(a.ops||[]).slice(0,300), sh=_sh(S.WLOG), bad=[], add=[], del={}, have={}, names={}, kind={}, now=Date.now();
  _tbl(S.WLOG).forEach(function(r){ have[String(r['id'])]=1; });
  _tbl(S.EX).forEach(function(r){ var k=r['id اليوم']+'|'+r['id التمرين']; names[k]=r['التمرين']; kind[k]=r['النوع']; });
  ops.forEach(function(o){
    if(o.op==='set'){
      var ok=/^s[\w-]{6,40}$/.test(o.id||'') && names[o.day+'|'+o.ex] && SET_TYPES.indexOf(o.type)>=0 && o.w>=0 && o.w<=500 && o.r>0 && o.r<=1000 && o.ts>1.6e12 && o.ts<now+86400000;
      if(!ok){ bad.push(o.id||'?'); return; }
      if(have[o.id]) return; have[o.id]=1;
      add.push([o.id,new Date(o.ts),o.day,o.ex,names[o.day+'|'+o.ex],_num(o.n),o.type,_num(o.w),_num(o.r),_band(kind[o.day+'|'+o.ex],_num(o.w))]);
    } else if(o.op==='del'){
      var k=add.length; add=add.filter(function(r){ return r[0]!==o.id; }); if(add.length===k) del[String(o.id)]=1;
    } else if(o.op==='weight' && /^\d{4}-\d\d-\d\d$/.test(o.date||'') && o.w>=20 && o.w<=300){
      var bs=_sh(S.BW), done=false; _tbl(S.BW).forEach(function(r){ var i=r._i, d=_date(r['التاريخ']); if(d && _fd(d)===o.date){ bs.getRange(i+2,2).setValue(_num(o.w)); done=true; } });
      if(!done) bs.appendRow([new Date(o.date+'T08:00:00'+_tzOffset()), _num(o.w)]);
    } else if(o.op==='setting' && (o.k==='phase'&&(+o.v===1||+o.v===2) || o.k==='phase_start'&&/^\d{4}-\d\d-\d\d$/.test(o.v||'') || o.k==='cycle'&&/^[\w-]{1,20}\|\d{12,14}$/.test(o.v||''))){ _setSetting(o.k, o.k==='phase'? +o.v : o.v);
    } else bad.push(o.id||o.op||'?');
  });
  if(Object.keys(del).length){ var rows=sh.getLastRow()>1? sh.getRange(2,1,sh.getLastRow()-1,1).getValues() : []; for(var i=rows.length-1;i>=0;i--) if(del[String(rows[i][0])]) sh.deleteRow(i+2); }
  if(add.length) sh.getRange(sh.getLastRow()+1,1,add.length,add[0].length).setValues(add);
  return {done:ops.length, bad:bad};
}

// ---------- API ----------
function _api(fn,argsJson){
  var lock=LockService.getScriptLock();
  try{ lock.waitLock(20000); }catch(e){ return JSON.stringify({ok:false,error:'busy'}); }
  try{ var a=argsJson? JSON.parse(argsJson) : {}, out;
    if(fn==='boot2') out=_boot2(); else if(fn==='sync') out=_sync(a); else throw new Error('unknown fn '+fn);
    return JSON.stringify({ok:true,data:out});
  }catch(e){ return JSON.stringify({ok:false,error:String(e&&e.message||e)}); }
  finally{ lock.releaseLock(); }
}
function _ensureKey(){ var st=_settings(); if(st.api_key) return String(st.api_key); var k=(Utilities.getUuid()+Utilities.getUuid()).replace(/-/g,'').slice(0,40); _setSetting('api_key',k); return k; }
function _json(o){ return ContentService.createTextOutput(typeof o==='string'?o:JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function _doPost(e){ var b={}; try{ b=JSON.parse(e.postData.contents); }catch(x){ return _json({ok:false,error:'bad request'}); } var key=String(_settings().api_key||''); if(!key||b.k!==key) return _json({ok:false,error:'unauthorized'}); return _json(_api(b.fn,JSON.stringify(b.args||{}))); }
function _doGet(){ return HtmlService.createHtmlOutput('<div dir="rtl" style="font-family:sans-serif;padding:40px;text-align:center"><a href="https://mostafaesam2900-tech.github.io/gym/">افتح Mostafa Health</a></div>').setTitle('Mostafa Health'); }
function _install(){ _ensureKey(); return _settings(); }
function _tick(){}
