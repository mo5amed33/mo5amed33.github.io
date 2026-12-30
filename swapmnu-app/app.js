"use strict";
/* SwapMNU real frontend (trial). Design preserved from v32;
   data layer is Supabase REST (anon/publishable key + student JWT, RLS
   university-wide listings, faculty filter) + Edge Functions for code auth and the assistant.
   No fake listings, no fake accounts: everything below is live data. */
const SB_URL="https://qzrpjhzuzltolaqnrmkn.supabase.co";
const SB_KEY="sb_publishable_EHoA0R_ceVR8CRd0-9gdWA_umvM_AHn";
const ASSETS={logo:"img/logo.png","fac-medicine":"img/fac-medicine.png","fac-dentistry":"img/fac-dentistry.png","fac-pharmacy":"img/fac-pharmacy.png","fac-engineering":"img/fac-engineering.png","fac-nursing":"img/fac-nursing.png","fac-health-tech":"img/fac-health-tech.png","fac-economics":"img/fac-economics.png","fac-arts":"img/fac-arts.png","fac-physical-therapy":"img/fac-physical-therapy.png"};
const FACULTIES=[
 {id:1,slug:"medicine",ar:"الطب",logo:"fac-medicine"},
 {id:2,slug:"dentistry",ar:"طب الأسنان",logo:"fac-dentistry"},
 {id:3,slug:"pharmacy",ar:"الصيدلة",logo:"fac-pharmacy"},
 {id:4,slug:"engineering",ar:"الهندسة",logo:"fac-engineering"},
 {id:5,slug:"nursing",ar:"التمريض",logo:"fac-nursing"},
 {id:6,slug:"health-tech",ar:"تكنولوجيا العلوم الصحية",logo:"fac-health-tech"},
 {id:7,slug:"economics",ar:"الاقتصاد والعلوم الإدارية",logo:"fac-economics"},
 {id:8,slug:"arts",ar:"الآداب والعلوم الإنسانية",logo:"fac-arts"},
 {id:9,slug:"physical-therapy",ar:"العلاج الطبيعي",logo:"fac-physical-therapy"}
];
const DEPTS=[
 {id:1,code:"MTE",ar:"هندسة الميكاترونيكس"},
 {id:2,code:"AIE",ar:"هندسة الذكاء الاصطناعي"},
 {id:3,code:"BCE",ar:"هندسة البناء والتشييد"},
 {id:4,code:"SAE",ar:"هندسة العمارة المستدامة"},
 {id:5,code:"BME",ar:"الهندسة الطبية والحيوية"},
 {id:6,code:"CCE",ar:"هندسة الحاسبات والاتصالات"}
];
const CATS=[
 {id:"books",ar:"كتب وملازم",icon:"books"},
 {id:"tools",ar:"أدوات ومعدات",icon:"tools"},
 {id:"labcoat",ar:"بالطو وزي",icon:"coat"},
 {id:"electronics",ar:"إلكترونيات وحاسبات",icon:"elec"},
 {id:"other",ar:"أخرى",icon:"other"}
];
const T={ar:{login:"دخول",signup:"حساب جديد",
authSub:"منصة تبادل طلاب الجامعة",
code:"كود الجامعة",password:"كلمة المرور",password2:"تأكيد كلمة المرور",
next:"التالي",back:"رجوع",confirmYou:"ده انت؟",yesMe:"أيوه، ده أنا",notMe:"لأ، الكود غلط",
faculty:"الكلية",dept:"القسم",accountData:"بيانات الحساب",fullName:"الاسم بالكامل",whatsapp:"رقم الهاتف (واتساب)",phoneLocked:"رقم الهاتف ثابت ومش بيتغير بعد التسجيل.",
createAccount:"إنشاء الحساب",loginBtn:"تسجيل الدخول",codeErr:"الكود مش صحيح أو مسجل قبل كده. اتأكد وحاول تاني.",
loginErr:"الكود أو كلمة المرور غلط.",passShort:"كلمة المرور 8 حروف على الأقل.",passMatch:"كلمتين المرور مش زي بعض.",
needContact:"اكتب رقم هاتف صحيح عشان زمايلك يوصلوا لك.",
home:"الرئيسية",favs:"المفضلة",post:"نشر",assistant:"المساعد",profile:"حسابي",
greetDay:"نهارك سعيد، {name}",greetNight:"مساء الخير، {name}",needPhoto:"لازم تضيف صورة واحدة على الأقل للإعلان قبل النشر.",
searchPh:"دور على أداة، كتاب، بالطو…",all:"الكل",sale:"بيع",swap:"تبديل",free:"مجانًا",
condNew:"جديد",condLike:"شبه جديد",condUsed:"مستعمل",anyCond:"أي حالة",
sortNew:"الأحدث",sortLow:"السعر: من الأقل",sortHigh:"السعر: من الأعلى",
egp:"جنيه",swapFor:"عايز بداله",
details:"التفاصيل",noResults:"مفيش إعلانات مطابقة دلوقتي.",
contactWa:"تواصل واتساب",
offlineNote:"الدفع والتسليم وش لوش جوه الجامعة. اتفقوا على مكان وميعاد في الكلية.",
seller:"البائع",condition:"الحالة",category:"التصنيف",type:"النوع",description:"الوصف",
hiMsg:"أهلًا {name}، شفت إعلانك «{title}» على SwapMNU ومهتم بيه. لسه متاح؟",
postTitle:"انشر إعلان",title:"عنوان الإعلان",titlePh:"مثال: عدة رسم هندسي كاملة",descPh:"اكتب حالة الحاجة وأي تفاصيل مهمة…",
price:"السعر (جنيه)",swapWant:"عاوز تبدل بإيه؟",photo:"صورة واحدة على الأقل، لحد 5 صور",publish:"انشر الإعلان",
fillAll:"كمّل كل الخانات المطلوبة.",published:"اتنشر إعلانك",
myListings:"إعلاناتي",edit:"تعديل",del:"حذف",markDone:"تم البيع/التبديل",done:"تمت",
save:"حفظ",saved:"اتحفظ",logout:"تسجيل خروج",
noFavs:"لسه ما حفظتش إعلانات في المفضلة. اضغط القلب على أي إعلان.",
assistantName:"مساعد SwapMNU",assistantSub:"بدوّر لك في إعلانات كل الكليات",
chatPh:"اكتب سؤالك هنا...",send:"إرسال",
hello:"أهلًا {name}، قولي بتدوّر على إيه وأنا أجيبهولك من إعلانات كل الكليات.",
foundN:"لقيت لك {n} إعلانات مناسبة:",foundOne:"لقيت لك إعلان واحد مناسب:",notFound:"دورت في إعلانات كل الكليات وملقيتش حاجة مطابقة دلوقتي. جرّب كلمة تانية.",
howPost:"عشان تنشر إعلان: اضغط زر «نشر» تحت، ضيف صورة واحدة على الأقل، اختار النوع (بيع/تبديل/مجانًا)، اكتب العنوان والسعر والوصف، وبعدين «انشر الإعلان». إعلانك هيظهر لطلاب الجامعة كلهم.",
howContact:"التواصل: افتح الإعلان وهتلاقي زر واتساب، بيفتح محادثة مع البائع برسالة جاهزة فيها اسم الإعلان. الدفع والتسليم وش لوش جوه الجامعة.",
howFaculty:"انت بتشوف إعلانات كل الكليات، وتقدر تفلتر بكليتك أو أي كلية من أيقونة الفلترة قبل «الكل». كليتك بتتحدد تلقائيًا من كود الجامعة ومش بتتغير.",
howPrice:"الأسعار اللي بقولها من الإعلانات الموجودة فعلًا دلوقتي.",
fallback:"أقدر أساعدك تدور في إعلانات كل الكليات، أو أشرح لك النشر والتواصل. جرّب تسألني عن حاجة محتاجها.",
cheapest:"أرخص إعلانات البيع دلوقتي:",
freeList:"الإعلانات المجانية:",noFree:"مفيش إعلانات مجانية دلوقتي.",
footerUni:"جامعة المنصورة الأهلية",footerAddr:"مدينة جمصة — محافظة الدقهلية، جمهورية مصر العربية",
footerRights:"© جميع الحقوق محفوظة لجامعة المنصورة الأهلية",
footerNote:"SwapMNU — منصة تبادل طلاب الجامعة.",
codeLabel:"الكود",adminTag:"إدارة",notifications:"الإشعارات",noNotifications:"مفيش إشعارات لسه",allRead:"كله مقروء",notifEmptySub:"هيوصلك هنا أي إعلان جديد ينزل في كليتك أول ما يتنشر.",newListingNotif:"إعلان جديد في الكلية",newBadge:"جديد",filter:"فلترة",sortBy:"الترتيب",resetFilters:"إعادة تعيين",showResults:"عرض النتائج",
loadMore:"عرض المزيد",retry:"حاول تاني",loading:"جاري التحميل…",
genericErr:"حصلت مشكلة، حاول تاني.",loadErr:"ما قدرناش نحمّل الإعلانات. اتأكد من النت وحاول تاني.",
waitLogin:"جاري الدخول…",waitCheck:"جاري التأكد…",waitCreate:"جاري إنشاء الحساب…",waitPublish:"جاري النشر…",waitSave:"جاري الحفظ…",
deleted:"اتحذف الإعلان",completedToast:"اتعلّم الإعلان إنه تم",
maxListings:"وصلت للحد الأقصى: 10 إعلانات متاحة. كمّل أو احذف إعلان الأول.",
photoErr:"حصلت مشكلة في رفع الصور، جرّب تاني.",
publishErr:"ما قدرناش ننشر الإعلان، جرّب تاني بعد شوية.",
sessionErr:"جلستك انتهت، سجل دخول تاني وحاول مرة كمان.",
netErr:"اتأكد من النت وحاول تاني.",
accountCreated:"اتعمل حسابك، سجل دخول دلوقتي.",
assistantDown:"المساعد مش متاح دلوقتي، جرب البحث في الرئيسية."}};
const ICONS={
 home:'<svg viewBox="0 0 24 24"><path d="M3.5 10.8 12 3.5l8.5 7.3"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h4v-6h3v6h4a1 1 0 0 0 1-1V9.5"/></svg>',
 favs:'<svg viewBox="0 0 24 24"><path d="M12 20.3C6.4 16.6 3 13.3 3 9.6 3 6.9 5 5 7.6 5c1.7 0 3.4 1 4.4 2.5C13 6 14.7 5 16.4 5 19 5 21 6.9 21 9.6c0 3.7-3.4 7-9 10.7Z"/></svg>',
 post:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
 profile:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.4-3.4 4.2-5 7.5-5s6.1 1.6 7.5 5"/></svg>',
 list:'<svg viewBox="0 0 24 24"><path d="M8.5 6h12M8.5 12h12M8.5 18h12"/><circle cx="4" cy="6" r="1.1" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1.1" fill="currentColor" stroke="none"/></svg>',
 save:'<svg viewBox="0 0 24 24"><path d="M6 3.5h12V21l-6-4-6 4Z"/></svg>',
 out:'<svg viewBox="0 0 24 24"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="m10 8-4 4 4 4M6 12h11"/></svg>',
 assistant:'<svg viewBox="0 0 24 24"><path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4Z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z"/></svg>',
 bell:'<svg viewBox="0 0 24 24"><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15Z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/></svg>',
 heart:'<svg viewBox="0 0 24 24"><path d="M12 20.3C6.4 16.6 3 13.3 3 9.6 3 6.9 5 5 7.6 5c1.7 0 3.4 1 4.4 2.5C13 6 14.7 5 16.4 5 19 5 21 6.9 21 9.6c0 3.7-3.4 7-9 10.7Z"/></svg>',
 all:'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>',
 sale:'<svg viewBox="0 0 24 24"><path d="M4 4h7l9 9-7 7-9-9Z"/><circle cx="8.5" cy="8.5" r="1.4"/></svg>',
 swap:'<svg viewBox="0 0 24 24"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg>',
 free:'<svg viewBox="0 0 24 24"><path d="M4 10h16v10H4zM12 10v10M3 6.5h18V10H3z"/><path d="M12 6.5c-4 0-4.5-4-2-4 1.8 0 2 2.2 2 4Zm0 0c4 0 4.5-4 2-4-1.8 0-2 2.2-2 4Z"/></svg>',
 books:'<svg viewBox="0 0 24 24"><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.7A1.7 1.7 0 0 0 5 19.7Z"/><path d="M5 18.5A1.5 1.5 0 0 1 6.5 17H19v4H6.5A1.5 1.5 0 0 1 5 19.5Z"/></svg>',
 tools:'<svg viewBox="0 0 24 24"><path d="m14.5 6.5 3-3 3 3-3 3M13 8 4.5 16.5a2.1 2.1 0 0 0 3 3L16 11"/><path d="m15 5 4 4"/></svg>',
 coat:'<svg viewBox="0 0 24 24"><path d="m8 4-4 3 2 3 2-1v11h8V9l2 1 2-3-4-3a4 4 0 0 1-8 0Z"/></svg>',
 elec:'<svg viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/></svg>',
 other:'<svg viewBox="0 0 24 24"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></svg>',
 condNew:'<svg viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z"/></svg>',
 condLike:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.4 2.4 4.6-5"/></svg>',
 condUsed:'<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 3v4h-4"/></svg>',
 sortNew:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/></svg>',
 sortLow:'<svg viewBox="0 0 24 24"><path d="M7 4v13m0 0-3.5-3.5M7 17l3.5-3.5M17 20V7m0 0 3.5 3.5M17 7l-3.5 3.5"/></svg>',
 sortHigh:'<svg viewBox="0 0 24 24"><path d="M7 20V7m0 0L3.5 10.5M7 7l3.5 3.5M17 4v13m0 0 3.5-3.5M17 17l-3.5-3.5"/></svg>',
 filter:'<svg viewBox="0 0 24 24"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/></svg>',
 camera:'<svg viewBox="0 0 24 24"><path d="M4 8h2.5l1.8-2.5h7.4L17.5 8H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13.5" r="3.5"/></svg>',
 idcard:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 17c.7-1.6 1.7-2.3 3-2.3s2.3.7 3 2.3M15 9h4M15 13h4"/></svg>',
 send:'<svg viewBox="0 0 24 24"><path d="M21 3 10.5 13.5M21 3l-6.8 18-3.7-7.5L3 9.8Z"/></svg>',
 whatsapp:'<svg viewBox="0 0 24 24"><path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5Z"/><path d="M9.2 8.6c.2-.5.5-.5.8-.5h.6c.2 0 .4.1.5.4l.7 1.7c.1.2 0 .4-.1.6l-.5.6a6.8 6.8 0 0 0 2.5 2.5l.6-.5c.2-.1.4-.2.6-.1l1.7.7c.3.1.4.3.4.5v.6c0 .3-.1.6-.5.8-2.9 1.2-7.7-3.6-6.5-6.5Z"/></svg>',
 pencil:'<svg viewBox="0 0 24 24"><path d="M16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1 1-4Z"/><path d="m14.5 6.5 3 3"/></svg>',
 trash:'<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/></svg>',
 lock:'<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
 uni:'<svg viewBox="0 0 24 24"><path d="m12 4 9 4-9 4-9-4Z"/><path d="M5 10v6M12 12v6M19 10v6M3.5 20h17"/></svg>',
 cap:'<svg viewBox="0 0 24 24"><path d="m12 5 10 4.5L12 14 2 9.5Z"/><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5M22 9.5V15"/></svg>',
 phone:'<svg viewBox="0 0 24 24"><path d="M6.6 3.5h3l1.5 4.5-2 1.5a13 13 0 0 0 5.4 5.4l1.5-2 4.5 1.5v3a2 2 0 0 1-2.2 2A17.5 17.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z"/></svg>',
 info:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
 check:'<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
};
/* ---------- state ---------- */
const LS_SESSION="swapmnu_session_v1";
let session=null,profile=null,booting=true,bootOffline=false;
let view="home",profilePanel="",notifSnapshot=null,authTab="login",signupStep=1,signupInfo=null;
let filters={q:"",fac:"all",cat:"all",type:"all",cond:"all",sort:"new"},chatLog=[],editingId="",postState={cat:"",type:"sale",cond:""};
let feed={items:[],cursor:null,hasMore:false,loading:false,error:"",seq:0,loaded:false};
let favIds=new Set(),favCache=null,favLoading=false,favError="",favFilter="all",detailId="",detailPrev="home";
let mineCache=null,mineLoading=false,mineFilter="all",mineError="";
let accountStats=null,accountStatsLoading=false;
let unreadCount=0;
let notifTimer=null,notifPolling=false,notifBaseline=false,lastNotifId="",lastNotifAt="",detailScrollY=0,notifAudio=null,notifSoundReady=false;
const listingsById=new Map(),signedCache=new Map();
let photosData=[];
/* Bounded caches (review fix 5): FIFO-evict oldest beyond 500 entries so
   long sessions cannot grow these Maps without limit. Map preserves
   insertion order; re-setting an existing key refreshes its position. */
const CACHE_MAX=500;
function cacheSet(map,key,val){if(map.has(key))map.delete(key);map.set(key,val);while(map.size>CACHE_MAX)map.delete(map.keys().next().value);}
let searchTimer=null,authBusy=false,chatBusy=false;
/* P1 frontend (20261230p1): auth generation guards every async loader so a
   slow response for a previous account can never render after logout/login
   on a shared device. Bump on logout and on every new session. */
