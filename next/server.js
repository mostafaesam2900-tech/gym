// ===== Gym & Food app — server (Apps Script, loaded from Drive) =====
var TZ = 'Africa/Cairo';
var S = {ING:'الخامات', MEAL:'الوجبات', ALT:'البدايل', DT:'أنواع الأيام', DAYS:'أيام التمرين', EX:'التمارين',
  FLOG:'سجل الأكل', WLOG:'سجل التمرين', BW:'سجل الوزن', SET:'الإعدادات', NOT:'التنبيهات'};
var HEAD = {};
HEAD[S.ING]  = ['id','الخامة','الوحدة','سعرات','بروتين','كارب','دهون','السعر','السعر لكل','نسبة الصافي','داخل الميزانية','ملاحظة'];
HEAD[S.MEAL] = ['id الوجبة','اسم الوجبة','الترتيب','التوقيت','نوع اليوم','id البند','id الخامة','الكمية'];
HEAD[S.ALT]  = ['id البند','رقم البديل','اسم البديل','id الخامة','الكمية'];
HEAD[S.DT]   = ['نوع اليوم','أيام في الشهر','اللون'];
HEAD[S.DAYS] = ['id اليوم','اليوم','رقم اليوم (الأحد=0)','العنوان','الوصف','التسخين','اللون'];
HEAD[S.EX]   = ['id اليوم','الترتيب','id التمرين','التمرين','English','العضلة','مجموعات','تكرار من','تكرار لحد','راحة (دقيقة)','عدّات في الخزان','النوع','زيادة الحمل (كجم)','الرسمة','نقاط التكنيك','غلط شائع'];
HEAD[S.FLOG] = ['id','التاريخ والوقت','id الوجبة','الوجبة','نوع اليوم','التفاصيل','سعرات','بروتين','كارب','دهون','التكلفة','تكلفة داخل الميزانية'];
HEAD[S.WLOG] = ['id','التاريخ والوقت','id اليوم','id التمرين','التمرين','رقم المجموعة','نوع المجموعة','الوزن (كجم)','العدّات / الثواني','ملاحظة'];
HEAD[S.BW]   = ['التاريخ','الوزن (كجم)'];
HEAD[S.SET]  = ['المفتاح','القيمة','الشرح'];
HEAD[S.NOT]  = ['id','الموعد','النوع','العنوان','الرسالة','الحالة'];

