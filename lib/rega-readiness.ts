export const licenseKinds=["commercial_registration","fal","advertisement","platform","ecommerce","hosting","nafath","rega_integration"] as const;
export const licenseLabels:Record<typeof licenseKinds[number],string>={commercial_registration:"السجل التجاري",fal:"رخصة فال",advertisement:"رخصة إعلان",platform:"ترخيص المنصة",ecommerce:"توثيق التجارة الإلكترونية",hosting:"إثبات الاستضافة السعودية",nafath:"ربط نفاذ",rega_integration:"الربط التقني بالهيئة"};
export function validDate(s:string){return /^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s+"T00:00:00Z").toISOString().slice(0,10)===s;}
export function licenseState(expires:string|null,checked:boolean,today:string){
 if(!validDate(today)||!checked||!expires||!validDate(expires))return "unverified";
 const days=Math.round((Date.parse(expires)-Date.parse(today))/86400000);
 return days<0?"expired":days<=30?"renewal":"recorded";
}
export function readinessPreview(site:string|undefined,db:string|undefined){return site==="https://awaed-real-estate-preview.realdanger073.workers.dev"&&db==="https://kjajmbhuntdouhockaao.supabase.co";}
export const reviewRows=[
["1","تسجيل المعلنين عبر نفاذ","بانتظار الربط الرسمي"],
["2","حقوق الملكية الفكرية","مسودة منشورة للمراجعة"],
["3","سياسة الخصوصية","مسودة منشورة للمراجعة"],
["4","شروط الاستخدام","مسودة منشورة للمراجعة"],
["5","صفحة استقبال الشكاوى","متاحة في المعاينة"],
["6","نموذج تقديم الشكوى","اختبار اصطناعي متاح"],
["7","رقم القيد","مولد ومثبت في المعاينة"],
["8","تاريخ القيد","تاريخ قاعدة البيانات"],
["9","إجراءات المعالجة","سجل حالات؛ اختبار إداري مطلوب"],
["10","مدة المعالجة","المدة الفعلية؛ بلا مهلة مفترضة"],
["11","توثيق التجارة الإلكترونية","بانتظار الشهادة"],
["12","اختبار المنصة","المعاينة متاحة؛ تسليم حساب المراجع معلق"],
["13","مطابقة اسم المنصة","بانتظار مطابقة المستند الرسمي"],
["14","تحديث السجل التجاري","بانتظار المستند والتاريخ المؤكد"]
] as const;