let authGen=0,photoBusy=0,photoQueue=Promise.resolve(),publishBusy=false;
let favVersion=0,statsVersion=0,pendingFeedRefresh=false,postDraft=null;
let phoneRpcMissing=false,myProfileRpcMissing=false,transformDisabled=false,phoneLimitHit=false;
const favChains=new Map(),resignAt=new Map();
const staleGen=g=>g!==authGen;
const $=id=>document.getElementById(id);
const t=k=>T.ar[k]||k;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const UUID_RE=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const safeId=id=>UUID_RE.test(String(id??""))?String(id):"";
const safeImg=src=>{src=String(src??"");return (/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src)||/^img\/[a-z-]+\.png$/.test(src)||src.startsWith(SB_URL+"/storage/v1/"))?src:"";};
const safePrice=v=>{const n=Number(v);return Number.isFinite(n)?Math.min(1000000,Math.max(0,Math.round(n))):0;};
const safeType=v=>["sale","swap","free"].includes(v)?v:"free";
const safeWa=v=>{const d=String(v??"").replace(/\D/g,"");return /^20\d{10}$/.test(d)?d:"";};
const cleanText=(v,max)=>String(v??"").replace(/[\u0000-\u001F\u007F]/g," ").replace(/\s+/g," ").trim().slice(0,max);
const cleanDesc=(v,max)=>String(v??"").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g," ").trim().slice(0,max);
function normalizeArabic(v){
 return String(v??"")
  .replace(/[\u064B-\u065F\u0670\u0640]/g,"")
  .replace(/[أإآٱ]/g,"ا").replace(/ؤ/g,"و").replace(/ئ/g,"ي")
  .replace(/ة/g,"ه").replace(/ى/g,"ي")
  .replace(/[٠-٩]/g,d=>String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
  .replace(/[۰-۹]/g,d=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
  .toLowerCase();
}
function arabicVariants(word){
 /* Variants at ANY position (mid-word hamza included), capped: fully
    normalized, original, every single-position substitution, then BFS
    combinations. Diacritics/tatweel stripped, Arabic digits folded. */
 const raw=String(word||"").replace(/[\u064B-\u065F\u0670\u0640]/g,"");
 const norm=normalizeArabic(raw);
 const alt={"ا":["ا","أ","إ","آ"],"ه":["ه","ة"],"ي":["ي","ى","ئ"],"و":["و","ؤ"]};
 const seen=new Set([raw,norm]),out=[norm];
 if(raw&&raw!==norm)out.push(raw);
 const chars=[...norm];
 for(let i=0;i<chars.length&&out.length<32;i++){
  for(const o of (alt[chars[i]]||[])){
   if(o===chars[i])continue;
   const v=chars.slice(0,i).join("")+o+chars.slice(i+1).join("");
   if(!seen.has(v)){seen.add(v);out.push(v);if(out.length>=32)break;}
  }
 }
 let frontier=[norm];
 while(out.length<32&&frontier.length){
  const next=[];
  for(const base of frontier){
   const bc=[...base];
   for(let i=0;i<bc.length&&out.length<32;i++){
    for(const o of (alt[bc[i]]||[])){
     if(o===bc[i])continue;
     const v=bc.slice(0,i).join("")+o+bc.slice(i+1).join("");
     if(!seen.has(v)){seen.add(v);out.push(v);next.push(v);if(out.length>=32)break;}
    }
   }
   if(out.length>=32)break;
  }
  frontier=next;
 }
 /* Arabic-Indic digit spellings for any digit in the word. */
 if(/\d/.test(norm)&&out.length<32){
  const ar=norm.replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[Number(d)]);
  if(!seen.has(ar))out.push(ar);
 }
 return [...new Set(out.filter(Boolean))].slice(0,32);
}
function arabicIlikeConds(q){
 const words=String(q||"").trim().split(/\s+/).filter(Boolean).slice(0,3);
 if(!words.length)return "";
 return "and("+words.map(w=>"or("+arabicVariants(w).flatMap(v=>["title.ilike.*"+v+"*","description.ilike.*"+v+"*"]).join(",")+")").join(",")+")";
}
function highlight(text,q){
 const words=String(q||"").trim().split(/\s+/).filter(w=>w.length>1);
 if(!words.length)return esc(text);
 const cls={"ا":"[اأإآٱ]","ه":"[هة]","ي":"[يىئ]","و":"[وؤ]"};
 const pat=words.map(w=>[...normalizeArabic(w)].map(ch=>{
  const e=ch.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  const base=cls[ch]||(/[0-9]/.test(ch)?"["+ch+"٠١٢٣٤٥٦٧٨٩"[0]+"-"+ch+"]":e);
  return (cls[ch]?base:/[0-9]/.test(ch)?"["+ch+"٠١٢٣٤٥٦٧٨٩".charAt(1+Number(ch))+"]":e)+"[\u064B-\u065F\u0670\u0640]*";
 }).join("")).join("|");
 let re;try{re=new RegExp("("+pat+")","gi");}catch(e){return esc(text);}
 return String(text??"").split(re).map((part,i)=>i%2?`<mark>${esc(part)}</mark>`:esc(part)).join("");
}
const fac=id=>FACULTIES.find(f=>f.id===Number(id));
const facName=id=>fac(id)?fac(id).ar:"";
const deptOf=id=>DEPTS.find(x=>x.id===Number(id))||null;
const deptName=id=>{const d=deptOf(id);return d?d.code+" · "+d.ar:"";};
const deptCode=id=>{const d=deptOf(id);return d?d.code:"";};
const catName=id=>{const c=CATS.find(x=>x.id===id);return c?c.ar:id;};
const me=()=>profile;
const displayName=name=>{const parts=String(name||"").trim().split(/\s+/).filter(Boolean);if(parts.length<3)return parts.join(" ");const compoundSecond=["عبد","عوض","نور","سيف","حسام","علاء","بهاء","ضياء","شمس","نصر","جاد","أبو","ابو"];const compoundThird=["الله","الدين","الرحمن","الرحيم"];return (compoundThird.includes(parts[2])||compoundSecond.includes(parts[1]))?parts.slice(0,3).join(" "):parts.slice(0,2).join(" ");};
const greetingWord=hour=>(hour>=5&&hour<18)?"نهارك سعيد":"مساء الخير";
function toast(msg){const el=$("toast");el.textContent=msg;el.style.display="block";clearTimeout(el._t);el._t=setTimeout(()=>el.style.display="none",2600);}
function condName(c){return c==="new"?t("condNew"):c==="like_new"?t("condLike"):t("condUsed");}
function typeName(ty){return ty==="sale"?t("sale"):ty==="swap"?t("swap"):t("free");}
function priceHtml(l){
 if(l.type==="sale")return `<div class="price">${safePrice(l.price).toLocaleString("en-US")} <small>${t("egp")}</small></div>`;
 if(l.type==="swap")return `<div class="price">${t("swap")}</div>`;
 return `<div class="price">${t("free")}</div>`;
}
/* photos is a unified [{path,url}] array (review fix 1): path and signed
   url can never drift out of index alignment. url may be "" when signing
   failed; display helpers skip those, path order stays 1:1 with sort_order. */
function listingPhotos(l){return (Array.isArray(l.photos)?l.photos:[]).map(ph=>safeImg(ph&&ph.url)).filter(Boolean).slice(0,5);}
function listingPhotoPaths(l){return (Array.isArray(l.photos)?l.photos:[]).map(ph=>ph&&ph.path).filter(Boolean);}
function isNewListing(l){return Date.now()-l.created<=2*24*3600e3;}
/* Image speed: cards/assistant/my-listings request a small transformed
   thumbnail from the same signed URL; if transforms are not enabled on
   the project the first error disables them for the session and every
   thumb falls back to the original signed URL (see img error handler).
   Signed URLs are reused from signedCache across views/re-entry until
   5 minutes before expiry; the service worker also caches the image
   bytes keyed without the token, so leaving and re-entering is instant. */
function thumbUrl(url,w){
 if(!url||transformDisabled||!url.includes("/storage/v1/object/sign/"))return url;
 return url.replace("/storage/v1/object/sign/","/storage/v1/render/image/sign/")
  +(url.includes("?")?"&":"?")+"width="+w+"&quality=70&resize=contain";
}
function imgAttrs(src,full,eager){
 return `src="${src}"${full&&full!==src?` data-full="${full}"`:""} loading="${eager?"eager":"lazy"}" decoding="async"${eager?' fetchpriority="high"':""}`;
}
/* ---------- session + Supabase transport ---------- */
function saveSession(){try{localStorage.setItem(LS_SESSION,JSON.stringify(session));}catch(e){}}
function loadSession(){try{const raw=localStorage.getItem(LS_SESSION);session=raw?JSON.parse(raw):null;
 if(!session||!session.access_token)session=null;}catch(e){session=null;}}
function clearSession(){session=null;try{localStorage.removeItem(LS_SESSION);}catch(e){}}
function sessionUserId(){
 if(session&&session.user&&session.user.id)return session.user.id;
 try{const p=JSON.parse(atob(session.access_token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")));return p.sub||"";}catch(e){return "";}
}
let refreshPromise=null,refreshInvalid=false;
function fetchTimeout(url,opts={},ms=15000){
 const ctl=new AbortController();
 const timer=setTimeout(()=>ctl.abort(),ms);
 const {timeoutMs,...rest}=opts;
 return fetch(url,{...rest,signal:ctl.signal}).catch(e=>{
  if(e&&e.name==="AbortError"){const err=new Error(t("netErr"));err.name="TimeoutError";err.status=0;throw err;}
  throw e;
 }).finally(()=>clearTimeout(timer));
}
async function refreshSession(){
 if(refreshPromise)return refreshPromise;
 if(!session||!session.refresh_token)return false;
 const gen=authGen,token=session.refresh_token;
 refreshPromise=(async()=>{
 try{
  const res=await fetchTimeout(SB_URL+"/auth/v1/token?grant_type=refresh_token",{method:"POST",
   headers:{apikey:SB_KEY,"Content-Type":"application/json"},
   body:JSON.stringify({refresh_token:token})},12000);
  if(!res.ok){refreshInvalid=(res.status===400||res.status===401||res.status===403);return false;}
  const data=await res.json();
  if(!data.access_token){refreshInvalid=true;return false;}
  if(staleGen(gen)||!session||session.refresh_token!==token)return false;
  refreshInvalid=false;
  session={...session,...data};saveSession();return true;
 }catch(e){refreshInvalid=false;return false;} /* network/timeout: keep session */
 })().finally(()=>{refreshPromise=null;});
 return refreshPromise;
}
async function ensureFresh(){
 if(!session)return;
 const exp=session.expires_at?session.expires_at*1000:(session._expMs||0);
 if(exp&&exp-Date.now()<60000)await refreshSession();
}
function purgeImageCache(){
 try{if(window.caches)caches.delete("swapmnu-images-v1").catch(()=>{});}catch(e){}
}
function forceLogout(){
 authGen++;authBusy=false;chatBusy=false;publishBusy=false;
 stopNotifPolling();clearSession();profile=null;favIds=new Set();favCache=null;mineCache=null;accountStats=null;unreadCount=0;
 listingsById.clear();signedCache.clear();chatLog=[];view="home";profilePanel="";authTab="login";signupStep=1;signupInfo=null;
 editingId="";photosData=[];postDraft=null;postState={cat:"",type:"sale",cond:""};
 detailId="";notifSnapshot=null;notifBaseline=false;lastNotifId="";lastNotifAt="";
 favFilter="all";mineFilter="all";favLoading=false;mineLoading=false;accountStatsLoading=false;
 filters={q:"",fac:"all",cat:"all",type:"all",cond:"all",sort:"new"};
 clearTimeout(searchTimer);closeSheet();purgeImageCache();
 feed={items:[],cursor:null,hasMore:false,loading:false,error:"",seq:feed.seq+1,loaded:false};
 try{history.replaceState({swap:1,view:"home"},"",location.pathname+location.search);}catch(e){}
 render();
}
async function apiFetch(url,opts={},retry=true){
 await ensureFresh();
 const gen=authGen;
 const headers={apikey:SB_KEY,Authorization:"Bearer "+((session&&session.access_token)||SB_KEY),...(opts.headers||{})};
 const res=await fetchTimeout(url,{...opts,headers},opts.timeoutMs||15000);
 if(res.status===401&&session&&retry&&!staleGen(gen)){
  if(await refreshSession())return apiFetch(url,opts,false);
  if(refreshInvalid){forceLogout();}
  else{const err=new Error(t("netErr"));err.status=0;err.name="TimeoutError";throw err;} /* offline refresh: session kept */
 }
 return res;
}
function serverMessage(data,status){
 /* Never surface PostgREST hint/details (they can contain SQL/GRANT text
    and failing-row contents). data.error = Arabic Edge Function message;
    data.message is only matched by publishErrorAr regexes, not shown raw. */
 if(data&&typeof data==="object")return data.error||data.message||("HTTP "+status);
 return "HTTP "+status;
}
async function rest(path,opts={}){
 const headers={"Content-Type":"application/json",...(opts.headers||{})};
 const res=await apiFetch(SB_URL+"/rest/v1/"+path,{...opts,headers,timeoutMs:opts.timeoutMs||15000});
 const text=await res.text();
 let data=null;try{data=text?JSON.parse(text):null;}catch(e){data=text;}
 if(!res.ok){const err=new Error(serverMessage(data,res.status));err.status=res.status;err.body=data;throw err;}
 return {data,headers:res.headers,status:res.status};
}
async function fnCall(name,body,useAuth){
 const headers={apikey:SB_KEY,"Content-Type":"application/json",
  Authorization:"Bearer "+(useAuth&&session?session.access_token:SB_KEY)};
 if(useAuth)await ensureFresh();
 if(useAuth&&session)headers.Authorization="Bearer "+session.access_token;
 const res=await fetchTimeout(SB_URL+"/functions/v1/"+name,{method:"POST",headers,body:JSON.stringify(body||{})},name==="assistant"?30000:20000);
 const text=await res.text();
 let data=null;try{data=text?JSON.parse(text):null;}catch(e){data=null;}
 if(!res.ok){const err=new Error(serverMessage(data,res.status));err.status=res.status;err.body=data;throw err;}
 return data||{};
}
const LISTING_SELECT="id,seller_id,faculty_id,department_id,title,description,category,type,price_egp,swap_for,condition,status,created_at,listing_images(storage_path,sort_order)";
async function signPaths(paths){
 const now=Date.now(),missing=[];
 [...new Set(paths.filter(Boolean))].forEach(p=>{
  const hit=signedCache.get(p);
  if(!hit||hit.exp<now+300000)missing.push(p);
 });
 if(missing.length){
  try{
   const res=await apiFetch(SB_URL+"/storage/v1/object/sign/listing-images",{method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({expiresIn:3600,paths:missing})});
   if(res.ok){
    const arr=await res.json();
    (Array.isArray(arr)?arr:[]).forEach(row=>{
     if(row&&row.path&&row.signedURL)cacheSet(signedCache,row.path,{url:SB_URL+"/storage/v1"+row.signedURL,exp:now+3600e3});
    });
   }
  }catch(e){/* photos fall back to placeholder; listing data still shows */}
 }
 const out={};
 paths.forEach(p=>{const hit=signedCache.get(p);if(hit)out[p]=hit.url;});
 return out;
}
/* Phone RPC contract (migration 0009):
   POST rpc/get_seller_phone {p_listing_id} -> phone string;
     error "phone reveal limit reached" when the daily cap is hit.
   POST rpc/get_my_profile {} -> own profile incl. phone/code/role.
   Publish sequence: this frontend ships BEFORE 0009 safely — RPC first,
   and only on 404/function-missing does it fall back to the old single-row
   profiles phone select. Any other RPC error (limit etc.) never falls
   back. After 0009 + column revoke, the fallback path simply never runs.
   Seller cards select only id,full_name,faculty_id,department_id. */
function rpcMissing(e){return e&&(e.status===404||/PGRST202|get_seller_phone|get_my_profile/i.test(String(e.message||"")+" "+JSON.stringify(e.body||"")));}
async function fetchSellerPhone(listingId,sellerId){
 if(!phoneRpcMissing){
  try{
   const {data}=await rest("rpc/get_seller_phone",{method:"POST",body:JSON.stringify({p_listing_id:listingId})});
   return safeWa(typeof data==="string"?data:(data&&data.phone));
  }catch(e){
   if(/phone reveal limit/i.test(String(e.message||""))){phoneLimitHit=true;return "";}
   if(!rpcMissing(e))return "";
   phoneRpcMissing=true;
  }
 }
 try{
  const {data}=await rest("profiles?select=whatsapp_number&id=eq."+sellerId+"&limit=1");
  return safeWa(((data||[])[0]||{}).whatsapp_number);
 }catch(e){return "";}
}
async function enrichListings(rows,includePhone){
 const gen=authGen;
 rows=Array.isArray(rows)?rows:[];
 if(!rows.length)return [];
 const sellerIds=[...new Set(rows.map(r=>r.seller_id).filter(Boolean))];
 const sellers={};
 if(sellerIds.length){
  try{
   const {data}=await rest("profiles?select=id,full_name,faculty,level,avatar_url&id=in.("+sellerIds.join(",")+")");
   (data||[]).forEach(p=>{sellers[p.id]=p;});
  }catch(e){/* seller names degrade gracefully */}
 }
 const paths=[];
 rows.forEach(r=>(r.listing_images||[]).forEach(im=>paths.push(im.storage_path)));
 const signed=await signPaths(paths);
 const phones={};
 if(includePhone){
  for(const r of rows)phones[r.id]=await fetchSellerPhone(r.id,r.seller_id);
 }
 if(staleGen(gen))return [];
 return rows.map(r=>{
  const seller=sellers[r.seller_id]||{};
  const images=(r.listing_images||[]).slice().sort((a,b)=>a.sort_order-b.sort_order);
  const prev=listingsById.get(r.id)||{};
  const l={id:r.id,sellerId:r.seller_id,fac:r.faculty_id,deptId:r.department_id,
   dept:deptCode(r.department_id)||deptCode(seller.department_id),
   title:r.title,desc:r.description||"",cat:r.category,type:r.type,
   price:r.price_egp,swapFor:r.swap_for||"",cond:r.condition,status:r.status,
   created:Date.parse(r.created_at)||0,createdAt:r.created_at,fetchedAt:Date.now(),
   seller:seller.full_name||prev.seller||"",sellerDeptId:seller.department_id||null,
   wa:includePhone?(phones[r.id]||""):(prev.wa||""),
   photos:images.map(im=>({path:im.storage_path,url:signed[im.storage_path]||""}))};
  cacheSet(listingsById,l.id,l);
  return l;
 });
}
async function fetchListing(id){
 const gen=authGen;
 const {data}=await rest("listings?select="+LISTING_SELECT+"&id=eq."+encodeURIComponent(id)+"&limit=1");
 const list=await enrichListings(data||[],true);
 if(staleGen(gen))return null;
 return list[0]||null;
}
async function fetchListingsByIds(ids){
 const wanted=(ids||[]).map(safeId).filter(Boolean);
 if(!wanted.length)return [];
 const missing=wanted.filter(id=>!listingsById.has(id));
 if(missing.length){
  const {data}=await rest("listings?select="+LISTING_SELECT+"&status=eq.available&id=in.("+missing.join(",")+")");
  await enrichListings(data||[]);
 }
 return wanted.map(id=>listingsById.get(id)).filter(Boolean);
}
/* ---------- feed (cursor pagination, 20/page) ---------- */
function feedQuery(cursor){
 const u=me(),p=new URLSearchParams();
 p.set("select",LISTING_SELECT);
 if(filters.fac!=="all")p.set("faculty_id","eq."+filters.fac);
 p.set("status","eq.available");
 if(filters.type!=="all")p.set("type","eq."+filters.type);
 if(filters.cat!=="all")p.set("category","eq."+filters.cat);
 if(filters.cond!=="all")p.set("condition","eq."+filters.cond);
 const conds=[];
 const q=cleanText(filters.q,80).replace(/[%_,()*\\]/g," ").replace(/\s+/g," ").trim();
 if(q)conds.push(arabicIlikeConds(q));
 if(cursor){
  const c=cursor.created_at,i=cursor.id,pr=cursor.price_egp;
  if(filters.sort==="low"||filters.sort==="high"){
   const op=filters.sort==="low"?"gt":"lt";
   if(pr===null||pr===undefined)conds.push("or(and(price_egp.is.null,created_at.lt."+c+"),and(price_egp.is.null,created_at.eq."+c+",id.lt."+i+"))");
   else conds.push("or(price_egp."+op+"."+pr+",and(price_egp.eq."+pr+",created_at.lt."+c+"),and(price_egp.eq."+pr+",created_at.eq."+c+",id.lt."+i+"),price_egp.is.null)");
  }else conds.push("or(created_at.lt."+c+",and(created_at.eq."+c+",id.lt."+i+"))");
 }
 if(conds.length===1){if(conds[0].startsWith("and("))p.set("and",conds[0].slice(3));else p.set("or",conds[0].slice(2));}
 else if(conds.length>1)p.set("and","("+conds.join(",")+")");
 p.set("order",filters.sort==="low"?"price_egp.asc.nullslast,created_at.desc,id.desc"
  :filters.sort==="high"?"price_egp.desc.nullslast,created_at.desc,id.desc"
  :"created_at.desc,id.desc");
 p.set("limit","21");
 return "listings?"+p.toString();
}
async function loadFeed(reset){
 if(!me())return;
 const gen=authGen,seq=++feed.seq;
 feed.loading=true;feed.error="";
 if(reset){feed.cursor=null;feed.hasMore=false;}
 renderFeed();
 try{
  const {data}=await rest(feedQuery(reset?null:feed.cursor));
  if(seq!==feed.seq||staleGen(gen))return;
  const rows=data||[];
  feed.hasMore=rows.length>20;
  const page=await enrichListings(rows.slice(0,20));
  if(seq!==feed.seq||staleGen(gen))return;
  feed.items=reset?page:feed.items.concat(page);
  const last=rows[Math.min(20,rows.length)-1];
  feed.cursor=last?{created_at:last.created_at,id:last.id,price_egp:last.price_egp}:feed.cursor;
  feed.loaded=true;
 }catch(e){
  if(seq!==feed.seq||staleGen(gen))return;
  feed.error=t("loadErr");
  if(reset)feed.items=[];
 }finally{
  if(seq===feed.seq&&!staleGen(gen)){feed.loading=false;renderFeed();}
 }
}
function feedHtml(){
 if(feed.loading&&!feed.items.length)
  return `<div class="skel-grid" aria-busy="true" aria-label="${t("loading")}">${'<div class="skel"><i class="sk-img"></i><i class="sk-line"></i><i class="sk-line short"></i></div>'.repeat(4)}</div>`;
 if(feed.error&&!feed.items.length)
  return `<div class="empty"><span class="empty-ic">${ICONS.all}</span><p>${esc(feed.error)}</p><button class="btn gold" onclick="loadFeed(true)">${t("retry")}</button></div>`;
 if(!feed.items.length)
  return `<div class="empty"><span class="empty-ic">${ICONS.all}</span><p>${t("noResults")}</p><button class="btn gold" onclick="clearFilters()">مسح البحث والفلاتر</button></div>`;
 return `<div class="grid">${feed.items.map((l,i)=>cardHtml(l,i)).join("")}</div>`
  +(feed.error?`<p class="muted" style="text-align:center;margin-top:14px">${esc(feed.error)}</p>`:"")
  +(feed.hasMore?`<div style="margin-top:16px"><button class="btn ghost" ${feed.loading?"disabled":""} onclick="loadFeed(false)">${feed.loading?t("loading"):t("loadMore")}</button></div>`:"");
}
let lastFeedHtml="";
function renderFeed(){
 const el=$("feed");if(!el||view!=="home")return;
 const html=feedHtml();
 if(html===lastFeedHtml&&el.innerHTML)return; /* no flicker on identical refresh */
 const y=window.scrollY;lastFeedHtml=html;el.innerHTML=html;
 if(y&&Math.abs(window.scrollY-y)>2)window.scrollTo({top:y});
}
function cardHtml(l,idx){
 const fav=favIds.has(l.id),id=safeId(l.id),photos=listingPhotos(l);
 const status=l.type==="free"?t("free"):condName(l.cond);
 return `<article class="card" tabindex="0" role="button" aria-label="${esc(cleanText(l.title,80))}" onclick="openDetail('${id}')" onkeydown="cardKey(event,'${id}')">
  <div class="card-photo">
   ${photos.length?`<img ${imgAttrs(thumbUrl(photos[0],400),photos[0],idx<4)} alt="${esc(cleanText(l.title,80))}" width="400" height="300">`:`<div class="ph-ic" aria-hidden="true">${ICONS.other}</div>`}
   ${l.photos&&l.photos.length>1?`<span class="photo-count">${ICONS.all} ${l.photos.length}</span>`:""}
   <button class="heart ${fav?"on":""}" data-fav-id="${id}" onclick="event.stopPropagation();toggleFav('${id}')" aria-label="${fav?"إزالة من المفضلة":"حفظ في المفضلة"}: ${esc(cleanText(l.title,80))}" aria-pressed="${fav}">${ICONS.heart}</button>
   <span class="status-badge${l.type==="free"?" free":""}">${esc(status)}</span>
  </div>
  <div class="card-body">
   <h3>${highlight(cleanText(l.title,80),filters.q)}</h3>
   ${priceHtml(l)}
   <div class="card-meta"><span class="card-fac">${esc(facName(l.fac))}</span>${l.dept?`<span class="dept-pill" dir="ltr">${esc(l.dept)}</span>`:""}</div>
  </div>
 </article>`;
}
function cardKey(e,id){
 if(e.target.closest("button,a"))return;
 if(e.key==="Enter"||e.key===" "){e.preventDefault();openDetail(id);}
}
/* ---------- favorites ---------- */
async function loadFavIds(){
 if(!me())return false;
 const gen=authGen,ver=favVersion;
 try{
  const {data}=await rest("favorites?select=listing_id,listings!inner(status)&user_id=eq."+me().id+"&listings.status=eq.available");
  if(staleGen(gen))return false;
  if(ver!==favVersion)return loadFavIds(); /* optimistic toggle happened mid-flight */
  favIds=new Set((data||[]).map(r=>r.listing_id));
  if(view==="home"){lastFeedHtml="";renderFeed();}
  return true;
 }catch(e){return false;}
}
async function loadFavs(){
 if(!me())return;
 const gen=authGen;
 favLoading=true;favError="";if(view==="favs")render();
 try{
  if(!favIds.size&&!(await loadFavIds()))throw new Error(t("loadErr"));
  const ids=[...favIds];
  if(!ids.length){favCache=[];}
  else{
   const {data}=await rest("listings?select="+LISTING_SELECT+"&status=eq.available&order=created_at.desc,id.desc&id=in.("+ids.join(",")+")");
   favCache=await enrichListings(data||[]);
  }
 }catch(e){if(staleGen(gen))return;favError=t("loadErr");if(!favCache)favCache=[];}
 if(staleGen(gen))return;
 favLoading=false;if(view==="favs")render();
}
function paintFavButtons(id){
 const fav=favIds.has(id);
 document.querySelectorAll('[data-fav-id="'+id+'"]').forEach(b=>{
  b.classList.toggle("on",fav);b.setAttribute("aria-pressed",fav?"true":"false");
 });
 const dh=document.querySelector(".detail-heart");
 if(dh&&detailId===id){dh.classList.toggle("on",fav);dh.setAttribute("aria-pressed",fav?"true":"false");}
}
function toggleFav(id){
 if(!safeId(id)||!me())return Promise.resolve();
 const gen=authGen,uid=me().id;
 const wasFav=favIds.has(id);
 favVersion++;
 if(wasFav)favIds.delete(id);else favIds.add(id);
 if(accountStats&&accountStats.favs!==null){accountStats.favs=Math.max(0,accountStats.favs+(wasFav?-1:1));statsVersion++;}
 paintFavButtons(id);
 if(view==="favs"&&wasFav&&favCache){
  favCache=favCache.filter(l=>l.id!==id);
  const card=document.querySelector('article.card[onclick*="'+id+'"]');
  if(card&&favCache.length)card.remove();else render();
 }
 const prev=favChains.get(id)||Promise.resolve();
 const run=prev.then(async()=>{
  if(staleGen(gen))return;
  try{
   if(wasFav)await rest("favorites?user_id=eq."+uid+"&listing_id=eq."+id,{method:"DELETE",headers:{Prefer:"return=minimal"}});
   else await rest("favorites",{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({user_id:uid,listing_id:id})});
  }catch(e){
   if(staleGen(gen))return;
   /* Roll back only if no newer toggle superseded this state. */
   if(favIds.has(id)===!wasFav){
    favVersion++;
    if(wasFav)favIds.add(id);else favIds.delete(id);
    if(accountStats&&accountStats.favs!==null){accountStats.favs=Math.max(0,accountStats.favs+(wasFav?1:-1));statsVersion++;}
    paintFavButtons(id);
   }
   toast(t("genericErr"));
   if(view==="favs")loadFavs();
  }
 });
 favChains.set(id,run.finally(()=>{if(favChains.get(id)===run)favChains.delete(id);}));
 return run;
}
function setFavFilter(v){
 favFilter=v;
 if(view!=="favs"){render();return;}
 document.querySelectorAll(".fav-chips .chip").forEach((c,i)=>c.classList.toggle("on",["all","sale","swap","free"][i]===v));
 const wrap=$("favGrid");if(wrap)wrap.innerHTML=favGridHtml();else render();
}
function favGridHtml(){
 const all=favCache||[];
 const list=favFilter==="all"?all:all.filter(l=>l.type===favFilter);
 return favError&&!all.length?`<div class="empty"><span class="empty-ic">${ICONS.favs}</span><p>${esc(favError)}</p><button class="btn gold" onclick="loadFavs()">${t("retry")}</button></div>`
  :list.length?`<div class="grid">${list.map((l,i)=>cardHtml(l,i)).join("")}</div>`
  :all.length?`<div class="empty"><span class="empty-ic">${ICONS.favs}</span><p>مفيش مفضلة في النوع ده.</p></div>`
  :`<div class="empty"><span class="empty-ic">${ICONS.favs}</span><p>${t("noFavs")}</p><button class="btn gold" onclick="go('home')">تصفح الإعلانات</button></div>`;
}
function favsHtml(){
 const u=me();
 const head=`<section class="page-head"><div class="page-head-txt"><p class="page-kicker">محفوظة عندك</p><h1>${t("favs")}</h1></div><img class="fac-logo" src="${ASSETS[fac(u.fac).logo]}" alt="شعار كلية ${esc(facName(u.fac))}" loading="eager" decoding="async" width="96" height="96"></section>
 <div class="chips filter-row fav-chips">${[["all",t("all")],["sale",t("sale")],["swap",t("swap")],["free",t("free")]].map(([v,label])=>`<button class="chip ${favFilter===v?"on":""}" onclick="setFavFilter('${v}')"><span>${esc(label)}</span></button>`).join("")}</div>`;
 if(favLoading&&!favCache)return head+`<div class="skel-grid" aria-busy="true" aria-label="${t("loading")}">${'<div class="skel"><i class="sk-img"></i><i class="sk-line"></i><i class="sk-line short"></i></div>'.repeat(4)}</div>`;
 return head+`<div id="favGrid">${favGridHtml()}</div>`;
}
/* ---------- my listings ---------- */
async function loadMine(){
 if(!me()||mineLoading)return;
 const gen=authGen;
 mineLoading=true;mineError="";
 try{
  const {data}=await rest("listings?select="+LISTING_SELECT+"&seller_id=eq."+me().id+"&order=created_at.desc,id.desc&limit=50");
  mineCache=await enrichListings(data||[]);
 }catch(e){if(staleGen(gen))return;mineError=t("loadErr");if(!mineCache)mineCache=[];}
 if(staleGen(gen))return;
 mineLoading=false;
 if(view==="profile")render();
}
/* Account stats from backend counts (exact count, no rows fetched):
   my listings (all), favorites rows, completed listings (تم التبادل). */
async function countRows(path){
 const {headers}=await rest(path,{headers:{Prefer:"count=exact",Range:"0-0"}});
 const total=Number((headers.get("content-range")||"").split("/")[1]);
 return Number.isFinite(total)?total:null;
}
async function loadAccountStats(){
 if(!me()||accountStatsLoading)return;
 const gen=authGen,ver=statsVersion;
 accountStatsLoading=true;
 try{
  const [listings,favs,completed]=await Promise.all([
   countRows("listings?select=id&seller_id=eq."+me().id),
   countRows("favorites?select=listing_id,listings!inner(status)&user_id=eq."+me().id+"&listings.status=eq.available"),
   countRows("listings?select=id&seller_id=eq."+me().id+"&status=eq.completed")]);
  if(staleGen(gen))return;
  accountStats={listings,favs,completed};
  if(ver!==statsVersion){accountStatsLoading=false;return loadAccountStats();}
 }catch(e){/* fall back to caches in profileHtml */}
 if(staleGen(gen))return;
 accountStatsLoading=false;
 if(view==="profile"&&!profilePanel)render();
}
/* ---------- notifications (derived, no fan-out rows) ---------- */
let bellKey="";
function updateBell(){
 const b=$("bellBtn");if(!b)return;
 const k=(me()?me().id:"")+"|"+unreadCount;
 if(k===bellKey&&b.innerHTML)return;
 bellKey=k;
 if(!me()){b.style.display="none";return;}
 b.style.display="inline-grid";b.setAttribute("aria-label",t("notifications"));
 b.innerHTML=ICONS.bell+(unreadCount?`<span class="bell-dot" aria-label="إشعارات جديدة"></span>`:"");
}
function unlockNotifSound(){
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  if(!notifAudio)notifAudio=new AC();
  if(notifAudio.state==="suspended")notifAudio.resume();
  notifSoundReady=notifAudio.state==="running";
 }catch(e){}
}
function playNotifSound(){
 if(!notifAudio||notifAudio.state!=="running")return;
 try{
  const t0=notifAudio.currentTime;
  [880,1318.5].forEach((f,i)=>{
   const o=notifAudio.createOscillator(),g=notifAudio.createGain();
   o.type="sine";o.frequency.value=f;
   g.gain.setValueAtTime(0.0001,t0+i*0.14);
   g.gain.exponentialRampToValueAtTime(0.16,t0+i*0.14+0.02);
   g.gain.exponentialRampToValueAtTime(0.0001,t0+i*0.14+0.32);
   o.connect(g);g.connect(notifAudio.destination);
   o.start(t0+i*0.14);o.stop(t0+i*0.14+0.36);
  });
  if(navigator.vibrate)navigator.vibrate(60);
 }catch(e){}
}
async function loadUnread(announce){
 if(!me()||notifPolling)return;
 const gen=authGen;
 notifPolling=true;
 try{
  const p=new URLSearchParams({select:"id,title,created_at",faculty_id:"eq."+me().fac,
   seller_id:"neq."+me().id,status:"eq.available",
   created_at:"gt."+(me().seenAt||new Date(0).toISOString()),
   order:"created_at.desc,id.desc"});
  const {data,headers}=await rest("listings?"+p.toString(),{headers:{Prefer:"count=exact",Range:"0-0"}});
  const range=headers.get("content-range")||"";
  const total=Number(range.split("/")[1]);
  if(staleGen(gen))return;
  const prev=unreadCount,prevAt=lastNotifAt;
  unreadCount=Number.isFinite(total)?total:0;
  const latest=(data||[])[0]||null;
  lastNotifId=latest?String(latest.id):"";
  lastNotifAt=latest?String(latest.created_at||""):"";
  const isNew=notifBaseline&&latest&&lastNotifAt>prevAt&&unreadCount>0;
  notifBaseline=true;
  updateBell();
  if(announce&&isNew){
   if(document.visibilityState==="hidden"||!document.hasFocus()){
    showBrowserNotif("إعلان جديد في كليتك",cleanText(latest.title,80));
   }else{
    playNotifSound();
    toast("إعلان جديد في كليتك: "+cleanText(latest.title,60));
   }
   if(view==="notifications"){
    /* Refresh in place, preserving reading position (no jump/reset). */
    const y=window.scrollY;
    openNotifications(false,true).then(()=>window.scrollTo({top:y}));
   }else if(view==="home"){
    /* Never yank the feed while reading/scrolled/searching. */
    if(window.scrollY<80&&!filters.q)loadFeed(true);
    else pendingFeedRefresh=true;
   }
  }
 }catch(e){/* bell count is best-effort */}
 finally{notifPolling=false;}
}
function stopNotifPolling(){if(notifTimer){clearTimeout(notifTimer);notifTimer=null;}}
function scheduleNotifPolling(){
 stopNotifPolling();
 if(!me())return;
 notifTimer=setTimeout(async()=>{
  if(me())await loadUnread(true); /* hidden tabs too: browser notif path */
  scheduleNotifPolling();
 },document.visibilityState==="visible"?30000:60000);
}
function startNotifPolling(){
 notifBaseline=false;lastNotifId="";lastNotifAt="";
 loadUnread(false).finally(scheduleNotifPolling);
}
function relTime(ts){
 const d=Date.now()-(ts||0);
 if(d<60e3)return "دلوقتي";
 if(d<3600e3){const m=Math.floor(d/60e3);return m===1?"منذ دقيقة":m===2?"منذ دقيقتين":m<=10?"منذ "+m+" دقائق":"منذ "+m+" دقيقة";}
 if(d<86400e3){const h=Math.floor(d/3600e3);return h===1?"منذ ساعة":h===2?"منذ ساعتين":h<=10?"منذ "+h+" ساعات":"منذ "+h+" ساعة";}
 if(d<2*86400e3)return "أمس";
 const days=Math.floor(d/86400e3);if(days===2)return "منذ يومين";if(days===7)return "منذ أسبوع";if(days>7&&days%7===0)return "منذ "+(days/7)+" أسابيع";return "منذ "+days+" يوم";
}
function notifPermState(){return ("Notification" in window)?Notification.permission:"unsupported";}
async function showBrowserNotif(title,body){
 if(notifPermState()!=="granted")return;
 try{
  const reg=("serviceWorker" in navigator)?await navigator.serviceWorker.getRegistration():null;
  const opts={body:body||"",icon:"icon-192.png",badge:"icon-192.png",tag:"swapmnu-new-listing",renotify:true,dir:"rtl",lang:"ar"};
  if(reg&&reg.showNotification)await reg.showNotification(title,opts);
  else new Notification(title,opts);
 }catch(e){}
}
async function enableBrowserNotifs(){
 if(notifPermState()==="unsupported"){toast("المتصفح ده مش بيدعم الإشعارات");return;}
 try{
  const p=await Notification.requestPermission();
  if(p==="granted"){
   await showBrowserNotif("SwapMNU","إشعارات المتصفح اتفعّلت. هيوصلك تنبيه عند نزول إعلان جديد في كليتك.");
   toast("اتفعّلت إشعارات المتصفح");
  }else if(p==="denied")toast("الإشعارات محظورة من إعدادات المتصفح");
  else toast("اختار Allow عشان تفعّل الإشعارات");
 }catch(e){toast("ما قدرناش نفعّل الإشعارات");}
 if(view==="notifications")render();
}
function notifEnableHtml(){
 const p=notifPermState();
 if(p==="unsupported")return "";
 if(p==="granted")return `<div class="notif-enable is-on"><span>${ICONS.bell}</span><div><b>إشعارات المتصفح مفعّلة</b><small>هيوصلك تنبيه عند نزول إعلان جديد في كليتك حتى لو التبويب في الخلفية.</small></div></div>`;
 if(p==="denied")return `<div class="notif-enable"><span>${ICONS.bell}</span><div><b>إشعارات المتصفح محظورة</b><small>فعّلها من إعدادات الموقع في المتصفح عشان توصلك التنبيهات.</small></div></div>`;
 return `<button type="button" class="notif-enable" onclick="enableBrowserNotifs()"><span>${ICONS.bell}</span><div><b>فعّل إشعارات المتصفح</b><small>اضغط واختار Allow عشان يوصلك تنبيه عند نزول إعلان جديد في كليتك.</small></div></button>`;
}
function notificationsHtml(){
 const head=`<section class="notif-head"><h1>${t("notifications")}</h1><button class="page-back" onclick="go('home')" aria-label="رجوع"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5.5-6.5 6.5 6.5 6.5"/></svg></button></section>`+notifEnableHtml();
 if(notifSnapshot===null)
  return head+`<div class="notif-empty-card"><span class="notif-empty-ic" aria-hidden="true">${ICONS.bell}</span><h2>${t("loading")}</h2></div>`;
 const items=notifSnapshot;
 if(!items.length)
  return head+`<div class="notif-empty-card"><span class="notif-empty-ic" aria-hidden="true">${ICONS.bell}</span><h2>${t("noNotifications")}</h2><p>${t("notifEmptySub")}</p></div>`;
 const cards=items.map(n=>`<button class="notif-card-item" onclick="openDetail('${safeId(n.listing.id)}')">
   <span class="n-ic">${ICONS.bell}</span>
   <span class="n-txt"><b>${esc(n.title)}</b><small>${esc(cleanText(n.sub,80))}</small></span>
   <span class="n-time">${esc(relTime(n.listing.created))}</span>
   ${n.read?"":'<span class="n-dot" aria-label="جديد"></span>'}
  </button>`).join("");
 const anyUnread=items.some(n=>!n.read);
 return head+(anyUnread?`<button class="mark-read mark-read-top" onclick="markAllRead()">تعليم الكل كمقروء</button>`:"")+`<div class="notif-cards" aria-live="polite">${cards}</div>`;
}
async function markAllRead(){
 const gen=authGen;
 try{
  await rest("rpc/mark_notifications_seen",{method:"POST",body:"{}"});
  if(staleGen(gen))return;
  if(profile)profile.seenAt=new Date().toISOString();
  unreadCount=0;lastNotifId="";lastNotifAt="";updateBell();
  if(notifSnapshot)notifSnapshot.forEach(n=>n.read=true);
  if(view==="notifications")render();
 }catch(e){toast(t("loadErr"));}
}
async function openNotifications(push=true,keepScroll=false){
 if(!me())return;
 const gen=authGen,already=view==="notifications";
 view="notifications";
 if(push&&!already)history.pushState({swap:1,view:"notifications"},"","#notifications");
 if(!keepScroll){notifSnapshot=null;render();window.scrollTo({top:0});}
 try{
  const p=new URLSearchParams({select:LISTING_SELECT,faculty_id:"eq."+me().fac,
   seller_id:"neq."+me().id,status:"eq.available",
   created_at:"gt."+(me().seenAt||new Date(0).toISOString()),
   order:"created_at.desc,id.desc",limit:"50"});
  const {data}=await rest("listings?"+p.toString());
  if(staleGen(gen))return;
  const list=await enrichListings(data||[]);
  if(staleGen(gen))return;
  const readIds=new Set((notifSnapshot||[]).filter(n=>n.read).map(n=>n.listing.id));
  notifSnapshot=list.map(l=>({listing:l,title:"إعلان جديد في كليتك",sub:l.title,read:readIds.has(l.id)}));
 }catch(e){if(staleGen(gen))return;if(!keepScroll)notifSnapshot=[];toast(t("loadErr"));}
 if(view==="notifications"&&!staleGen(gen))render();
}
/* ---------- chrome + routing ---------- */
function footerHtml(){return `<img class="flogo" src="img/uni-logo.png" alt="شعار جامعة المنصورة الأهلية" loading="lazy" decoding="async" width="124" height="124"><div class="footer-name"><b>${t("footerUni")}</b></div><div class="footer-rule"></div><div>${t("footerAddr")}</div><div class="footer-links"><span class="mnu-ltr">info@mansnu.edu.eg</span><span class="mnu-ltr">01067705333</span><a href="https://www.mansnu.edu.eg" target="_blank" rel="noopener" class="mnu-ltr">mansnu.edu.eg</a></div><div class="footer-legal"><button type="button" onclick="go('privacy')">الخصوصية وشروط الاستخدام</button></div><div>${t("footerRights")}</div><div class="muted">${t("footerNote")}</div>`;}
let chromeKey="";
function applyChrome(){
 document.documentElement.lang="ar";
 document.documentElement.dir="rtl";
 updateBell();
 const key=(me()?me().id:"")+"|"+view+"|"+(me()?"1":"0");
 if(key===chromeKey)return; /* header/footer/nav untouched: no flicker */
 chromeKey=key;
 $("footerBox").innerHTML=footerHtml();
 const nav=$("bottomNav");
 const hdr=$("appHeader");if(hdr)hdr.style.display=me()?"":"none";
 document.body.classList.toggle("auth-page",!me()&&view!=="privacy");
 if(me()){
  nav.style.display="block";
  const items=[["home",t("home")],["favs",t("favs")],["post",t("post")],["assistant",t("assistant")],["profile",t("profile")]];
  $("navWrap").innerHTML=items.map(([v,label])=>`<button class="${v}-btn ${view===v?"on":""}${v==="post"?" post-btn":""}" onclick="go('${v}')" aria-label="${esc(label)}" aria-current="${view===v?"page":"false"}"><span class="ic">${ICONS[v]}</span>${esc(label)}</button>`).join("");
 }else nav.style.display="none";
}
function navHash(v){return "#"+v;}
function capturePostDraft(){
 if(view!=="post")return;
 const title=$("pTitle");if(!title)return;
 postDraft={key:editingId||"new",title:title.value,desc:($("pDesc")||{}).value||"",
  price:($("pPrice")||{}).value||"",swapFor:($("pSwap")||{}).value||"",
  cat:postState.cat,type:postState.type,cond:postState.cond,
  photos:photosData.slice()};
}
function go(v,push=true){
 capturePostDraft();closeSheet();
 const same=view===v;
 view=v;
 if(push&&!same)history.pushState({swap:1,view:v},"",navHash(v));
 else history.replaceState({swap:1,view:v},"",navHash(v));
 if(v==="profile")profilePanel="";
 if(v==="post"&&!same){editingId="";photosData=[];if(postDraft&&postDraft.key!=="new")postDraft=null;}
 render();void document.body.offsetHeight;window.scrollTo({top:0});
 if(v==="home"){pendingFeedRefresh=false;loadFeed(true);}
 else if(v==="favs")loadFavs();
 else if(v==="profile"){loadMine();loadAccountStats();}
}
function openPanel(p,push=true){view="profile";profilePanel=p;if(push)history.pushState({swap:1,view:"profile",panel:p},"","#profile/"+p);render();window.scrollTo({top:0});if(p==="listings")loadMine();}
function render(){
 document.documentElement.style.setProperty("--sbw",Math.max(0,innerWidth-document.documentElement.clientWidth)+"px");
 document.body.dataset.view=me()?view:(view==="privacy"?"privacy":"auth");
 document.body.dataset.panel=view==="profile"?profilePanel:"";
 document.body.classList.toggle("home-hero",!!me()&&view==="home");
 applyChrome();
 if(booting&&!me()){
  $("app").innerHTML=`<div class="auth-card"><div class="auth-hero"><span class="auth-app-logo" dir="ltr" aria-label="SwapMNU"><svg viewBox="35 35 180 180" aria-hidden="true"><rect x="45" y="45" width="160" height="160" rx="38" fill="#0A2145"/><path d="M82 118 L125 75 L168 118 L152 118 L125 91 L98 118 Z" fill="#FFFFFF"/><path d="M74 132 L92 132 L125 165 L158 132 L176 132 L125 183 Z" fill="#CC9831"/></svg></span><h1>SwapMNU</h1><p class="sub">${t("loading")}</p></div></div>`;
  return;
 }
 if(view==="privacy"){$("app").innerHTML=privacyHtml();return;}
 if(!me()){$("app").innerHTML=authHtml();return;}
 if(view==="home")$("app").innerHTML=homeHtml();
 else if(view==="favs")$("app").innerHTML=favsHtml();
 else if(view==="post"){$("app").innerHTML=postHtml(editingId?listingsById.get(editingId):null);attachPhoto();}
 else if(view==="assistant")$("app").innerHTML=assistantHtml();
 else if(view==="profile")$("app").innerHTML=profileHtml();
 else if(view==="notifications")$("app").innerHTML=notificationsHtml();
 else if(view==="detail")$("app").innerHTML=detailHtml();
}

/* ---------- privacy + terms ---------- */
function privacyHtml(){
 const back=me()?"go('profile')":"history.replaceState(null,'',location.pathname+location.search);view='home';render()";
 return `<section class="legal-page">
  <section class="legal-head"><button type="button" class="page-back" onclick="${back}" aria-label="رجوع"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5.5-6.5 6.5 6.5 6.5"/></svg></button><div><p class="page-kicker">SwapMNU</p><h1>الخصوصية وشروط الاستخدام</h1><p>آخر تحديث: 27 ديسمبر 2026</p></div></section>
  <article class="legal-card">
   <h2>إيه هي SwapMNU؟</h2>
   <p>منصة تبادل لطلاب جامعة المنصورة الأهلية. كل طالب يشوف إعلانات كل الكليات ويقدر يفلتر بالكلية، والتواصل والدفع والتسليم بيتموا مباشرة بين الطلاب عبر واتساب وداخل الجامعة. SwapMNU مش طرف في البيع أو التبديل ومش بيستلم فلوس.</p>
   <h2>البيانات اللي بنجمعها</h2>
   <ul><li>الاسم والكلية والقسم من كشف الجامعة، وكودك الجامعي للتحقق من هويتك: كشف الجامعة محفوظ بصورة مشفرة (HMAC)، وكودك في حسابك بيظهر لك انت بس ومقنّع في بيانات الحساب.</li><li>رقم واتساب اللي بتسجله، وبيظهر لطلاب الجامعة لما يفتحوا إعلانك عشان يتواصلوا معاك.</li><li>إعلاناتك وصورها ووصفها وسعرها، والمفضلة، ووقت آخر قراءة للإشعارات.</li><li>جلسة الدخول على جهازك عشان تفضل مسجل دخولك.</li></ul>
   <p>مش بنطلب بيانات دفع، ومش بنبيع بياناتك، ومش بنعرض كودك الجامعي لزمايلك.</p>
   <h2>المساعد والذكاء الاصطناعي</h2>
   <p>مساعد SwapMNU بيدور في إعلانات كل الكليات ومش بيخترع إعلانات. لو خدمة Gemini مفعلة، سؤالك وبيانات الإعلانات المرشحة ممكن تتبعت لGoogle لصياغة الرد، من غير اسمك أو كودك الجامعي أو رقمك. ما تكتبش بيانات حساسة في أسئلة المساعد.</p>
   <h2>قواعد النشر والاستخدام</h2>
   <ul><li>انشر بس حاجات تملكها ومسموح بتداولها داخل الجامعة، بصور ووصف وسعر حقيقيين.</li><li>ممنوع الإعلانات المضللة أو المسيئة أو المخالفة لقواعد الجامعة والقانون، وممنوع انتحال شخصية أو استخدام كود طالب تاني.</li><li>حد أقصى 10 إعلانات نشطة و5 صور للإعلان. عدّل إعلانك أو علّمه «تم التبادل» أو احذفه لما يخلص.</li><li>قابل الطرف التاني في مكان آمن داخل الجامعة، وافحص الحاجة قبل الدفع. المنصة مش مسؤولة عن جودة الحاجة أو إتمام الاتفاق.</li></ul>
   <h2>الحذف والتواصل</h2>
   <p>تقدر تحذف إعلاناتك في أي وقت من «إعلاناتي». لطلب حذف حسابك أو تصحيح بياناتك أو الإبلاغ عن إعلان، تواصل مع إدارة SwapMNU. ممكن نحتفظ بسجلات محدودة للحماية من إساءة الاستخدام أو للامتثال لطلب رسمي من الجامعة.</p>
   <h2>تعديل الشروط</h2>
   <p>ممكن نحدّث الصفحة دي مع تطور المنصة، وهنغيّر تاريخ آخر تحديث فوق. استمرارك في الاستخدام بعد التحديث يعني قبولك للنسخة الجديدة.</p>
  </article></section>`;
}
/* ---------- auth (Edge Functions: verify-code / complete-signup / login) ---------- */
const UNI_LOGO="img/uni-logo.png";
function authHtml(){
 const codeIcon='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 17c.7-1.6 1.7-2.3 3-2.3s2.3.7 3 2.3M15 9h4M15 13h4"/></svg>';
 const lockIcon='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
 const eyeIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="3"/></svg>';
 const field=(id,label,icon,attrs)=>`<div class="auth-field"><label for="${id}">${label}</label><div class="auth-input">${icon}<input id="${id}" ${attrs}>${attrs.includes('type="password"')?`<button type="button" class="eye-btn" onclick="togglePass('${id}',this)" aria-label="إظهار كلمة المرور" aria-pressed="false">${eyeIcon}</button>`:""}</div></div>`;
 const loginForm=field("liCode","الكود الجامعي",codeIcon,'maxlength="20" autocomplete="username" dir="ltr" inputmode="text" autocapitalize="characters" spellcheck="false" class="code-input" onkeydown="if(event.key===\'Enter\')doLogin()"')
  +field("liPass",t("password"),lockIcon,'type="password" maxlength="72" autocomplete="current-password" onkeydown="if(event.key===\'Enter\')doLogin()"')
  +`<button type="button" class="forgot" onclick="showErr('تواصل مع إدارة SwapMNU من رقم الواتساب المسجل عشان نصفّر كلمة المرور.')">نسيت كلمة المرور؟</button><div class="err" id="authErr" role="alert"></div>`
  +`<button class="btn auth-btn" id="authBtn" onclick="doLogin()">${t("loginBtn")}</button>`
  +`<div class="alt">لسه ما عندكش حساب؟ <button type="button" onclick="authTab='signup';signupStep=1;signupInfo=null;render()">إنشاء حساب جديد</button></div>`;
 let signupForm="";
 if(signupStep===1){
  signupForm=field("suCode","الكود الجامعي",codeIcon,'maxlength="20" autocomplete="username" dir="ltr" inputmode="text" autocapitalize="characters" spellcheck="false" class="code-input" onkeydown="if(event.key===\'Enter\')signupCheck()"')
   +`<div class="err" id="authErr" role="alert"></div><button class="btn auth-btn" id="authBtn" onclick="signupCheck()">${t("next")}</button>`
   +`<div class="alt">عندك حساب؟ <button type="button" onclick="authTab='login';render()">تسجيل الدخول</button></div>`;
 }else if(signupStep===2&&signupInfo){
  const f=FACULTIES.find(x=>x.ar===signupInfo.faculty);
  signupForm=`<div class="confirm-box"><img src="${f?ASSETS[f.logo]:ASSETS.logo}" alt="شعار كلية ${esc(signupInfo.faculty||"")}" loading="lazy" decoding="async" width="144" height="144"><br><span class="muted">${t("confirmYou")}</span>
   <b>${esc(signupInfo.name||"")}</b><span class="badge fac">${t("faculty")}: ${esc(signupInfo.faculty||"")}</span>
   ${signupInfo.department?`<div class="muted" style="margin-top:6px">${t("dept")}: ${esc(signupInfo.department)}</div>`:""}</div>
   <div style="height:14px"></div>
   <div class="row"><button class="btn ghost" onclick="signupStep=1;signupInfo=null;render()">${t("notMe")}</button>
   <button class="btn gold" onclick="signupStep=3;render()">${t("yesMe")}</button></div><div class="err" id="authErr" role="alert"></div>`;
 }else{
  signupForm=field("suPass",t("password"),lockIcon,'type="password" maxlength="72" autocomplete="new-password"')
   +field("suPass2",t("password2"),lockIcon,'type="password" maxlength="72" autocomplete="new-password"')
   +field("suWa",t("whatsapp"),codeIcon,'type="tel" maxlength="15" inputmode="tel" autocomplete="tel" required pattern="(?:\\+?20)?01[0125][0-9]{8}" placeholder="01xxxxxxxxx" onkeydown="if(event.key===\'Enter\')signupFinish()"')
   +`<div class="err" id="authErr" role="alert"></div><div style="height:14px"></div>`
   +`<div class="row"><button class="btn ghost" onclick="signupStep=2;render()">${t("back")}</button>`
   +`<button class="btn auth-btn" id="authBtn" onclick="signupFinish()">${t("createAccount")}</button></div>`;
 }
 const bgArt=`<div class="bg-art" aria-hidden="true">
<svg class="g" style="width:66px;top:330px;left:-12px;transform:rotate(-10deg)" viewBox="0 0 24 24" stroke-width="1.1"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>
<svg class="n" style="width:80px;top:470px;right:-22px" viewBox="0 0 24 24" stroke-width="1"><path d="M3 21h18M5 21v-9M9.5 21v-9M14.5 21v-9M19 21v-9M12 3 3 9h18Z"/></svg>
<svg class="n" style="width:54px;top:610px;left:8px;transform:rotate(8deg)" viewBox="0 0 24 24" stroke-width="1.1"><rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/></svg>
<svg class="g" style="width:64px;top:720px;right:-14px" viewBox="0 0 24 24" stroke-width="1.1"><path d="M12 4 2 9l10 5 10-5Z"/><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5M22 9v5"/></svg>
<svg class="f" style="width:22px;top:560px;left:52px" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/></svg>
<svg class="n" style="width:52px;top:770px;left:34px" viewBox="0 0 24 24" stroke-width="1.2"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>
<svg class="lap g" style="width:58px;top:330px;left:6%;transform:rotate(0deg)" viewBox="0 0 24 24" stroke-width="1.05"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/></svg>
<svg class="lap n" style="width:62px;top:500px;left:14%;transform:rotate(18deg)" viewBox="0 0 24 24" stroke-width="1.05"><rect x="3" y="9" width="18" height="6" rx="1"/><path d="M7 9v3M11 9v3M15 9v3M19 9v3"/></svg>
<svg class="lap g" style="width:60px;top:680px;left:7%;transform:rotate(0deg)" viewBox="0 0 24 24" stroke-width="1.05"><circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="10" ry="4.2"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)"/></svg>
<svg class="lap n" style="width:46px;top:800px;left:18%;transform:rotate(0deg)" viewBox="0 0 24 24" stroke-width="1.05"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 1 3.5 10.9c-.7.5-1 1.2-1 2.1h-5c0-.9-.3-1.6-1-2.1A6 6 0 0 1 12 3Z"/></svg>
<svg class="lap g" style="width:54px;top:420px;left:25%;transform:rotate(-6deg)" viewBox="0 0 24 24" stroke-width="1.05"><path d="M4 20 20 20 4 4Z"/><path d="m8 16 5 0L8 11Z"/></svg>
<svg class="lap n" style="width:56px;top:640px;left:24%;transform:rotate(8deg)" viewBox="0 0 24 24" stroke-width="1.05"><path d="M6 21v-8a6 6 0 0 1 12 0v8Z"/><path d="M9 21v-5h6v5M9 7a3 3 0 0 1 6 0"/></svg>
<svg class="lap g" style="width:48px;top:430px;left:68%;transform:rotate(-14deg)" viewBox="0 0 24 24" stroke-width="1.05"><path d="M17 3a2.8 2.8 0 1 1 4 4L8 20l-5 1 1-5Z"/><path d="m15 5 4 4"/></svg>
<svg class="lap n" style="width:62px;top:610px;left:76%;transform:rotate(0deg)" viewBox="0 0 24 24" stroke-width="1.05"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.7 2.6 4 5.7 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.7-4-9s1.3-6.4 4-9Z"/></svg>
<svg class="lap g" style="width:52px;top:330px;left:89%;transform:rotate(9deg)" viewBox="0 0 24 24" stroke-width="1.05"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v18M12 8h4M12 12h4"/></svg>
<svg class="lap n" style="width:50px;top:520px;left:92%;transform:rotate(-8deg)" viewBox="0 0 24 24" stroke-width="1.05"><path d="M10 3h4M11 3v6l-5.5 9A2.4 2.4 0 0 0 7.6 21h8.8a2.4 2.4 0 0 0 2.1-3L13 9V3"/><path d="M8 15h8"/></svg>
<svg class="lap g" style="width:58px;top:760px;left:86%;transform:rotate(0deg)" viewBox="0 0 24 24" stroke-width="1.05"><path d="M9 3h6M10 3v7l-4.5 8A2 2 0 0 0 7.2 21h9.6a2 2 0 0 0 1.7-3L14 10V3"/><path d="M8.5 15h7"/></svg>
<svg class="lap n" style="width:54px;top:790px;left:68%;transform:rotate(-6deg)" viewBox="0 0 24 24" stroke-width="1.05"><path d="M7 3h4M9 3v12a2 2 0 0 0 4 0V8M15 3h4M17 3v9a2 2 0 0 1-4 0"/></svg>
</div>`;
 const heroArt=`<div class="art" aria-hidden="true">
    <svg style="width:92px;top:18px;left:-18px;stroke:#F0A91B;opacity:.22" viewBox="0 0 24 24" stroke-width="1"><path d="M3 21h18M5 21v-9M9.5 21v-9M14.5 21v-9M19 21v-9M12 3 3 9h18Z"/></svg>
    <svg style="width:58px;top:26px;right:14px;stroke:#fff;opacity:.16;transform:rotate(12deg)" viewBox="0 0 24 24" stroke-width="1.1"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>
    <svg style="width:46px;bottom:16px;left:26px;stroke:#fff;opacity:.14" viewBox="0 0 24 24" stroke-width="1.1"><path d="M10 3h4M11 3v6l-5.5 9A2.4 2.4 0 0 0 7.6 21h8.8a2.4 2.4 0 0 0 2.1-3L13 9V3"/><path d="M8 15h8"/></svg>
    <svg style="width:54px;bottom:12px;right:-10px;stroke:#F0A91B;opacity:.20" viewBox="0 0 24 24" stroke-width="1.2"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>
<svg class="lap" style="width:56px;top:34px;left:11%;stroke:#F0A91B;opacity:.13;transform:rotate(0deg)" viewBox="0 0 24 24" stroke-width="1.05"><circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="10" ry="4.2"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)"/></svg>
<svg class="lap" style="width:48px;top:118px;left:18%;stroke:#ffffff;opacity:.10;transform:rotate(14deg)" viewBox="0 0 24 24" stroke-width="1.05"><path d="M17 3a2.8 2.8 0 1 1 4 4L8 20l-5 1 1-5Z"/><path d="m15 5 4 4"/></svg>
<svg class="lap" style="width:60px;top:178px;left:27%;stroke:#F0A91B;opacity:.13;transform:rotate(-10deg)" viewBox="0 0 24 24" stroke-width="1.05"><rect x="3" y="9" width="18" height="6" rx="1"/><path d="M7 9v3M11 9v3M15 9v3M19 9v3"/></svg>
<svg class="lap" style="width:46px;top:70px;left:35%;stroke:#ffffff;opacity:.10;transform:rotate(0deg)" viewBox="0 0 24 24" stroke-width="1.05"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 1 3.5 10.9c-.7.5-1 1.2-1 2.1h-5c0-.9-.3-1.6-1-2.1A6 6 0 0 1 12 3Z"/></svg>
<svg class="lap" style="width:54px;top:150px;left:61%;stroke:#F0A91B;opacity:.13;transform:rotate(-8deg)" viewBox="0 0 24 24" stroke-width="1.05"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/></svg>
<svg class="lap" style="width:56px;top:44px;left:69%;stroke:#ffffff;opacity:.10;transform:rotate(4deg)" viewBox="0 0 24 24" stroke-width="1.05"><path d="M4 20 20 20 4 4Z"/><path d="m8 16 5 0L8 11Z"/></svg>
<svg class="lap" style="width:50px;top:128px;left:78%;stroke:#F0A91B;opacity:.13;transform:rotate(-9deg)" viewBox="0 0 24 24" stroke-width="1.05"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v18M12 8h4M12 12h4"/></svg>
<svg class="lap" style="width:64px;top:36px;left:86%;stroke:#ffffff;opacity:.10;transform:rotate(6deg)" viewBox="0 0 24 24" stroke-width="1.05"><path d="M12 4 2 9l10 5 10-5Z"/><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5M22 9v5"/></svg>
  </div>`;
 return `<div class="auth-ref">${bgArt}<div class="auth-page-inner">
<div class="hero">${heroArt}
  <span class="mark"><svg viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9.5 12 4l7 5.5" stroke="#fff"/><path d="M5 14.5 12 20l7-5.5" stroke="#F0A91B"/></svg></span>
  <div class="word" dir="ltr">Swap<b>MNU</b></div><p>${t("authSub")}</p>
</div>
<div class="card2"><h1>${authTab==="login"?"أهلًا بيك":"حساب جديد"}</h1>
${authTab==="signup"?`<div class="steps"><i class="${signupStep>=1?"on":""}"></i><i class="${signupStep>=2?"on":""}"></i><i class="${signupStep>=3?"on":""}"></i></div>`:""}
${bootOffline&&session?`<button type="button" class="btn primary" onclick="retryBoot()">حاول تاني</button>`:""}${authTab==="login"?loginForm:signupForm}</div>
<footer class="auth-footer"><div class="fwrap">${footerHtml()}</div></footer>
</div></div>`;
}
function togglePass(id,btn){const i=$(id);if(!i)return;const show=i.type==="password";i.type=show?"text":"password";btn.classList.toggle("on",show);btn.setAttribute("aria-pressed",show?"true":"false");btn.setAttribute("aria-label",show?"إخفاء كلمة المرور":"إظهار كلمة المرور");i.focus();}
function showErr(msg){const e=$("authErr");if(e){e.textContent=msg;e.style.display="block";}}
function setAuthBusy(busy,label){
 authBusy=busy;const b=$("authBtn");
 if(b){b.disabled=busy;if(label)b.textContent=label;}
}
async function loadProfile(){
 const gen=authGen,uid=sessionUserId();
 if(!uid)throw new Error(t("loginErr"));
 if(!myProfileRpcMissing){
  try{
   const {data}=await rest("rpc/get_my_profile",{method:"POST",body:"{}"});
   const row=Array.isArray(data)?data[0]:data;
   if(row&&row.id){
    if(staleGen(gen))return;
    profile={id:row.id,name:row.full_name,fac:row.faculty_id||(FACULTIES.find(f=>f.ar===row.faculty||f.slug===row.faculty)||{}).id,deptId:row.department_id,
     dept:deptCode(row.department_id),code:row.university_code||row.code||"",
     phone:row.whatsapp_number||row.phone||"",role:row.role||"student",seenAt:row.notifications_seen_at};
    return;
   }
   throw new Error(t("loginErr"));
  }catch(e){
   if(!rpcMissing(e))throw e;
   myProfileRpcMissing=true; /* pre-0009: old selects below */
  }
 }
 const {data}=await rest("profiles?select=id,full_name,faculty,level,avatar_url,university_code,whatsapp_number&id=eq."+uid+"&limit=1");
 const row=(data||[])[0];
 if(!row)throw new Error(t("loginErr"));
 let myCode="",myPhone="";
 try{const r=await rest("rpc/get_my_university_code",{method:"POST",body:"{}"});myCode=(r&&r.data)||"";}catch(e){}
 if(!myCode){try{const r2=await rest("profiles?select=university_code&id=eq."+uid+"&limit=1");myCode=((r2.data||[])[0]||{}).university_code||"";}catch(e){}}
 try{const r3=await rest("profiles?select=whatsapp_number&id=eq."+uid+"&limit=1");myPhone=((r3.data||[])[0]||{}).whatsapp_number||"";}catch(e){}
 if(staleGen(gen))return;
 profile={id:row.id,name:row.full_name,fac:row.faculty_id||(FACULTIES.find(f=>f.ar===row.faculty||f.slug===row.faculty)||{}).id,deptId:row.department_id,
  dept:deptCode(row.department_id),code:myCode,phone:myPhone,
  role:row.role||"student",seenAt:row.notifications_seen_at};
}
async function afterLogin(){
 authGen++;authBusy=false;
 listingsById.clear();signedCache.clear();favIds=new Set();unreadCount=0;lastFeedHtml="";chromeKey="";bellKey="";
 editingId="";photosData=[];postDraft=null;detailId="";
 booting=false;const h=location.hash.slice(1);view=["home","favs","post","assistant","profile","notifications","privacy"].includes(h.split("/")[0])?h.split("/")[0]:"home";profilePanel=view==="profile"?(h.split("/")[1]||""):"";chatLog=[];
 feed={items:[],cursor:null,hasMore:false,loading:false,error:"",seq:feed.seq+1,loaded:false};
 favCache=null;mineCache=null;accountStats=null;notifSnapshot=null;
 render();
 loadFeed(true);loadFavIds();startNotifPolling();
 if(view==="post"){editingId="";photosData=[];render();}
 if(view==="favs")loadFavs();else if(view==="profile"){loadMine();loadAccountStats();}else if(view==="notifications")openNotifications(false);
 if(location.hash.startsWith("#item="))openDetail(location.hash.slice(6));
}
async function doLogin(){
 if(authBusy)return;
 const code=cleanText($("liCode").value,20).replace(/\s+/g,"").toUpperCase(),pass=$("liPass").value;
 if(!code||!pass){showErr(t("loginErr"));return;}
 setAuthBusy(true,t("waitLogin"));
 try{
  const data=await fnCall("login",{code,password:pass},false);
  if(!data.session||!data.session.access_token)throw new Error(t("loginErr"));
  authGen++;session=data.session;
  if(session.expires_in&&!session.expires_at)session._expMs=Date.now()+session.expires_in*1000;
  saveSession();
  await loadProfile();
  await afterLogin();
 }catch(e){
  authGen++;clearSession();profile=null;
  setAuthBusy(false,t("loginBtn"));
  showErr(e.status===400||e.status===401?t("loginErr"):(!e.status?t("netErr"):(e.message||t("genericErr"))));
 }
}
async function signupCheck(){
 if(authBusy)return;
 const code=cleanText($("suCode").value,20).replace(/\s+/g,"").toUpperCase();
 if(!code){showErr(t("codeErr"));return;}
 setAuthBusy(true,t("waitCheck"));
 try{
  const data=await fnCall("verify-code",{code},false);
  if(!data.claimToken)throw new Error(t("codeErr"));
  signupInfo={code,name:data.name,faculty:data.faculty,department:data.department,claimToken:data.claimToken};
  signupStep=2;authBusy=false;render();
 }catch(e){
  setAuthBusy(false,t("next"));
  showErr(e.status===400?t("codeErr"):(!e.status?t("netErr"):(e.message||t("genericErr"))));
 }
}
async function signupFinish(){
 if(authBusy||!signupInfo)return;
 const p1=$("suPass").value,p2=$("suPass2").value;
 let wa=$("suWa").value.replace(/\D/g,"");
 if(wa.startsWith("0020"))wa=wa.slice(2);
 if(/^01[0125]\d{8}$/.test(wa))wa="20"+wa.slice(1);
 if(p1.length<8){showErr(t("passShort"));return;}
 if(p1!==p2){showErr(t("passMatch"));return;}
 if(!/^201[0125]\d{8}$/.test(wa)){showErr(t("needContact"));return;}
 setAuthBusy(true,t("waitCreate"));
 const code=signupInfo.code;
 try{
  await fnCall("complete-signup",{claimToken:signupInfo.claimToken,code,password:p1,phone:wa},false);
 }catch(e){
  setAuthBusy(false,t("createAccount"));
  showErr(e.message||t("genericErr"));
  return;
 }
 signupInfo=null;signupStep=1;authBusy=false;
 try{
  const data=await fnCall("login",{code,password:p1},false);
  if(!data.session||!data.session.access_token)throw new Error(t("loginErr"));
  authGen++;session=data.session;
  if(session.expires_in&&!session.expires_at)session._expMs=Date.now()+session.expires_in*1000;
  saveSession();await loadProfile();await afterLogin();
 }catch(e){
  authGen++;clearSession();profile=null;authTab="login";render();toast(t("accountCreated"));
 }
}
async function logout(){
 authGen++;stopNotifPolling(); /* in-flight loaders for this account die now */
 try{
  if(session)await apiFetch(SB_URL+"/auth/v1/logout",{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"},false);
 }catch(e){/* local logout still applies */}
 forceLogout();
}
/* ---------- home + filters ---------- */
function homeHtml(){
 const u=me();
 const chip=(group,val,label,icon)=>`<button class="chip ${val==="free"?"free-chip":""} ${filters[group]===val?"on":""}" onclick="setFilter('${group}','${val}')">${icon?ICONS[icon]:""}<span>${esc(label)}</span></button>`;
 return `
 <section class="hero">
   <div class="hero-person">
    <div class="hero-txt">
     <p class="hero-greet">${greetingWord(new Date().getHours())}</p>
     <h1>${esc(displayName(u.name))}</h1>
    </div>
    <img class="fac-logo" src="${ASSETS[fac(u.fac).logo]}" alt="شعار كلية ${esc(facName(u.fac))}" loading="eager" decoding="sync" width="96" height="96">
   </div>
   <div class="searchrow"><span class="search-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg></span><label class="sr-only" for="q">البحث في إعلانات كل الكليات</label><input id="q" type="search" maxlength="80" placeholder="دور على أداة، كتاب، بالطو…" value="${esc(filters.q)}" oninput="onSearch(this.value)"></div>
  </section>
 <div class="chips filter-row">
  <button class="chip filter-btn ${(filters.fac!=="all"||filters.cat!=="all"||filters.cond!=="all"||filters.sort!=="new")?"on":""}" onclick="openFilters()" aria-label="${t("filter")}">${ICONS.filter}${(filters.fac!=="all"||filters.cat!=="all"||filters.cond!=="all"||filters.sort!=="new")?'<i class="filter-dot"></i>':""}</button>
  ${chip("type","all",t("all"),"all")}${chip("type","sale",t("sale"),"sale")}${chip("type","swap",t("swap"),"swap")}${chip("type","free",t("free"),"free")}
 </div>
 <div id="feed" aria-live="polite">${feedHtml()}</div>`;
}
function onSearch(value){
 filters.q=value;
 clearTimeout(searchTimer);
 searchTimer=setTimeout(()=>loadFeed(true),350);
}
function setFilter(group,val){
 filters[group]=val;
 if(view==="home"){
  document.querySelectorAll(".filter-row .chip").forEach(c=>{
   const m=(c.getAttribute("onclick")||"").match(/setFilter\('type','(\w+)'\)/);
   if(m)c.classList.toggle("on",m[1]===filters.type);
  });
  lastFeedHtml="";loadFeed(true);
 }else{render();loadFeed(true);}
}
function setSheetFilter(group,val){
 filters[group]=val;
 /* Update sheet chips + filter dot in place: no sheet rebuild (flicker),
    no home re-render behind it. */
 document.querySelectorAll("#sheetBox .chip").forEach(c=>{
  const m=(c.getAttribute("onclick")||"").match(/setSheetFilter\('(\w+)','([^']+)'\)/);
  if(m&&m[1]===group)c.classList.toggle("on",m[2]===String(val));
 });
 const fb=document.querySelector(".filter-btn");
 if(fb){const active=filters.fac!=="all"||filters.cat!=="all"||filters.cond!=="all"||filters.sort!=="new";
  fb.classList.toggle("on",active);
  const dot=fb.querySelector(".filter-dot");
  if(active&&!dot)fb.insertAdjacentHTML("beforeend",'<i class="filter-dot"></i>');
  if(!active&&dot)dot.remove();}
 lastFeedHtml="";loadFeed(true);
}
function openFilters(){
 const chip=(group,val,label,icon)=>`<button class="chip ${filters[group]===val?"on":""}" onclick="setSheetFilter('${group}','${val}')">${icon?ICONS[icon]:""}<span>${esc(label)}</span></button>`;
 openSheet(`<button class="close-x" onclick="closeSheet()" aria-label="إغلاق">✕</button><h2 class="sheet-title"><span class="sheet-title-ic" aria-hidden="true">${ICONS.filter}</span>${t("filter")}</h2>
  <div class="chip-row-label">${t("faculty")}</div>
  <div class="chips sheet-chips">${chip("fac","all","كل الكليات","all")}${FACULTIES.map(f=>chip("fac",String(f.id),f.ar,"uni")).join("")}</div>
  <div class="chip-row-label">${t("category")}</div>
  <div class="chips sheet-chips">${chip("cat","all",t("all"),"all")}${CATS.map(c=>chip("cat",c.id,c.ar,c.icon)).join("")}</div>
  <div class="chip-row-label">${t("condition")}</div>
  <div class="chips sheet-chips">${chip("cond","all",t("anyCond"),"all")}${chip("cond","new",t("condNew"),"condNew")}${chip("cond","like_new",t("condLike"),"condLike")}${chip("cond","used",t("condUsed"),"condUsed")}</div>
  <div class="chip-row-label">${t("sortBy")}</div>
  <div class="chips sheet-chips">${chip("sort","new",t("sortNew"),"sortNew")}${chip("sort","low",t("sortLow"),"sortLow")}${chip("sort","high",t("sortHigh"),"sortHigh")}</div>
  <div class="row" style="margin-top:14px"><button class="btn ghost" onclick="resetSheetFilters()">${t("resetFilters")}</button>
  <button class="btn gold" onclick="closeSheet()">${t("showResults")}</button></div>`);
}
function resetSheetFilters(){
 filters.fac="all";filters.cat="all";filters.cond="all";filters.sort="new";
 ["fac","cat","cond","sort"].forEach(g=>setSheetFilter(g,filters[g]));
}
function clearFilters(){
 filters={q:"",fac:"all",cat:"all",type:"all",cond:"all",sort:"new"};
 lastFeedHtml="";render();loadFeed(true);
}
/* ---------- post / edit / publish ---------- */
function setPostField(group,val,btn){
 const allowed={cat:CATS.map(c=>c.id),type:["sale","swap","free"],cond:["new","like_new","used"]};
 if(!allowed[group]||!allowed[group].includes(val))return;
 postState[group]=val;
 const wrap=btn.closest(".choice-chips,.pub-seg");
 if(wrap)wrap.querySelectorAll("button").forEach(ch=>{ch.classList.toggle("on",ch===btn);ch.setAttribute("aria-pressed",ch===btn?"true":"false");});
 if(group==="type"){const pr=$("pPriceRow"),sr=$("pSwapRow");if(pr)pr.style.display=val==="sale"?"block":"none";if(sr)sr.style.display=val==="swap"?"block":"none";}
}
function postHtml(edit){
 const u=me();
 /* Category and condition are chosen by the seller (Mohamed 2026-12-27);
    new listings default to category="other", condition="used". */
 let l=edit||{title:"",desc:"",cat:"",type:"sale",price:"",swapFor:"",cond:"",photos:[]};
 const draftKey=edit?editingId:"new";
 if(postDraft&&postDraft.key===draftKey){
  l={...l,title:postDraft.title,desc:postDraft.desc,price:postDraft.price,swapFor:postDraft.swapFor,
     cat:postDraft.cat,type:postDraft.type,cond:postDraft.cond};
  photosData=postDraft.photos.slice(0,5);
 }else if(edit)photosData=(l.photos||[]).map(ph=>({src:ph.url||"",path:ph.path})).filter(p=>p.path||p.src).slice(0,5);
 else if(!edit&&view==="post"&&!postDraft)photosData=photosData.slice(0,5);
 postState={cat:CATS.some(c=>c.id===l.cat)?l.cat:"",type:safeType(l.type),cond:["new","like_new","used"].includes(l.cond)?l.cond:""};
 const seg=(val,label)=>`<button type="button" class="seg-btn ${postState.type===val?"on":""}" aria-pressed="${postState.type===val}" onclick="setPostField('type','${val}',this)">${esc(label)}</button>`;
 return `<section class="pub-page">
  <section class="page-head pub-head"><div class="page-head-txt"><p class="page-kicker">${edit?"تعديل إعلان":"إعلان جديد"}</p><h1>${edit?"عدّل إعلانك":t("postTitle")}</h1></div><img class="fac-logo" src="${ASSETS[fac(u.fac).logo]}" alt="شعار كلية ${esc(facName(u.fac))}" loading="eager" decoding="async" width="96" height="96"></section>
  <div class="pub-photos">
   <input id="pPhoto" class="sr-only" type="file" accept="image/*" multiple aria-label="ضيف صورة للإعلان">
   <div id="photoPrev"></div>
   <p class="photo-hint">${t("photo")}</p><div class="err" id="photoErr" role="alert" style="display:none"></div>
  </div>
  <div class="pub-seg" role="group" aria-label="${t("type")}">${seg("sale",t("sale"))}${seg("swap",t("swap"))}${seg("free",t("free"))}</div>
  <div class="pub-field"><label>${t("category")}</label><div class="pub-seg cat-seg" role="group" aria-label="${t("category")}">${CATS.map(c=>`<button type="button" class="seg-btn ${postState.cat===c.id?"on":""}" aria-pressed="${postState.cat===c.id}" onclick="setPostField('cat','${c.id}',this)">${esc(c.ar)}</button>`).join("")}</div></div>
  <div class="pub-field"><label>${t("condition")}</label><div class="pub-seg cond-seg" role="group" aria-label="${t("condition")}">${[["new",t("condNew")],["like_new",t("condLike")],["used",t("condUsed")]].map(([v,l])=>`<button type="button" class="seg-btn ${postState.cond===v?"on":""}" aria-pressed="${postState.cond===v}" onclick="setPostField('cond','${v}',this)">${l}</button>`).join("")}</div></div>
  <div class="pub-field"><label for="pTitle">${t("title")}</label><input id="pTitle" maxlength="80" placeholder="${t("titlePh")}" value="${esc(cleanText(l.title,80))}"></div>
  <div class="pub-field" id="pPriceRow" style="display:${postState.type==="sale"?"block":"none"}"><label for="pPrice">${t("price")}</label><input id="pPrice" type="number" inputmode="numeric" min="0" max="1000000" step="1" placeholder="450" value="${safePrice(l.price)||""}"></div>
  <div class="pub-field" id="pSwapRow" style="display:${postState.type==="swap"?"block":"none"}"><label for="pSwap">${t("swapWant")}</label><input id="pSwap" maxlength="80" placeholder="مثال: كتاب ميكانيكا" value="${esc(cleanText(l.swapFor||"",80))}"></div>
  <div class="pub-field"><label for="pDesc">${t("description")}</label><textarea id="pDesc" rows="3" maxlength="1000" placeholder="${t("descPh")}">${esc(cleanDesc(l.desc,1000))}</textarea></div>
  <div class="err" id="postErr" role="alert"></div>
  <button class="btn pub-submit" id="publishBtn" onclick="publishListing()">${edit?t("save"):t("publish")}</button>
 </section>`;
}
function dataUrlToBlob(dataUrl){
 const [head,b64]=dataUrl.split(",");
 const mime=(head.match(/data:(.*?);/)||[])[1]||"image/jpeg";
 const bin=atob(b64),bytes=new Uint8Array(bin.length);
 for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
 return new Blob([bytes],{type:mime});
}
async function uploadPhoto(path,blob){
 const res=await apiFetch(SB_URL+"/storage/v1/object/listing-images/"+path,{method:"POST",timeoutMs:45000,
  headers:{"Content-Type":"image/jpeg","x-upsert":"false"},body:blob});
 if(!res.ok){const err=new Error("upload failed "+res.status);err.status=res.status;throw err;}
}
/* Best-effort storage cleanup with one retry (review fix 6). If both
   attempts fail the objects become orphans: unreadable (private bucket,
   read policy needs a referencing listing) and removable by a periodic
   storage cleanup job. Callers must not fail user actions on this. */
async function deleteStoragePaths(paths){
 if(!paths.length)return;
 for(let attempt=0;attempt<2;attempt++){
  try{
   const res=await apiFetch(SB_URL+"/storage/v1/object/listing-images",{method:"DELETE",
    headers:{"Content-Type":"application/json"},body:JSON.stringify({prefixes:paths})});
   if(res.ok)return;
  }catch(e){/* retry once below */}
 }
}
/* Map backend publish/save failures (migration 0004 RPC + storage) to
   Arabic the student can act on; raw server text never reaches the UI.
   WARNING (review fix 9): these regexes match backend message TEXT from
   publish_listing / update_listing_images / triggers. Any change to those
   exception strings in migrations MUST be mirrored here, or errors fall
   back to the generic publishErr. Prefer stable error codes if the RPCs
   are ever revised. */
function publishErrorAr(e){
 const m=String((e&&e.message)||"");
 if(/active listing limit/i.test(m))return t("maxListings");
 if(/requires 1 to 5 photos|at least one photo/i.test(m))return t("needPhoto");
 if(/photo not uploaded|invalid photo path|duplicate photo paths|upload failed/i.test(m))return t("photoErr");
 if(/not authenticated|profile not found|jwt|unauthorized/i.test(m)||(e&&e.status===401))return t("sessionErr");
 if(e&&(e.name==="TypeError"||e.name==="TimeoutError"))return t("netErr"); /* fetch network failure */
 if(/check constraint|violates/i.test(m))return t("fillAll");
 return t("publishErr");
}
async function publishListing(){
 const u=me();if(!u||publishBusy)return;
 if(photoBusy>0){toast("استنى الصور تجهز الأول");await photoQueue.catch(()=>{});if(view!=="post")return;}
 publishBusy=true;
 try{await publishListingInner(u);}finally{publishBusy=false;}
}
async function publishListingInner(u){
 const gen=authGen;
 const title=cleanText($("pTitle").value,80),desc=cleanDesc($("pDesc").value,1000),type=safeType(postState.type);
 const price=Number($("pPrice").value||0),swapFor=cleanText($("pSwap").value,80);
 const err=$("postErr"),btn=$("publishBtn");
 const fail=msg=>{err.textContent=msg;err.style.display="block";if(btn){btn.disabled=false;btn.textContent=editingId?t("save"):t("publish");}};
 const photos=photosData.slice(0,5);
 if(!photos.length){fail(t("needPhoto"));return;}
 if(title.length<3||!desc||(type==="swap"&&!swapFor)){fail(t("fillAll"));return;}
 if(type==="sale"&&(!Number.isFinite(price)||price<=0||price>1000000)){fail("اكتب سعر صحيح أكبر من صفر وحتى 1,000,000 جنيه.");return;}
 const cat=postState.cat,cond=postState.cond;
 if(!CATS.some(c=>c.id===cat)||!["new","like_new","used"].includes(cond)){fail("اختار التصنيف وحالة الحاجة الأول.");return;}
 const fields={title,description:desc,category:cat,type,
  price_egp:type==="sale"?safePrice(price):null,
  swap_for:type==="swap"?swapFor:null,condition:cond};
 if(btn){btn.disabled=true;btn.textContent=editingId?t("waitSave"):t("waitPublish");}
 err.style.display="none";
 try{
  if(editingId){
   const id=editingId,old=listingsById.get(id);
   const oldPaths=old?listingPhotoPaths(old):[];
   /* 0004 storage convention: <seller_id>/<listing_id>/<file>. New photos
      upload under the seller's own uid folder (write policy) with the
      listing id as segment 2 (read policy); kept photos keep their stored
      paths, removed ones are deleted by their stored path below. */
   const sellerId=sessionUserId()||u.id;
   const added=[];
   try{
    for(const p of photos){
     if(!p.path){p.path=sellerId+"/"+id+"/"+crypto.randomUUID()+".jpg";added.push(p);await uploadPhoto(p.path,dataUrlToBlob(p.src));}
    }
    const patched=await rest("listings?id=eq."+id,{method:"PATCH",headers:{Prefer:"return=representation"},body:JSON.stringify(fields)});
    if(!Array.isArray(patched.data)||!patched.data.length)throw new Error("not authenticated");
    /* Atomic image rewrite (review fix 3, migration 0005): one RPC does
       delete+insert in a single transaction, so the listing can never be
       left photo-less between separate REST calls. */
    try{
     await rest("rpc/update_listing_images",{method:"POST",
      body:JSON.stringify({p_listing_id:id,p_paths:photos.map(p=>p.path)})});
    }catch(e2){
     /* Fallback only while migration 0005 is not applied yet (PostgREST
        PGRST202 / 404 = function missing): POST new rows first at offset
        sort_orders is impossible (check 0..4 + unique), so restore-on-error
        delete+insert is kept for that window only. Any other RPC error is
        real and must surface without touching existing image rows. */
     const missingFn=e2&&(e2.status===404||/PGRST202|update_listing_images/i.test(String(e2.message||"")+" "+JSON.stringify(e2.body||"")));
     if(!missingFn)throw e2;
     await rest("listing_images?listing_id=eq."+id,{method:"DELETE",headers:{Prefer:"return=minimal"}});
     try{
      await rest("listing_images",{method:"POST",headers:{Prefer:"return=minimal"},
       body:JSON.stringify(photos.map((p,i)=>({listing_id:id,storage_path:p.path,sort_order:i})))});
     }catch(e3){
      try{
       await rest("listing_images?listing_id=eq."+id,{method:"DELETE",headers:{Prefer:"return=minimal"}});
       if(oldPaths.length)await rest("listing_images",{method:"POST",headers:{Prefer:"return=minimal"},
        body:JSON.stringify(oldPaths.map((path,i)=>({listing_id:id,storage_path:path,sort_order:i})))});
      }catch(e4){/* surfaced below */}
      throw e3;
     }
    }
   }catch(e){
    /* Partial-edit guard: fields were PATCHed before images; if the image
       step failed, restore the old field values so the listing is not
       half-edited behind an error toast. */
    if(old&&e.status){
     try{await rest("listings?id=eq."+id,{method:"PATCH",headers:{Prefer:"return=minimal"},
      body:JSON.stringify({title:old.title,description:old.desc,category:old.cat,type:old.type,
       price_egp:old.type==="sale"?safePrice(old.price):null,
       swap_for:old.type==="swap"?(old.swapFor||null):null,condition:old.cond})});}catch(e5){}
    }
    /* Ambiguous network failure: server may have saved the new image set.
       Verify listing_images before deleting any newly uploaded photo. */
    let saved=false;
    if(!e.status){
     try{
      const {data}=await rest("listing_images?select=storage_path&listing_id=eq."+id);
      const serverPaths=(data||[]).map(r=>r.storage_path);
      saved=photos.every(p=>serverPaths.includes(p.path));
     }catch(e2){saved=false;}
    }
    if(!saved){
     await deleteStoragePaths(added.map(p=>p.path));
     added.forEach(p=>{p.path="";}); /* retry must re-upload, not reuse a deleted path */
     throw e;
    }
   }
   const removed=oldPaths.filter(path=>!photos.some(p=>p.path===path));
   await deleteStoragePaths(removed);
   listingsById.delete(id);
  }else{
   /* Migration 0004 flow: the client generates the listing UUID, uploads
      the compressed photos first to <seller_id>/<listing_id>/<file>.jpg
      (storage write policy = own uid folder, so this works before the
      listing exists), then publish_listing inserts the listing + image
      rows in ONE transaction (satisfying the deferred mandatory-photo
      trigger) after verifying the storage objects really exist.
      Seller/faculty/department come from auth + profile server-side;
      direct REST insert on listings no longer exists. */
   const sellerId=sessionUserId()||u.id;
   const id=crypto.randomUUID();
   const planned=photos.map(p=>({path:sellerId+"/"+id+"/"+crypto.randomUUID()+".jpg",src:p.src}));
   try{
    for(const p of planned)await uploadPhoto(p.path,dataUrlToBlob(p.src));
    const {data}=await rest("rpc/publish_listing",{method:"POST",
     body:JSON.stringify({
      p_listing_id:id,
      p_title:fields.title,
      p_description:fields.description,
      p_category:fields.category,
      p_type:fields.type,
      p_price_egp:fields.price_egp,
      p_swap_for:fields.swap_for,
      p_condition:fields.condition,
      p_image_paths:planned.map(p=>p.path)})});
    if(data&&data!==id)console.warn("SwapMNU publish_listing returned unexpected id.");
   }catch(e){
    /* Ambiguous network failure: the RPC may have committed before the
       response was lost. If the listing exists, it published — keep its
       photos and fall through to the success path. */
    if(!e.status){
     const found=await rest("listings?select=id&id=eq."+id+"&limit=1")
      .then(r=>(r.data||[]).length>0).catch(()=>false);
     if(found){/* published; success path below */}
     else{await deleteStoragePaths(planned.map(p=>p.path));throw e;}
    }else{
     /* HTTP error = transaction rolled back, no listing references these
        uploads; delete every planned path (also covers an upload whose
        response was lost mid-loop). Retry generates a fresh listing UUID. */
     await deleteStoragePaths(planned.map(p=>p.path));
     throw e;
    }
   }
  }
 }catch(e){fail(publishErrorAr(e));return;}
 if(staleGen(gen))return;
 const wasEdit=!!editingId;
 editingId="";photosData=[];postDraft=null;mineCache=null;lastFeedHtml="";
 toast(wasEdit?t("saved"):t("published"));
 go("home");
}
/* ---------- profile ---------- */
const maskCode=v=>{const c=String(v??"").trim();return c?"•".repeat(Math.min(8,Math.max(4,c.length))):"—";};
const maskPhone=v=>{const d=String(v??"").replace(/\D/g,"");if(!d)return "—";const local=d.startsWith("20")&&d.length===12?"0"+d.slice(2):d;return "•••• ••• "+local.slice(-4);};
function setMineFilter(f){mineFilter=["all","available","completed"].includes(f)?f:"all";const y=window.scrollY;render();window.scrollTo({top:y});}
function confirmLogout(){
 openSheet(`<div class="logout-sheet" role="alertdialog" aria-labelledby="logoutTitle">
  <span class="logout-handle" aria-hidden="true"></span>
  <span class="logout-ic">${ICONS.out}</span>
  <h2 id="logoutTitle">تسجيل الخروج؟</h2>
  <p>هتخرج من حسابك على الجهاز ده.<br>وتقدر تدخل تاني بكودك الجامعي وكلمة المرور.</p>
  <div class="logout-actions">
   <button type="button" class="logout-cancel" onclick="closeSheet()">إلغاء</button>
   <button type="button" class="logout-confirm" onclick="closeSheet();logout()">تسجيل خروج</button>
  </div></div>`);
}
function profileHtml(){
 const u=me(),mine=mineCache||[];
 const subHead=title=>`<section class="sub-head"><button type="button" class="sub-back" onclick="profilePanel='';render();window.scrollTo({top:0})" aria-label="${t("back")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button><div class="sub-head-txt"><p class="page-kicker">حسابي</p><h1>${title}</h1></div></section>`;
 if(profilePanel==="listings"){
  const shown=mineFilter==="all"?mine:mine.filter(l=>mineFilter==="completed"?l.status==="completed":l.status!=="completed");
  const chip=(f,label)=>`<button type="button" class="chip${mineFilter===f?" on":""}" onclick="setMineFilter('${f}')" aria-pressed="${mineFilter===f}">${label}</button>`;
  const card=l=>{
   const done=l.status==="completed",id=safeId(l.id),photos=listingPhotos(l);
   const price=l.type==="sale"?`${safePrice(l.price).toLocaleString("en-US")} <small>${t("egp")}</small>`:typeName(l.type);
   return `<article class="my-card">
    <div class="my-photo">${photos.length?`<img ${imgAttrs(thumbUrl(photos[0],200),photos[0],false)} alt="${esc(cleanText(l.title,80))}" width="200" height="200">`:`<span class="my-photo-ph">${ICONS.other}</span>`}</div>
    <div class="my-txt"><h3>${esc(cleanText(l.title,80))}</h3>
     <div class="my-price">${price}</div>
     <div class="my-meta"><span class="my-status${done?" done":""}">${done?"تم التبادل":"منشور"}</span><span class="my-time">${esc(relTime(l.created))}</span></div>
    </div>
    <div class="my-actions">
     ${done?"":`<button type="button" class="my-act edit" onclick="editListing('${id}')" aria-label="${t("edit")}" title="${t("edit")}">${ICONS.pencil}</button>
     <button type="button" class="my-act done-act" onclick="completeListing('${id}')" aria-label="${t("markDone")}" title="${t("markDone")}">${ICONS.check}</button>`}
     <button type="button" class="my-act del" onclick="deleteListing('${id}')" aria-label="${t("del")}" title="${t("del")}">${ICONS.trash}</button>
    </div></article>`;};
  return `<section class="sub-page">${subHead(t("myListings"))}
  <div class="mine-chips">${chip("all",t("all"))}${chip("available","منشور")}${chip("completed","تم التبادل")}</div>
  ${mineLoading&&!mineCache?`<div class="empty"><span class="empty-ic">${ICONS.list}</span><p>${t("loading")}</p></div>`
  :mineError&&!mine.length?`<div class="empty"><span class="empty-ic">${ICONS.list}</span><p>${esc(mineError)}</p><button class="btn gold" onclick="loadMine()">${t("retry")}</button></div>`
  :shown.length?`<div class="my-list">${shown.map(card).join("")}</div>`
  :`<div class="empty"><span class="empty-ic">${ICONS.list}</span><p>${mine.length?"مفيش إعلانات في التصنيف ده.":"لسه ما نشرت إعلانات."}</p></div>`}
  <button type="button" class="pub-submit mine-publish" onclick="go('post')"><span aria-hidden="true">+</span> نشر إعلان جديد</button>
  <p class="sub-foot"><b>SwapMNU</b> – منصة تبادل طلاب الجامعة<br>جامعة المنصورة الأهلية</p>
  </section>`;
 }
 if(profilePanel==="account"){
  const dept=deptOf(u.deptId);
  const row=(icon,label,value,ltr)=>`<div class="ad2-row"><span class="ad2-ic">${icon}</span><div class="ad2-txt"><small>${label}</small><b${ltr?' dir="ltr"':""}>${esc(value)}</b></div><span class="ad2-lock" aria-hidden="true">${ICONS.lock}</span></div>`;
  return `<section class="sub-page">${subHead(t("accountData"))}
  <section class="id-card account-card sub-id-card">
   <div class="account-top">
    <img class="account-crest" src="${ASSETS[fac(u.fac).logo]}" alt="شعار كلية ${esc(facName(u.fac))}" loading="lazy" decoding="async" width="128" height="128">
    <div class="account-who"><h2>${esc(displayName(u.name))}</h2>
    <div class="account-dept">${esc(dept?dept.ar:facName(u.fac))}</div>
    ${u.dept?`<span class="account-badge" dir="ltr">${esc(u.dept)}</span>`:""}</div>
   </div>
  </section>
  <div class="ad2-card">
   ${row(ICONS.profile,t("fullName"),u.name)}
   ${row(ICONS.uni,t("faculty"),facName(u.fac))}
   ${row(ICONS.cap,t("dept"),dept?dept.ar:"—")}
   ${row(ICONS.idcard,"الكود الجامعي",maskCode(u.code),true)}
   ${row(ICONS.phone,"رقم الواتساب",maskPhone(u.phone),true)}
  </div>
  <div class="ad2-note"><span class="ad2-note-ic">${ICONS.info}</span><p>بياناتك مربوطة بكودك الجامعي ولا يمكن تغييرها. رقم الواتساب ثابت من وقت إنشاء الحساب.</p></div>
  </section>`;
 }
  const dept=deptOf(u.deptId);
  const stat=(v,fallback)=>v!==null&&v!==undefined?v:(fallback!==null&&fallback!==undefined?fallback:"—");
  const nListings=stat(accountStats&&accountStats.listings,mineCache?mine.length:null);
  const nFavs=stat(accountStats&&accountStats.favs,favIds.size);
  const nDone=stat(accountStats&&accountStats.completed,mineCache?mine.filter(l=>l.status==="completed").length:null);
  return `<section class="account-page">
  <section class="page-head account-head"><div class="page-head-txt"><p class="page-kicker">أهلًا بيك</p><h1>${t("profile")}</h1></div></section>
  <section class="id-card account-card">
   <div class="account-top">
    <img class="account-crest" src="${ASSETS[fac(u.fac).logo]}" alt="شعار كلية ${esc(facName(u.fac))}" loading="lazy" decoding="async" width="128" height="128">
    <div class="account-who"><h2>${esc(displayName(u.name))}${u.role==="admin"?" · "+t("adminTag"):""}</h2>
    <div class="account-dept">${esc(dept?dept.ar:facName(u.fac))}</div>
    ${u.dept?`<span class="account-badge" dir="ltr">${esc(u.dept)}</span>`:""}</div>
   </div>
   <div class="account-stats">
    <div class="account-stat"><b>${esc(nListings)}</b><span>${t("myListings")}</span></div>
    <div class="account-stat"><b>${esc(nFavs)}</b><span>${t("favs")}</span></div>
    <div class="account-stat"><b>${esc(nDone)}</b><span>تم التبادل</span></div>
   </div>
  </section>
  <nav class="menu account-menu">
   <button onclick="openPanel('listings')"><span class="m-ic">${ICONS.other}</span><span class="m-txt"><b>${t("myListings")}</b><small>إعلاناتك المنشورة وحالتها</small></span><span class="m-arrow">‹</span></button>
   <button onclick="openPanel('account')"><span class="m-ic">${ICONS.idcard}</span><span class="m-txt"><b>${t("accountData")}</b><small>الاسم والكلية والكود ورقم الواتساب</small></span><span class="m-arrow">‹</span></button>
   <button onclick="go('privacy')"><span class="m-ic">${ICONS.lock}</span><span class="m-txt"><b>الخصوصية وشروط الاستخدام</b><small>بياناتك وحقوقك وقواعد المنصة</small></span><span class="m-arrow">‹</span></button>
   <button class="danger-row" onclick="confirmLogout()"><span class="m-ic">${ICONS.out}</span><span class="m-txt"><b>${t("logout")}</b></span><span class="m-arrow">‹</span></button>
  </nav>
 </section>`;
}
async function editListing(id,push=true){
 if(!safeId(id))return;
 const gen=authGen;
 const l=await fetchListing(id).catch(()=>null);
 if(staleGen(gen))return;
 if(!l){toast(t("genericErr"));return;}
 capturePostDraft();
 if(postDraft&&postDraft.key!==id)postDraft=null;
 editingId=id;view="post";
 if(push)history.pushState({swap:1,view:"post",editingId:id},"","#post");
 render();window.scrollTo({top:0});
}
function renderPhotoPreviews(){
 const box=$("photoPrev");if(!box)return;
 const arr=photosData.filter(p=>p&&(safeImg(p.src)||p.path));
 photosData=arr;
 box.innerHTML=`<div class="photo-previews" aria-busy="${photoBusy>0}">${arr.map((p,i)=>`<div class="photo-thumb">${safeImg(p.src)?`<img src="${p.src}" alt="صورة مرفقة ${i+1}" loading="lazy" decoding="async" width="200" height="200">`:`<span class="my-photo-ph" aria-label="صورة محفوظة ${i+1}">${ICONS.other}</span>`}<button type="button" onclick="removePhoto(${i})" aria-label="حذف الصورة ${i+1}">✕</button></div>`).join("")}${photoBusy>0?`<div class="photo-thumb photo-loading" aria-label="${t("loading")}"><span class="my-photo-ph">${ICONS.camera}</span></div>`:""}${arr.length+photoBusy<5?`<label class="photo-add" for="pPhoto"><span class="photo-add-ic" aria-hidden="true">${ICONS.camera}</span><span>ضيف صورة</span></label>`:""}</div>`;
 const pb=$("publishBtn");
 if(pb&&!publishBusy){pb.disabled=photoBusy>0;pb.textContent=photoBusy>0?"جاري تجهيز الصور…":(editingId?t("save"):t("publish"));}
}
function removePhoto(i){photosData.splice(i,1);renderPhotoPreviews();}
const PHOTO_TYPES=["image/jpeg","image/png","image/webp"],PHOTO_MAX_BYTES=8*1024*1024;
async function photoMagicOk(file){try{const b=new Uint8Array(await file.slice(0,12).arrayBuffer());
 if(file.type==="image/jpeg")return b[0]===0xFF&&b[1]===0xD8&&b[2]===0xFF;
 if(file.type==="image/png")return b[0]===0x89&&b[1]===0x50&&b[2]===0x4E&&b[3]===0x47;
 if(file.type==="image/webp")return String.fromCharCode(...b.slice(0,4))==="RIFF"&&String.fromCharCode(...b.slice(8,12))==="WEBP";
 return false;}catch(e){return false;}}
async function compressPhoto(file){let src=null,url="";
 try{if(window.createImageBitmap)src=await createImageBitmap(file);}catch(e){src=null;}
 if(!src){url=URL.createObjectURL(file);src=await new Promise(res=>{const img=new Image();img.onload=()=>res(img);img.onerror=()=>res(null);img.src=url;});}
 if(url)URL.revokeObjectURL(url);
 const w=src&&(src.naturalWidth||src.width),h=src&&(src.naturalHeight||src.height);
 if(!src||!w||!h)return "";
 const encode=(max,q)=>{const scale=Math.min(1,max/Math.max(w,h));
  const c=document.createElement("canvas");c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale));
  const ctx=c.getContext("2d");if(!ctx)return "";ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(src,0,0,c.width,c.height);return c.toDataURL("image/jpeg",q);};
 let data=encode(800,.78);
 if(data.length>420000)data=encode(700,.68);
 if(data.length>420000)data=encode(540,.58);
 if(src.close)src.close();
 return safeImg(data);}
function photoErr(msg){const e=$("photoErr");if(e){e.textContent=msg;e.style.display=msg?"block":"none";}if(msg)toast(msg);}
function attachPhoto(){renderPhotoPreviews();const inp=$("pPhoto");if(!inp)return;inp.addEventListener("change",function(){
 const files=[...this.files];this.value="";
 /* Serialized queue: concurrent picks cannot interleave, order is kept,
    pending photos count against the 5-photo cap, and publish waits. */
 photoQueue=photoQueue.then(async()=>{
  if(files.length&&photosData.length+files.length>5)toast("الحد الأقصى 5 صور، هنضيف أول صور بس.");
  for(const f of files){
   if(photosData.length>=5)break;
   if(f.type&&!PHOTO_TYPES.includes(f.type)){photoErr("الصورة لازم تكون JPG أو PNG أو WebP.");continue;}
   if(f.size>PHOTO_MAX_BYTES){photoErr("الصورة كبيرة أوي، اختار صورة أصغر من 8 ميجا.");continue;}
   photoBusy++;renderPhotoPreviews();
   try{
    if(f.type&&!(await photoMagicOk(f))){photoErr("الملف ده مش صورة سليمة. اختار صورة تانية.");continue;}
    const data=await compressPhoto(f).catch(()=>"");
    if(data){photosData.push({src:data});photoErr("");}else photoErr("ما قدرناش نقرا الصورة دي. جرّب صورة تانية أو صوّرها سكرين شوت.");
   }finally{photoBusy=Math.max(0,photoBusy-1);renderPhotoPreviews();}
  }
 }).catch(()=>{});
});}
function carouselHtml(l){const photos=listingPhotos(l),alt=esc(cleanText(l.title,80));
 if(!photos.length)return `<div class="thumb" style="width:76px;height:76px" aria-hidden="true">${ICONS.other}</div>`;
 if(photos.length===1)return `<img class="detail-photo" ${imgAttrs(thumbUrl(photos[0],800),photos[0],true)} alt="${alt}" width="800" height="500">`;
 return `<div class="carousel"><div class="carousel-track" onscroll="carouselDots(this)">${photos.map((src,i)=>`<div class="carousel-slide"><img ${imgAttrs(thumbUrl(src,800),src,i===0)} alt="${alt} — صورة ${i+1}" width="800" height="500"></div>`).join("")}</div><button class="carousel-btn prev" onclick="carouselGo(this,1)" aria-label="الصورة السابقة">›</button><button class="carousel-btn next" onclick="carouselGo(this,-1)" aria-label="الصورة التالية">‹</button><div class="carousel-dots">${photos.map((_,i)=>`<i class="${i===0?"on":""}"></i>`).join("")}</div></div>`;}
function carouselGo(btn,dir){const track=btn.parentElement.querySelector(".carousel-track");track.scrollBy({left:dir*track.clientWidth,behavior:"smooth"});}
function carouselDots(track){const i=Math.round(Math.abs(track.scrollLeft)/track.clientWidth);track.parentElement.querySelectorAll(".carousel-dots i").forEach((d,j)=>d.classList.toggle("on",j===i));}
function deleteListing(id){
 if(!safeId(id))return;
 openSheet(`<div class="logout-sheet" role="alertdialog" aria-labelledby="delTitle"><span class="logout-handle" aria-hidden="true"></span><span class="logout-ic">${ICONS.trash}</span><h2 id="delTitle">حذف الإعلان؟</h2><p>الإعلان هيتحذف نهائيًا ومش هتقدر ترجعه.</p><div class="logout-actions"><button type="button" class="logout-cancel" onclick="closeSheet()">إلغاء</button><button type="button" class="logout-confirm" onclick="closeSheet();doDeleteListing(\'${id}\')">حذف</button></div></div>`);
}
async function doDeleteListing(id){
 if(!safeId(id))return;
 const gen=authGen,l=listingsById.get(id);
 try{
  const r=await rest("listings?id=eq."+id,{method:"DELETE",headers:{Prefer:"return=representation"}});
  if(!Array.isArray(r.data)||!r.data.length)throw new Error("not found");
 }catch(e){if(!staleGen(gen))toast(t("genericErr"));return;}
 if(staleGen(gen))return;
 lastFeedHtml="";
 if(l)await deleteStoragePaths(listingPhotoPaths(l)); /* retry inside; orphans documented there */
 listingsById.delete(id);favIds.delete(id);
 feed.items=feed.items.filter(x=>x.id!==id);
 if(mineCache)mineCache=mineCache.filter(x=>x.id!==id);
 if(accountStats){if(accountStats.listings!==null)accountStats.listings=Math.max(0,accountStats.listings-1);if(l&&l.status==="completed"&&accountStats.completed!==null)accountStats.completed=Math.max(0,accountStats.completed-1);}
 toast(t("deleted"));render();
}
function completeListing(id){
 if(!safeId(id))return;
 openSheet(`<div class="logout-sheet" role="alertdialog" aria-labelledby="doneTitle"><span class="logout-handle" aria-hidden="true"></span><span class="logout-ic">${ICONS.check}</span><h2 id="doneTitle">تم البيع/التبديل؟</h2><p>الإعلان هيتشال من المنشور ويتحسب ضمن «تم التبادل».</p><div class="logout-actions"><button type="button" class="logout-cancel" onclick="closeSheet()">إلغاء</button><button type="button" class="logout-confirm" onclick="closeSheet();doCompleteListing(\'${id}\')">تم</button></div></div>`);
}
async function doCompleteListing(id){
 if(!safeId(id))return;
 const gen=authGen;
 try{
  const r=await rest("listings?id=eq."+id,{method:"PATCH",headers:{Prefer:"return=representation"},body:JSON.stringify({status:"completed"})});
  if(!Array.isArray(r.data)||!r.data.length)throw new Error("not found");
 }catch(e){if(!staleGen(gen))toast(t("genericErr"));return;}
 if(staleGen(gen))return;
 lastFeedHtml="";
 const l=listingsById.get(id);if(l)l.status="completed";
 if(mineCache){const m=mineCache.find(x=>x.id===id);if(m)m.status="completed";}
 if(accountStats&&accountStats.completed!==null)accountStats.completed+=1;
 feed.items=feed.items.filter(x=>x.id!==id);
 toast(t("completedToast"));render();
}
let sheetReturnFocus=null;
function openSheet(html){
 sheetReturnFocus=document.activeElement;
 $("sheetBox").innerHTML=html;$("sheetWrap").classList.add("open");
 document.body.classList.add("sheet-open");
 const first=$("sheetBox").querySelector("button,[href],input,select,textarea,[tabindex]");
 if(first)first.focus({preventScroll:true});
}
function closeSheet(){
 const was=$("sheetWrap").classList.contains("open");
 $("sheetWrap").classList.remove("open");
 document.body.classList.remove("sheet-open");
 if(was&&sheetReturnFocus&&document.contains(sheetReturnFocus))sheetReturnFocus.focus({preventScroll:true});
 sheetReturnFocus=null;
}
document.addEventListener("keydown",e=>{
 if(!$("sheetWrap").classList.contains("open"))return;
 if(e.key==="Escape"){closeSheet();return;}
 if(e.key!=="Tab")return;
 const els=[...$("sheetBox").querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')]
  .filter(el=>!el.disabled&&el.offsetParent!==null);
 if(!els.length)return;
 const first=els[0],last=els[els.length-1];
 if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
 else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
});
function detailHtml(){
 const l=listingsById.get(detailId);
 if(!l)return `<div class="empty"><p>${t("loading")}</p></div>`;
 const u=me(),mine=l.sellerId===u.id,fav=favIds.has(l.id),id=safeId(l.id);
 const msg=encodeURIComponent(t("hiMsg").replace("{name}",l.seller).replace("{title}",l.title));
 const initial=esc((cleanText(l.seller,60)||"ط").trim().charAt(0)||"ط");
 const price=l.type==="sale"?`<div class="detail-price">${safePrice(l.price).toLocaleString("en-US")} <small>${t("egp")}</small></div>`
  :`<div class="detail-price">${l.type==="swap"?t("swap"):t("free")}</div>`;
 return `<article class="detail-page">
  <div class="detail-media">
   ${carouselHtml(l)}
   <button class="detail-back" onclick="closeDetail()" aria-label="رجوع"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5.5-6.5 6.5 6.5 6.5"/></svg></button>
   <button class="detail-heart ${fav?"on":""}" data-fav-id="${id}" onclick="toggleFav('${id}')" aria-label="${fav?"إزالة من المفضلة":"حفظ في المفضلة"}" aria-pressed="${fav}">${ICONS.heart}</button>
  </div>
  <div class="detail-body">
   <div class="detail-title-row"><h1>${esc(cleanText(l.title,80))}</h1>${price}</div>
   <div class="detail-badges">
    <span class="d-badge type">${typeName(l.type)}</span>
    <span class="d-badge">${condName(l.cond)}</span>
    <span class="d-badge">${esc(facName(l.fac))}${l.dept?" · "+esc(l.dept):""}</span>
   </div>
   ${l.type==="swap"&&l.swapFor?`<p class="detail-desc"><b>${t("swapFor")}:</b> ${esc(cleanText(l.swapFor,80))}</p>`:""}
   ${l.desc?`<p class="detail-desc">${esc(cleanDesc(l.desc,1000))}</p>`:""}
   <div class="seller-card">
    <span class="seller-ava" aria-hidden="true">${initial}</span>
    <span class="seller-txt"><b>${esc(cleanText(l.seller,60))}</b><small>${esc(facName(l.fac))}${l.dept?" · "+esc(l.dept):""}</small></span>
    ${l.dept?`<span class="dept-pill" dir="ltr">${esc(l.dept)}</span>`:""}
   </div>
   ${!mine&&safeWa(l.wa)?`<a class="wa-btn detail-wa" target="_blank" rel="noopener" href="https://wa.me/${safeWa(l.wa)}?text=${msg}"><span class="wa-ic" aria-hidden="true">${ICONS.whatsapp}</span>${t("contactWa")}</a>`:""}
  </div>
 </article>`;
}
function closeDetail(){
 if(history.state&&history.state.swap&&history.state.view==="detail"){history.back();return;}
 view=detailPrev&&detailPrev!=="detail"?detailPrev:"home";
 history.replaceState({swap:1,view},"","#"+view);render();window.scrollTo({top:detailScrollY||0});
}
async function openDetail(id){
 if(!safeId(id)||!me())return;
 const gen=authGen;
 if(view!=="detail"){detailPrev=view;detailScrollY=window.scrollY||0;}
 const same=view==="detail"&&detailId===id;
 detailId=id;view="detail";phoneLimitHit=false;
 const cached=listingsById.get(id);
 render();window.scrollTo({top:0});
 if(!same)history.pushState({swap:1,view:"detail",id},"","#item="+safeId(id));
 const before=cached?JSON.stringify([cached.title,cached.desc,cached.price,cached.status,cached.wa,listingPhotos(cached)]):"";
 const l=await fetchListing(id).catch(()=>null); /* always revalidate: stale cache / expired signed URLs */
 if(staleGen(gen)||view!=="detail"||detailId!==id)return;
 if(!l&&!cached){toast(t("noResults"));closeDetail();return;}
 if(phoneLimitHit&&l&&!l.wa)toast("وصلت لحد إظهار أرقام التواصل النهاردة، جرّب بكرة.");
 if(l){
  const after=JSON.stringify([l.title,l.desc,l.price,l.status,l.wa,listingPhotos(l)]);
  if(after!==before)render(); /* single targeted re-render, only on change */
 }
}
/* ---------- assistant (Edge Function + local-search fallback) ---------- */
function assistantCardHtml(l){
 const photos=listingPhotos(l),id=safeId(l.id);
 const price=l.type==="sale"?`${safePrice(l.price).toLocaleString("en-US")} <small>${t("egp")}</small>`
  :l.type==="swap"?esc(t("swap")):esc(t("free"));
 return `<button type="button" class="ai-card" onclick="openDetail('${id}')" aria-label="${esc(cleanText(l.title,80))}">
  ${photos.length?`<img ${imgAttrs(thumbUrl(photos[0],200),photos[0],false)} alt="${esc(cleanText(l.title,80))}" width="160" height="160">`:`<span class="ai-card-ph" aria-hidden="true">${ICONS.other}</span>`}
  <span class="ai-card-txt"><b>${esc(cleanText(l.title,80))}</b><span class="ai-card-price">${price}</span>
  <span class="ai-card-meta"><span>${esc(facName(l.fac))}</span>${l.dept?`<span class="dept-pill" dir="ltr">${esc(l.dept)}</span>`:""}<span>${esc(condName(l.cond))}</span></span></span>
 </button>`;
}
function assistantHtml(){
 const u=me();
 if(!chatLog.length)chatLog=[{who:"bot",text:t("hello").replace("{name}",cleanText(u.name,60).split(" ")[0]).replace("{fac}",facName(u.fac))}];
 const suggestions=["كتب مجانًا","أدوات رسم","بالطو","ملخصات"];
 return `<div class="chat-screen">
  <div class="ai-head"><div class="spark" aria-hidden="true">${ICONS.assistant}</div><div class="ai-head-txt"><h2>${t("assistantName")}</h2><p>${t("assistantSub")}</p></div></div>
  <div class="chat" id="chatBox" aria-live="polite" aria-label="محادثة مساعد SwapMNU">${chatLog.map(m=>`<div class="msg-row ${m.who}"><div class="msg ${m.who}">${m.typing?'<span class="typing"><i></i><i></i><i></i></span>':esc(m.text)}</div>${m.items?m.items.map(id=>{const l=listingsById.get(id);return l?assistantCardHtml(l):"";}).join(""):""}</div>`).join("")}</div>
  <div class="ai-suggestions">${suggestions.map(q=>`<button type="button" class="chip ai-chip" onclick="askSuggestion('${q}')">${q}</button>`).join("")}</div>
  <div class="chatbar"><label class="sr-only" for="chatInput">اكتب سؤالك لمساعد SwapMNU</label><input id="chatInput" type="text" enterkeyhint="send" autocomplete="off" autocapitalize="sentences" maxlength="500" placeholder="${t("chatPh")}" onkeydown="if(event.key==='Enter')sendChat()">
  <button class="chat-send" onclick="sendChat()" aria-label="${t("send")}">${ICONS.send}</button></div></div>`;
}
function askSuggestion(q){
 if(chatBusy)return;
 const inp=$("chatInput");if(!inp)return;
 inp.value=q;sendChat();
}
function scrollChat(){const b=$("chatBox");if(b)b.scrollTop=b.scrollHeight;}
async function localAssistantReply(q){
 const s=normalizeArabic(q);
 const has=(...ws)=>ws.some(w=>s.includes(normalizeArabic(w)));
 if(has("انشر","أنشر","أبيع","ابيع","إعلان جديد","اعلان جديد"))return{who:"bot",text:t("howPost")};
 if(has("تواصل","واتساب","whatsapp","أكلم","اكلم"))return{who:"bot",text:t("howContact")};
 if(has("ليه مش شايف")||(has("كلية","كليتي")&&has("ليه","ازاي","إزاي","كيف","فلتر","فلترة","اشوف","أشوف")))return{who:"bot",text:t("howFaculty")};
 const u=me(),p=new URLSearchParams({select:LISTING_SELECT,
  status:"eq.available",order:"created_at.desc,id.desc",limit:"5"});
 if(has("مجان","ببلاش"))p.set("type","eq.free");
 else if(has("أرخص","ارخص","أقل سعر","اقل سعر")){p.set("type","eq.sale");p.set("order","price_egp.asc.nullslast,created_at.desc");p.set("limit","3");}
 else{
  const stop=new Set(["كليه","في","من","علي","عايز","عاوز","دور","ابحث","عن","لو","سمحت","محتاج","عندك","فيه"]);
  const words=q.replace(/[%_,()*\\]/g," ").split(/\s+/).filter(w=>w.length>1&&!stop.has(normalizeArabic(w))).slice(0,3);
  if(!words.length)return{who:"bot",text:t("notFound")+" "+t("fallback")};
  p.set("and",arabicIlikeConds(words.join(" ")).slice(3));
 }
 const {data}=await rest("listings?"+p.toString());
 const list=await enrichListings(data||[]);
 if(list.length){
  const head=has("مجان","ببلاش")?t("freeList")
   :has("أرخص","ارخص","أقل سعر","اقل سعر")?t("cheapest")
   :list.length===1?t("foundOne"):t("foundN").replace("{n}",list.length);
  return{who:"bot",text:head,items:list.map(l=>l.id)};
 }
 if(has("مجان","ببلاش"))return{who:"bot",text:t("noFree")};
 if(has("سلام","أهلا","اهلا","هاي"))return{who:"bot",text:t("hello").replace("{name}",u.name.split(" ")[0]).replace("{fac}",facName(u.fac))};
 return{who:"bot",text:t("notFound")+" "+t("fallback")};
}
async function sendChat(){
 if(chatBusy)return;
 const inp=$("chatInput"),q=cleanText(inp.value,500);if(!q)return;
 chatBusy=true;const gen=authGen,keepFocus=document.activeElement===inp;
 chatLog.push({who:"me",text:q});
 chatLog.push({who:"bot",text:"",typing:true});
 render();scrollChat();if(keepFocus){const n=$("chatInput");if(n)n.focus({preventScroll:true});syncVV();}
 let reply=null;
 try{
  const data=await fnCall("assistant",{message:q},true);
  const ids=Array.isArray(data.listingIds)?data.listingIds:[];
  if(ids.length)await fetchListingsByIds(ids).catch(()=>[]);
  reply={who:"bot",text:cleanDesc(data.reply||"",2000)||t("assistantDown"),
   items:ids.filter(id=>listingsById.has(id))};
 }catch(e){
  try{reply=await localAssistantReply(q);}
  catch(e2){reply={who:"bot",text:t("assistantDown")};}
 }
 if(staleGen(gen)){chatBusy=false;return;}
 chatLog=chatLog.filter(m=>!m.typing);
 chatLog.push(reply);
 chatBusy=false;
 if(view==="assistant"){render();scrollChat();if(keepFocus){const n=$("chatInput");if(n)n.focus({preventScroll:true});syncVV();}}
}
/* ---------- assistant composer focus ----------
   No keyboard measurements: the 100dvh flex layout shrinks with the
   keyboard (interactive-widget=resizes-content) and the composer is
   in normal flow, so it stays visible above the keyboard. The class
   only hides the bottom nav while typing on a phone. */
let maxVV=0;
function syncVV(){const vv=window.visualViewport;if(!vv)return;const kb=Math.max(0,window.innerHeight-vv.height-vv.offsetTop);if(!document.body.classList.contains("chat-focused"))maxVV=Math.max(maxVV,vv.height);const shrink=maxVV?maxVV-vv.height:0;const kbOpen=kb>100||shrink>100;document.body.classList.toggle("kb-open",kbOpen);document.documentElement.style.setProperty("--vvh",vv.height+"px");document.documentElement.style.setProperty("--vv-top",vv.offsetTop+"px");document.documentElement.style.setProperty("--kb",kb+"px");if(kbOpen)scrollChat();}
if(window.visualViewport){visualViewport.addEventListener("resize",syncVV);visualViewport.addEventListener("scroll",syncVV);}
window.addEventListener("resize",syncVV);window.addEventListener("orientationchange",()=>{maxVV=0;setTimeout(syncVV,120)});window.addEventListener("pageshow",syncVV);syncVV();
document.addEventListener("focusin",e=>{
 if(e.target&&e.target.id==="chatInput"){
  document.body.classList.add("chat-focused");
  syncVV();
  [50,150,300,500,800].forEach(ms=>setTimeout(()=>{syncVV();scrollChat();},ms));
 }
});
document.addEventListener("focusout",e=>{
 if(e.target&&e.target.id==="chatInput"){
  setTimeout(()=>{
   if(!document.activeElement||document.activeElement.id!=="chatInput"){
    document.body.classList.remove("chat-focused","kb-open");
    document.documentElement.style.setProperty("--kb","0px");syncVV();
   }
  },0);
 }
});
async function retryBoot(){if(!session)return;const gen=authGen;booting=true;bootOffline=false;render();try{await loadProfile();if(staleGen(gen))return;await afterLogin();}catch(e){if(e&&(e.status===401||e.status===403))clearSession();profile=null;booting=false;bootOffline=!!session;render();if(session)showErr(t("netErr"));}}
/* ---------- boot ---------- */
$("sheetWrap").addEventListener("click",e=>{if(e.target.id==="sheetWrap")closeSheet();});
$("bellBtn").addEventListener("click",openNotifications);
["pointerdown","keydown","touchstart"].forEach(ev=>document.addEventListener(ev,unlockNotifSound,{passive:true}));
document.addEventListener("visibilitychange",()=>{if(me()){if(document.visibilityState==="visible")loadUnread(true);scheduleNotifPolling();}});
window.addEventListener("focus",()=>{if(me())loadUnread(true);});
window.addEventListener("online",()=>{if(me())loadUnread(true);});
let lastRouteAt=0,lastRouteHash="";
function routeFromHash(){
 const h=location.hash.slice(1);
 if(h===lastRouteHash&&Date.now()-lastRouteAt<400)return; /* popstate+hashchange dedupe */
 lastRouteHash=h;lastRouteAt=Date.now();
 capturePostDraft();closeSheet();
 if(!me()){view=h==="privacy"?"privacy":"home";render();return;}
 if(h.startsWith("item=")){
  const id=h.slice(5);
  if(safeId(id)){if(!(view==="detail"&&detailId===id))openDetail(id);}
  return;
 }
 const parts=h.split("/"),v=parts[0]||"home";
 if(!["home","favs","post","assistant","profile","notifications","privacy"].includes(v)){
  view="home";render();loadFeed(true);return;
 }
 if(v==="post"){
  const editId=history.state&&history.state.editingId;
  if(editId&&safeId(editId)){
   editingId=editId;
   if(postDraft&&postDraft.key!==editId)postDraft=null;
   view="post";render();window.scrollTo({top:0});
   if(!listingsById.has(editId))editListing(editId,false);
  }else{
   /* Back/forward into a plain publish entry must never inherit an edit. */
   editingId="";photosData=[];
   if(postDraft&&postDraft.key!=="new")postDraft=null;
   view="post";render();window.scrollTo({top:0});
  }
  return;
 }
 view=v;profilePanel=v==="profile"?(parts[1]||""):"";
 if(v==="notifications"){openNotifications(false);return;}
 render();
 window.scrollTo({top:v==="home"?(detailScrollY||0):0});
 if(v==="home"){if(pendingFeedRefresh){pendingFeedRefresh=false;loadFeed(true);}else if(!feed.loaded)loadFeed(true);}
 else if(v==="favs")loadFavs();
 else if(v==="profile"){loadMine();loadAccountStats();}
}
window.addEventListener("popstate",routeFromHash);
window.addEventListener("hashchange",routeFromHash);
/* Image resilience: transform fallback + expired signed URL re-sign once
   per path per minute, swapping every <img> showing the stale URL. */
document.addEventListener("error",async e=>{
 const img=e.target;
 if(!img||img.tagName!=="IMG")return;
 const full=img.getAttribute("data-full");
 if(full&&img.src!==full){transformDisabled=true;img.removeAttribute("data-full");img.src=full;return;}
 if(!img.src.includes("/storage/v1/"))return;
 let path="";
 for(const [pth,hit] of signedCache){if(hit.url===img.src||img.src.startsWith(hit.url.split("?")[0])){path=pth;break;}}
 if(!path)return;
 const now=Date.now();
 if(now-(resignAt.get(path)||0)<60000)return;
 resignAt.set(path,now);
 signedCache.delete(path);
 const signed=await signPaths([path]).catch(()=>({}));
 const url=signed[path];
 if(!url)return;
 document.querySelectorAll("img").forEach(im=>{
  if(im.src.includes(encodeURIComponent(path))||im.src.split("?")[0].endsWith(path))im.src=url;
  const f=im.getAttribute("data-full");
  if(f&&f.split("?")[0].endsWith(path))im.setAttribute("data-full",url);
 });
 for(const l of listingsById.values()){
  (l.photos||[]).forEach(ph=>{if(ph.path===path)ph.url=url;});
 }
},true);
if("scrollRestoration" in history)history.scrollRestoration="manual";
loadSession();
render();
(async()=>{
 const gen=authGen;
 if(session){
  try{await loadProfile();if(staleGen(gen))return;await afterLogin();}
  catch(e){
   if(e&&(e.status===401||e.status===403))clearSession();
   profile=null;booting=false;bootOffline=!!session;render();
   if(session)showErr(t("netErr"));
  }
 }else{booting=false;render();}
})();
if("serviceWorker" in navigator){window.addEventListener("load",()=>{navigator.serviceWorker.register("sw.js").catch(()=>{});});}