// ---------- seed data ----------
var SEED_ING = [
 ['egg','بيض','حبة',72,6.3,0.4,4.8,4.65,'حبة',1,'نعم','القيم للبيضة الواحدة'],
 ['foul','فول ناشف','جم',341,26,58,1.5,60,'كجم',1,'نعم',''],
 ['tahini','طحينة','جم',595,17,21,54,178,'كجم',1,'نعم',''],
 ['oliveoil','زيت زيتون','جم',884,0,0,100,0,'كجم',1,'لا','خارج ميزانية الخامات الأساسية'],
 ['salad','سلطة / خضار طازة','جم',20,1,4,0.2,0,'كجم',1,'لا','براحتك'],
 ['oats','شوفان','جم',389,16.9,66,6.9,70,'كجم',1,'نعم',''],
 ['milk','لبن كامل الدسم','مل',61,3.2,4.8,3.3,37.8,'لتر',1,'نعم',''],
 ['dates','تمر','جم',282,2.5,75,0.4,50,'كجم',1,'نعم',''],
 ['peanut','سوداني','جم',567,25.8,16,49,100,'كجم',1,'نعم',''],
 ['honey','عسل','جم',304,0.3,82,0,250,'كجم',1,'نعم',''],
 ['rice','رز','جم',360,6.6,80,0.6,35.4,'كجم',1,'نعم','الوزن ناشف'],
 ['vegc','خضار مطبوخ','جم',35,2,7,0.3,0,'كجم',1,'لا','براحتك'],
 ['cookfat','زيت / زبدة للطبخ','جم',884,0,0,100,0,'كجم',1,'لا',''],
 ['chicken','فراخ (الوزن صافي)','جم',180,20.5,0,11,82.5,'كجم',0.68,'نعم','السعر = سعر الكيلو بالعضم · الصافي 68%'],
 ['fish','سمك بلطي (الوزن صافي)','جم',96,20,0,1.7,91.4,'كجم',0.49,'نعم','السعر = سعر الكيلو كامل · الصافي 49%'],
 ['mince','لحمة مفرومة','جم',250,18,0,20,400,'كجم',1,'نعم',''],
 ['lentil','عدس ناشف','جم',352,24.6,63,1.1,68.75,'كجم',1,'نعم',''],
 ['potato','بطاطس','جم',77,2,17,0.1,26.8,'كجم',1,'نعم',''],
 ['qareesh','جبنة قريش','جم',98,14,3,3,98.7,'كجم',1,'نعم',''],
 ['sweetpot','بطاطا','جم',86,1.6,20,0.1,18.75,'كجم',1,'نعم',''],
 ['tuna','تونة (علبة 140 جم)','حبة',230,25,0,14,30,'حبة',1,'نعم','القيم للعلبة'],
 ['halawa','حلاوة طحينية','جم',500,12,58,27,150,'كجم',1,'نعم',''],
 ['jam','مربى','جم',250,0.4,65,0.1,66.7,'كجم',1,'نعم',''],
 ['mozz','موتزاريلا','جم',300,22,2.2,22,0,'كجم',1,'لا','بديل'],
 ['sesame','سمسم','جم',573,17.7,23,49.7,0,'كجم',1,'لا','بديل'],
 ['raisin','زبيب','جم',299,3.1,79,0.5,0,'كجم',1,'لا','بديل'],
 ['cerelac','سيريلاك','جم',400,10,75,7,0,'كجم',1,'لا','بديل'],
 ['corn','ذرة','جم',86,3.3,19,1.4,0,'كجم',1,'لا','بديل']
];
var MI = {M1:['الفطار',1,'أول وجبة بعد الصحيان'],M2:['الشوفان',2,'قبل التمرين بساعة ونص لساعتين'],M3:['الغدا',3,'بعد التمرين خلال ساعة لساعتين'],M4:['البطاطس + بروتين',4,'بعد الغدا بـ 3–4 ساعات'],M5:['قبل النوم',5,'آخر وجبة في اليوم']};
function mrow(m,dt,key,ing,q){ return [m,MI[m][0],MI[m][1],MI[m][2],dt,key,ing,q]; }
var SEED_MEAL = [
 mrow('M1','الكل','M1-egg','egg',3), mrow('M1','الكل','M1-foul','foul',75), mrow('M1','الكل','M1-tah','tahini',15), mrow('M1','الكل','M1-sal','salad',150), mrow('M1','الكل','M1-oil','oliveoil',5),
 mrow('M2','الكل','M2-oat','oats',100), mrow('M2','الكل','M2-milk','milk',300), mrow('M2','الكل','M2-date','dates',50), mrow('M2','الكل','M2-pea','peanut',30), mrow('M2','الكل','M2-hon','honey',10),
 mrow('M3','فراخ','M3-rice','rice',220), mrow('M3','سمك','M3-rice','rice',220), mrow('M3','مفروم','M3-rice','rice',220), mrow('M3','عدس','M3-rice','rice',200),
 mrow('M3','الكل','M3-veg','vegc',200), mrow('M3','الكل','M3-fat','cookfat',15),
 mrow('M3','فراخ','M3-pro','chicken',170), mrow('M3','سمك','M3-pro','fish',220), mrow('M3','مفروم','M3-pro','mince',100), mrow('M3','عدس','M3-pro','lentil',100),
 mrow('M4','فراخ','M4F-pot','potato',400), mrow('M4','فراخ','M4F-q','qareesh',120), mrow('M4','فراخ','M4F-sal','salad',150),
 mrow('M4','سمك','M4S-len','lentil',80), mrow('M4','سمك','M4S-pot','potato',300),
 mrow('M4','مفروم','M4M-pot','sweetpot',400), mrow('M4','مفروم','M4M-egg','egg',2), mrow('M4','مفروم','M4M-q','qareesh',80),
 mrow('M4','عدس','M4L-pot','potato',300), mrow('M4','عدس','M4L-tuna','tuna',1),
 mrow('M5','الكل','M5-hal','halawa',40), mrow('M5','الكل','M5-jam','jam',30), mrow('M5','الكل','M5-q','qareesh',50)
];
var SEED_ALT = [
 ['M1-egg',1,'150 جم قريش','qareesh',150], ['M1-egg',2,'2 بيضة + 60 جم موتزاريلا','egg',2], ['M1-egg',2,'2 بيضة + 60 جم موتزاريلا','mozz',60],
 ['M1-foul',1,'75 جم عدس (شوربة)','lentil',75],
 ['M1-tah',1,'15 جم سمسم','sesame',15], ['M1-tah',2,'20 جم سوداني','peanut',20],
 ['M2-oat',1,'70 شوفان + 30 سيريلاك','oats',70], ['M2-oat',1,'70 شوفان + 30 سيريلاك','cerelac',30],
 ['M2-date',1,'50 جم زبيب','raisin',50],
 ['M2-pea',1,'25 جم طحينة','tahini',25], ['M2-pea',2,'30 جم سمسم','sesame',30],
 ['M2-hon',1,'معلقة مربى','jam',15],
 ['M4F-pot',1,'400 جم بطاطا','sweetpot',400], ['M4F-pot',2,'كوز ذرة كبير','corn',250],
 ['M4S-pot',1,'300 جم بطاطا','sweetpot',300], ['M4S-pot',2,'كوز ذرة كبير','corn',250],
 ['M4L-pot',1,'300 جم بطاطا','sweetpot',300], ['M4L-pot',2,'كوز ذرة كبير','corn',250],
 ['M4M-pot',1,'400 جم بطاطس','potato',400], ['M4M-pot',2,'كوز ذرة كبير','corn',250],
 ['M4F-q',1,'2 بيضة','egg',2], ['M4F-q',2,'60 جم موتزاريلا','mozz',60],
 ['M4M-q',1,'2 بيضة','egg',2], ['M4M-q',2,'60 جم موتزاريلا','mozz',60],
 ['M5-hal',1,'30 جم طحينة + 2 تمرة','tahini',30], ['M5-hal',1,'30 جم طحينة + 2 تمرة','dates',20],
 ['M5-q',1,'كوباية لبن 250 مل','milk',250],
 ['M5-jam',1,'معلقة عسل','honey',15], ['M5-jam',2,'حفنة زبيب','raisin',30]
];
var SEED_DT = [['فراخ',17,'#1f7a4d'],['سمك',4,'#2160a8'],['مفروم',4,'#8a3a1c'],['عدس',5,'#7a5a10']];
var SEED_DAYS = [
 ['upperA','السبت',6,'علوي A','قوة — صدر · ظهر · أكتاف · دراع','upper','#ff6b2c'],
 ['lowerA','الأحد',0,'سفلي A','فخذ أمامية · مؤخرة · سمانة · ترابيس · بطن · رقبة','lower','#19c6a6'],
 ['rest1','الإثنين',1,'راحة','مشي 30–45 دقيقة + موبيلتي','rest','#5b6573'],
 ['upperB','الثلاثاء',2,'علوي B','أحجام — صدر عالي · ظهر · كتف خلفي · دراع','upper','#3d8bff'],
 ['lowerB','الأربعاء',3,'سفلي B','خلفية · مؤخرة · سمانة · بطن · رقبة','lower','#a66bff'],
 ['arms','الخميس',4,'دراع + رقبة','أولوية الدراع — باي · تراي · كتف · ترابيس · ساعد','arms','#ff3d6e'],
 ['rest2','الجمعة',5,'راحة','مشي 30–45 دقيقة + موبيلتي','rest','#5b6573']
];
function ex(d,o,id,ar,en,m,s,r1,r2,rest,rir,type,inc,pose,cues,bad){ return [d,o,id,ar,en,m,s,r1,r2,rest,rir,type,inc,pose,cues.join(' | '),bad]; }
var SEED_EX = [
 ex('upperA',1,'pullup','عقلة — مقابض محايدة','Neutral-grip Pull-up','ظهر عريض + باي',4,6,10,'2–3','1–2','تدرّج عقلة',0,'pullup',['ابدأ من تعليق كامل واسحب لوحي الكتف لتحت','اسحب الكوع ناحية جنبك لحد ما الدقن تعدّي العقلة','انزل في 2–3 ثواني لحد ما الدراع يتفرد'],'المرجحة ونص العدّة'),
 ex('upperA',2,'dbbench','ضغط صدر دمبل — مستوي','Flat DB Bench Press','صدر + تراي + كتف أمامي',4,6,10,'2–3','1–2','عادي',1.25,'dbbench',['لوحي الكتف مضمومين ولتحت','الكوع حوالي 45° من الجسم','انزل لحد ما الدمبل جنب الصدر'],'فتح الكوع 90° أو خبط الدمبلين فوق'),
 ex('upperA',3,'bbrow','سحب بار منحني','Barbell Bent-over Row','ظهر سميك + كتف خلفي',3,8,12,'2','1–2','عادي',2.5,'bbrow',['انحني من الحوض ~45° والركبة مثنية بسيط','الضهر مفرود والصدر لفوق','اسحب البار للسرّة واعصر ثانية'],'تقويس الضهر أو رفع الجذع مع كل عدّة'),
 ex('upperA',4,'ohp','ضغط كتف دمبل — جالس','Seated DB Shoulder Press','كتف أمامي وجانبي + تراي',3,8,12,'2','1–2','عادي',1.25,'ohp',['الدكة شبه عمودية والضهر لازق','الدمبل يبدأ في مستوى الودن','ادفع لفوق من غير قفل عنيف'],'تقويس أسفل الضهر'),
 ex('upperA',5,'dipchest','متوازي صدر','Chest Dips','صدر سفلي + تراي',3,6,10,'2','1–2','تدرّج متوازي',0,'dipchest',['ميّل الجذع لقدام ~30°','انزل لحد ما الكتف في مستوى الكوع','ادفع والكتف مثبت لتحت'],'النزول أعمق من اللازم مع ألم في مقدمة الكتف'),
 ex('upperA',6,'lateral','رفرفة جانبي دمبل','DB Lateral Raise','كتف جانبي',4,12,20,'1–1.5','0–1','عادي',1.25,'lateral',['ميل بسيط لقدام والكوع مثني بسيط','ارفع لمستوى الكتف والكوع هو اللي بيقود','انزل في 2–3 ثواني'],'وزن تقيل ومرجحة'),
 ex('upperA',7,'bbcurl','باي بار','Barbell Curl','باي',3,8,12,'1.5–2','1','عادي',2.5,'bbcurl',['الكوع ثابت جنب الجسم','اعصر ثانية فوق','انزل في 3 ثواني لحد الفرد الكامل'],'هز الجسم لورا أو تقديم الكوع'),
 ex('upperA',8,'ohext','تراي فوق الراس — دمبل','Overhead DB Extension','تراي (الرأس الطويلة)',3,10,15,'1.5','1','عادي',1.25,'ohext',['امسك الدمبل بالإيدين من الطرف','الكوعين لفوق وقريبين من الراس','انزل لأقصى مط وافرد كامل'],'فتح الكوعين أو تقويس الضهر'),

 ex('lowerA',1,'bulgarian','سبليت سكوات بلغاري','Bulgarian Split Squat','فخذ أمامية + مؤخرة',4,8,12,'2','1–2','لكل رجل',1.25,'bulgarian',['وش القدم الخلفية على الدكة','نزّل الركبة الخلفية لحد ما الفخذ الأمامي موازي','ادفع من كعب القدم الأمامية'],'القدم الأمامية قريبة أوي من الدكة'),
 ex('lowerA',2,'goblet','جوبلت سكوات دمبل','Goblet Squat','فخذ أمامية + مؤخرة',3,10,15,'2','1–2','عادي',2.5,'goblet',['الدمبل لازق في صدرك','القدمين بعرض الكتف والأصابع لبرة شوية','انزل تحت الموازي والضهر مفرود'],'الركبة تدخل لجوه أو الكعب يترفع'),
 ex('lowerA',3,'stepup','صعود على الدكة','DB Step-up','فخذ أمامية + مؤخرة',3,10,12,'1.5–2','1–2','لكل رجل',1.25,'stepup',['القدم كلها على الدكة والدكة ثابتة','اطلع بقوة الرجل اللي فوق','انزل ببطء'],'الزق من الرجل اللي على الأرض'),
 ex('lowerA',4,'slrdl','روماني رجل واحدة','Single-leg DB RDL','خلفية + مؤخرة',3,10,12,'1.5','1–2','لكل رجل',1.25,'slrdl',['الركبة الأساسية مثنية بسيط وثابتة','الجذع والرجل الخلفية خط واحد','اطلع بعصر المؤخرة'],'لف الحوض أو تقويس الضهر'),
 ex('lowerA',5,'sliderlc','ليج كيرل بالفوطة','Towel Slider Leg Curl','خلفية',3,8,12,'1.5','1–2','وزن الجسم',0,'sliderlc',['نايم على ضهرك والكعب على فوطة على أرض ناعمة','ارفع الحوض وثبّته طول الحركة','اسحب الكعب ناحيتك وارجع ببطء'],'نزول الحوض. لما يبقى سهل اعمله برجل واحدة'),
 ex('lowerA',6,'calfsl','سمانة واقف — رجل واحدة','Single-leg Calf Raise','سمانة',3,10,15,'1','0–1','لكل رجل',1.25,'calfsl',['مقدمة القدم على طرف طارة أو طوبة','نزّل الكعب لأقصى مط واثبت ثانية','اطلع لأعلى نقطة واعصر ثانيتين'],'حركة سريعة مرتدة'),
 ex('lowerA',7,'seatcalf','سمانة جالس','Seated Calf Raise','سمانة (النعلية)',3,15,20,'1','0–1','عادي',2.5,'seatcalf',['دمبل على الركبة ومقدمة القدم على أوزان','مدى كامل واثبت تحت ثانية','اطلع واعصر'],'نص مدى'),
 ex('lowerA',8,'shrug','شراجز دمبل','DB Shrug','ترابيس',4,10,15,'1.5','1','عادي',2.5,'shrug',['الدراع مفرود والدمبل جنبك','ارفع الكتف لفوق ناحية الودن','اثبت ثانية فوق وانزل ببطء'],'لف الكتف أو ثني الكوع'),
 ex('lowerA',9,'lateral','رفرفة جانبي دمبل','DB Lateral Raise','كتف جانبي',3,12,20,'1–1.5','0–1','عادي',1.25,'lateral',['نفس تكنيك يوم السبت','الحركة بطيئة ومتحكم فيها'],'المرجحة'),
 ex('lowerA',10,'vkr','رفع ركبة بمسند الضهر','Captain\'s Chair Knee Raise','بطن سفلي',3,10,15,'1','1','وزن الجسم',0,'vkr',['ضهرك لازق في المسند والكوع على المساند','ارفع الركبة لصدرك بلف الحوض','انزل ببطء من غير مرجحة'],'المرجحة. لما يبقى سهل افرد الرجل'),
 ex('lowerA',11,'neckflex','رقبة أمامية — طارة','Lying Neck Flexion','رقبة أمامية',2,15,20,'1','2','عادي',1.25,'neckflex',['نايم على ضهرك والراس برة الدكة','طارة خفيفة على الجبهة وتحتها فوطة','قرّب الدقن من الصدر ببطء'],'وزن تقيل أو حركة سريعة'),

 ex('upperB',1,'incpress','ضغط صدر عالي — دمبل','Incline DB Press','صدر علوي',4,8,12,'2','1–2','عادي',1.25,'incpress',['الدكة على ~30°','ادفع فوق أعلى الصدر','لوحي الكتف مضمومين'],'زاوية عالية أوي فيتحول لكتف'),
 ex('upperB',2,'chinup','عقلة — قبضة عكسية','Chin-up','ظهر + باي',4,6,10,'2–3','1–2','تدرّج عقلة',0,'chinup',['الكف ناحية وشّك بعرض الكتف','اسحب لحد ما الصدر يقرّب من العقلة','نزول بطيء لحد الفرد الكامل'],'نص عدّات'),
 ex('upperB',3,'onearmrow','سحب دمبل بإيد واحدة','One-arm DB Row','ظهر أوسط + عريض',4,8,12,'1.5–2','1–2','لكل جنب',1.25,'onearmrow',['الركبة والإيد على الدكة والضهر مفرود','اسحب الكوع لورا ناحية الحوض','اعصر ثانية وانزل لأقصى مط'],'لف الجذع علشان ترفع'),
 ex('upperB',4,'flyes','تفتيح دمبل — مستوي','Flat DB Fly','صدر',3,12,15,'1.5','1–2','عادي',1.25,'flyes',['الكوع مثني بسيط وثابت','افتح لحد مط الصدر','ضم فوق كأنك بتحضن شجرة'],'النزول تحت مستوى الكتف بوزن تقيل'),
 ex('upperB',5,'revfly','رفرفة خلفي على الدكة المائلة','Chest-supported Reverse Fly','كتف خلفي',3,12,20,'1','0–1','عادي',1.25,'revfly',['صدرك على الدكة المائلة ~45°','افتح الإيدين للجنب والكوع مثني بسيط','اعصر لوحي الكتف ثانية'],'وزن تقيل يخليك تسحب بالضهر'),
 ex('upperB',6,'lateral','رفرفة جانبي — آخر مجموعة دروب سِت','DB Lateral Raise','كتف جانبي',4,12,20,'1–1.5','0–1','عادي',1.25,'lateral',['آخر مجموعة: لما توصل للفشل شيل وزن وكمّل','الحركة بطيئة'],'المرجحة لما التعب يزيد'),
 ex('upperB',7,'inccurl','باي دمبل على دكة مائلة','Incline DB Curl','باي (الرأس الطويلة)',3,10,12,'1.5','1','عادي',1.25,'inccurl',['الدكة 45–60° والدراع مدلدل','ارفع من غير ما الكوع يتقدم','نزول بطيء للمط الكامل'],'الكوع بيتحرك لقدام'),
 ex('upperB',8,'skull','تراي بار — نايم','Skull Crusher','تراي',3,10,12,'1.5','1','عادي',2.5,'skull',['الدراع مايل شوية ناحية الراس','نزّل ورا الجبهة بالكوع بس','افرد كامل واعصر'],'فتح الكوعين'),

 ex('lowerB',1,'rdl','ديدلفت روماني — بار','Barbell RDL','خلفية + مؤخرة + أسفل الضهر',4,8,10,'2–3','1–2','عادي',2.5,'rdl',['ارفع البار من الأرض بديدلفت عادي الأول','ارجع بالحوض والبار لازق في رجلك','انزل لنص القصبة واطلع بدفع الحوض'],'تقويس الضهر'),
 ex('lowerB',2,'hipthrust','هيب ثرست — بار','Barbell Hip Thrust','مؤخرة',4,8,12,'2','1','عادي',2.5,'hipthrust',['أسفل لوح الكتف على الدكة والبار على الحوض بفوطة','القصبة عمودية فوق','اعصر ثانيتين فوق'],'تقويس أسفل الضهر'),
 ex('lowerB',3,'revlunge','لانچ خلفي — دمبل','DB Reverse Lunge','فخذ أمامية + مؤخرة',3,10,12,'1.5–2','1–2','لكل رجل',1.25,'revlunge',['خطوة واسعة لورا','الركبة الخلفية تقرّب من الأرض','ادفع من كعب الأمامية'],'خطوة قصيرة'),
 ex('lowerB',4,'dblegcurl','ليج كيرل بدمبل — نايم','Lying DB Leg Curl','خلفية',3,10,15,'1.5','1','عادي',1.25,'dblegcurl',['نايم على بطنك والركبة على طرف الدكة','الدمبل بين القدمين ومثبت كويس','اثني الركبة وانزل ببطء'],'رفع الحوض من على الدكة'),
 ex('lowerB',5,'abduction','رفع رجل جانبي — نايم على جنبك','Side-lying Hip Abduction','مؤخرة جانبية',3,15,20,'1','0–1','لكل رجل',0,'abduction',['الجسم خط مستقيم والرجل اللي فوق مفرودة','ارفع لفوق وصباع القدم لقدام مش للسقف','اثبت ثانية وانزل ببطء'],'لف الحوض لورا. لما يبقى سهل حط طارة على الفخذ'),
 ex('lowerB',6,'calfsl','سمانة واقف — رجل واحدة','Single-leg Calf Raise','سمانة',3,10,15,'1','0–1','لكل رجل',1.25,'calfsl',['مدى كامل','اثبت فوق ثانيتين'],'حركة مرتدة'),
 ex('lowerB',7,'seatcalf','سمانة جالس','Seated Calf Raise','سمانة',3,15,20,'1','0–1','عادي',2.5,'seatcalf',['مدى كامل','اثبت تحت ثانية'],'نص مدى'),
 ex('lowerB',8,'sideplank','بلانك جانبي','Side Plank','جانبية البطن',3,30,45,'1','1','ثواني',0,'sideplank',['الكوع تحت الكتف بالظبط','الجسم خط مستقيم من الراس للقدم','الحوض لفوق طول الوقت'],'نزول الحوض'),
 ex('lowerB',9,'crunch','كرانش بطارة','Weighted Crunch','بطن علوي',3,12,20,'1','1','عادي',1.25,'crunch',['الطارة على صدرك','اثني الضهر من فوق لتحت','طلّع النفس وانت طالع'],'شد الرقبة بالإيد'),
 ex('lowerB',10,'neckext','رقبة خلفية — طارة','Lying Neck Extension','رقبة خلفية',2,15,20,'1','2','عادي',1.25,'neckext',['نايم على بطنك والراس برة الدكة','طارة خفيفة ورا الراس','ارفع ببطء ونزّل'],'وزن تقيل'),

 ex('arms',1,'bbcurl','باي بار — تقيل','Barbell Curl (heavy)','باي',4,6,10,'2','1','عادي',2.5,'bbcurl',['أتقل وزن بتكنيك نضيف','الكوع ثابت','نزول 3 ثواني'],'رمي الجسم لورا'),
 ex('arms',2,'dipup','متوازي تراي — جذع عمودي','Triceps Dips','تراي',4,8,12,'2','1','تدرّج متوازي',0,'dipup',['الجسم عمودي','الكوع يرجع لورا','انزل لـ 90° وافرد كامل'],'ميل الجسم لقدام'),
 ex('arms',3,'hammer','هامر كيرل','Hammer Curl','براكيالس + ساعد',3,10,12,'1.5','1','عادي',1.25,'hammer',['الإبهام لفوق','بالتبادل أو مع بعض','نزول بطيء'],'لف الرسغ'),
 ex('arms',4,'dbkick','تراي كيك باك دمبل','DB Triceps Kickback','تراي',3,12,15,'1','0–1','لكل جنب',1.25,'dbkick',['انحني والدراع العلوي موازي للجذع','افرد الكوع لورا كامل واعصر','الدراع العلوي ثابت مايتحركش'],'مرجحة الدراع كله'),
 ex('arms',5,'conc','باي تركيز + دروب سِت','Concentration Curl','باي (القمة)',2,12,15,'1','0','لكل جنب',1.25,'conc',['الكوع على باطن الفخذ','اعصر ولف الخنصر لبرة','آخر مجموعة: شيل وزن وكمّل'],'رفع الكوع'),
 ex('arms',6,'pullapart','سوستة الصدر — فتح لورا','Chest Expander Pull-apart','كتف خلفي + أعلى الضهر',3,15,25,'1','0–1','وزن الجسم',0,'pullapart',['السوستة قدام صدرك والدراع مفرود','افتح لحد مستوى الكتف','اعصر لوحي الكتف وارجع ببطء'],'رفع الكتف للودن'),
 ex('arms',7,'lateral','رفرفة جانبي دمبل','DB Lateral Raise','كتف جانبي',3,12,20,'1','0–1','عادي',1.25,'lateral',['حركة بطيئة','الكوع يقود'],'المرجحة'),
 ex('arms',8,'shrug','شراجز دمبل','DB Shrug','ترابيس',4,10,15,'1.5','1','عادي',2.5,'shrug',['ارفع الكتف ناحية الودن','اثبت ثانية'],'لف الكتف'),
 ex('arms',9,'wristcurl','ساعد: ثني رسغ + عكسي','Wrist Curl + Reverse','ساعد + قبضة',3,15,20,'1','1','عادي',1.25,'wristcurl',['الساعد على الفخذ والرسغ برة الركبة','حرّك الرسغ بس','بعدها عكسي 2 مجموعة + هاند جريب'],'حركة الدراع كله'),
 ex('arms',10,'necklatp','رقبة جانبي — طارة','Side-lying Neck Flexion','رقبة جانبية',2,15,20,'1','2','لكل جنب',1.25,'necklatp',['نايم على جنبك والراس برة الدكة','طارة خفيفة على جنب الراس بفوطة','ارفع الراس للجنب ببطء'],'حركة سريعة')
];
var SEED_SET = [
 ['ntfy_topic','', 'اسم قناة التنبيهات في تطبيق ntfy'],
 ['notifications','نعم','تشغيل التنبيهات (نعم / لا)'],
 ['budget_month',3500,'ميزانية الخامات الشهرية (جنيه)'],
 ['kcal_target',3700,'هدف السعرات اليومي'],
 ['protein_target',160,'هدف البروتين اليومي (جم)'],
 ['phase',1,'المرحلة الحالية: 1 تمهيدية / 2 أساسية'],
 ['phase_start','','تاريخ بداية المرحلة'],
 ['gap_1_2',180,'دقايق من الفطار للشوفان'],
 ['gap_2_3',180,'دقايق من الشوفان للغدا (يوم راحة)'],
 ['gap_train_3',120,'دقايق من بداية التمرين لتنبيه الغدا'],
 ['gap_3_4',210,'دقايق من الغدا لوجبة البطاطس'],
 ['gap_4_5',180,'دقايق من وجبة البطاطس لقبل النوم'],
 ['pull_target',5,'عدد العقلات اللي بعدها تبدأ مجموعات كاملة'],
 ['dip_target',8,'عدد المتوازي اللي بعده تبدأ مجموعات كاملة'],
 ['weigh_days','6,2,4','أيام الوزن (السبت=6، الثلاثاء=2، الخميس=4)'],
 ['today_type','','نوع اليوم المختار (تلقائي)'],
 ['training_started','','آخر بداية تمرين (تلقائي)'],
 ['gap_finish_3',30,'دقايق من نهاية التمرين لتنبيه الغدا'],
 ['training_finished','','آخر نهاية تمرين (تلقائي)'],
 ['app_url','','رابط التطبيق (تلقائي)'],
 ['api_key','','مفتاح التطبيق السري — ماتشاركوش']
];
var SEED = {}; SEED[S.ING]=SEED_ING; SEED[S.MEAL]=SEED_MEAL; SEED[S.ALT]=SEED_ALT; SEED[S.DT]=SEED_DT; SEED[S.DAYS]=SEED_DAYS; SEED[S.EX]=SEED_EX; SEED[S.SET]=SEED_SET;

