import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, setDoc, deleteDoc, collection, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDbXlInxWf_vR6dE3sSJxNMQc9Q9znGF8E",
  authDomain: "pran-products-list.firebaseapp.com",
  projectId: "pran-products-list",
  storageBucket: "pran-products-list.firebasestorage.app",
  messagingSenderId: "475740527908",
  appId: "1:475740527908:web:0db06b73320f7b42a7a7b1",
  measurementId: "G-PQP86G6DS4"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const cloudDocRef = doc(db, "pran_products", "catalog");
const ordersColRef = collection(db, "pran_orders");

const USER_ACCOUNTS = {
  "belal.glare2@gmail.com": { pass: "B63235255H", role: "owner" },
  "belal1@pran.com": { pass: "40502", role: "user" },
  "belal2@pran.com": { pass: "40502", role: "user" },
  "belal3@pran.com": { pass: "40502", role: "user" },
  "belal4@pran.com": { pass: "40502", role: "user" }
};

const LOCAL_USER_KEY = "pran_logged_in_user_v1";
const DEFAULT_OWNER_PIN = "B63235255H";
const OWNER_PIN_KEY = "pran_owner_pin_v1";
const OWNER_SESSION_KEY = "pran_owner_unlocked_v1";
const OWNER_PHOTO_KEY = "pran_owner_photo_v1";

let isOwner = sessionStorage.getItem(OWNER_SESSION_KEY) === "1";
let currentOwnerPin = localStorage.getItem(OWNER_PIN_KEY) || DEFAULT_OWNER_PIN;
let unlockedDpKeys = new Set();
let currentUser = null;

const INITIAL_SHOPS = [
  { name: "আলাদিন সুপার শপ (রূপায়ন সিটি)", phone: "01735579546", orderMan: "রথিন" },
  { name: "চট্টোলা বেকারি (রুপায়ন সিটি)", phone: "01883-615960", orderMan: "" },
  { name: "এনা মার্ট (সেক্টর-১২, রোড-৬/সি)", phone: "01684442959", orderMan: "বাপ্পি ভাই" },
  { name: "সানমুন ফার্মা (খালপাড়)", phone: "", orderMan: "" },
  { name: "নিউ আনজুম কাবাব রেস্টুরেন্ট (১২/১৩/১৪ মোড়)", phone: "+880 1812-249249", orderMan: "জামাল" },
  { name: "আহম্মেদ ফার্মেসি (১২/১৩/২৪ মোড়)", phone: "", orderMan: "" },
  { name: "লাজ ফার্মা (১২/১৩/২৪ মোড়)", phone: "", orderMan: "" },
  { name: "লুবানা হাসপাতাল কেন্টিন (সিঙ্গারের মোড়)", phone: "+880 1322-892047", orderMan: "রাসেল ভাই" },
  { name: "তামান্না ফার্মেসি (লুবানা হাসপাতালের পাশে)", phone: "", orderMan: "" },
  { name: "লাজ ফার্মা (জমজম টাওয়ার)", phone: "", orderMan: "রিপন ভাই" },
  { name: "হেরিটেজ ফুডস (সেক্টর-১৩, রোড-১৩, হাউজ-৪২)", phone: "+880 1318-119999", orderMan: "" },
  { name: "সালমান মেডিসিন কর্নার (সেক্টর-১৩, রোড-১৩, হাউজ-৪২)", phone: "", orderMan: "" },
  { name: "জেন ফার্মা (১২/১৩/১৪ মোড়)", phone: "", orderMan: "" },
  { name: "ঢাকা উইমেন কলেজ (খালপাড়)", phone: "01700979957", orderMan: "সিহাব" },
  { name: "গ্রামীণ ইউনিভার্সিটি (মেট্রো সেন্টার স্টেশন)", phone: "01540-107770", orderMan: "শহিদুল ইসলাম" }
];

