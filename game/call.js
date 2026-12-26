// Call antar pemain: teks yang muncul di samping foto pemain, memakai bahasa negara timnya.
// Hanya tampilan. Kapan sebuah call muncul dibaca dari keadaan simulasi, tidak mengubah hasil match.
const Call=(()=>{
const K=["turtle","lord","lepas","dapat","mundur","masuk","sembunyi","cek","dorong","jaga","tolong","maju","siap","bentar","culik","kumpul","pencar"];
const B={
ID:["Kumpul Turtle!","Kumpul Lord!","Lepas, farming dulu","Bagus, dapat!","Mundur!","Masuk sekarang!","Sembunyi di rumput","Cek rumput","Dorong turret!","Jaga turret!","Tolong gua!","Mereka kurang orang!","Siap, coach!","Sebentar, HP tipis","Culik yang sendirian!","Kumpul, kita dorong!","Berpencar, farming!"],
PH:["Turtle tayo!","Lord tayo!","Hayaan na, farm muna","Ayos, nakuha!","Atras!","Pasok na!","Tago sa damo","Check damo","Push tower!","Depensa tower!","Tulong!","Kulang sila!","Sige, coach!","Teka, mababa HP","Huliin yung nag-iisa!","Sama-sama, push!","Hiwalay muna, farm!"],
MY:["Jom Turtle!","Jom Lord!","Lepaskan, farm dulu","Cantik, dapat!","Undur!","Masuk sekarang!","Sembunyi di semak","Periksa semak","Tolak turret!","Jaga turret!","Tolong aku!","Mereka kurang orang!","Baik, coach!","Sekejap, HP nipis","Tangkap yang seorang!","Berkumpul, kita tolak!","Berpecah, farm!"],
SG:["Go Turtle!","Go Lord!","Let go, farm first","Nice, got it!","Back off!","Go in now!","Hide in the bush","Check the bush","Push the tower!","Defend the tower!","Help me!","They're short!","On it, coach!","Wait, low HP","Catch the lone one!","Group up, push!","Spread out, farm!"],
US:["Turtle, now!","Lord, now!","Give it up, farm","Nice, got it!","Back off!","Go in!","Hide in the bush","Check the bush","Push the tower!","Defend the tower!","Help me!","We outnumber them!","On it, coach!","Hold on, low HP","Pick off the lone one!","Group up and push!","Spread out and farm!"],
TH:["ไปเต่า!","ไปลอร์ด!","ปล่อยไป ฟาร์มก่อน","เยี่ยม ได้แล้ว!","ถอย!","บุกเลย!","ซ่อนในพุ่มไม้","เช็คพุ่มไม้","ดันป้อม!","ป้องกันป้อม!","ช่วยด้วย!","พวกมันคนน้อยกว่า!","รับทราบ โค้ช!","เดี๋ยว เลือดน้อย","จับตัวที่อยู่คนเดียว!","รวมกันแล้วดัน!","แยกกันไปฟาร์ม!"],
KH:["ទៅអណ្តើក!","ទៅ Lord!","លែងសិន ហ្វាមសិន","ល្អណាស់ បានហើយ!","ថយ!","ចូលឥឡូវ!","លាក់ក្នុងគុម្ពោត","ពិនិត្យគុម្ពោត","រុញប៉ម!","ការពារប៉ម!","ជួយផង!","ពួកគេខ្វះមនុស្ស!","បាទ គ្រូ!","ចាំបន្តិច ឈាមតិច","ចាប់អ្នកនៅម្នាក់ឯង!","ប្រមូលផ្តុំ រុញ!","បំបែកគ្នា ហ្វាម!"],
MM:["လိပ်ဆီသွား!","Lord ဆီသွား!","လွှတ်လိုက်၊ ဖာမ်းမယ်","ကောင်းတယ်၊ ရပြီ!","ဆုတ်!","ဝင်တော့!","ချုံထဲပုန်း","ချုံကိုစစ်","တာဝါတွန်း!","တာဝါကာကွယ်!","ကူညီပါ!","သူတို့လူနည်းတယ်!","ဟုတ်ကဲ့ coach!","ခဏ၊ သွေးနည်းတယ်","တစ်ယောက်တည်းကိုဖမ်း!","စုပြီး တွန်းမယ်!","ခွဲပြီး ဖာမ်းမယ်!"],
VN:["Đánh Rùa!","Đánh Lord!","Bỏ đi, farm trước","Tốt, lấy được rồi!","Rút lui!","Vào ngay!","Nấp trong bụi","Kiểm tra bụi","Đẩy trụ!","Thủ trụ!","Cứu với!","Họ thiếu người!","Rõ, coach!","Đợi chút, ít máu","Bắt kẻ đi lẻ!","Tập hợp, đẩy trụ!","Tách ra, farm!"],
CN:["集合打龟!","集合打领主!","放掉，先发育","漂亮，拿到了!","撤退!","冲进去!","蹲草丛","探草丛","推塔!","守塔!","救我!","他们人少!","收到，教练!","等等，血少","抓落单的!","集合推进!","分开发育!"],
SA:["هيا إلى السلحفاة!","هيا إلى اللورد!","اتركوها، اجمعوا الذهب","ممتاز، أخذناها!","انسحبوا!","ادخلوا الآن!","اختبئوا في العشب","افحصوا العشب","ادفعوا البرج!","احموا البرج!","ساعدوني!","عددهم أقل!","حاضر يا مدرب!","لحظة، دمي قليل","اصطادوا المنفرد!","تجمعوا وادفعوا!","تفرقوا واجمعوا!"],
EG:["يلا على السلحفاة!","يلا على اللورد!","سيبوها، اجمعوا الذهب","حلو، أخدناها!","ارجعوا!","ادخلوا دلوقتي!","استخبوا في العشب","شوفوا العشب","زقوا البرج!","احموا البرج!","الحقوني!","عددهم أقل!","حاضر يا كوتش!","ثانية، دمي قليل","امسكوا اللي لوحده!","اتجمعوا وزقوا!","اتفرقوا وفارموا!"],
TR:["Kaplumbağaya!","Lord'a gidin!","Bırakın, farm yapın","Güzel, aldık!","Geri çekilin!","Şimdi girin!","Çalıda saklan","Çalıyı kontrol et","Kuleyi itin!","Kuleyi koruyun!","Yardım edin!","Sayıları az!","Tamam, koç!","Bekle, canım az","Yalnız olanı yakala!","Toplanın, itelim!","Dağılın, farm!"],
RU:["Все на черепаху!","Все на Лорда!","Отдаём, фармим","Отлично, забрали!","Отходим!","Заходим!","Прячемся в кустах","Проверь кусты","Пушим башню!","Защищаем башню!","Помогите!","Их меньше!","Принято, тренер!","Секунду, мало HP","Ловим одиночку!","Собираемся и пушим!","Расходимся, фарм!"],
BR:["Bora Tartaruga!","Bora Lord!","Deixa, vamos farmar","Boa, pegamos!","Recua!","Entra agora!","Esconde no mato","Olha o mato","Empurra a torre!","Defende a torre!","Me ajuda!","Eles têm menos!","Pode deixar, coach!","Espera, pouca vida","Pega o sozinho!","Agrupa e empurra!","Espalha e farma!"],
MN:["Яст мэлхий рүү!","Lord руу!","Орхи, фарм хий","Сайн байна, авлаа!","Ухар!","Одоо ор!","Бутанд нуугд","Бутыг шалга","Цамхаг түлх!","Цамхаг хамгаал!","Туслаарай!","Тэд цөөхөн!","Ойлголоо, дасгалжуулагч!","Түр хүлээ, HP бага","Ганцаарханыг нь барь!","Цугларч түлхье!","Тараад фарм хий!"]};
B.AE=B.SA;
const teks=(k,ng)=>{const i=K.indexOf(k),b=B[ng]||B.ID;return[b[i],b===B.ID?"":B.ID[i]]};
const DUR=2.3,JEDA=3.4; // detik nyata: lama tampil dan jeda minimal per tim
let st;
const reset=()=>{st={a:[null,null],n:[0,0],t:[{},{}],o:null,ob:[0,0]}};reset();
// ck = jam tampilan, g = simulasi. Mengembalikan call aktif tiap tim: {i: nomor pemain, k: kunci}
const langkah=(g,ck)=>{for(const s of[0,1]){if(st.a[s]&&(ck>=st.a[s].h||g.H[st.a[s].i].dead))st.a[s]=null}
 const baru=g.obj&&g.obj!==st.o;st.o=g.obj;
 for(const s of[0,1]){const L=g.H.filter(h=>h.s===s&&!h.dead),E=g.H.filter(h=>h.s!==s&&!h.dead),ada=(x,n)=>L.filter(h=>x.includes(h.ket)).length>=n,jr=(h,o)=>Math.hypot(h.x-o.x,h.y-o.y),
  // pemimpin call: Roamer, lalu Jungler, lalu siapa saja yang hidup
  pim=(...r)=>[...r,4,1,2,0,3].map(i=>L.find(h=>h.i===i)).find(Boolean),
  call=(k,h,cd,paksa)=>{if(!h||st.a[s]&&!paksa||ck<st.n[s]&&!paksa||g.t<(st.t[s][k]??-1))return false;st.t[s][k]=g.t+cd;st.a[s]={i:s*5+h.i,k,h:ck+DUR};st.n[s]=ck+DUR+JEDA;return true};
  if(!L.length)continue;const skor=g.turtle[s]+g.lord[s];if(skor>st.ob[s]){st.ob[s]=skor;if(call("dapat",pim(1),20,1))continue}
  if(baru){const l=g.obj.lord;if(g.call[s]?call(l?"lord":"turtle",pim(4),30,1):call("lepas",pim(4),30,1))continue}
  const kritis=L.find(h=>h.hp<h.max*.24&&E.some(e=>jr(h,e)<11));if(kritis&&L.some(h=>h!==kritis&&jr(h,kritis)<22)&&call("tolong",kritis,45))continue;
  if(ada(["Kabur","Mundur"],3)&&E.some(e=>L.some(h=>jr(h,e)<16))&&call("mundur",pim(4),32))continue;
  if(g.cl?.[s]&&g.H[g.cl[s].H[0]]&&!g.H[g.cl[s].H[0]].dead&&call("culik",g.H[g.cl[s].H[0]],26))continue;
  if(ada(["War"],3)&&(L.length>E.length+1?call("maju",pim(4),50):call("masuk",pim(4),36)))continue;
  const jg=L.find(h=>["Jaga turret","Tahan Lord","Jaga base","Jaga lane"].includes(h.ket));if(jg&&call("jaga",jg,50))continue;
  if(ada(["Dorong","Ikut Lord","Ke base"],2)&&call("dorong",pim(2),95))continue;
  const sb=L.find(h=>h.ket==="Sembunyi"&&h.sm>=0);if(sb&&call("sembunyi",sb,60))continue;
  const ck1=L.find(h=>h.ket==="Cek semak");if(ck1)call("cek",ck1,70)}
 return st.a};
// jawaban langsung atas instruksi manager
const jawab=(g,i,k,ck)=>{const h=g.H[i];if(!h||h.dead)return;const s=h.s;st.a[s]={i,k,h:ck+DUR};st.n[s]=ck+DUR+1.5};
return{jawab,langkah,reset,teks,K,B}})();
if(typeof module!=="undefined")module.exports=Call;