// ---------- helpers ----------
function _ss(){ return SpreadsheetApp.getActiveSpreadsheet(); }
function _sh(n){ return _ss().getSheetByName(n); }
function _rows(n){ var sh=_sh(n); if(!sh) return []; var lr=sh.getLastRow(); if(lr<2) return []; return sh.getRange(2,1,lr-1,HEAD[n].length).getValues().filter(function(r){return r.join('')!=='';}); }
function _num(v){ var x=parseFloat(v); return isNaN(x)?0:x; }
function _date(v){ return v instanceof Date ? v : (v? new Date(v): null); }
function _fd(d,f){ return Utilities.formatDate(d, TZ, f||'yyyy-MM-dd'); }
function _uid(){ return Utilities.getUuid().slice(0,8); }
function _todayType(){ var v=String(_settings().today_type||'').split('|'); return v[1]||'فراخ'; }
function _settings(){ var o={}; _rows(S.SET).forEach(function(r){ o[r[0]]=r[1]; }); return o; }
function _setSetting(k,v){ var sh=_sh(S.SET); var rows=_rows(S.SET); for(var i=0;i<rows.length;i++){ if(rows[i][0]===k){ sh.getRange(i+2,2).setValue(v); return; } } sh.appendRow([k,v,'']); }
function _fmtSheet(sh, n){
  try{ sh.setRightToLeft(true); sh.setFrozenRows(1); var h=sh.getRange(1,1,1,HEAD[n].length); h.setFontWeight('bold').setBackground('#1f2733').setFontColor('#ffffff'); }catch(e){}
}

