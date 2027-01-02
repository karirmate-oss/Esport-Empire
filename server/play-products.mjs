// Google Play one-time products. Prices are proposed IDR only; client uses Google Play localized prices.
const BASE=[
  {
    "productId": "ee_arsip",
    "name": "Arsip Karier",
    "priceIDR": 19000,
    "grants": [
      "arsip"
    ]
  },
  {
    "productId": "ee_sorot",
    "name": "Sorotan Piala",
    "priceIDR": 19000,
    "grants": [
      "sorot"
    ]
  },
  {
    "productId": "ee_dinding",
    "name": "Dinding Juara",
    "priceIDR": 19000,
    "grants": [
      "dinding"
    ]
  },
  {
    "productId": "ee_moba",
    "name": "Rimba Neon",
    "priceIDR": 19000,
    "grants": [
      "moba"
    ]
  },
  {
    "productId": "ee_royale",
    "name": "Alien Invasion",
    "priceIDR": 19000,
    "grants": [
      "royale"
    ]
  },
  {
    "productId": "ee_recall_1",
    "name": "Gerhana",
    "priceIDR": 9000,
    "grants": [
      "rc1"
    ]
  },
  {
    "productId": "ee_recall_2",
    "name": "Segel Ganda",
    "priceIDR": 9000,
    "grants": [
      "rc2"
    ]
  },
  {
    "productId": "ee_recall_3",
    "name": "Pusaran",
    "priceIDR": 9000,
    "grants": [
      "rc3"
    ]
  },
  {
    "productId": "ee_recall_4",
    "name": "Taman Kristal",
    "priceIDR": 9000,
    "grants": [
      "rc4"
    ]
  },
  {
    "productId": "ee_recall_5",
    "name": "Limas Laser",
    "priceIDR": 9000,
    "grants": [
      "rc5"
    ]
  },
  {
    "productId": "ee_recall_6",
    "name": "Gerbang Langit",
    "priceIDR": 9000,
    "grants": [
      "rc6"
    ]
  },
  {
    "productId": "ee_kustom",
    "name": "Customization Pack",
    "priceIDR": 19000,
    "grants": [
      "kustom"
    ]
  }
];

const skins=["arsip","sorot","dinding"];
export const PRODUCTS=Object.freeze([
 ...BASE,{productId:"ee_iklan",name:"Remove Ads",priceIDR:25000,grants:["iklan"]},
 ...skins.flatMap(s=>[
 {productId:"ee_premium_"+s,name:"Empire Premium - "+s,priceIDR:49000,grants:[s,"kustom","iklan","premium"]},
 {productId:"ee_elite_"+s,name:"Empire Elite - "+s,priceIDR:79000,grants:[s,"kustom","iklan","premium","elite","moba","royale"]}
 ]),
 ...[25,100,500].map(cash=>({productId:"ee_cash_"+cash,name:"Kas "+cash+" juta",cash,grants:[]}))
]);