// অফলাইন সম্পূর্ণ প্রোডাক্ট ডাটা (প্রধান ও আপনার দেওয়া সবকিছু)
const INITIAL_PRODUCTS = [
  { code: "45959", name: "Naples Spread Chocolate 300gm Jar", category: "Others", factor: 24, dp: 273.5, tp: 290, mrp: 350 },
  { code: "45756", name: "Naples Mayonnaise 970 ml", category: "Vinegar", factor: 12, dp: 391.5, tp: 415, mrp: 550 },
  { code: "47855", name: "Naples Mayonnaise 475ml", category: "Pran Pickle", factor: 12, dp: 183.9, tp: 180, mrp: 275 },
  { code: "47854", name: "Naples Mayonnaise 170ml", category: "Pran Pickle", factor: 24, dp: 108.5, tp: 120, mrp: 175 },
  { code: "50473", name: "PRAN Pickle Olive 2000gm Plastic Jar", category: "Pran Pickle", factor: 6, dp: 540.5, tp: 573, mrp: 700 },
  { code: "31706", name: "Tomato Ketchup 340gm glass bottle", category: "Sauce", factor: 24, dp: 98, tp: 104, mrp: 130 },
  { code: "31715", name: "Tomato Ketchup 1000gm glass bottle", category: "Sauce", factor: 12, dp: 248, tp: 263, mrp: 330 },
  { code: "31713", name: "Tamarind Sauce 340gm", category: "Sauce", factor: 24, dp: 88.5, tp: 94, mrp: 120 },
  { code: "52695", name: "PRAN Sweet Chilli Sauce 340gm", category: "Sauce", factor: 24, dp: 106.25, tp: 113, mrp: 140 },
  { code: "51172", name: "Pran Soya Sauce 330ml Plastic Jar", category: "Sauce", factor: 12, dp: 54.2, tp: 58, mrp: 70 },
  { code: "47879", name: "PRAN Sauce Tomato 750gm Plastic Jar", category: "Sauce", factor: 18, dp: 173.58, tp: 184, mrp: 230 },
  { code: "52494", name: "Hot Tomato sauce 500gm Stand-Up Pouch", category: "Beverages", factor: 24, dp: 103, tp: 110, mrp: 140 },
  { code: "52495", name: "Hot Tomato sauce 1000gm Stand-Up Pouch", category: "Sauce", factor: 16, dp: 193.16, tp: 205, mrp: 260 },
  { code: "34377", name: "Chilli Sauce 3000gm Jar", category: "Sauce", factor: 4, dp: 604, tp: 641, mrp: 770 },
  { code: "32160", name: "Mushur Dal 500gm", category: "Rice", factor: 40, dp: 80, tp: 83, mrp: 95 },
  { code: "46493", name: "Nazirshail Rice 10kg Bulk", category: "Rice", factor: 4, dp: 930, tp: 950, mrp: 1030 },
  { code: "33092", name: "Metro Basmoti Rice 1kg", category: "Rice", factor: 10, dp: 280, tp: 300, mrp: 400 },
  { code: "33990", name: "BR 28 Rice 50kg Bulk", category: "Rice", factor: null, dp: 3400, tp: 3450, mrp: 3700 },
  { code: "34467", name: "Banglamati Rice 20kg Bulk", category: "Beverages", factor: 1, dp: 1920, tp: 1960, mrp: 2100 },
  { code: "32127", name: "Metro Chinigura Rice 1kg", category: "Rice", factor: 40, dp: 165, tp: 172, mrp: 190 },
  { code: "34094", name: "Milkman Slim Low Fat UHT Milk 1000ml", category: "Dairy (Pasteurize)", factor: 12, dp: 122, tp: 130, mrp: 150 },
  { code: "48461", name: "Najirshail 5kg", category: "Rice", factor: 8, dp: 470, tp: 480, mrp: 515 },
  { code: "32148", name: "Cheera 500g poly", category: "Rice", factor: 20, dp: 54, tp: 58, mrp: 70 },
  { code: "32960", name: "PRAN White Vinegar 650ml(Red colour)", category: "Vinegar", factor: 12, dp: 43, tp: 49, mrp: 55 },
  { code: "72442", name: "Kleen 5 ltr Handwash", category: "Handwash/Glass cleanar(SBCL)", factor: null, dp: 370, tp: null, mrp: 1200 },
  { code: "33697", name: "Wonder Muffin Cake (16 gm)", category: "Others", factor: null, dp: null, tp: null, mrp: null },
  { code: "74250", name: "Mr. Noodles Mughal Kacchi 30g X 4 Pcs", category: "Noodles", factor: 24, dp: null, tp: 44, mrp: 50 },
  { code: "74251", name: "Mr. Noodles Mughol Kacchi 60gm x 8pcs", category: "Noodles", factor: 12, dp: null, tp: 155, mrp: 180 },
  { code: "34103", name: "The Chef White Vinegar 5 Ltr PET Bottle", category: "Vinegar", factor: null, dp: null, tp: null, mrp: null },
  { code: "33060", name: "Bisk Club Dry Cake 25 g (Chain- 48 PCS)", category: "Biscuits", factor: 48, dp: null, tp: null, mrp: null },
  { code: "51392", name: "Fruit Fun Chocolate-130g 12 pcs Family", category: "Biscuits", factor: null, dp: null, tp: null, mrp: null },
  { code: "47430", name: "Mr. Noodles Magic Masala (35 g X 28 pcs) Box", category: "Noodles", factor: 4, dp: 442, tp: 465, mrp: 525 },
  { code: "34081", name: "Goodlife Mozzarella Cheese 4pcs*250g=1kg", category: "Others", factor: null, dp: 735, tp: 750, mrp: null },
  { code: "51067", name: "Peanut Bar 10gm (40pcs Jar)", category: "Others", factor: 480, dp: null, tp: 4.1, mrp: 5 },
  { code: "31298", name: "Peanut Bar 30gm (24pcs Box)", category: "Others", factor: 288, dp: null, tp: 8, mrp: 10 },
  { code: "52146", name: "Pran Potata Spicy Biscuit Box", category: "Biscuits", factor: 8, dp: null, tp: 120, mrp: 144 },
  { code: "51356", name: "Bisk Club Salty Salted Biscuit 95gm", category: "Biscuits", factor: null, dp: null, tp: 16, mrp: 20 },
  { code: "45699", name: "Drinko Float Stawberry Drink 250ml", category: "Beverages", factor: null, dp: null, tp: 25, mrp: 30 },
  { code: "32931", name: "Cristal 500 ml", category: "Beverages", factor: 24, dp: null, tp: 10, mrp: 20 },
  { code: "", name: "Pran pani 500ml", category: "Beverages", factor: 24, dp: null, tp: 10, mrp: 20 },
  { code: "34591", name: "Pran pani 1000 ml (spot)", category: "Beverages", factor: 12, dp: null, tp: null, mrp: 30 },
  { code: "31760", name: "Pran pani 2000 ml (spot)", category: "Beverages", factor: 6, dp: null, tp: 90, mrp: 120 },
  { code: "31471", name: "Maxx cola 2000ml", category: "Beverages", factor: null, dp: null, tp: null, mrp: null },
  { code: "31453", name: "MAXX Cola 1000ml (PET)", category: "Beverages", factor: 12, dp: null, tp: 60.83, mrp: 70 },
  { code: "31456", name: "MAXX Cola 500ml (PET)", category: "Beverages", factor: 24, dp: null, tp: 35.41, mrp: 40 },
  { code: "34793", name: "maxx cola 250 pet", category: "Beverages", factor: 24, dp: null, tp: 16, mrp: 20 },
  { code: "72337", name: "maxx cola Can 250ml", category: "Beverages", factor: 24, dp: null, tp: null, mrp: 40 },
  { code: "33790", name: "Brever malt can 250 ml", category: "Beverages", factor: 24, dp: null, tp: null, mrp: 25 },
  { code: "33784", name: "Buldozer 250ml pet", category: "Beverages", factor: 24, dp: null, tp: null, mrp: 25 },
  { code: "46421", name: "Buldozer Can 250ml", category: "Beverages", factor: 24, dp: null, tp: null, mrp: 50 },
  { code: "34763", name: "Power Can 250", category: "Beverages", factor: 24, dp: null, tp: 40, mrp: 50 },
  { code: "39561", name: "Pran Tamarind drink 250", category: "Beverages", factor: 24, dp: null, tp: null, mrp: 50 },
  { code: "31531", name: "Mango Juice can 250", category: "Beverages", factor: 24, dp: null, tp: null, mrp: 50 },
  { code: "57052", name: "Pomegranate drink can 250", category: "Beverages", factor: 24, dp: null, tp: null, mrp: 50 },
  { code: "52268", name: "Double Duzer can", category: "Beverages", factor: 24, dp: null, tp: null, mrp: 50 },
  { code: "33761", name: "OSCAR Classic 250ml", category: "Beverages", factor: 24, dp: null, tp: null, mrp: 30 },
  { code: "46018", name: "Oscar can", category: "Beverages", factor: 24, dp: null, tp: null, mrp: 50 },
  { code: "72227", name: "Pran Mango Nata drink Can", category: "Beverages", factor: 24, dp: null, tp: null, mrp: null },
  { code: "34761", name: "Pran Up can", category: "Beverages", factor: 24, dp: null, tp: null, mrp: null },
  { code: "34762", name: "Tango Can", category: "Beverages", factor: 24, dp: null, tp: null, mrp: null },
  { code: "72228", name: "pran Orange Nata drink Can", category: "Beverages", factor: 24, dp: null, tp: null, mrp: null },
  { code: "34893", name: "Pran up 2 litre", category: "Beverages", factor: 6, dp: null, tp: null, mrp: null },
  { code: "31452", name: "Pran Up 1 litter", category: "Beverages", factor: 12, dp: null, tp: null, mrp: null },
  { code: "31455", name: "Pran up 500 ml", category: "Beverages", factor: 24, dp: null, tp: null, mrp: null },
  { code: "31475", name: "pran up 250 ml", category: "Beverages", factor: 24, dp: null, tp: 15, mrp: 20 },
  { code: "52468", name: "Power 200ml pet", category: "Beverages", factor: 24, dp: null, tp: 17.5, mrp: 20 },
  { code: "31278", name: "Power 250ml", category: "Beverages", factor: 24, dp: null, tp: null, mrp: 25 },
  { code: "31458", name: "Tango Orange 250ml", category: "Beverages", factor: 24, dp: null, tp: null, mrp: 20 },
  { code: "31459", name: "Tango Orange 500ml", category: "Beverages", factor: null, dp: null, tp: null, mrp: null },
  { code: "31556", name: "Drinko litchi", category: "Beverages", factor: 24, dp: null, tp: 25, mrp: 30 },
  { code: "45698", name: "drinko paineapple", category: "Beverages", factor: 24, dp: null, tp: 25, mrp: 30 },
  { code: "51149", name: "Drinko float Orange", category: "Beverages", factor: 24, dp: null, tp: 25, mrp: 30 },
  { code: "45697", name: "Drinko float Mango", category: "Beverages", factor: 24, dp: null, tp: 25, mrp: 30 },
  { code: "52250", name: "AktivPlus Electrolyte Drink Orange 200ml", category: "Beverages", factor: 24, dp: 22.5, tp: 24, mrp: 30 },
  { code: "52249", name: "AktivPlus Electrolyte Drink Lemon 200ml packet", category: "Beverages", factor: 24, dp: 22.5, tp: 24, mrp: 30 },
  { code: "", name: "Aktive+ orange(Electrolyte drink) Pet", category: "Beverages", factor: 24, dp: null, tp: null, mrp: 30 },
  { code: "", name: "Aktive+ lemon(Electrolyte drink)Pet", category: "Beverages", factor: 24, dp: null, tp: null, mrp: 30 },
  { code: "52596", name: "Pran Kulfi milk", category: "Beverages", factor: 24, dp: null, tp: 25, mrp: 35 },
  { code: "52524", name: "Pran.chocolate Milk", category: "Beverages", factor: 24, dp: null, tp: 25, mrp: 35 },
  { code: "52590", name: "pran Badam milk", category: "Beverages", factor: 24, dp: null, tp: 25, mrp: 35 },
  { code: "52742", name: "Mango milk", category: "Beverages", factor: 24, dp: null, tp: null, mrp: 35 },
  { code: "31150", name: "Lassi 170ml", category: "Beverages", factor: null, dp: null, tp: null, mrp: null },
  { code: "34540", name: "Lacchi yogurt 200ml", category: "Beverages", factor: 24, dp: null, tp: 17, mrp: 20 },
  { code: "50696", name: "Lassi Mango", category: "Beverages", factor: 24, dp: null, tp: 32, mrp: 37 },
  { code: "", name: "UHT milk 1 Litre 12 pcs", category: "Beverages", factor: 12, dp: null, tp: 120.5, mrp: 140 },
  { code: "32724", name: "UHT milk 500", category: "Beverages", factor: 16, dp: null, tp: 55, mrp: 65 },
  { code: "32715", name: "UHT milk 200", category: "Beverages", factor: 30, dp: null, tp: 26.2, mrp: 32 },
  { code: "47838", name: "Super milk powder 500", category: "Beverages", factor: 24, dp: null, tp: 345, mrp: 390 },
  { code: "47092", name: "Super milk powder 1000g", category: "Beverages", factor: 12, dp: null, tp: null, mrp: 740 },
  { code: "33490", name: "Latina 100% juice apple", category: "Beverages", factor: 12, dp: null, tp: 215, mrp: 285 },
  { code: "33493", name: "Latina 100% juice Orange", category: "Beverages", factor: 12, dp: null, tp: 215, mrp: 285 },
  { code: "33492", name: "Latina 100% juice Mango", category: "Beverages", factor: 12, dp: null, tp: 215, mrp: 285 },
  { code: "31121", name: "Junior Fruit Drink mango 125ml", category: "Beverages", factor: 80, dp: null, tp: null, mrp: 12 },
  { code: "31179", name: "Mango Juice 200ml TP", category: "Beverages", factor: 48, dp: null, tp: 16, mrp: 20 },
  { code: "31282", name: "Pran Frooto 1 litter", category: "Beverages", factor: 12, dp: null, tp: 72.5, mrp: 90 },
  { code: "31286", name: "Pran Frooto 500ml", category: "Beverages", factor: 24, dp: null, tp: 38.75, mrp: 50 },
  { code: "31281", name: "Pran frooto 250 ml", category: "Beverages", factor: 24, dp: null, tp: 19, mrp: 25 },
  { code: "31586", name: "Frooto Juice 125 ml TP", category: "Beverages", factor: 80, dp: null, tp: null, mrp: 12 },
  { code: "31717", name: "Pata sauce 8gm", category: "Sauce", factor: 1000, dp: null, tp: 2000, mrp: 3000 },
  { code: "34417", name: "Pran sauce 5 litter", category: "Sauce", factor: 4, dp: null, tp: 700, mrp: 940 },
  { code: "31599", name: "paran sauce 3 litter", category: "Sauce", factor: 4, dp: null, tp: 440, mrp: 600 },
  { code: "31598", name: "Hot Tomato Sauce 1000gm Plastic Jar", category: "Sauce", factor: 12, dp: 238, tp: 252, mrp: 310 },
  { code: "31716", name: "Hot Tomato Sauce 1000gm Glass bottle", category: "Sauce", factor: 12, dp: 248.11, tp: 263, mrp: 330 },
  { code: "31597", name: "Hot Tomato Sauce 500gm Plastic Jar", category: "Sauce", factor: 24, dp: 128.3, tp: 136, mrp: 170 },
  { code: "31742", name: "Hot Tomato Sauce 250gm Plastic Jar", category: "Sauce", factor: 24, dp: 76.41, tp: 81, mrp: 105 },
  { code: "31707", name: "Hot Tomato Sauce 340gm glass bottle", category: "Sauce", factor: 24, dp: 98.11, tp: 104, mrp: 130 },
  { code: "31724", name: "Sauce Red chilli 340g Glass", category: "Sauce", factor: 24, dp: 113.21, tp: 120, mrp: 150 },
  { code: "", name: "Corinder (ধনিয়াপাতা সস) 250ml", category: "Sauce", factor: null, dp: null, tp: 100, mrp: 115 },
  { code: "32966", name: "Green Chilli Sauce 340g", category: "Sauce", factor: 24, dp: 103.7, tp: 110, mrp: 140 },
  { code: "48588", name: "BBQ Sauce 280gm", category: "Sauce", factor: 24, dp: 179.24, tp: 190, mrp: 240 },
  { code: "50571", name: "Pran Oyster Sauce 280ml", category: "Sauce", factor: 24, dp: 212.26, tp: 225, mrp: 280 },
  { code: "34372", name: "Soya sauce 285ml", category: "Sauce", factor: null, dp: null, tp: null, mrp: 95 },
  { code: "52414", name: "PRAN Kasundi 285gm Plastic Bottle", category: "Sauce", factor: 24, dp: 53.77, tp: 57, mrp: 65 },
  { code: "31203", name: "Orange jelly 200ml", category: "Jam/Jelly", factor: null, dp: null, tp: null, mrp: null },
  { code: "31239", name: "Orange jelly 500g", category: "Jam/Jelly", factor: 12, dp: 144.34, tp: 153, mrp: 185 },
  { code: "31274", name: "Orange Jelly 900gm plastic jar", category: "Jam/Jelly", factor: 12, dp: 231.17, tp: 245, mrp: 300 },
  { code: "45227", name: "Orange jelly 350ml (Mug)", category: "Jam/Jelly", factor: 12, dp: null, tp: null, mrp: 305 },
  { code: "31436", name: "Orange jelly 350ml", category: "Jam/Jelly", factor: 12, dp: 127.36, tp: 135, mrp: 165 },
  { code: "31437", name: "Apple Jelly 350g", category: "Jam/Jelly", factor: 12, dp: 127.35, tp: 135, mrp: 165 },
  { code: "31499", name: "Diabetic(Sugar free) Jelly Orange 500gm", category: "Jam/Jelly", factor: 12, dp: 205.66, tp: 218, mrp: 270 },
  { code: "31495", name: "Apple Jelly 500g 12 pcs/tray", category: "Jam/Jelly", factor: 12, dp: 144.25, tp: 153, mrp: 185 },
  { code: "31439", name: "Mango Jam 350gm", category: "Jam/Jelly", factor: 12, dp: 127.36, tp: 135, mrp: 175 },
  { code: "31497", name: "Mango Jam 500g 12 pcs", category: "Jam/Jelly", factor: 12, dp: 144.25, tp: 153, mrp: 185 },
  { code: "31438", name: "Pineapple Jam 350g 12 pcs", category: "Jam/Jelly", factor: 12, dp: null, tp: null, mrp: null },
  { code: "31496", name: "Pineapple Jam 500g 12 pcs", category: "Jam/Jelly", factor: 12, dp: null, tp: null, mrp: null },
  { code: "31440", name: "Mixed Fruit Jam 350gm", category: "Jam/Jelly", factor: 12, dp: 113.21, tp: 120, mrp: 150 },
  { code: "31498", name: "Mixed fruit Jam 500ml", category: "Jam/Jelly", factor: 12, dp: null, tp: null, mrp: null },
  { code: "31420", name: "Pickle Naga 300g glass", category: "Pran Pickle", factor: 12, dp: 265, tp: 281, mrp: 350 },
  { code: "31427", name: "Mango pickle 1kg", category: "Pran Pickle", factor: 12, dp: 325.46, tp: 345, mrp: 425 },
  { code: "31418", name: "Mango pickle 300", category: "Pran Pickle", factor: 12, dp: 122.64, tp: 130, mrp: 160 },
  { code: "31422", name: "Mango pickle 400g", category: "Pran Pickle", factor: 12, dp: 152.82, tp: 162, mrp: 200 },
  { code: "31428", name: "Olive Pickle 1kg", category: "Pran Pickle", factor: 12, dp: 338.75, tp: 359, mrp: 440 },
  { code: "31417", name: "Olive pickle 300", category: "Pran Pickle", factor: 12, dp: 130, tp: 138, mrp: 170 },
  { code: "31423", name: "Olive pickle 400gm", category: "Pran Pickle", factor: 12, dp: 160.25, tp: 170, mrp: 210 },
  { code: "31421", name: "Mixed pickle 400g", category: "Pran Pickle", factor: 12, dp: null, tp: 162, mrp: 200 },
  { code: "31419", name: "Mixed pickle 300g", category: "Pran Pickle", factor: 12, dp: 116.5, tp: 124, mrp: 150 },
  { code: "31416", name: "Garlic pickle 300", category: "Pran Pickle", factor: 12, dp: 188.68, tp: 200, mrp: 240 },
  { code: "31430", name: "Chalta pickle 400gm", category: "Pran Pickle", factor: 12, dp: 109.5, tp: 118, mrp: 145 },
  { code: "31414", name: "Boroi sweet pickle 350g", category: "Pran Pickle", factor: 12, dp: 136.75, tp: 145, mrp: 180 },
  { code: "33377", name: "Tamarind Chutney 300gm", category: "Pran Pickle", factor: 12, dp: 99, tp: 105, mrp: 130 },
  { code: "31362", name: "Pran Jugol Chutny 300", category: "Pran Pickle", factor: 12, dp: null, tp: 150, mrp: 190 },
  { code: "", name: "Naples Mayonnaise 1000ml", category: "Pran Pickle", factor: 12, dp: null, tp: 415, mrp: 550 },
  { code: "46257", name: "Potata Spice 100g", category: "Biscuits", factor: 16, dp: null, tp: 25, mrp: 30 },
  { code: "48586", name: "Potata spice 50g", category: "Biscuits", factor: 24, dp: null, tp: 16, mrp: 20 },
  { code: "", name: "Potata Cream & Onion", category: "Biscuits", factor: 24, dp: null, tp: 16, mrp: 20 },
  { code: "32482", name: "Fit Masala 60gm", category: "Biscuits", factor: 24, dp: null, tp: 16, mrp: 20 },
  { code: "32485", name: "Fit milk 60gm", category: "Biscuits", factor: 24, dp: null, tp: 16, mrp: 20 },
  { code: "52113", name: "Fit Pizza 60g", category: "Biscuits", factor: 36, dp: null, tp: 16, mrp: 20 },
  { code: "51395", name: "Fruit Fun Pineapple-130g 12 pcs Family P", category: "Biscuits", factor: 12, dp: null, tp: null, mrp: null },
  { code: "50438", name: "Fruit fun paineapple", category: "Biscuits", factor: 24, dp: null, tp: 8, mrp: 10 },
  { code: "45971", name: "Fruit Fun Chocolate", category: "Biscuits", factor: 24, dp: null, tp: 8, mrp: 10 },
  { code: "", name: "Fruit fun Orange", category: "Biscuits", factor: null, dp: null, tp: null, mrp: null },
  { code: "46290", name: "Shero Small", category: "Biscuits", factor: 24, dp: null, tp: 16, mrp: 20 },
  { code: "52134", name: "Shero big 85gm", category: "Biscuits", factor: 24, dp: null, tp: 25, mrp: 30 },
  { code: "32695", name: "Funcrack 45g", category: "Biscuits", factor: 24, dp: null, tp: 8, mrp: 10 },
  { code: "51358", name: "Sugar free cracker 180gm", category: "Biscuits", factor: 12, dp: null, tp: null, mrp: 75 },
  { code: "46218", name: "Delight Oliver", category: "Biscuits", factor: 24, dp: null, tp: 8, mrp: 10 },
  { code: "", name: "Delight Orange", category: "Biscuits", factor: 24, dp: null, tp: 8, mrp: 10 },
  { code: "52110", name: "Champion Biscuit", category: "Biscuits", factor: 24, dp: null, tp: 12, mrp: 15 },
  { code: "48522", name: "All time Roma Chocolate Family 185g", category: "Biscuits", factor: 12, dp: null, tp: 120, mrp: 150 },
  { code: "45797", name: "All time Roma small 75g", category: "Biscuits", factor: null, dp: null, tp: null, mrp: 20 },
  { code: "", name: "All time Roma (vanila) small", category: "Biscuits", factor: null, dp: null, tp: null, mrp: null },
  { code: "45582", name: "Butter Cookies family 230g", category: "Biscuits", factor: 6, dp: null, tp: 56, mrp: 70 },
  { code: "47585", name: "Butter delight family", category: "Biscuits", factor: 6, dp: null, tp: 40, mrp: 50 },
  { code: "50269", name: "Black Forest family", category: "Biscuits", factor: 12, dp: null, tp: 120, mrp: 150 },
  { code: "45583", name: "Kheer Cookies Family Pack-230g", category: "Biscuits", factor: 6, dp: null, tp: 56, mrp: 70 },
  { code: "53456", name: "Peanut Cookies 230 g x 6 pcs", category: "Biscuits", factor: 6, dp: null, tp: 56, mrp: 70 },
  { code: "47580", name: "Cashew Nut Family (কাজু বাদাম)", category: "Biscuits", factor: null, dp: null, tp: 33.5, mrp: 40 },
  { code: "33677", name: "Orange", category: "Biscuits", factor: 24, dp: null, tp: 8, mrp: 10 },
  { code: "33069", name: "Honey B", category: "Biscuits", factor: 24, dp: null, tp: 8, mrp: 10 },
  { code: "33691", name: "Strawberry", category: "Biscuits", factor: 24, dp: null, tp: 8, mrp: 10 },
  { code: "47673", name: "Lexus 10pcs Family 192g", category: "Biscuits", factor: 10, dp: null, tp: null, mrp: 100 },
  { code: "47636", name: "All time Saltino 50g", category: "Biscuits", factor: 20, dp: null, tp: null, mrp: 15 },
  { code: "46269", name: "Digestive Chocolate biscuit", category: "Biscuits", factor: null, dp: null, tp: 26, mrp: 32 },
  { code: "53158", name: "Coffe bite 50g", category: "Biscuits", factor: 32, dp: null, tp: null, mrp: 4 },
  { code: "32416", name: "PRAN Special Toast Family Pack-250g", category: "Biscuits", factor: 6, dp: null, tp: 48, mrp: 60 },
  { code: "33056", name: "Delight Toast", category: "Biscuits", factor: 12, dp: null, tp: 60, mrp: 70 },
  { code: "33054", name: "Delight Ghee toast", category: "Biscuits", factor: 12, dp: null, tp: 60, mrp: 70 },
  { code: "47642", name: "All time Premium Rusk", category: "Biscuits", factor: 6, dp: null, tp: 56, mrp: 70 },
  { code: "32844", name: "Sweet Toast 250g", category: "Biscuits", factor: 6, dp: null, tp: 56, mrp: 70 },
  { code: "31396", name: "Muri 500", category: "Others", factor: 16, dp: 56, tp: 59, mrp: 75 },
  { code: "31395", name: "Muri 250", category: "Others", factor: 30, dp: 30, tp: 32, mrp: 40 },
  { code: "32147", name: "Cheera 250", category: "Others", factor: 40, dp: 29, tp: 31, mrp: 40 },
  { code: "31383", name: "Mango Bar Box 14g 30 pc box", category: "Others", factor: 360, dp: null, tp: 8, mrp: 10 },
  { code: "31350", name: "Mango bar 14gm (10pcs Poly)", category: "Others", factor: 10, dp: null, tp: null, mrp: null },
  { code: "31340", name: "Mango Bar 14g 30pcs ATC", category: "Others", factor: 30, dp: null, tp: 360, mrp: 810 },
  { code: "", name: "Mama Cremy Crunch", category: "Others", factor: null, dp: null, tp: null, mrp: null },
  { code: "52214", name: "Jhaal Muri (36pcs poly)", category: "Others", factor: 144, dp: null, tp: 8, mrp: 10 },
  { code: "31729", name: "Badam Vaja 24pcs poly", category: "Others", factor: 288, dp: null, tp: 8, mrp: 10 },
  { code: "31727", name: "Dal baga", category: "Others", factor: 24, dp: null, tp: 8, mrp: 10 },
  { code: "32187", name: "bason 250g", category: "Others", factor: 40, dp: null, tp: 28, mrp: 35 },
  { code: "33573", name: "Bason 500g", category: "Others", factor: 20, dp: null, tp: 74, mrp: 95 },
  { code: "32443", name: "Mithi soan papri 200gm", category: "Others", factor: 18, dp: null, tp: 105, mrp: 130 },
  { code: "32474", name: "Son papri small 3pcs*60g", category: "Others", factor: 24, dp: null, tp: 20, mrp: 25 },
  { code: "", name: "Glucose D 400g box", category: "Others", factor: 12, dp: null, tp: null, mrp: 325 },
  { code: "503", name: "Pran laccha semai 160g", category: "Others", factor: 25, dp: null, tp: 43, mrp: 50 },
  { code: "32507", name: "Metro lacha semai 200g", category: "Others", factor: 25, dp: null, tp: 43, mrp: 50 },
  { code: "33058", name: "Ghee fried lacha semai 400g", category: "Others", factor: 6, dp: null, tp: 161, mrp: 200 },
  { code: "34475", name: "Zeros chips Onion", category: "Others", factor: 120, dp: null, tp: 8, mrp: 10 },
  { code: "52437", name: "Wonder Smile Cake 72 PCS", category: "Others", factor: 72, dp: null, tp: 8, mrp: 10 },
  { code: "31601", name: "PRAN Rose Water 170ml", category: "Others", factor: 24, dp: null, tp: 16.66, mrp: 20 },
  { code: "48005", name: "Vinegar 6ltr", category: "Others", factor: null, dp: null, tp: null, mrp: null },
  { code: "32358", name: "Mr. Noodles Magic masala 62g*4pis", category: "Noodles", factor: 24, dp: null, tp: 80, mrp: 95 },
  { code: "32346", name: "Mr. Noodles Magic masala 8 pis", category: "Noodles", factor: 12, dp: null, tp: 154, mrp: 180 },
  { code: "33408", name: "Mr. Noodles Magic masala 12 pcs", category: "Noodles", factor: 8, dp: null, tp: 218, mrp: 265 },
  { code: "34373", name: "Mr. Noodles Magic masala 16 pis", category: "Noodles", factor: 6, dp: 284.75, tp: 290, mrp: 345 },
  { code: "50524", name: "Mr. Noodles Korean Super Spicy (62gX8pcs)", category: "Noodles", factor: 12, dp: null, tp: 190, mrp: 220 },
  { code: "50523", name: "Mr. Noodles Korean Super Spicy (62gX4pcs)", category: "Noodles", factor: 24, dp: null, tp: 97, mrp: 115 },
  { code: "52668", name: "Mr. Noodles-8 Pcs Korean Kimchi Ramen", category: "Noodles", factor: 12, dp: null, tp: 190, mrp: 220 },
  { code: "74152", name: "Ramen 85 gm x 5pcs x 12 Combo Carbonara", category: "Noodles", factor: 12, dp: null, tp: 200, mrp: 240 },
  { code: "74153", name: "Ramen 85 gm x 5pcs x 12 Combo Cheese F", category: "Noodles", factor: 12, dp: null, tp: 200, mrp: 240 },
  { code: "74154", name: "Ramen 85 gm x 5pcs x 12 Combo Hot 2X", category: "Noodles", factor: 12, dp: null, tp: 200, mrp: 240 },
  { code: "74155", name: "Ramen Hot Chicken 85gm x 5pcs x 12 Com", category: "Noodles", factor: 12, dp: null, tp: 200, mrp: 240 },
  { code: "", name: "Egg Noodles 180g", category: "Noodles", factor: 24, dp: null, tp: 17, mrp: 20 },
  { code: "", name: "Ramen Hot chicken", category: "Noodles", factor: null, dp: null, tp: 41, mrp: 50 },
  { code: "72445", name: "Ramen Hot chicken 2x", category: "Noodles", factor: 60, dp: null, tp: 41, mrp: 50 },
  { code: "72444", name: "Ramen Hot chese", category: "Noodles", factor: null, dp: null, tp: 41, mrp: 50 },
  { code: "72443", name: "Ramen Carbonara", category: "Noodles", factor: 60, dp: null, tp: 41, mrp: 50 },
  { code: "34425", name: "Cup Magic masala", category: "Noodles", factor: 48, dp: null, tp: 28.5, mrp: 35 },
  { code: "34440", name: "Cup noodles Chicken", category: "Noodles", factor: 48, dp: null, tp: 28.5, mrp: 35 },
  { code: "32102", name: "Chinigura 1kg", category: "Rice", factor: 40, dp: 184, tp: 190, mrp: 210 },
  { code: "32149", name: "Chinigura 2 kg", category: "Rice", factor: 20, dp: 366, tp: 376, mrp: 410 },
  { code: "48459", name: "Chinigura 5kg new pack", category: "Rice", factor: 8, dp: 910, tp: 935, mrp: 1025 },
  { code: "33986", name: "Chinigura 25kg", category: "Rice", factor: 25, dp: null, tp: 4625, mrp: 4950 },
  { code: "32142", name: "Chinigura 50 kg bag", category: "Rice", factor: 50, dp: 9150, tp: 9250, mrp: 9900 },
  { code: "48460", name: "Minicate 5 kg", category: "Rice", factor: 8, dp: 400, tp: 410, mrp: 450 },
  { code: "46492", name: "Minicate 10 kg", category: "Rice", factor: 4, dp: 930, tp: 950, mrp: 1030 },
  { code: "33987", name: "Minicate 25kg", category: "Rice", factor: null, dp: null, tp: 1875, mrp: 2075 },
  { code: "32133", name: "Minicate 20kg", category: "Rice", factor: null, dp: null, tp: 1520, mrp: 1680 },
  { code: "32144", name: "Minicate 50 kg bag", category: "Rice", factor: null, dp: null, tp: 3750, mrp: 4150 },
  { code: "32131", name: "Nazir 20kg", category: "Rice", factor: null, dp: 1810, tp: 1830, mrp: 1880 },
  { code: "32143", name: "Nazirshail Rice 50kg Bulk", category: "Rice", factor: null, dp: 4500, tp: 4550, mrp: 4700 },
  { code: "33077", name: "Pran Basmoti rice 1kg", category: "Rice", factor: 40, dp: null, tp: 300, mrp: 400 },
  { code: "32165", name: "Mushur dal 1kg", category: "Rice", factor: 40, dp: 157, tp: 162, mrp: 185 },
  { code: "32163", name: "Mug dal 500g", category: "Rice", factor: 40, dp: 87, tp: 90, mrp: 100 },
  { code: "32164", name: "Mug dal  1 kg", category: "Rice", factor: 40, dp: 172, tp: 178, mrp: 195 },
  { code: "32503", name: "Lasch Semai 180g", category: "Rice", factor: null, dp: null, tp: null, mrp: null },
  { code: "32310", name: "Mustered oil 1000 ml", category: "Pran Mustered Oil", factor: 12, dp: null, tp: 307, mrp: 340 },
  { code: "32302", name: "Mustered oil 500ml", category: "Pran Mustered Oil", factor: 24, dp: null, tp: 152.5, mrp: 170 },
  { code: "32303", name: "Mustered oil 250 ml", category: "Pran Mustered Oil", factor: 24, dp: null, tp: 81, mrp: 90 },
  { code: "32306", name: "Mustered oil 200 ml", category: "Pran Mustered Oil", factor: 24, dp: null, tp: 64.6, mrp: 75 },
  { code: "32309", name: "Mustered oil 80ml", category: "Pran Mustered Oil", factor: 48, dp: null, tp: 31.5, mrp: 35 },
  { code: "32301", name: "Mustered oil 16kg Tin", category: "Pran Mustered Oil", factor: null, dp: null, tp: 3260, mrp: 3450 },
  { code: "31653", name: "Chili powder 200g pouch", category: "Pran Chili Powder", factor: null, dp: null, tp: null, mrp: null },
  { code: "32041", name: "Chili powder 200g jar", category: "Pran Chili Powder", factor: null, dp: null, tp: null, mrp: null },
  { code: "34331", name: "Chili powder 5kg new poly", category: "Pran Chili Powder", factor: null, dp: null, tp: null, mrp: null },
  { code: "45834", name: "Chili powder 100g", category: "Pran Chili Powder", factor: null, dp: null, tp: null, mrp: null },
  { code: "32260", name: "16 Ana Turmeric powder 15kg bag", category: "Pran Chili Powder", factor: null, dp: null, tp: 4085, mrp: 4500 },
  { code: "32259", name: "16 Ana chili powder 15kg bag", category: "Pran Chili Powder", factor: null, dp: null, tp: 5180, mrp: 6000 },
  { code: "45833", name: "Coriander powder 50g", category: "Pran Chili Powder", factor: null, dp: null, tp: null, mrp: null },
  { code: "34101", name: "The chef white vinegar 330ml", category: "Vinegar", factor: null, dp: null, tp: null, mrp: null },
  { code: "34102", name: "The chef white vinegar 650 ml", category: "Vinegar", factor: null, dp: null, tp: null, mrp: null },
  { code: "32731", name: "Full Cream Milk Powder 1000gm", category: "Milk-Powder", factor: 12, dp: 851.15, tp: 893.7, mrp: 950 },
  { code: "47091", name: "Full Cream Milk Powder 12gm Chain", category: "Milk-Powder", factor: 120, dp: 8, tp: 8.2, mrp: 10 },
  { code: "32729", name: "Full Cream Milk Powder 200gm", category: "Milk-Powder", factor: 30, dp: 180.6, tp: 189.1, mrp: 205 },
  { code: "32733", name: "Full Cream Milk Powder 400gm", category: "Milk-Powder", factor: 24, dp: 343.1, tp: 360.25, mrp: 400 },
  { code: "32706", name: "Full Cream Milk Powder 500gm", category: "Milk-Powder", factor: 24, dp: 425.25, tp: 446.5, mrp: 480 },
  { code: "32735", name: "Full Cream Milk Powder 75gm Chain", category: "Milk-Powder", factor: 60, dp: 60, tp: 63, mrp: 75 },
  { code: "32744", name: "Premium Ghee 100gm", category: "Ghee", factor: 36, dp: 166, tp: 176, mrp: 205 },
  { code: "32745", name: "Premium Ghee 200gm", category: "Ghee", factor: 40, dp: 325, tp: 342, mrp: 390 },
  { code: "32746", name: "Premium Ghee 400gm", category: "Ghee", factor: 24, dp: 576, tp: 605, mrp: 670 },
  { code: "32747", name: "Premium Ghee 900gm", category: "Ghee", factor: 12, dp: 1278, tp: 1342, mrp: 1450 }
];