// ---------- install ----------
function _install(){
  var ss=_ss();
  try{ ss.setSpreadsheetTimeZone(TZ); }catch(e){}
  Object.keys(HEAD).forEach(function(n){
    var sh=ss.getSheetByName(n);
    if(!sh){ sh=ss.insertSheet(n); sh.getRange(1,1,1,HEAD[n].length).setValues([HEAD[n]]); _fmtSheet(sh,n);
      if(SEED[n]&&SEED[n].length) sh.getRange(2,1,SEED[n].length,HEAD[n].length).setValues(SEED[n]); }
  });
  var d=ss.getSheetByName('Sheet1')||ss.getSheetByName('ورقة1')||ss.getSheetByName('الورقة1'); if(d && ss.getSheets().length>1){ try{ ss.deleteSheet(d); }catch(e){} }
  var st=_settings();
  if(!st.ntfy_topic){ _setSetting('ntfy_topic','mostafa-gym-'+Utilities.getUuid().replace(/-/g,'').slice(0,10)); }
  if(!st.phase_start){ _setSetting('phase_start', _fd(new Date())); }
  _ensureKey();
  try{ _setSetting('app_url', ScriptApp.getService().getUrl()||''); }catch(e){}
  var has=ScriptApp.getProjectTriggers().some(function(t){ return t.getHandlerFunction()==='tick'; });
  if(!has) ScriptApp.newTrigger('tick').timeBased().everyMinutes(5).create();
  return _settings();
}

// ---------- read model ----------
function _boot(){
  var now=new Date(), today=_fd(now), ym=today.slice(0,7);
  var st=_settings(); try{ st.sheet_url=_ss().getUrl(); }catch(e){}
  if(!st.app_url){ try{ var u=ScriptApp.getService().getUrl(); if(u){ _setSetting('app_url',u); st.app_url=u; } }catch(e){} }
  var ing=_rows(S.ING).map(function(r){ return {id:r[0],name:r[1],unit:r[2],kcal:_num(r[3]),p:_num(r[4]),c:_num(r[5]),f:_num(r[6]),price:_num(r[7]),per:r[8],yld:_num(r[9])||1,inb:String(r[10]).trim()!=='لا',note:r[11]}; });
  var meals={}, items=[];
  _rows(S.MEAL).forEach(function(r){ meals[r[0]]={id:r[0],name:r[1],order:_num(r[2]),timing:r[3]}; items.push({meal:r[0],dt:r[4],key:r[5],ing:r[6],qty:_num(r[7])}); });
  var alts={};
  _rows(S.ALT).forEach(function(r){ var k=r[0]; alts[k]=alts[k]||{}; var a=alts[k][r[1]]=alts[k][r[1]]||{alt:r[1],name:r[2],lines:[]}; a.lines.push({ing:r[3],qty:_num(r[4])}); });
  Object.keys(alts).forEach(function(k){ alts[k]=Object.keys(alts[k]).map(function(x){return alts[k][x];}); });
  var dts=_rows(S.DT).map(function(r){ return {name:r[0],count:_num(r[1]),color:r[2]}; });
  var days=_rows(S.DAYS).map(function(r){ return {id:r[0],name:r[1],wd:_num(r[2]),title:r[3],desc:r[4],warm:r[5],color:r[6]}; });
  var exs=_rows(S.EX).map(function(r){ return {day:r[0],order:_num(r[1]),id:r[2],name:r[3],en:r[4],muscle:r[5],sets:_num(r[6]),rmin:_num(r[7]),rmax:_num(r[8]),rest:String(r[9]),rir:String(r[10]),type:r[11],inc:_num(r[12]),pose:r[13],cues:String(r[14]).split('|').map(function(s){return s.trim();}).filter(String),bad:r[15]}; });
  var flog=_foodLogs(ym);
  // workouts: last session per exercise + tests
  var wl=_rows(S.WLOG), last={}, tests={pull:[],dip:[]}, todaySets=[];
  wl.forEach(function(r){ var d=_date(r[1]); if(!d) return; var ds=_fd(d); var exid=r[3];
    var o={id:r[0],date:ds,time:_fd(d,'HH:mm'),day:r[2],ex:exid,n:_num(r[5]),type:r[6],w:_num(r[7]),r:_num(r[8]),note:r[9]};
    if(o.type==='اختبار'){ var key=(exid==='dipchest'||exid==='dipup')?'dip':'pull'; tests[key].push({date:ds,r:o.r}); }
    if(ds===today){ todaySets.push(o); }
    else { var L=last[exid]; if(!L||ds>L.date){ last[exid]={date:ds,sets:[o]}; } else if(ds===L.date){ L.sets.push(o); } }
  });
  var bw=_rows(S.BW).map(function(r){ var d=_date(r[0]); return {date:d?_fd(d):'',w:_num(r[1])}; }).filter(function(x){return x.date;}).sort(function(a,b){return a.date<b.date?-1:1;});
  var ts=st.training_started? _date(st.training_started):null;
  var pend=_pending();
  return {now:now.getTime(), today:today, wd:_num(_fd(now,'u'))%7, ym:ym, st:st, ing:ing, meals:meals, items:items, alts:alts, dts:dts, days:days, ex:exs,
    flog:flog, week:_weekLogs(now), last:last, tests:tests, todaySets:todaySets, bw:bw.slice(-120),
    trainingToday: ts && _fd(ts)===today ? _fd(ts,'HH:mm') : '', trainingDone: (st.training_finished && _fd(_date(st.training_finished))===today)? _fd(_date(st.training_finished),'HH:mm'):'', pending:pend};
}
function _weekLogs(now){ var from=_fd(new Date(now.getTime()-7*86400000)); var o={}; _rows(S.FLOG).forEach(function(r){ var d=_date(r[1]); if(!d) return; var ds=_fd(d); if(ds<from) return; var x=o[ds]=o[ds]||{kcal:0,p:0,cost:0}; x.kcal+=_num(r[6]); x.p+=_num(r[7]); x.cost+=_num(r[10]); }); return o; }
function _foodLogs(ym){
  return _rows(S.FLOG).map(function(r){ var d=_date(r[1]); return {id:r[0],date:d?_fd(d):'',time:d?_fd(d,'HH:mm'):'',meal:r[2],mealName:r[3],dt:r[4],details:r[5],kcal:_num(r[6]),p:_num(r[7]),c:_num(r[8]),f:_num(r[9]),cost:_num(r[10]),costIn:_num(r[11])}; })
    .filter(function(x){ return x.date.slice(0,7)===ym; });
}