const DEFAULT_CATEGORIES = ["All","Beverages","Sauce","Jam/Jelly","Pran Pickle","Biscuits","Others","Noodles","Rice","Pran Mustered Oil","Pran Chili Powder","Vinegar","Dairy (Pasteurize)","Handwash/Glass cleanar(SBCL)","All Time","Milk-Powder","Ghee"];
const CATEGORIES_KEY="pran_categories_v1", DELETED_CATEGORIES_KEY="pran_deleted_categories_v1", SPECIAL_RATES_KEY="pran_special_rates_v1", STORAGE_KEYS=["pran_products_db_v5","pran_products_db_v4","pran_products_db_v3"], ORDER_KEY="pran_order_cart_v1", ORDER_META_KEY="pran_order_meta_v1", SHOPS_KEY="pran_shops_list_v1", SAVED_ORDERS_KEY="pran_saved_orders_v1", DELETED_ORDERS_KEY="pran_deleted_orders_v1", MIGRATION_FLAG="pran_migrated_v5", SPECIAL_PRODUCTS_KEY="pran_special_products_v1";

let categories=[...DEFAULT_CATEGORIES], deletedCategories=new Set(), deletedOrderIds=new Set(), specialRates={}, products=[], orderCart=[], shops=[], savedOrders=[], specialProducts=[], activeCategory="All", searchQuery="", selectedProductIndex=null, memoSearchSelection=new Set();