function _pending(){ return _rows(S.NOT).filter(function(r){return r[5]==='pending';}).map(function(r){ return {kind:r[2],due:_fd(_date(r[1]),'HH:mm'),title:r[3]}; }); }

// ---------- notifications ----------
function _schedule(kind, dueMs, title, msg){
  var sh=_sh(S.NOT), rows=_rows(S.NOT);
  rows.forEach(function(r,i){ if(r[2]===kind && r[5]==='pending') sh.getRange(i+2,6).setValue('ملغي'); });
  sh.appendRow([_uid(), new Date(dueMs), kind, title, msg, 'pending']);
}
function _cancel(kinds){
  var sh=_sh(S.NOT), rows=_rows(S.NOT);
  rows.forEach(function(r,i){ if(r[5]==='pending' && (kinds==='all' || kinds.indexOf(r[2])>=0)) sh.getRange(i+2,6).setValue('ملغي'); });
}
function _push(title,msg,click){
  var st=_settings(); if(String(st.notifications).trim()==='لا' || !st.ntfy_topic) return false;
  var body={topic:String(st.ntfy_topic), title:title, message:msg, priority:4, tags:['fork_and_knife']};
  var url=click||st.app_url; if(url) body.click=url;
  var res=UrlFetchApp.fetch('https://ntfy.sh/',{method:'post',contentType:'application/json',payload:JSON.stringify(body),muteHttpExceptions:true});
  return res.getResponseCode()<300;
}
function _tick(){
  var sh=_sh(S.NOT); if(!sh) return; var rows=_rows(S.NOT), now=Date.now();
  rows.forEach(function(r,i){ if(r[5]!=='pending') return; var due=_date(r[1]).getTime();
    if(due<=now){ if(now-due>4*3600*1000){ sh.getRange(i+2,6).setValue('فات'); return; }
      var ok=_push(r[3], r[4]); sh.getRange(i+2,6).setValue(ok?'اتبعت':'فشل'); } });
}
function _mealText(mealId, dt){
  var b=_boot(); var ing={}; b.ing.forEach(function(x){ing[x.id]=x;});
  var lines=b.items.filter(function(it){ return it.meal===mealId && (it.dt==='الكل'||it.dt===dt); });
  var txt=lines.map(function(it){ var g=ing[it.ing]; if(!g) return ''; var u=g.unit==='حبة'?'':(g.unit==='مل'?' مل':' جم'); return g.name.replace(/ \(.*\)/,'')+' '+it.qty+u; }).filter(String).join(' • ');
  return txt;
}
var NEXT = {M1:['M2','gap_1_2'], M2:['M3','gap_2_3'], M3:['M4','gap_3_4'], M4:['M5','gap_4_5']};
var MEAL_EMOJI = {M2:'🥣', M3:'🍗', M4:'🥔', M5:'🌙'};
function _scheduleNext(mealId, fromMs){
  var nx=NEXT[mealId]; if(!nx) { _cancel('all'); return; }
  var st=_settings(); var dt=_todayType(); var m=MI[nx[0]];
  var due=fromMs + _num(st[nx[1]])*60000;
  _schedule(nx[0], due, (MEAL_EMOJI[nx[0]]||'🍽')+' وقت '+m[0]+(nx[0]==='M3'||nx[0]==='M4'?' — يوم '+dt:''), _mealText(nx[0], dt)+'\nسجّلها من التطبيق بعد ما تاكل.');
}

// ---------- API ----------
function _api(fn, argsJson){
  var a = argsJson? JSON.parse(argsJson): {};
  var lock=LockService.getScriptLock(); try{ lock.waitLock(20000); }catch(e){}
  try{
    var out=_apiInner(fn,a);
    return JSON.stringify({ok:true, data:out});
  } catch(e){ return JSON.stringify({ok:false, error:String(e && e.message || e)}); }
  finally{ try{ lock.releaseLock(); }catch(e){} }
}
function _apiInner(fn,a){
  var now=new Date();
  switch(fn){
    case 'boot': return _boot();
    case 'logMeal': {
      var ts=a.time? _atToday(a.time): now;
      var id=_uid(); _sh(S.FLOG).appendRow([id, ts, a.meal, a.mealName, a.dt, a.details, a.kcal, a.p, a.c, a.f, a.cost, a.costIn]);
      _cancel([a.meal]);
      if(_fd(ts)===_fd(now)) _scheduleNext(a.meal, ts.getTime());
      return {log:{id:id,date:_fd(ts),time:_fd(ts,'HH:mm'),meal:a.meal,mealName:a.mealName,dt:a.dt,details:a.details,kcal:+a.kcal,p:+a.p,c:+a.c,f:+a.f,cost:+a.cost,costIn:+a.costIn}, pending:_pending()};
    }
    case 'delMeal': { _delById(S.FLOG, a.id); return {ok:true}; }
    case 'setDayType': { _setSetting('today_type', a.dt); return {ok:true}; }
    case 'startTraining': {
      _setSetting('training_started', now);
      _cancel(['M2','M3']);
      var st=_settings(); var dt=_todayType();
      _schedule('M3', now.getTime()+_num(st.gap_train_3)*60000, '🍗 خلّصت التمرين؟ وقت الغدا — يوم '+dt, _mealText('M3',dt)+'\nكُل خلال ساعة لساعتين من آخر التمرين.');
      return {trainingToday:_fd(now,'HH:mm'), pending:_pending()};
    }
    case 'finishTraining': {
      var st2=_settings(); var dt2=_todayType(); var g=_num(st2.gap_finish_3)||30;
      _setSetting('training_finished', now);
      _schedule('M3', now.getTime()+g*60000, '🍗 وقت الغدا — يوم '+dt2, _mealText('M3',dt2)+'\nأحسن وقت: خلال ساعة لساعتين من آخر التمرين.');
      return {pending:_pending()};
    }
    case 'logSet': {
      var sid=_uid(); var row=[sid, now, a.day, a.ex, a.exName, a.n, a.type||'عمل', a.w||0, a.r||0, a.note||''];
      _sh(S.WLOG).appendRow(row);
      return {set:{id:sid,date:_fd(now),time:_fd(now,'HH:mm'),day:a.day,ex:a.ex,n:+a.n,type:a.type||'عمل',w:+(a.w||0),r:+(a.r||0),note:a.note||''}};
    }
    case 'delSet': { _delById(S.WLOG, a.id); return {ok:true}; }
    case 'logWeight': {
      var sh=_sh(S.BW), rows=_rows(S.BW), t=_fd(now), done=false;
      rows.forEach(function(r,i){ var d=_date(r[0]); if(d && _fd(d)===t){ sh.getRange(i+2,2).setValue(a.w); done=true; } });
      if(!done) sh.appendRow([_atToday('08:00'), a.w]);
      return {ok:true};
    }
    case 'month': return {ym:a.ym, flog:_foodLogs(a.ym)};
    case 'exHistory': {
      var out={}; _rows(S.WLOG).forEach(function(r){ if(r[3]!==a.ex) return; var d=_fd(_date(r[1])); (out[d]=out[d]||[]).push({type:r[6],w:_num(r[7]),r:_num(r[8])}); });
      return out;
    }
    case 'setSetting': { _setSetting(a.k, a.v); return {ok:true}; }
    case 'testNotify': { var ok=_push('✅ التنبيهات شغالة','كده هيوصلك تنبيه بكل وجبة في ميعادها.'); return {ok:ok}; }
    case 'boot2': return _boot2();
    case 'sync': return _sync(a);
    default: throw new Error('unknown fn '+fn);
  }
}
// ---------- النسخة الجديدة: قراءة مختصرة + مزامنة ماتكررش التسجيل ----------
function _boot2(){
  var st=_settings(), b={now:Date.now()};
  b.st={phase:_num(st.phase)||1, phase_start: st.phase_start instanceof Date? _fd(st.phase_start) : String(st.phase_start||''), pull_target:_num(st.pull_target)||5, dip_target:_num(st.dip_target)||8};
  try{ b.st.sheet_url=_ss().getUrl(); }catch(e){}
  b.ing=_rows(S.ING).map(function(r){ return {id:r[0],name:r[1],unit:r[2],kcal:_num(r[3]),p:_num(r[4]),c:_num(r[5]),f:_num(r[6])}; });
  b.meals=[]; b.items=[]; var seen={};
  _rows(S.MEAL).forEach(function(r){ if(!seen[r[0]]){ seen[r[0]]=1; b.meals.push({id:r[0],name:r[1],order:_num(r[2]),timing:r[3]}); } b.items.push({meal:r[0],dt:r[4],key:r[5],ing:r[6],qty:_num(r[7])}); });
  b.alts=_rows(S.ALT).map(function(r){ return {key:r[0],alt:r[1],name:r[2],ing:r[3],qty:_num(r[4])}; });
  b.days=_rows(S.DAYS).map(function(r){ return {id:r[0],name:r[1],wd:_num(r[2]),title:r[3],desc:r[4],warm:r[5]}; });
  b.ex=_rows(S.EX).map(function(r){ return {day:r[0],order:_num(r[1]),id:r[2],name:r[3],muscle:r[5],sets:_num(r[6]),rmin:_num(r[7]),rmax:_num(r[8]),rest:String(r[9]),type:r[11],inc:_num(r[12]),pose:r[13],cues:String(r[14]).split('|').map(function(x){return x.trim();}).filter(String),bad:r[15]}; });
  b.wlog=_rows(S.WLOG).slice(-4000).map(function(r){ var d=_date(r[1]); return d? {id:String(r[0]),ts:d.getTime(),day:r[2],ex:r[3],type:r[6],w:_num(r[7]),r:_num(r[8])} : null; }).filter(Boolean);
  b.bw=_rows(S.BW).map(function(r){ var d=_date(r[0]); return d? {date:_fd(d),w:_num(r[1])} : null; }).filter(Boolean);
  return b;
}
var SET_TYPES=['عمل','فردي','سلبي','مساعدة','اختبار'];
function _sync(a){
  var ops=(a.ops||[]).slice(0,300), sh=_sh(S.WLOG), bad=[], add=[], del={}, have={}, names={}, now=Date.now();
  _rows(S.WLOG).forEach(function(r){ have[String(r[0])]=1; });
  _rows(S.EX).forEach(function(r){ names[r[0]+'|'+r[2]]=r[3]; });
  ops.forEach(function(o){
    if(o.op==='set'){
      var ok=/^s[\w-]{6,40}$/.test(o.id||'') && names[o.day+'|'+o.ex] && SET_TYPES.indexOf(o.type)>=0 && o.w>=0 && o.w<=500 && o.r>0 && o.r<=1000 && o.ts>1.6e12 && o.ts<now+86400000;
      if(!ok){ bad.push(o.id||'?'); return; }
      if(have[o.id]) return; have[o.id]=1;
      add.push([o.id,new Date(o.ts),o.day,o.ex,names[o.day+'|'+o.ex],_num(o.n),o.type,_num(o.w),_num(o.r),'']);
    } else if(o.op==='del'){
      var k=add.length; add=add.filter(function(r){ return r[0]!==o.id; }); if(add.length===k) del[String(o.id)]=1;
    } else if(o.op==='weight' && /^\d{4}-\d\d-\d\d$/.test(o.date||'') && o.w>=20 && o.w<=300){
      var bs=_sh(S.BW), done=false; _rows(S.BW).forEach(function(r,i){ var d=_date(r[0]); if(d && _fd(d)===o.date){ bs.getRange(i+2,2).setValue(_num(o.w)); done=true; } });
      if(!done) bs.appendRow([new Date(o.date+'T08:00:00'+_tzOffset()), _num(o.w)]);
    } else if(o.op==='setting' && (o.k==='phase'&&(+o.v===1||+o.v===2) || o.k==='phase_start'&&/^\d{4}-\d\d-\d\d$/.test(o.v||''))){ _setSetting(o.k, o.k==='phase'? +o.v : o.v);
    } else bad.push(o.id||o.op||'?');
  });
  if(Object.keys(del).length){ var rows=sh.getLastRow()>1? sh.getRange(2,1,sh.getLastRow()-1,1).getValues() : []; for(var i=rows.length-1;i>=0;i--) if(del[String(rows[i][0])]) sh.deleteRow(i+2); }
  if(add.length) sh.getRange(sh.getLastRow()+1,1,add.length,add[0].length).setValues(add);
  return {done:ops.length, bad:bad};
}
function _atToday(hhmm){ var t=_fd(new Date()); return new Date(t+'T'+hhmm+':00'+_tzOffset()); }
function _tzOffset(){ var z=Utilities.formatDate(new Date(), TZ, 'XXX'); return z==='Z'?'+00:00':z; }
function _delById(n,id){ var sh=_sh(n), rows=_rows(n); for(var i=rows.length-1;i>=0;i--){ if(rows[i][0]===id){ sh.deleteRow(i+2); return; } } }