function isAdmin(){return currentUser&&currentUser.role==="owner";}
function escapeHtml(str){return String(str??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");}
function escapeRegExp(str){return str.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");}
function highlightText(text,query){const s=escapeHtml(text);if(!query)return s;return s.replace(new RegExp(`(${escapeRegExp(escapeHtml(query))})`,"gi"),'<mark class="bg-amber-200 text-slate-900 rounded px-0.5">$1</mark>');}
function parseNumOrNull(val){if(val===""||val===null||val===undefined)return null;const n=Number(String(val).trim());return Number.isFinite(n)?n:null;}
function sanitizeProduct(item){return{code:String(item?.code??"").trim(),name:String(item?.name??"").trim(),category:String(item?.category??"").trim()||"Others",factor:parseNumOrNull(item?.factor),dp:parseNumOrNull(item?.dp),tp:parseNumOrNull(item?.tp),mrp:parseNumOrNull(item?.mrp)};}
function formatMoney(num){return `৳ ${(Number(num)||0).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}`;}
function formatVal(val,isCurrency=false){if(val===null||val===undefined||val===""||Number.isNaN(Number(val)))return "-";const num=Number(val);const f=Number.isInteger(num)?num.toString():num.toFixed(2).replace(/\.?0+$/,"");return isCurrency?`৳${f}`:f;}
function getProductKey(p){return `${(p.code||"").trim()}::${(p.name||"").trim()}`.toLowerCase();}
function isDpUnlocked(p){return unlockedDpKeys.has(getProductKey(p));}
function setSyncStatus(text,isError=false){const el=document.getElementById("syncStatus");if(!el)return;el.textContent=text;el.className=isError?"text-[11px] text-rose-400 font-medium":"text-[11px] text-emerald-400 font-medium";}

window.doLogin=()=>{
  const email=(document.getElementById("loginUserId").value||"").trim().toLowerCase(),pass=(document.getElementById("loginPassword").value||"").trim(),errEl=document.getElementById("loginError");
  errEl.classList.add("hidden");
  if(!email||!pass){errEl.textContent="ইমেইল ও পাসওয়ার্ড দুটোই দিন";errEl.classList.remove("hidden");return;}
  const account=USER_ACCOUNTS[email];
  if(!account||account.pass!==pass){errEl.textContent="ভুল আইডি বা পাসওয়ার্ড!";errEl.classList.remove("hidden");return;}
  const userData={email,userName:email.split("@")[0],role:account.role};
  localStorage.setItem(LOCAL_USER_KEY,JSON.stringify(userData));currentUser=userData;
  if(account.role==="owner"){isOwner=true;sessionStorage.setItem(OWNER_SESSION_KEY,"1");}else{isOwner=false;sessionStorage.removeItem(OWNER_SESSION_KEY);}
  document.getElementById("loginScreen").classList.add("hidden");showApp();applyOwnerPermissions();updateCurrentUserDisplay();renderSavedOrders();updateOrderTotalsDashboard();showToast(`স্বাগতম, ${userData.userName}!`);
};
window.logoutUser=()=>{if(!confirm("লগআউট করবেন?"))return;localStorage.removeItem(LOCAL_USER_KEY);sessionStorage.removeItem(OWNER_SESSION_KEY);location.reload();};
function hideApp(){document.querySelector("header").style.display="none";document.querySelector("main").style.display="none";document.getElementById("floatingOrderBar").style.display="none";document.getElementById("loginScreen").classList.remove("hidden");}
function showApp(){document.querySelector("header").style.display="";document.querySelector("main").style.display="";document.getElementById("loginScreen").classList.add("hidden");}
function updateCurrentUserDisplay(){const el=document.getElementById("currentUserLabel");if(el&&currentUser)el.textContent=`👤 ${currentUser.email}${isAdmin()?" (মালিক)":""}`;}

function setupAuthListener(){
  const saved=localStorage.getItem(LOCAL_USER_KEY);
  if(saved){try{const parsed=JSON.parse(saved),account=USER_ACCOUNTS[parsed.email];if(account&&account.pass){currentUser={email:parsed.email,userName:parsed.email.split("@")[0],role:account.role};if(account.role==="owner"){isOwner=true;sessionStorage.setItem(OWNER_SESSION_KEY,"1");}document.getElementById("loginScreen").classList.add("hidden");showApp();updateCurrentUserDisplay();applyOwnerPermissions();return;}}catch{}}
  hideApp();document.getElementById("loginScreen").classList.remove("hidden");
}
document.addEventListener("DOMContentLoaded",()=>{
  document.getElementById("loginPassword")?.addEventListener("keydown",e=>{if(e.key==="Enter")window.doLogin();});
  document.getElementById("loginUserId")?.addEventListener("keydown",e=>{if(e.key==="Enter")document.getElementById("loginPassword").focus();});
});

function loadDeletedOrderIds(){try{const raw=JSON.parse(localStorage.getItem(DELETED_ORDERS_KEY)||"[]");deletedOrderIds=new Set(Array.isArray(raw)?raw.map(String):[]);}catch{deletedOrderIds=new Set();}}
function saveDeletedOrderIds(){localStorage.setItem(DELETED_ORDERS_KEY,JSON.stringify(Array.from(deletedOrderIds)));}
function loadOwnerPhoto(){const saved=localStorage.getItem(OWNER_PHOTO_KEY);if(saved)document.getElementById("ownerAvatarImg").src=saved;}
window.triggerOwnerPhotoUpload=()=>{if(!isOwner){showToast("পিন ছাড়া ছবি পরিবর্তন করা যাবে না");return;}document.getElementById("ownerPhotoInput").click();};
window.handleOwnerPhotoUpload=e=>{if(!isOwner)return;const file=e.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{const dataUrl=String(reader.result||"");try{localStorage.setItem(OWNER_PHOTO_KEY,dataUrl);document.getElementById("ownerAvatarImg").src=dataUrl;showToast("ছবি সেভ হয়েছে!");}catch{showToast("ছবির সাইজ বড়");}};reader.readAsDataURL(file);e.target.value="";};

window.openPinModal=()=>{
  document.getElementById("pinUnlockInput").value="";document.getElementById("pinNewInput").value="";document.getElementById("pinConfirmInput").value="";
  const unlockSec=document.getElementById("pinUnlockSection"),changeSec=document.getElementById("pinChangeSection");
  if(isOwner){unlockSec.classList.add("hidden");changeSec.classList.remove("hidden");document.getElementById("pinModalTitle").textContent="🔑 পিন পরিবর্তন";document.getElementById("pinModalSubtitle").textContent="নতুন পিন সেট করুন অথবা লক করুন";}
  else{unlockSec.classList.remove("hidden");changeSec.classList.add("hidden");document.getElementById("pinModalTitle").textContent="🔒 পিন আনলক";document.getElementById("pinModalSubtitle").textContent="Owner PIN দিন";}
  document.getElementById("pinModal").classList.remove("hidden");lucide.createIcons();
};
window.closePinModal=()=>document.getElementById("pinModal").classList.add("hidden");
window.submitUnlockPin=()=>{const entered=(document.getElementById("pinUnlockInput").value||"").trim();if(entered===currentOwnerPin){isOwner=true;sessionStorage.setItem(OWNER_SESSION_KEY,"1");applyOwnerPermissions();closePinModal();showToast("PIN আনলক হয়েছে");}else showToast("ভুল PIN");};
window.saveNewPin=async()=>{
  if(!isOwner)return;const n1=(document.getElementById("pinNewInput").value||"").trim(),n2=(document.getElementById("pinConfirmInput").value||"").trim();
  if(!n1||n1.length<4){showToast("পিন কমপক্ষে ৪ অক্ষরের হতে হবে");return;}if(n1!==n2){showToast("দুটি পিন মিলছে না");return;}
  currentOwnerPin=n1;localStorage.setItem(OWNER_PIN_KEY,n1);
  try{await setDoc(cloudDocRef,{ownerPin:n1,updatedAt:new Date().toISOString()},{merge:true});}catch{}
  document.getElementById("pinNewInput").value="";document.getElementById("pinConfirmInput").value="";showToast("নতুন পিন সেভ হয়েছে!");closePinModal();
};
window.lockOwnerFromModal=()=>{isOwner=false;sessionStorage.removeItem(OWNER_SESSION_KEY);applyOwnerPermissions();closePinModal();showToast("পিন লক করা হয়েছে");};

function updateOrderTotalsDashboard(){
  const now=new Date(),todayKey=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`,monthKey=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}`;
  let todaySum=0,monthSum=0;
  for(const o of savedOrders){if(deletedOrderIds.has(String(o.id)))continue;if(!isAdmin()){if(!currentUser||(o.userEmail||"").toLowerCase()!==currentUser.email)continue;}const iso=o.createdAt||"",val=Number(o.totalTp)||0;if(iso.startsWith(todayKey))todaySum+=val;if(iso.startsWith(monthKey))monthSum+=val;}
  document.getElementById("todayOrdersTotal").textContent=`৳${Math.round(todaySum).toLocaleString("en-US")}`;
  document.getElementById("monthOrdersTotal").textContent=`৳${Math.round(monthSum).toLocaleString("en-US")}`;
}

function promptDpPinForProduct(p){const entered=prompt(`"${p.name}"-এর DP রেট দেখতে PIN লিখুন:`);if(entered===null)return false;if(entered.trim()===currentOwnerPin){unlockedDpKeys.add(getProductKey(p));renderProducts();showToast("DP আনলক হয়েছে");return true;}showToast("ভুল PIN");return false;}
window.onCardDpClick=(event,index)=>{event.stopPropagation();const p=products[index];if(!p)return;if(isDpUnlocked(p)){unlockedDpKeys.delete(getProductKey(p));renderProducts();return;}promptDpPinForProduct(p);};
window.unlockModalDp=()=>{if(selectedProductIndex===null)return;const p=products[selectedProductIndex];if(!p)return;if(isDpUnlocked(p)){unlockedDpKeys.delete(getProductKey(p));updateModalDpDisplay(p);renderProducts();return;}if(promptDpPinForProduct(p)){updateModalDpDisplay(p);window.updateCalculation();}};
function updateModalDpDisplay(p){document.getElementById("modalDp").textContent=isDpUnlocked(p)?formatVal(p.dp,true):"🔒";}

function loadSpecialRates(){try{const raw=localStorage.getItem(SPECIAL_RATES_KEY);specialRates=raw?JSON.parse(raw):{};if(!specialRates||typeof specialRates!=="object")specialRates={};}catch{specialRates={};}}
function getSpecialTp(shopName,productKey){const cleanShop=String(shopName||"").trim();if(!cleanShop||!specialRates[cleanShop])return null;const n=Number(specialRates[cleanShop][productKey]);return Number.isFinite(n)&&n>0?n:null;}
async function saveSpecialRatesCloud(){localStorage.setItem(SPECIAL_RATES_KEY,JSON.stringify(specialRates));try{await setDoc(cloudDocRef,{specialRates,updatedAt:new Date().toISOString()},{merge:true});}catch{}}
function getActiveShopForCalc(){return document.getElementById("calcShopSelect")?.value||document.getElementById("orderShopName")?.value.trim()||"";}

function populateCalcShopSelect(preferredShop=""){
  const sel=document.getElementById("calcShopSelect"),names=new Set(shops.map(s=>s.name).filter(Boolean)),metaShop=document.getElementById("orderShopName").value.trim();
  if(metaShop)names.add(metaShop);Object.keys(specialRates).forEach(k=>{if(k)names.add(k);});
  const list=Array.from(names);
  sel.innerHTML=`<option value="">-- সাধারণ TP --</option>`+list.map(n=>`<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join("");
  const target=preferredShop||metaShop||"";sel.value=(target&&list.includes(target))?target:"";
  document.getElementById("activeShopLabel").textContent=sel.value||"দোকান সিলেক্ট করুন";
}
window.focusSpecialRateFromShopClick=()=>{const inp=document.getElementById("specialTpInput");inp?.focus();inp?.select();};
window.onCalcShopChange=()=>{if(selectedProductIndex===null)return;const p=products[selectedProductIndex],shopName=getActiveShopForCalc();document.getElementById("activeShopLabel").textContent=shopName||"দোকান সিলেক্ট করুন";const sp=getSpecialTp(shopName,getProductKey(p));document.getElementById("specialTpInput").value=sp!==null?sp:"";window.updateCalculation();};
window.saveSpecialRate=async()=>{
  if(selectedProductIndex===null)return;const shopName=getActiveShopForCalc();if(!shopName){showToast("আগে একটি দোকান সিলেক্ট করুন");return;}
  const num=Number(document.getElementById("specialTpInput").value.trim());if(!Number.isFinite(num)||num<=0){showToast("সঠিক স্পেশাল TP রেট লিখুন");return;}
  const key=getProductKey(products[selectedProductIndex]);if(!specialRates[shopName])specialRates[shopName]={};specialRates[shopName][key]=num;
  await saveSpecialRatesCloud();repriceOrderCartForShop(shopName);renderShopChips();window.updateCalculation();showToast(`${shopName}-এর স্পেশাল TP ৳${num} সেভ হয়েছে!`);
};
window.clearSpecialRate=async()=>{
  if(selectedProductIndex===null)return;const shopName=getActiveShopForCalc();if(!shopName)return;const key=getProductKey(products[selectedProductIndex]);
  if(specialRates[shopName]){delete specialRates[shopName][key];if(!Object.keys(specialRates[shopName]).length)delete specialRates[shopName];}
  document.getElementById("specialTpInput").value="";await saveSpecialRatesCloud();repriceOrderCartForShop(shopName);renderShopChips();window.updateCalculation();showToast("স্পেশাল রেট মুছে ফেলা হয়েছে");
};

function loadSpecialProducts(){try{const raw=localStorage.getItem(SPECIAL_PRODUCTS_KEY);specialProducts=raw?JSON.parse(raw):[];if(!Array.isArray(specialProducts))specialProducts=[];}catch{specialProducts=[];}renderSpecialProducts();}
function saveSpecialProductsLocal(){localStorage.setItem(SPECIAL_PRODUCTS_KEY,JSON.stringify(specialProducts));renderSpecialProducts();}
async function saveSpecialProductsCloud(){try{await setDoc(cloudDocRef,{specialProducts,updatedAt:new Date().toISOString()},{merge:true});}catch{}}

window.openSpecialPage = () => {
  document.getElementById("spName").value = "";
  document.getElementById("spCode").value = "";
  document.getElementById("spPrice").value = "";
  document.getElementById("spQty").value = "1";
  document.getElementById("spNote").value = "";
  document.getElementById("specialSearchInput").value = "";
  document.getElementById("specialAddShopBox").classList.add("hidden");
  document.getElementById("specialFormBody").classList.add("hidden");
  document.getElementById("specialFormChevron").textContent = "▾";
  populateSpecialShopSelect();
  renderSpecialProducts();
  document.getElementById("specialPage").classList.remove("hidden");
  lucide.createIcons();
};

window.closeSpecialPage = () => document.getElementById("specialPage").classList.add("hidden");
window.clearSpecialSearch=()=>{document.getElementById("specialSearchInput").value="";renderSpecialList();};
window.toggleSpecialFormDropdown=()=>{const body=document.getElementById("specialFormBody"),chev=document.getElementById("specialFormChevron");const isHidden=body.classList.toggle("hidden");chev.textContent=isHidden?"▾":"▴";if(!isHidden)setSpecialFormMode("new");};
window.setSpecialFormMode=mode=>{
  const isNew=mode==="new";
  document.getElementById("spNewFormSection").classList.toggle("hidden",!isNew);
  document.getElementById("spEditFormSection").classList.toggle("hidden",isNew);
  document.getElementById("spModeNewBtn").className=isNew?"flex-1 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-600 text-white":"flex-1 py-1.5 rounded-lg text-[11px] font-bold bg-slate-800 text-slate-300";
  document.getElementById("spModeEditBtn").className=!isNew?"flex-1 py-1.5 rounded-lg text-[11px] font-bold bg-sky-600 text-white":"flex-1 py-1.5 rounded-lg text-[11px] font-bold bg-slate-800 text-slate-300";
  if(!isNew)populateSpecialEditSelect();
};
function populateSpecialEditSelect(){
  const shopName=document.getElementById("specialShopSelect")?.value||"",sel=document.getElementById("spEditSelect"),list=shopName&&specialRates[shopName]?Object.keys(specialRates[shopName]):[];
  if(!list.length){sel.innerHTML=`<option value="">-- কোনো প্রোডাক্ট নেই --</option>`;document.getElementById("spEditPrice").value="";return;}
  sel.innerHTML=list.map(k=>`<option value="${escapeHtml(k)}">${escapeHtml(k)} (৳${specialRates[shopName][k]})</option>`).join("");
  document.getElementById("spEditPrice").value=specialRates[shopName][list[0]]||"";
}
window.onSpecialEditSelectChange=()=>{
  const shopName=document.getElementById("specialShopSelect")?.value||"",key=document.getElementById("spEditSelect")?.value;
  if(shopName&&key&&specialRates[shopName]&&specialRates[shopName][key]!==undefined)document.getElementById("spEditPrice").value=specialRates[shopName][key];
};
function populateSpecialShopSelect(){
  const sel=document.getElementById("specialShopSelect"),activeOrderShop=document.getElementById("orderShopName").value.trim(),names=new Set(shops.map(s=>s.name).filter(Boolean));
  Object.keys(specialRates).forEach(k=>{if(k)names.add(k);});
  const list=Array.from(names);
  sel.innerHTML=`<option value="">-- দোকান নির্বাচন করুন --</option>`+list.map(n=>`<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join("");
  if(activeOrderShop&&list.includes(activeOrderShop))sel.value=activeOrderShop;else if(sel.value===""&&list.length)sel.value=list[0];
  updateSpecialShopBadge();
}
window.onSpecialShopChange=()=>{updateSpecialShopBadge();renderSpecialList();populateSpecialEditSelect();};
function updateSpecialShopBadge(){
  const shopName=document.getElementById("specialShopSelect").value,shopRates=shopName&&specialRates[shopName]?Object.keys(specialRates[shopName]):[];
  document.getElementById("specialShopCountBadge").textContent=`${shopRates.length} টি`;
  document.getElementById("specialListTitle").textContent=shopName?`🏪 ${shopName}-এর স্পেশাল প্রোডাক্ট`:"সব স্পেশাল প্রোডাক্ট";
}
window.toggleSpecialAddShopBox=()=>document.getElementById("specialAddShopBox").classList.toggle("hidden");
window.saveSpecialNewShop=async()=>{
  const name=(document.getElementById("spNewShopName").value||"").trim();if(!name){showToast("দোকানের নাম লিখুন");return;}
  const phone=(document.getElementById("spNewShopPhone").value||"").trim(),orderMan=(document.getElementById("spNewShopOrderMan").value||"").trim();
  if(!shops.some(s=>s.name===name))shops.unshift({name,phone,orderMan});
  localStorage.setItem(SHOPS_KEY,JSON.stringify(shops));
  document.getElementById("spNewShopName").value="";document.getElementById("spNewShopPhone").value="";document.getElementById("spNewShopOrderMan").value="";
  document.getElementById("specialAddShopBox").classList.add("hidden");renderShopSelect();renderShopChips();populateSpecialShopSelect();
  document.getElementById("specialShopSelect").value=name;updateSpecialShopBadge();renderSpecialList();showToast("নতুন দোকান যোগ হয়েছে!");
};
window.addSpecialProductForShop=async()=>{
  const shopName=(document.getElementById("specialShopSelect").value||"").trim();if(!shopName){showToast("আগে দোকান নির্বাচন করুন");return;}
  const name=(document.getElementById("spName").value||"").trim(),code=(document.getElementById("spCode").value||"").trim(),price=parseNumOrNull(document.getElementById("spPrice").value),qty=parseNumOrNull(document.getElementById("spQty").value)??1,note=(document.getElementById("spNote").value||"").trim();
  if(!name){showToast("প্রোডাক্টের নাম লিখুন");return;}if(price===null||price<=0){showToast("সঠিক স্পেশাল রেট লিখুন");return;}
  const key=`${code}::${name}`.toLowerCase();if(!specialRates[shopName])specialRates[shopName]={};specialRates[shopName][key]=price;
  await saveSpecialRatesCloud();
  specialProducts.unshift({id:`sp_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,shopName,name,code,price,qty,note,key,createdAt:new Date().toISOString()});
  saveSpecialProductsLocal();await saveSpecialProductsCloud();repriceOrderCartForShop(shopName);renderShopChips();
  document.getElementById("spName").value="";document.getElementById("spCode").value="";document.getElementById("spPrice").value="";document.getElementById("spQty").value="1";document.getElementById("spNote").value="";
  updateSpecialShopBadge();renderSpecialList();populateSpecialEditSelect();showToast(`"${name}" এর স্পেশাল রেট ৳${price} সেভ হয়েছে!`);
};
window.updateExistingSpecialRate=async()=>{
  const shopName=(document.getElementById("specialShopSelect").value||"").trim();if(!shopName){showToast("দোকান নির্বাচন করুন");return;}
  const key=document.getElementById("spEditSelect").value,newPrice=parseNumOrNull(document.getElementById("spEditPrice").value);
  if(!key){showToast("প্রোডাক্ট সিলেক্ট করুন");return;}if(newPrice===null||newPrice<=0){showToast("সঠিক রেট লিখুন");return;}
  if(!specialRates[shopName])specialRates[shopName]={};specialRates[shopName][key]=newPrice;
  await saveSpecialRatesCloud();
  specialProducts=specialProducts.map(sp=>sp.shopName===shopName&&(sp.key===key||`${sp.code||""}::${sp.name}`.toLowerCase()===key)?{...sp,price:newPrice}:sp);
  saveSpecialProductsLocal();await saveSpecialProductsCloud();repriceOrderCartForShop(shopName);renderShopChips();
  updateSpecialShopBadge();renderSpecialList();populateSpecialEditSelect();showToast(`রেট ৳${newPrice} আপডেট হয়েছে!`);
};
window.deleteSpecialProduct=async id=>{
  if(!confirm("এই স্পেশাল প্রোডাক্টটি মুছে ফেলবেন?"))return;
  const item=specialProducts.find(x=>x.id===id);
  if(item&&item.shopName&&item.key&&specialRates[item.shopName]){delete specialRates[item.shopName][item.key];if(!Object.keys(specialRates[item.shopName]).length)delete specialRates[item.shopName];await saveSpecialRatesCloud();repriceOrderCartForShop(item.shopName);}
  specialProducts=specialProducts.filter(x=>x.id!==id);saveSpecialProductsLocal();await saveSpecialProductsCloud();updateSpecialShopBadge();renderSpecialList();showToast("মুছে ফেলা হয়েছে");
};
window.addSpecialToOrder=id=>{
  const sp=specialProducts.find(x=>x.id===id);if(!sp)return;
  const shopName=sp.shopName||document.getElementById("orderShopName").value.trim(),key=sp.key||`${sp.code||""}::${sp.name}`.toLowerCase(),existing=orderCart.find(x=>x.key===key&&(x.shopName||"")===shopName),qtyToAdd=Number(sp.qty)||1;
  if(existing)existing.loose=(Number(existing.loose)||0)+qtyToAdd;
  else orderCart.push({key,code:sp.code||"",name:sp.name,factor:null,tp:Number(sp.price)||0,baseTp:Number(sp.price)||0,isSpecial:true,shopName,carton:0,loose:qtyToAdd});
  saveOrderCart();showToast(`"${sp.name}" মেমোতে যোগ হয়েছে!`);
};
function renderSpecialProducts(){document.getElementById("specialCountBadge").textContent=String(specialProducts.length);updateSpecialShopBadge();renderSpecialList();}
function renderSpecialList(){
  const listEl=document.getElementById("specialProductList");if(!listEl)return;
  const shopName=document.getElementById("specialShopSelect")?.value||"",q=(document.getElementById("specialSearchInput")?.value||"").trim().toLowerCase();
  let filtered=specialProducts.filter(sp=>{const shopMatch=!shopName||sp.shopName===shopName;const qMatch=!q||(sp.name||"").toLowerCase().includes(q)||(sp.code||"").toLowerCase().includes(q)||(sp.note||"").toLowerCase().includes(q);return shopMatch&&qMatch;});
  if(!filtered.length){listEl.innerHTML=`<div class="text-center py-5 text-xs text-slate-400 bg-slate-900 rounded-xl border border-slate-800">${shopName?`"${escapeHtml(shopName)}" দোকানের জন্য কোনো স্পেশাল প্রোডাক্ট নেই।`:"কোনো স্পেশাল প্রোডাক্ট নেই।"}</div>`;return;}
  listEl.innerHTML=filtered.map(sp=>`
    <div class="bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-start justify-between gap-2">
      <div class="min-w-0">
        <div class="text-xs font-bold text-white truncate">${sp.code?`#${escapeHtml(sp.code)} `:""}${escapeHtml(sp.name)}</div>
        <div class="text-[11px] text-emerald-400 font-bold mt-0.5">স্পেশাল রেট: ৳${escapeHtml(String(sp.price))} • পরিমাণ: ${escapeHtml(String(sp.qty))}</div>
        ${sp.shopName?`<div class="text-[10px] text-amber-300 mt-0.5">🏪 ${escapeHtml(sp.shopName)}</div>`:""}
        ${sp.note?`<div class="text-[10px] text-slate-400 mt-0.5">📝 ${escapeHtml(sp.note)}</div>`:""}
      </div>
      <div class="flex items-center gap-1 shrink-0">
        <button type="button" onclick="addSpecialToOrder('${sp.id}')" class="px-2.5 py-1 bg-emerald-600 text-white rounded-lg text-[10px] font-bold">কার্টে</button>
        <button type="button" onclick="deleteSpecialProduct('${sp.id}')" class="px-2 py-1 bg-rose-950 text-rose-300 rounded-lg text-[10px] font-bold">✕</button>
      </div>
    </div>`).join("");
}

function loadCategories(){
  try{const delRaw=localStorage.getItem(DELETED_CATEGORIES_KEY);if(delRaw)deletedCategories=new Set(JSON.parse(delRaw).map(x=>String(x).trim().toLowerCase()));}catch{}
  let list=[...DEFAULT_CATEGORIES];
  try{const raw=localStorage.getItem(CATEGORIES_KEY);if(raw)list=[...list,...JSON.parse(raw)];}catch{}
  products.forEach(p=>{if(p.category)list.push(p.category);});
  const seen=new Set();categories=["All"];
  for(const c of list){const clean=String(c||"").trim();if(!clean||clean==="All")continue;const key=clean.toLowerCase();if(deletedCategories.has(key))continue;if(!seen.has(key)){seen.add(key);categories.push(clean);}}
  if(!categories.includes(activeCategory))activeCategory="All";
}
function saveCategoriesLocal(){const custom=categories.filter(c=>c!=="All");localStorage.setItem(CATEGORIES_KEY,JSON.stringify(custom));localStorage.setItem(DELETED_CATEGORIES_KEY,JSON.stringify(Array.from(deletedCategories)));}
window.openCategoryModal=()=>{if(!isOwner){showToast("পিন ছাড়া ক্যাটাগরি পরিবর্তন করা যাবে না");return;}renderCategoryManagerList();document.getElementById("categoryModal").classList.remove("hidden");lucide.createIcons();};
window.closeCategoryModal=()=>document.getElementById("categoryModal").classList.add("hidden");
function renderCategoryManagerList(){
  const listEl=document.getElementById("categoryManagerList"),editable=categories.filter(c=>c!=="All");
  listEl.innerHTML=editable.map(cat=>{const count=products.filter(p=>p.category===cat).length,enc=encodeURIComponent(cat);return `<div class="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"><div class="min-w-0"><div class="text-xs font-bold text-slate-900 truncate">${escapeHtml(cat)}</div><div class="text-[10px] text-slate-500">${count}টি প্রোডাক্ট</div></div><div class="flex items-center gap-1.5 shrink-0"><button type="button" onclick="renameCategory('${enc}')" class="px-2.5 py-1 bg-sky-100 text-sky-800 rounded-lg text-[11px] font-bold">রিনেম</button><button type="button" onclick="deleteCategory('${enc}')" class="px-2.5 py-1 bg-rose-100 text-rose-700 rounded-lg text-[11px] font-bold">ডিলিট</button></div></div>`;}).join("");
}
window.addCategory=async()=>{if(!isOwner)return;const inp=document.getElementById("newCategoryInput"),name=(inp.value||"").trim();if(!name||name==="All"){showToast("সঠিক ক্যাটাগরির নাম লিখুন");return;}const key=name.toLowerCase();deletedCategories.delete(key);if(!categories.some(c=>c.toLowerCase()===key))categories.push(name);inp.value="";saveCategoriesLocal();populateCategorySelect();renderCategoryTabs();renderCategoryManagerList();await persistProducts(products,`"${name}" ক্যাটাগরি যোগ হয়েছে!`);};
window.renameCategory=async encodedOld=>{if(!isOwner)return;const oldName=decodeURIComponent(encodedOld),nextName=prompt(`"${oldName}" ক্যাটাগরির নতুন নাম লিখুন:`,oldName);if(!nextName)return;const clean=nextName.trim();if(!clean||clean===oldName)return;const updatedProducts=products.map(p=>p.category===oldName?{...p,category:clean}:p);deletedCategories.delete(clean.toLowerCase());categories=categories.map(c=>c===oldName?clean:c);if(activeCategory===oldName)activeCategory=clean;saveCategoriesLocal();renderCategoryManagerList();await persistProducts(updatedProducts,`"${oldName}" → "${clean}" রিনেম হয়েছে!`);};
window.deleteCategory=async encodedName=>{if(!isOwner)return;const name=decodeURIComponent(encodedName);if(!confirm(`"${name}" ক্যাটাগরি ডিলিট করবেন? এর প্রোডাক্টগুলো "Others"-এ চলে যাবে।`))return;deletedCategories.add(name.toLowerCase());const updatedProducts=products.map(p=>p.category===name?{...p,category:"Others"}:p);if(activeCategory===name)activeCategory="All";loadCategories();saveCategoriesLocal();renderCategoryManagerList();await persistProducts(updatedProducts,`"${name}" ডিলিট হয়েছে!`);};

function applyOwnerPermissions(){
  document.getElementById("resetDataBtn")?.classList.toggle("hidden",!isOwner);
  document.getElementById("manageCatBtn")?.classList.toggle("hidden",!isOwner);
  document.getElementById("deleteProdBtn")?.classList.toggle("hidden",!isOwner);
  document.getElementById("editRateBtn")?.classList.toggle("hidden",!isOwner);
  document.getElementById("importBox")?.classList.toggle("hidden",!isOwner);
  document.getElementById("importLockedNotice")?.classList.toggle("hidden",isOwner);
  document.getElementById("ownerBtnText").textContent=isOwner?"আনলক":"পিন";
  document.getElementById("photoBtnLabel").textContent=isOwner?"ছবি বদলান":"ছবি 🔒";
  renderCategoryTabs();if(typeof lucide!=="undefined")lucide.createIcons();
}

async function persistProducts(list,toastMessage=null){
  products=list.map(sanitizeProduct).filter(p=>p.name.length>0);
  localStorage.setItem(STORAGE_KEYS[0],JSON.stringify(products));
  loadCategories();saveCategoriesLocal();populateCategorySelect();renderCategoryTabs();renderProducts();
  setSyncStatus("সিঙ্ক হচ্ছে...");
  try{await setDoc(cloudDocRef,{items:products,categories:categories.filter(c=>c!=="All"),deletedCategories:Array.from(deletedCategories),specialRates,specialProducts,updatedAt:new Date().toISOString()},{merge:true});setSyncStatus("লাইভ");if(toastMessage)showToast(toastMessage);}
  catch{setSyncStatus("লোকাল",true);if(toastMessage)showToast("লোকালি সেভ হয়েছে");}
}

function startLiveListener(){
  onSnapshot(cloudDocRef,snap=>{
    if(!snap.exists())return;const data=snap.data();let changed=false;
    if(typeof data.ownerPin==="string"&&data.ownerPin.length>=4){currentOwnerPin=data.ownerPin;localStorage.setItem(OWNER_PIN_KEY,currentOwnerPin);}
    if(Array.isArray(data.items)&&data.items.length){const cloudItems=data.items.map(sanitizeProduct).filter(p=>p.name.length>0);products=cloudItems;localStorage.setItem(STORAGE_KEYS[0],JSON.stringify(products));changed=true;}
    if(Array.isArray(data.deletedCategories)){deletedCategories=new Set(data.deletedCategories.map(x=>String(x).trim().toLowerCase()));localStorage.setItem(DELETED_CATEGORIES_KEY,JSON.stringify(Array.from(deletedCategories)));changed=true;}
    if(Array.isArray(data.categories)){localStorage.setItem(CATEGORIES_KEY,JSON.stringify(data.categories));changed=true;}
    if(data.specialRates&&typeof data.specialRates==="object"){specialRates=data.specialRates;localStorage.setItem(SPECIAL_RATES_KEY,JSON.stringify(specialRates));changed=true;}
    if(Array.isArray(data.specialProducts)){specialProducts=data.specialProducts;localStorage.setItem(SPECIAL_PRODUCTS_KEY,JSON.stringify(specialProducts));renderSpecialProducts();changed=true;}
    if(changed){loadCategories();populateCategorySelect();renderCategoryTabs();renderProducts();renderShopChips();setSyncStatus("লাইভ");}
  },()=>setSyncStatus("অফলাইন",true));
  onSnapshot(ordersColRef,snap=>{
    loadDeletedOrderIds();
    const cloudOrders=snap.docs.map(d=>({id:d.id,...d.data()})).filter(o=>!deletedOrderIds.has(String(o.id))),map=new Map();
    savedOrders.filter(o=>!deletedOrderIds.has(String(o.id))).forEach(o=>map.set(o.id,o));cloudOrders.forEach(o=>map.set(o.id,o));
    savedOrders=Array.from(map.values()).sort((a,b)=>(b.createdAt||"").localeCompare(a.createdAt||""));
    localStorage.setItem(SAVED_ORDERS_KEY,JSON.stringify(savedOrders));renderSavedOrders();
  },()=>{});
}

function loadLocalProducts(){
  for(const key of STORAGE_KEYS){const raw=localStorage.getItem(key);if(!raw)continue;try{const parsed=JSON.parse(raw);if(Array.isArray(parsed)&&parsed.length)return parsed.map(sanitizeProduct);}catch{}}
  localStorage.setItem(STORAGE_KEYS[0],JSON.stringify(INITIAL_PRODUCTS));return [...INITIAL_PRODUCTS];
}

function loadShops(){try{const raw=localStorage.getItem(SHOPS_KEY);shops=raw?JSON.parse(raw):[...INITIAL_SHOPS];if(!Array.isArray(shops)||!shops.length)shops=[...INITIAL_SHOPS];}catch{shops=[...INITIAL_SHOPS];}renderShopSelect();renderShopChips();}
function renderShopSelect(){
  const sel=document.getElementById("shopSelect"),currentName=document.getElementById("orderShopName").value.trim();
  sel.innerHTML=`<option value="">-- দোকান বেছে নিন --</option>`+shops.map((s,i)=>`<option value="${i}">${escapeHtml(s.name)}</option>`).join("");
  const idx=shops.findIndex(s=>s.name===currentName),summary=document.getElementById("selectedShopSummary");
  if(idx>=0){const s=shops[idx];sel.classList.add("hidden");summary.classList.remove("hidden");document.getElementById("selectedShopName").textContent=s.name;const meta=[s.phone?`📞 ${s.phone}`:"",s.orderMan?`👤 ${s.orderMan}`:""].filter(Boolean).join(" • ");document.getElementById("selectedShopMeta").textContent=meta||"নির্বাচিত দোকান";sel.value=String(idx);}
  else{sel.classList.remove("hidden");summary.classList.add("hidden");sel.value="";}
  updateMemoCaptureHeader();
}
window.clearSelectedShop=()=>{document.getElementById("orderShopName").value="";document.getElementById("orderShopPhone").value="";document.getElementById("orderManName").value="";window.saveOrderMeta();renderShopSelect();renderShopChips();const sel=document.getElementById("shopSelect");sel.classList.remove("hidden");sel.focus();};
function updateMemoCaptureHeader(){
  const shopName=document.getElementById("orderShopName").value.trim(),shopLine=document.getElementById("memoCaptureShopLine"),metaLine=document.getElementById("memoCaptureMetaLine");
  if(shopName){shopLine.classList.add("hidden");metaLine.classList.add("hidden");}
  else{shopLine.classList.remove("hidden");shopLine.textContent="দোকান: নির্বাচিত নয়";metaLine.classList.add("hidden");}
  document.getElementById("memoCaptureDate").textContent=new Date().toLocaleString("bn-BD");
}
function renderShopChips(){
  const wrap=document.getElementById("shopChipsContainer"),searchEl=document.getElementById("shopSearchInput");if(!wrap)return;
  const activeShop=document.getElementById("orderShopName").value.trim();
  if(activeShop){wrap.innerHTML="";wrap.classList.add("hidden");searchEl?.classList.add("hidden");return;}
  wrap.classList.remove("hidden");if(shops.length>7)searchEl?.classList.remove("hidden");else searchEl?.classList.add("hidden");
  const q=(searchEl?.value||"").trim().toLowerCase(),filtered=shops.map((s,i)=>({s,i})).filter(({s})=>!q||s.name.toLowerCase().includes(q)||(s.phone||"").toLowerCase().includes(q));
  if(!filtered.length){wrap.innerHTML=`<div class="text-[11px] text-slate-500 px-2 py-1">কোনো দোকান পাওয়া যায়নি</div>`;return;}
  wrap.innerHTML=filtered.map(({s,i})=>{const hasSp=Boolean(specialRates[s.name]&&Object.keys(specialRates[s.name]).length),shortName=s.name.replace(/\s*\(.*?\)\s*/g,"").trim()||s.name;return `<div class="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold border bg-slate-100 text-slate-800 border-slate-300 hover:bg-emerald-50"><button type="button" onclick="selectShopAndOpenSpecial(${i})">${escapeHtml(shortName)}${hasSp?" ★":""}</button><button type="button" onclick="event.stopPropagation(); openEditShopModal(${i})" class="text-sky-600 text-[10px]">✏️</button></div>`;}).join("");
}
window.selectShopAndOpenSpecial=idx=>{const s=shops[idx];if(!s)return;document.getElementById("orderShopName").value=s.name||"";document.getElementById("orderShopPhone").value=s.phone||"";document.getElementById("orderManName").value=s.orderMan||"";window.saveOrderMeta();repriceOrderCartForShop(s.name);renderShopSelect();renderShopChips();};
window.onShopSelectChange=()=>{const idx=parseInt(document.getElementById("shopSelect").value,10);if(Number.isNaN(idx)||!shops[idx]){document.getElementById("orderShopName").value="";document.getElementById("orderShopPhone").value="";document.getElementById("orderManName").value="";window.saveOrderMeta();renderShopSelect();renderShopChips();return;}const s=shops[idx];document.getElementById("orderShopName").value=s.name||"";document.getElementById("orderShopPhone").value=s.phone||"";document.getElementById("orderManName").value=s.orderMan||"";window.saveOrderMeta();repriceOrderCartForShop(s.name);renderShopSelect();renderShopChips();};
function repriceOrderCartForShop(shopName){
  let updated=false;
  orderCart=orderCart.map(it=>{const sp=getSpecialTp(shopName,it.key),prod=products.find(p=>getProductKey(p)===it.key),nextTp=sp!==null?sp:(prod?.tp??it.baseTp??it.tp??0);if(nextTp!==it.tp||(shopName||"")!==(it.shopName||"")){updated=true;return {...it,tp:nextTp,baseTp:prod?.tp??it.baseTp??it.tp??0,isSpecial:sp!==null,shopName:shopName||""};}return it;});
  if(updated)saveOrderCart();
}
window.toggleAddShopForm=()=>document.getElementById("addShopBox").classList.toggle("hidden");
window.saveNewShop=()=>{const name=document.getElementById("newShopName").value.trim();if(!name)return;const phone=document.getElementById("newShopPhone").value.trim(),orderMan=document.getElementById("newShopOrderMan").value.trim();shops.unshift({name,phone,orderMan});localStorage.setItem(SHOPS_KEY,JSON.stringify(shops));document.getElementById("newShopName").value="";document.getElementById("newShopPhone").value="";document.getElementById("newShopOrderMan").value="";document.getElementById("orderShopName").value=name;document.getElementById("orderShopPhone").value=phone;document.getElementById("orderManName").value=orderMan;window.saveOrderMeta();renderShopSelect();renderShopChips();document.getElementById("addShopBox").classList.add("hidden");showToast("দোকান যুক্ত হয়েছে!");};
window.openEditShopModal=(idx=-1)=>{let targetIdx=idx;if(targetIdx<0){const activeName=document.getElementById("orderShopName").value.trim();targetIdx=shops.findIndex(s=>s.name===activeName);}if(targetIdx<0||!shops[targetIdx]){showToast("আগে একটি দোকান সিলেক্ট করুন");return;}const s=shops[targetIdx];document.getElementById("editShopIndex").value=String(targetIdx);document.getElementById("editShopName").value=s.name||"";document.getElementById("editShopPhone").value=s.phone||"";document.getElementById("editShopOrderMan").value=s.orderMan||"";document.getElementById("editShopModal").classList.remove("hidden");lucide.createIcons();};
window.closeEditShopModal=()=>document.getElementById("editShopModal").classList.add("hidden");
window.saveEditedShop=async()=>{const idx=parseInt(document.getElementById("editShopIndex").value,10);if(Number.isNaN(idx)||!shops[idx])return;const newName=document.getElementById("editShopName").value.trim(),newPhone=document.getElementById("editShopPhone").value.trim(),newOrderMan=document.getElementById("editShopOrderMan").value.trim();if(!newName){showToast("দোকানের নাম দিন");return;}const oldName=shops[idx].name;if(oldName!==newName){if(specialRates[oldName]){specialRates[newName]=specialRates[oldName];delete specialRates[oldName];await saveSpecialRatesCloud();}orderCart=orderCart.map(it=>it.shopName===oldName?{...it,shopName:newName}:it);saveOrderCart();if(document.getElementById("orderShopName").value.trim()===oldName)document.getElementById("orderShopName").value=newName;}shops[idx]={name:newName,phone:newPhone,orderMan:newOrderMan};localStorage.setItem(SHOPS_KEY,JSON.stringify(shops));window.saveOrderMeta();renderShopSelect();renderShopChips();window.closeEditShopModal();showToast("দোকান আপডেট হয়েছে!");};
window.deleteCurrentShop=async()=>{const idx=parseInt(document.getElementById("editShopIndex").value,10);if(Number.isNaN(idx)||!shops[idx])return;const name=shops[idx].name;if(!confirm(`"${name}" দোকানটি মুছে ফেলবেন?`))return;shops.splice(idx,1);localStorage.setItem(SHOPS_KEY,JSON.stringify(shops));if(specialRates[name]){delete specialRates[name];await saveSpecialRatesCloud();}if(document.getElementById("orderShopName").value.trim()===name){document.getElementById("orderShopName").value="";document.getElementById("orderShopPhone").value="";document.getElementById("orderManName").value="";window.saveOrderMeta();}renderShopSelect();renderShopChips();window.closeEditShopModal();showToast("দোকান মুছে ফেলা হয়েছে!");};

window.renderMemoSearchResults=()=>{
  const inp=document.getElementById("memoProductSearch"),box=document.getElementById("memoSearchResults"),bar=document.getElementById("memoMultiAddBar"),q=(inp.value||"").trim().toLowerCase();
  if(!q){box.classList.add("hidden");box.innerHTML="";bar.classList.add("hidden");return;}
  const shopName=document.getElementById("orderShopName").value.trim(),matches=products.map((p,idx)=>({p,idx})).filter(({p})=>(p.name||"").toLowerCase().includes(q)||(p.code||"").toLowerCase().includes(q)).slice(0,25);
  if(!matches.length){box.innerHTML=`<div class="px-3 py-2 text-xs text-slate-500">কিছু পাওয়া যায়নি</div>`;box.classList.remove("hidden");bar.classList.add("hidden");return;}
  const matchIndices=new Set(matches.map(m=>m.idx));memoSearchSelection=new Set(Array.from(memoSearchSelection).filter(i=>matchIndices.has(i)));
  box.innerHTML=matches.map(({p,idx})=>{const sp=getSpecialTp(shopName,getProductKey(p)),rate=sp!==null?sp:(p.tp??0),isSelected=memoSearchSelection.has(idx),inCart=orderCart.find(x=>x.key===getProductKey(p)&&(x.shopName||"")===shopName);return `<div class="flex items-center gap-2 px-2.5 py-2 hover:bg-amber-50 ${isSelected?"bg-emerald-50":""}"><button type="button" onclick="toggleMemoSelect(${idx})" class="w-6 h-6 shrink-0 rounded-md border-2 flex items-center justify-center text-xs font-extrabold ${isSelected?"bg-emerald-600 border-emerald-600 text-white":"bg-white border-slate-300 text-transparent"}">✓</button><button type="button" onclick="toggleMemoSelect(${idx})" class="flex-1 min-w-0 text-left"><div class="text-xs font-bold text-slate-900 truncate">${p.code?`#${escapeHtml(p.code)} `:""}${escapeHtml(p.name)}</div>${inCart?`<div class="text-[10px] text-emerald-700 font-semibold">কার্টে: ${Number(inCart.carton)||0}কা + ${Number(inCart.loose)||0}পিস</div>`:""}</button><div class="flex items-center gap-1.5 shrink-0"><span class="text-xs font-extrabold text-red-600">৳${rate}${sp!==null?" ★":""}</span><button type="button" onclick="quickAddProductToMemo(${idx})" class="w-6 h-6 rounded-md bg-emerald-600 text-white text-xs font-extrabold">+</button></div></div>`;}).join("");
  box.classList.remove("hidden");updateMemoMultiBar();
};
window.toggleMemoSelect=idx=>{if(memoSearchSelection.has(idx))memoSearchSelection.delete(idx);else memoSearchSelection.add(idx);window.renderMemoSearchResults();};
window.clearMemoSelection=()=>{memoSearchSelection.clear();updateMemoMultiBar();window.renderMemoSearchResults();};
function updateMemoMultiBar(){const bar=document.getElementById("memoMultiAddBar"),countEl=document.getElementById("memoSelectedCount"),n=memoSearchSelection.size;countEl.textContent=String(n);if(n>0)bar.classList.remove("hidden");else bar.classList.add("hidden");}
window.addAllSelectedToMemo=()=>{
  if(!memoSearchSelection.size){showToast("কিছু সিলেক্ট করুন");return;}
  const shopName=document.getElementById("orderShopName").value.trim();let added=0;
  memoSearchSelection.forEach(idx=>{const p=products[idx];if(!p)return;const key=getProductKey(p),sp=getSpecialTp(shopName,key),effectiveTp=sp!==null?sp:(p.tp??0),existing=orderCart.find(x=>x.key===key&&(x.shopName||"")===shopName);if(existing){existing.loose=(Number(existing.loose)||0)+1;existing.tp=effectiveTp;existing.isSpecial=sp!==null;}else orderCart.push({key,code:p.code||"",name:p.name,factor:p.factor??null,tp:effectiveTp,baseTp:p.tp??0,isSpecial:sp!==null,shopName,carton:0,loose:1});added++;});
  saveOrderCart();memoSearchSelection.clear();document.getElementById("memoProductSearch").value="";document.getElementById("memoSearchResults").classList.add("hidden");document.getElementById("memoMultiAddBar").classList.add("hidden");showToast(`${added}টি প্রোডাক্ট কার্টে যোগ হয়েছে!`);
};
window.quickAddProductToMemo=idx=>{const p=products[idx];if(!p)return;const key=getProductKey(p),shopName=document.getElementById("orderShopName").value.trim(),sp=getSpecialTp(shopName,key),effectiveTp=sp!==null?sp:(p.tp??0),existing=orderCart.find(x=>x.key===key&&(x.shopName||"")===shopName);if(existing){existing.loose=(Number(existing.loose)||0)+1;existing.tp=effectiveTp;existing.isSpecial=sp!==null;}else orderCart.push({key,code:p.code||"",name:p.name,factor:p.factor??null,tp:effectiveTp,baseTp:p.tp??0,isSpecial:sp!==null,shopName,carton:0,loose:1});saveOrderCart();window.renderMemoSearchResults();showToast(sp!==null?`স্পেশাল TP ৳${sp} দিয়ে যোগ হয়েছে!`:"কার্টে যোগ হয়েছে!");};

function loadOrderCart(){
  try{orderCart=JSON.parse(localStorage.getItem(ORDER_KEY)||"[]");}catch{orderCart=[];}
  try{const meta=JSON.parse(localStorage.getItem(ORDER_META_KEY)||"{}");document.getElementById("orderShopName").value=meta.shop||"";document.getElementById("orderShopPhone").value=meta.phone||"";document.getElementById("orderManName").value=meta.orderMan||"";}catch{}
  try{const rawSaved=JSON.parse(localStorage.getItem(SAVED_ORDERS_KEY)||"[]");savedOrders=Array.isArray(rawSaved)?rawSaved.filter(o=>!deletedOrderIds.has(String(o.id))):[];}catch{savedOrders=[];}
  renderShopSelect();renderShopChips();renderOrderUI();renderSavedOrders();
}
function saveOrderCart(){localStorage.setItem(ORDER_KEY,JSON.stringify(orderCart));renderOrderUI();}
window.saveOrderMeta=()=>{localStorage.setItem(ORDER_META_KEY,JSON.stringify({shop:document.getElementById("orderShopName").value,phone:document.getElementById("orderShopPhone").value,orderMan:document.getElementById("orderManName").value}));updateMemoCaptureHeader();};
function calcItemTpTotal(item){const factor=item.factor?Number(item.factor):1,totalUnits=(Number(item.carton)||0)*factor+(Number(item.loose)||0);return{totalUnits,totalTp:totalUnits*(Number(item.tp)||0)};}
window.addCalcToOrder=()=>{
  if(selectedProductIndex===null)return;const p=products[selectedProductIndex],carton=Math.max(0,parseFloat(document.getElementById("calcCarton").value)||0),loose=Math.max(0,parseFloat(document.getElementById("calcLoose").value)||0);
  if(carton===0&&loose===0){showToast("কার্টন বা পিস লিখুন");return;}
  const key=getProductKey(p),shopName=getActiveShopForCalc(),typedSpecial=parseNumOrNull(document.getElementById("specialTpInput").value),savedSpecial=getSpecialTp(shopName,key),effectiveSpecial=(typedSpecial!==null&&typedSpecial>0)?typedSpecial:savedSpecial,effectiveTp=effectiveSpecial!==null?effectiveSpecial:(p.tp??0);
  if(shopName&&typedSpecial!==null&&typedSpecial>0&&typedSpecial!==savedSpecial){if(!specialRates[shopName])specialRates[shopName]={};specialRates[shopName][key]=typedSpecial;saveSpecialRatesCloud();}
  const existing=orderCart.find(x=>x.key===key&&(x.shopName||"")===shopName);
  if(existing){existing.carton=(Number(existing.carton)||0)+carton;existing.loose=(Number(existing.loose)||0)+loose;existing.tp=effectiveTp;existing.baseTp=p.tp??0;existing.isSpecial=effectiveSpecial!==null;}
  else orderCart.push({key,code:p.code||"",name:p.name,factor:p.factor??null,tp:effectiveTp,baseTp:p.tp??0,isSpecial:effectiveSpecial!==null,shopName,carton,loose});
  saveOrderCart();window.closeCalcModal();showToast(effectiveSpecial!==null?`স্পেশাল TP ৳${effectiveTp} দিয়ে যোগ হয়েছে!`:"অর্ডারে যোগ হয়েছে!");
};
window.updateOrderQty=(i,f,v)=>{if(!orderCart[i])return;orderCart[i][f]=Math.max(0,parseFloat(v)||0);saveOrderCart();};
window.removeOrderItem=i=>{orderCart.splice(i,1);saveOrderCart();};
window.clearOrderCart=()=>{orderCart=[];saveOrderCart();};

window.openShareOptions=()=>{if(!orderCart.length){showToast("মেমোতে কোনো প্রোডাক্ট নেই");return;}document.getElementById("shareOptionsModal").classList.remove("hidden");lucide.createIcons();};
window.closeShareOptions=()=>document.getElementById("shareOptionsModal").classList.add("hidden");
function buildMemoText(){
  const shopName=document.getElementById("orderShopName").value.trim()||"নামহীন দোকান",phone=document.getElementById("orderShopPhone").value.trim(),lines=[];
  lines.push("PRAN Products - অর্ডার মেমো","━━━━━━━━━━━━━━━━━━",`দোকান: ${shopName}`);if(phone)lines.push(`মোবাইল: ${phone}`);lines.push("━━━━━━━━━━━━━━━━━━","");
  orderCart.forEach(it=>{const{totalUnits}=calcItemTpTotal(it);lines.push(`${it.name} → ${totalUnits} পিস`);});
  lines.push("","━━━━━━━━━━━━━━━━━━");
  const totalTpSum=orderCart.reduce((acc,it)=>acc+calcItemTpTotal(it).totalTp,0);
  lines.push(`মোট আইটেম: ${orderCart.length} টি`,`মোট TP: ${formatMoney(totalTpSum)}`);return lines.join("\n");
}
window.shareAsText=async()=>{
  const text=buildMemoText();window.closeShareOptions();
  try{if(navigator.share){await navigator.share({title:"PRAN Products Order Memo",text});showToast("টেক্সট শেয়ার হয়েছে!");}else{await navigator.clipboard.writeText(text);showToast("টেক্সট কপি হয়েছে!");}}catch(err){if(err?.name==="AbortError")return;try{await navigator.clipboard.writeText(text);showToast("টেক্সট কপি হয়েছে!");}catch{showToast("শেয়ার করা যায়নি");}}
};
window.shareAsJpg=async()=>{
  if(!orderCart.length){showToast("মেমোতে কোনো প্রোডাক্ট নেই");return;}
  const btn=document.getElementById("shareMemoJpgBtn"),area=document.getElementById("memoCaptureArea"),shopName=document.getElementById("orderShopName").value.trim(),phone=document.getElementById("orderShopPhone").value.trim(),orderMan=document.getElementById("orderManName").value.trim();
  window.closeShareOptions();btn.disabled=true;showToast("JPG মেমো তৈরি হচ্ছে...");
  try{
    const shopLine=document.getElementById("memoCaptureShopLine"),metaLine=document.getElementById("memoCaptureMetaLine");
    shopLine.classList.remove("hidden");shopLine.textContent=`দোকান: ${shopName||"নির্বাচিত নয়"}`;
    const metaParts=[phone?`📞 ${phone}`:"",orderMan?`👤 ${orderMan}`:""].filter(Boolean);
    metaLine.textContent=metaParts.join(" • ");if(metaParts.length)metaLine.classList.remove("hidden");
    document.getElementById("memoCaptureDate").textContent=new Date().toLocaleString("bn-BD");
    area.classList.add("memo-export-mode");await new Promise(r=>requestAnimationFrame(r));
    const canvas=await html2canvas(area,{backgroundColor:"#ffffff",scale:2,useCORS:true,windowWidth:Math.max(area.scrollWidth,720)});
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",0.92));if(!blob)throw new Error("Blob failed");
    const shopSlug=(shopName||"order-memo").replace(/[^\w\u0980-\u09FF-]+/g,"-").slice(0,30),filename=`${shopSlug}-${dateStamp()}.jpg`,file=new File([blob],filename,{type:"image/jpeg"});
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({title:"PRAN Products Order Memo",text:`দোকান: ${shopName||"মেমো"} | মোট TP: ${document.getElementById("memoTotalTp").textContent}`,files:[file]});showToast("JPG শেয়ার করা হয়েছে!");}
    else{const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);showToast("JPG ডাউনলোড হয়েছে!");}
  }catch(err){if(err?.name!=="AbortError")showToast("JPG তৈরি করতে সমস্যা হয়েছে");}
  finally{area.classList.remove("memo-export-mode");btn.disabled=false;updateMemoCaptureHeader();}
};

window.saveCurrentOrderToHistory=async()=>{
  if(!orderCart.length){showToast("অর্ডার খালি");return;}if(!currentUser){showToast("আগে লগইন করুন");return;}
  const now=new Date(),orderId=`ord_${now.getTime()}_${Math.random().toString(36).slice(2,6)}`,totalTp=orderCart.reduce((acc,it)=>acc+calcItemTpTotal(it).totalTp,0);
  const record={id:orderId,shop:document.getElementById("orderShopName").value.trim()||"নামহীন দোকান",phone:document.getElementById("orderShopPhone").value.trim(),orderMan:document.getElementById("orderManName").value.trim(),dateLabel:now.toLocaleString("bn-BD"),createdAt:now.toISOString(),totalTp,items:orderCart.map(x=>({...x})),userEmail:currentUser.email,userName:currentUser.userName};
  deletedOrderIds.delete(String(orderId));saveDeletedOrderIds();
  savedOrders.unshift(record);localStorage.setItem(SAVED_ORDERS_KEY,JSON.stringify(savedOrders));
  orderCart=[];localStorage.setItem(ORDER_KEY,JSON.stringify([]));localStorage.removeItem(ORDER_META_KEY);
  document.getElementById("orderShopName").value="";document.getElementById("orderShopPhone").value="";document.getElementById("orderManName").value="";
  document.getElementById("memoProductSearch").value="";document.getElementById("memoSearchResults").classList.add("hidden");document.getElementById("memoMultiAddBar").classList.add("hidden");memoSearchSelection.clear();
  renderShopSelect();renderShopChips();renderOrderUI();renderSavedOrders();
  try{await setDoc(doc(db,"pran_orders",orderId),record);}catch{}
  window.switchOrderTab("history");showToast("অর্ডার সেভ হয়েছে ও মেমো ক্লিয়ার করা হয়েছে!");
};
window.loadSavedOrderToCart=id=>{const f=savedOrders.find(o=>o.id===id);if(!f)return;orderCart=[...(f.items||[])];document.getElementById("orderShopName").value=f.shop||"";document.getElementById("orderShopPhone").value=f.phone||"";document.getElementById("orderManName").value=f.orderMan||"";window.saveOrderMeta();saveOrderCart();renderShopSelect();renderShopChips();window.switchOrderTab("memo");};
window.deleteSavedOrder=async id=>{if(!id)return;deletedOrderIds.add(String(id));saveDeletedOrderIds();savedOrders=savedOrders.filter(o=>o.id!==id);localStorage.setItem(SAVED_ORDERS_KEY,JSON.stringify(savedOrders));renderSavedOrders();try{await deleteDoc(doc(db,"pran_orders",id));showToast("অর্ডার স্থায়ীভাবে মুছে ফেলা হয়েছে");}catch{showToast("লোকালি মোছা হয়েছে");}};

function renderSavedOrders(){
  const visibleOrders=savedOrders.filter(o=>{if(deletedOrderIds.has(String(o.id)))return false;if(isAdmin())return true;const ownerEmail=(o.userEmail||"").toLowerCase();return ownerEmail&&currentUser&&ownerEmail===currentUser.email;});
  document.getElementById("savedOrdersCount").textContent=visibleOrders.length;document.getElementById("drawerSavedCount").textContent=visibleOrders.length;updateOrderTotalsDashboard();
  const listEl=document.getElementById("savedOrdersList"),emptyEl=document.getElementById("savedOrdersEmpty");
  if(!visibleOrders.length){listEl.innerHTML="";emptyEl.classList.remove("hidden");return;}
  emptyEl.classList.add("hidden");
  listEl.innerHTML=visibleOrders.map(o=>{const who=o.userName||(o.userEmail?o.userEmail.split("@")[0]:"অজানা"),canDelete=isAdmin()||(o.userEmail&&currentUser&&o.userEmail.toLowerCase()===currentUser.email);return `<div class="bg-white border border-slate-200 rounded-xl p-3 space-y-2"><div class="flex items-start justify-between gap-2"><div class="min-w-0"><div class="text-sm font-bold text-slate-900 truncate">${escapeHtml(o.shop)}</div><div class="text-[11px] text-slate-500">${o.phone?`${escapeHtml(o.phone)} • `:""}${escapeHtml(o.dateLabel||"")}</div><div class="text-[11px] text-emerald-700 font-bold mt-0.5">👤 ${escapeHtml(who)}${isAdmin()&&o.userEmail?` (${escapeHtml(o.userEmail)})`:""}</div></div><span class="text-xs font-extrabold text-red-600">${formatMoney(o.totalTp)}</span></div><div class="flex gap-2"><button onclick="loadSavedOrderToCart('${escapeHtml(o.id)}')" class="flex-1 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold">মেমোতে খুলুন</button>${canDelete?`<button onclick="deleteSavedOrder('${escapeHtml(o.id)}')" class="px-3 py-1.5 bg-rose-50 text-rose-700 rounded-lg text-xs font-semibold">মুছুন</button>`:""}</div></div>`;}).join("");
}

function renderOrderUI(){
  const totalTpSum=orderCart.reduce((acc,it)=>acc+calcItemTpTotal(it).totalTp,0);
  document.getElementById("orderCountBadge").textContent=orderCart.length;document.getElementById("barItemCount").textContent=orderCart.length;
  document.getElementById("barTpTotal").textContent=formatMoney(totalTpSum);document.getElementById("memoTotalItems").textContent=orderCart.length;
  document.getElementById("memoTotalTp").textContent=formatMoney(totalTpSum);document.getElementById("captureTotalItems").textContent=orderCart.length;
  document.getElementById("captureTotalTp").textContent=formatMoney(totalTpSum);updateMemoCaptureHeader();
  document.getElementById("floatingOrderBar").classList.toggle("hidden",orderCart.length===0);
  const container=document.getElementById("orderItemsContainer"),empty=document.getElementById("orderEmptyState");
  if(!orderCart.length){container.innerHTML="";empty.classList.remove("hidden");return;}
  empty.classList.add("hidden");
  container.innerHTML=orderCart.map((it,idx)=>{const{totalUnits,totalTp}=calcItemTpTotal(it),cartonVal=Number(it.carton)||0,looseVal=Number(it.loose)||0;return `<div class="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 space-y-1.5"><div class="flex items-start justify-between gap-2"><div class="memo-item-title text-xs font-bold text-slate-900 break-words">${it.code?`#${escapeHtml(it.code)} `:""}${escapeHtml(it.name)}</div><div class="flex items-center gap-2 shrink-0"><span class="text-xs font-extrabold text-red-600">TP: ৳${Number(it.tp||0)}${it.isSpecial?" ★":""}</span><button type="button" onclick="removeOrderItem(${idx})" class="memo-remove-btn text-slate-400 text-xs font-bold">✕</button></div></div><div class="grid grid-cols-3 gap-1.5 items-center text-xs"><div class="flex items-center gap-1"><span class="text-[11px] font-semibold text-slate-600">কা.</span><input type="number" min="0" value="${cartonVal}" onchange="updateOrderQty(${idx},'carton',this.value)" class="memo-qty-input w-full px-1.5 py-1 border border-slate-300 rounded-lg font-bold text-center bg-white"><span class="memo-qty-text hidden px-2 py-0.5 border border-slate-300 rounded-md font-extrabold text-slate-900 bg-white">${cartonVal}</span></div><div class="flex items-center gap-1"><span class="text-[11px] font-semibold text-slate-600">লুজ</span><input type="number" min="0" value="${looseVal}" onchange="updateOrderQty(${idx},'loose',this.value)" class="memo-qty-input w-full px-1.5 py-1 border border-slate-300 rounded-lg font-bold text-center bg-white"><span class="memo-qty-text hidden px-2 py-0.5 border border-slate-300 rounded-md font-extrabold text-slate-900 bg-white">${looseVal}</span></div><div class="text-right leading-tight"><div class="text-[10px] text-slate-500">${totalUnits} পিস</div><div class="text-xs font-extrabold text-red-600">${formatMoney(totalTp)}</div></div></div></div>`;}).join("");
}
window.switchOrderTab=tab=>{const isMemo=tab==="memo";document.getElementById("memoTabPanel").classList.toggle("hidden",!isMemo);document.getElementById("historyTabPanel").classList.toggle("hidden",isMemo);document.getElementById("memoFooter").classList.toggle("hidden",!isMemo);document.getElementById("tabMemoBtn").className=isMemo?"py-2.5 text-xs sm:text-sm font-bold border-b-2 border-emerald-600 text-emerald-700 bg-white":"py-2.5 text-xs sm:text-sm font-bold border-b-2 border-transparent text-slate-600";document.getElementById("tabHistoryBtn").className=!isMemo?"py-2.5 text-xs sm:text-sm font-bold border-b-2 border-emerald-600 text-emerald-700 bg-white":"py-2.5 text-xs sm:text-sm font-bold border-b-2 border-transparent text-slate-600";};
window.openOrderDrawer=(tab="memo")=>{renderOrderUI();renderSavedOrders();renderShopSelect();renderShopChips();window.switchOrderTab(tab);document.getElementById("orderDrawer").classList.remove("hidden");lucide.createIcons();};
window.closeOrderDrawer=()=>document.getElementById("orderDrawer").classList.add("hidden");

function init(){
  setupAuthListener();loadDeletedOrderIds();
  products=loadLocalProducts();loadOwnerPhoto();loadSpecialRates();loadSpecialProducts();loadCategories();
  populateCategorySelect();renderCategoryTabs();renderProducts();loadShops();loadOrderCart();applyOwnerPermissions();
  lucide.createIcons();startLiveListener();
  document.getElementById("searchInput").addEventListener("input",e=>{searchQuery=e.target.value.trim();document.getElementById("clearSearchBtn").classList.toggle("hidden",searchQuery==="");renderProducts();});
}
function populateCategorySelect(){document.getElementById("fieldCategory").innerHTML=categories.filter(c=>c!=="All").map(cat=>`<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`).join("");}
function renderCategoryTabs(){document.getElementById("categoryTabs").innerHTML=categories.map(cat=>{const isActive=activeCategory===cat,count=cat==="All"?products.length:products.filter(p=>p.category===cat).length;return `<button onclick="selectCategory('${encodeURIComponent(cat)}')" class="whitespace-nowrap px-3 py-1 rounded-full text-xs font-semibold shrink-0 ${isActive?"bg-emerald-600 text-white":"bg-slate-900 text-slate-300 border border-slate-700 hover:bg-slate-800"}">${escapeHtml(cat==="All"?`সব (${count})`:`${cat} (${count})`)}</button>`;}).join("");}

function renderProducts(){
  const container=document.getElementById("productContainer"),emptyState=document.getElementById("emptyState");
  document.getElementById("totalBadge").textContent=`(${products.length})`;
  const q=searchQuery.toLowerCase(),filtered=products.map((item,originalIndex)=>({...item,originalIndex})).filter(item=>(activeCategory==="All"||item.category===activeCategory)&&(!q||(item.name||"").toLowerCase().includes(q)||(item.code||"").toLowerCase().includes(q)||(item.category||"").toLowerCase().includes(q)));
  if(!filtered.length){container.innerHTML="";emptyState.classList.remove("hidden");document.getElementById("resultCountText").textContent="০টি প্রোডাক্ট পাওয়া গেছে";return;}
  emptyState.classList.add("hidden");document.getElementById("resultCountText").textContent=`${filtered.length}টি প্রোডাক্ট পাওয়া গেছে`;
  container.innerHTML=filtered.map(item=>`<div onclick="openCalcModal(${item.originalIndex})" class="bg-slate-900 hover:bg-slate-800/90 rounded-2xl border border-slate-800 hover:border-emerald-500 p-3.5 transition cursor-pointer"><div class="flex items-center justify-between gap-2 mb-1.5"><span class="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">${item.code?`#${highlightText(item.code,searchQuery)}`:"কোড নেই"}</span><span class="text-[11px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700/60">${escapeHtml(item.category)}</span></div><h3 class="text-sm font-bold text-white mb-3">${highlightText(item.name,searchQuery)}</h3><div class="grid grid-cols-4 gap-1.5 pt-2.5 border-t border-slate-800 text-center"><div class="bg-slate-950 rounded-lg py-1.5"><div class="text-[10px] text-slate-400">ফ্যাক্টর</div><div class="text-xs font-bold">${formatVal(item.factor)}</div></div><div onclick="onCardDpClick(event,${item.originalIndex})" class="bg-blue-950/60 rounded-lg py-1.5"><div class="text-[10px] text-blue-300">DP রেট</div><div class="text-xs font-bold text-blue-200">${isDpUnlocked(item)?formatVal(item.dp):"🔒"}</div></div><div class="bg-red-950/60 rounded-lg py-1.5"><div class="text-[10px] text-red-300">TP রেট</div><div class="text-xs font-extrabold text-red-400">${formatVal(item.tp)}</div></div><div class="bg-rose-950/60 rounded-lg py-1.5"><div class="text-[10px] text-rose-300">MRP</div><div class="text-xs font-bold text-rose-200">${formatVal(item.mrp)}</div></div></div></div>`).join("");
}

function downloadFile(content,filename,mimeType){const blob=new Blob([content],{type:mimeType}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function dateStamp(){return new Date().toISOString().slice(0,10);}
window.exportJSON=()=>{downloadFile(JSON.stringify({app:"PRAN products list",exportedAt:new Date().toISOString(),specialRates,specialProducts,items:products},null,2),`pran-products-${dateStamp()}.json`,"application/json;charset=utf-8");showToast("JSON ডাউনলোড হয়েছে!");};
function csvEscape(val){return `"${(val??"").toString().replace(/"/g,'""')}"`;}
window.exportCSV=()=>{const headers=["code","name","category","factor","dp","tp","mrp"];downloadFile("\uFEFF"+[headers.join(","),...products.map(p=>headers.map(h=>csvEscape(p[h])).join(","))].join("\r\n"),`pran-products-${dateStamp()}.csv`,"text/csv;charset=utf-8");showToast("CSV ডাউনলোড হয়েছে!");};
window.exportExcel=()=>{if(typeof XLSX==="undefined"){showToast("Excel লাইব্রেরি লোড হয়নি");return;}const rows=products.map(p=>({code:p.code,name:p.name,category:p.category,factor:p.factor,dp:p.dp,tp:p.tp,mrp:p.mrp})),ws=XLSX.utils.json_to_sheet(rows),wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,"Products");XLSX.writeFile(wb,`pran-products-${dateStamp()}.xlsx`);showToast("Excel ডাউনলোড হয়েছে!");};

function mapExcelRow(row){const normalized={};Object.keys(row||{}).forEach(k=>{normalized[String(k).trim().toLowerCase()]=row[k];});return{code:normalized.code??normalized["কোড"]??"",name:normalized.name??normalized["নাম"]??normalized.product??"",category:normalized.category??normalized["গ্রুপ"]??normalized.group??"Others",factor:normalized.factor??normalized["ফ্যাক্টর"]??null,dp:normalized.dp??null,tp:normalized.tp??null,mrp:normalized.mrp??null};}
function parseCSV(text){const clean=text.replace(/^\uFEFF/,""),rows=clean.split(/\r?\n/).map(r=>r.split(",").map(c=>c.replace(/^"|"$/g,"").replace(/""/g,'"').trim())).filter(r=>r.some(Boolean)),dataRows=(rows[0]?.[0]?.toLowerCase()==="code"||rows[0]?.[1]?.toLowerCase()==="name")?rows.slice(1):rows;return dataRows.map(r=>({code:r[0]??"",name:r[1]??"",category:r[2]??"Others",factor:r[3]??null,dp:r[4]??null,tp:r[5]??null,mrp:r[6]??null}));}
window.openBackupModal=()=>{applyOwnerPermissions();document.getElementById("backupModal").classList.remove("hidden");lucide.createIcons();};
window.closeBackupModal=()=>document.getElementById("backupModal").classList.add("hidden");
window.importBackupFile=async mode=>{
  if(!isOwner){showToast("পিন ছাড়া ইমপোর্ট করা যাবে না");return;}
  const input=document.getElementById("backupFileInput"),file=input?.files?.[0];if(!file){showToast("ফাইল সিলেক্ট করুন");return;}
  try{
    const lower=file.name.toLowerCase();let imported=[];
    if(lower.endsWith(".json")){const text=await file.text(),parsed=JSON.parse(text);imported=parsed.items||parsed;if(parsed?.specialRates&&typeof parsed.specialRates==="object")specialRates={...specialRates,...parsed.specialRates};if(Array.isArray(parsed?.specialProducts)){specialProducts=parsed.specialProducts;saveSpecialProductsLocal();}}
    else if(lower.endsWith(".xlsx")||lower.endsWith(".xls")){if(typeof XLSX==="undefined"){showToast("Excel লাইব্রেরি লোড হয়নি");return;}const buf=await file.arrayBuffer(),wb=XLSX.read(buf,{type:"array"}),firstSheet=wb.Sheets[wb.SheetNames[0]],rawRows=XLSX.utils.sheet_to_json(firstSheet,{defval:""});imported=rawRows.map(mapExcelRow);}
    else{const text=await file.text();imported=parseCSV(text);}
    const cleaned=imported.map(sanitizeProduct).filter(p=>p.name);if(!cleaned.length){showToast("ফাইলে কোনো প্রোডাক্ট পাওয়া যায়নি");return;}
    let nextList=cleaned;if(mode==="merge"){const map=new Map();products.forEach(p=>map.set(getProductKey(p),p));cleaned.forEach(p=>map.set(getProductKey(p),p));nextList=Array.from(map.values());}
    input.value="";window.closeBackupModal();await persistProducts(nextList,`${cleaned.length}টি প্রোডাক্ট ইমপোর্ট হয়েছে!`);
  }catch{showToast("ফাইল পড়তে সমস্যা হয়েছে");}
};
window.selectCategory=encodedCat=>{activeCategory=decodeURIComponent(encodedCat);renderCategoryTabs();renderProducts();};
window.clearSearch=()=>{const s=document.getElementById("searchInput");s.value="";searchQuery="";document.getElementById("clearSearchBtn").classList.add("hidden");renderProducts();};
window.resetFilters=()=>{activeCategory="All";window.clearSearch();};

window.openCalcModal=(index,preferredShop="")=>{
  selectedProductIndex=index;const p=products[index];if(!p)return;
  document.getElementById("modalCode").textContent=p.code?`#${p.code}`:"No Code";document.getElementById("modalCategory").textContent=p.category;document.getElementById("modalName").textContent=p.name;document.getElementById("modalFactor").textContent=formatVal(p.factor);
  updateModalDpDisplay(p);document.getElementById("modalTp").textContent=formatVal(p.tp,true);document.getElementById("modalMrp").textContent=formatVal(p.mrp,true);
  const shopTarget=preferredShop||document.getElementById("orderShopName").value.trim();populateCalcShopSelect(shopTarget);
  const sp=getSpecialTp(getActiveShopForCalc(),getProductKey(p));document.getElementById("specialTpInput").value=sp!==null?sp:"";
  document.getElementById("calcCarton").value=p.factor?1:0;document.getElementById("calcLoose").value=p.factor?0:1;
  window.updateCalculation();applyOwnerPermissions();document.getElementById("calcModal").classList.remove("hidden");lucide.createIcons();
};
window.closeCalcModal=()=>document.getElementById("calcModal").classList.add("hidden");
window.updateCalculation=()=>{
  if(selectedProductIndex===null)return;const p=products[selectedProductIndex],cartons=Math.max(0,parseFloat(document.getElementById("calcCarton").value)||0),loose=Math.max(0,parseFloat(document.getElementById("calcLoose").value)||0),totalPcs=(cartons*(p.factor?Number(p.factor):1))+loose;
  document.getElementById("calcTotalPcsBadge").textContent=`মোট: ${totalPcs} পিস`;
  const calcTotal=rate=>(rate===null||rate===undefined||Number.isNaN(Number(rate)))?"-":formatMoney(totalPcs*Number(rate));
  document.getElementById("totalDpResult").textContent=isDpUnlocked(p)?calcTotal(p.dp):"🔒";
  const typedSpecial=parseNumOrNull(document.getElementById("specialTpInput").value),hasSpecial=typedSpecial!==null&&typedSpecial>0,badge=document.getElementById("specialRateBadge");
  badge.textContent=hasSpecial?`স্পেশাল: ৳${typedSpecial}`:"ডিফল্ট TP";badge.className=hasSpecial?"text-[11px] font-semibold bg-emerald-600 text-white px-2 py-0.5 rounded-md shrink-0":"text-[11px] font-semibold bg-white text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md shrink-0";
  document.getElementById("totalTpResult").textContent=calcTotal(hasSpecial?typedSpecial:p.tp);document.getElementById("totalMrpResult").textContent=calcTotal(p.mrp);
};
window.copyProductInfo=()=>{if(selectedProductIndex===null)return;const p=products[selectedProductIndex];navigator.clipboard?.writeText(`${p.name} | TP: ${formatVal(p.tp)} | MRP: ${formatVal(p.mrp)}`).catch(()=>{});showToast("কপি করা হয়েছে!");};
window.openAddModal=()=>{if(!isOwner){showToast("পিন ছাড়া নতুন প্রোডাক্ট যোগ করা যাবে না");return;}populateCategorySelect();document.getElementById("editModalTitle").textContent="নতুন প্রোডাক্ট যোগ করুন";document.getElementById("editIndex").value="-1";document.getElementById("deleteProdBtn").classList.add("hidden");document.getElementById("editModal").classList.remove("hidden");};
window.openEditFromCalc=()=>{if(!isOwner)return;const p=products[selectedProductIndex];populateCategorySelect();window.closeCalcModal();document.getElementById("editModalTitle").textContent="প্রোডাক্ট রেট এডিট করুন";document.getElementById("editIndex").value=selectedProductIndex;document.getElementById("fieldCode").value=p.code||"";document.getElementById("fieldCategory").value=p.category||"Others";document.getElementById("fieldName").value=p.name||"";document.getElementById("fieldFactor").value=p.factor??"";document.getElementById("fieldDp").value=p.dp??"";document.getElementById("fieldTp").value=p.tp??"";document.getElementById("fieldMrp").value=p.mrp??"";document.getElementById("deleteProdBtn").classList.remove("hidden");document.getElementById("editModal").classList.remove("hidden");};
window.closeEditModal=()=>document.getElementById("editModal").classList.add("hidden");
window.saveProduct=async e=>{e.preventDefault();if(!isOwner)return;const idx=parseInt(document.getElementById("editIndex").value,10),updatedObj=sanitizeProduct({code:document.getElementById("fieldCode").value,category:document.getElementById("fieldCategory").value,name:document.getElementById("fieldName").value,factor:document.getElementById("fieldFactor").value,dp:document.getElementById("fieldDp").value,tp:document.getElementById("fieldTp").value,mrp:document.getElementById("fieldMrp").value}),next=[...products];if(idx>=0&&idx<next.length)next[idx]=updatedObj;else next.unshift(updatedObj);window.closeEditModal();await persistProducts(next,"সেভ হয়েছে!");};
window.deleteCurrentProduct=async()=>{if(!isOwner)return;const idx=parseInt(document.getElementById("editIndex").value,10);if(idx>=0){const next=products.filter((_,i)=>i!==idx);window.closeEditModal();await persistProducts(next,"মুছে ফেলা হয়েছে");}};
window.openResetModal=()=>{if(!isOwner)return;document.getElementById("resetModal").classList.remove("hidden");};
window.closeResetModal=()=>document.getElementById("resetModal").classList.add("hidden");
window.confirmResetData=async()=>{if(!isOwner)return;window.closeResetModal();await persistProducts([...INITIAL_PRODUCTS],"রিসেট হয়েছে!");};

let toastTimeout;
function showToast(msg){const t=document.getElementById("toast");document.getElementById("toastMsg").textContent=msg;t.classList.remove("hidden");clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>t.classList.add("hidden"),2500);}

init();