// ---------- web ----------
function _ensureKey(){ var st=_settings(); if(st.api_key) return String(st.api_key); var k=(Utilities.getUuid()+Utilities.getUuid()).replace(/-/g,'').slice(0,40); _setSetting('api_key',k); return k; }
function _json(o){ return ContentService.createTextOutput(typeof o==='string'?o:JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function _doPost(e){
  var body={}; try{ body=JSON.parse(e.postData.contents); }catch(x){ return _json({ok:false,error:'bad request'}); }
  var key=String(_settings().api_key||''); if(!key || body.k!==key) return _json({ok:false,error:'unauthorized'});
  return _json(_api(body.fn, JSON.stringify(body.args||{})));
}
function _doGet(e, html){
  var st=_settings(), key=String(st.api_key||'');
  var moved=String(st.app_url||'').indexOf('github.io')>0;
  if(moved && (!e || !e.parameter || !key || e.parameter.k!==key)){
    var to=String(st.app_url||''); return HtmlService.createHtmlOutput('<div dir="rtl" style="font-family:sans-serif;padding:40px;text-align:center">التطبيق اتنقل'+(to&&to.indexOf('github.io')>0?' — <a href="'+to+'">افتحه من هنا</a>':'')+'</div>').setTitle('جيم مصطفى');
  }
  if(typeof html==='function') html=html();
  var boot=JSON.stringify(_boot()).replace(/</g,'\\u003c');
  html=html.replace('__BOOT__', boot);
  return HtmlService.createHtmlOutput(html).setTitle('جيم مصطفى').addMetaTag('viewport','width=device-width, initial-scale=1, viewport-fit=cover').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
