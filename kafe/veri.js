// Bahçe Kahve (ÖRNEK marka) · fotoğraflı kafe demosu verisi. Fiyatlar ÖRNEKTİR; gerçek işletmede menüyle değişir.
// Malzeme: id → [ad, görsel dosyası (ing-*), grup, renk (bardak dolumunda), ek fiyat]
// grup: baz | sut | surup | ust | meyve | buz
const R = "../motor/resim/kafe-foto/";
const ARKA = "../motor/resim/kafe-foto-arka/";

const MALZEME = {
  "espresso":        ["Espresso", "ing-espresso", "baz", "#3b2416", 0],
  "extra-shot":      ["Ekstra shot", "ing-extra-shot", "baz", "#3b2416", 25],
  "cold-brew":       ["Cold brew", "ing-cold-brew", "baz", "#2a1a10", 0],
  "demleme":         ["Demleme kahve", "ing-black-tea", "baz", "#2e1c12", 0],
  "chai":            ["Chai", "ing-chai", "baz", "#b98552", 0],
  "matcha":          ["Matcha", "ing-matcha", "baz", "#8fb35a", 0],
  "chocolate":       ["Çikolata", "ing-chocolate", "baz", "#4a2a1a", 0],
  "white-chocolate": ["Beyaz çikolata", "ing-white-chocolate", "baz", "#efe3cc", 0],
  "lemonade":        ["Limonata", "ing-lemonade", "baz", "#f6e27a", 0],
  "fruit-base":      ["Meyve özü", "ing-fruit-base", "baz", "#e05a7a", 0],
  "strawberry-puree":["Çilek püresi", "ing-strawberry-puree", "baz", "#d8344a", 0],
  "hot-water":       ["Sıcak su", "ing-hot-water", "baz", "#8a5a36", 0],
  "milk":            ["Süt", "ing-milk", "sut", "#f3ece0", 0],
  "oat":             ["Yulaf sütü", "ing-oat-milk", "sut", "#e8d9bf", 20],
  "almond":          ["Badem sütü", "ing-almond-milk", "sut", "#eadcc8", 20],
  "coconut":         ["Hindistan cevizi sütü", "ing-coconut-milk", "sut", "#f4efe6", 20],
  "sweet-cream":     ["Tatlı krema", "ing-sweet-cream", "sut", "#f3ead8", 15],
  "caramel":         ["Karamel şurubu", "ing-caramel-syrup", "surup", "#c07a2c", 15],
  "vanilla":         ["Vanilya şurubu", "ing-vanilla-syrup", "surup", "#f2e2b8", 15],
  "hazelnut":        ["Fındık şurubu", "ing-hazelnut-syrup", "surup", "#a8743f", 15],
  "brown-sugar":     ["Esmer şeker şurubu", "ing-brown-sugar-syrup", "surup", "#8a5428", 15],
  "pumpkin-spice":   ["Balkabağı baharatı", "ing-pumpkin-spice", "surup", "#d2802f", 20],
  "milk-foam":       ["Süt köpüğü", "ing-milk-foam", "ust", "#fbf6ee", 0],
  "cold-foam":       ["Soğuk köpük", "ing-cold-foam", "ust", "#f7f1e6", 25],
  "whipped-cream":   ["Krem şanti", "ing-whipped-cream", "ust", "#fffaf2", 20],
  "caramel-sauce":   ["Karamel sos", "ing-caramel-sauce", "ust", "#b86a1e", 15],
  "chocolate-sauce": ["Çikolata sos", "ing-chocolate-sauce", "ust", "#3a1f12", 15],
  "cocoa":           ["Kakao", "ing-cocoa", "ust", "#5a3420", 0],
  "cinnamon":        ["Tarçın", "ing-cinnamon", "ust", "#8a4f24", 0],
  "matcha-powder":   ["Matcha tozu", "ing-matcha-powder", "ust", "#7fa64a", 10],
  "chocolate-chips": ["Çikolata parçası", "ing-chocolate-chips", "ust", "#3a2014", 20],
  "white-chocolate-shavings": ["Beyaz çikolata rendesi", "ing-white-chocolate-shavings", "ust", "#f3e9d6", 20],
  "coffee-beans":    ["Kahve çekirdeği", "ing-coffee-beans", "ust", "#3b2416", 0],
  "sugar":           ["Şeker", "ing-sugar", "ust", "#ffffff", 0],
  "turkish-delight": ["Lokum", "ing-turkish-delight", "ust", "#f1c6d0", 25],
  "strawberries":    ["Çilek", "ing-strawberries", "meyve", "#d8344a", 20],
  "peach":           ["Şeftali", "ing-peach", "meyve", "#f5a35c", 20],
  "dragon-fruit":    ["Ejder meyvesi", "ing-dragon-fruit", "meyve", "#d6337a", 25],
  "lemon":           ["Limon", "ing-lemon", "meyve", "#f3d33b", 0],
  "mint":            ["Nane", "ing-mint", "meyve", "#4f9a46", 0],
  "ice":             ["Buz", "ing-ice", "buz", "#dfeff5", 0],
};

const EK = {
  sicak: ["extra-shot", "oat", "almond", "coconut", "caramel", "vanilla", "hazelnut", "brown-sugar", "whipped-cream", "caramel-sauce", "chocolate-sauce", "cinnamon", "cocoa"],
  soguk: ["extra-shot", "oat", "almond", "coconut", "sweet-cream", "caramel", "vanilla", "hazelnut", "brown-sugar", "cold-foam", "whipped-cream", "caramel-sauce", "chocolate-sauce"],
  frappe: ["extra-shot", "oat", "almond", "caramel", "vanilla", "hazelnut", "whipped-cream", "caramel-sauce", "chocolate-sauce", "chocolate-chips", "white-chocolate-shavings"],
  ferah: ["strawberries", "peach", "dragon-fruit", "lemon", "mint", "coconut", "ice"],
  yok: ["sugar", "turkish-delight"],
};

const KATEGORI = [
  { id: "sicak", ad: "Sıcaklar", arka: "hot" },
  { id: "soguk", ad: "Soğuklar", arka: "cold" },
  { id: "frappe", ad: "Frappe", arka: "cold" },
  { id: "ferah", ad: "Ferahlatıcılar", arka: "refresh" },
];

// [id, ad, kategori, fiyat, kısa açıklama, sabit malzeme, tarif (çıkarılabilir), ek listesi (yoksa kategorinin)]
const URUN_HAM = [
  ["espresso", "Espresso", "sicak", 110, "Yoğun, kısa ve kremalı tek shot.", ["espresso"], [], null],
  ["espresso-macchiato", "Espresso Macchiato", "sicak", 120, "Espresso üstüne bir kaşık süt köpüğü.", ["espresso"], ["milk-foam"], null],
  ["cortado", "Cortado", "sicak", 135, "Eşit espresso ve sıcak süt.", ["espresso"], ["milk"], null],
  ["flat-white", "Flat White", "sicak", 150, "Çift shot, ince ipeksi süt.", ["espresso", "extra-shot"], ["milk"], null],
  ["latte", "Caffè Latte", "sicak", 150, "Espresso, bol sıcak süt, ince köpük.", ["espresso"], ["milk", "milk-foam"], null],
  ["cappuccino", "Cappuccino", "sicak", 145, "Espresso, süt ve kalın köpük.", ["espresso"], ["milk", "milk-foam", "cocoa"], null],
  ["americano", "Americano", "sicak", 125, "Espresso ve sıcak su, sade ve uzun.", ["espresso", "hot-water"], [], null],
  ["caramel-macchiato", "Caramel Macchiato", "sicak", 175, "Vanilya, süt, espresso ve karamel ağ.", ["espresso"], ["vanilla", "milk", "caramel-sauce"], null],
  ["mocha", "Caffè Mocha", "sicak", 170, "Çikolata, espresso, süt ve krem şanti.", ["espresso", "chocolate"], ["milk", "whipped-cream"], null],
  ["white-chocolate-mocha", "White Chocolate Mocha", "sicak", 180, "Beyaz çikolata, espresso ve krem şanti.", ["espresso", "white-chocolate"], ["milk", "whipped-cream"], null],
  ["pumpkin-spice-latte", "Pumpkin Spice Latte", "sicak", 185, "Balkabağı baharatı, espresso, süt, tarçın.", ["espresso", "pumpkin-spice"], ["milk", "whipped-cream", "cinnamon"], null],
  ["filter-coffee", "Filtre Kahve", "sicak", 115, "Günün çekirdeğinden demleme.", ["demleme"], [], null],
  ["hot-chocolate", "Sıcak Çikolata", "sicak", 150, "Koyu çikolata, sıcak süt, krem şanti.", ["chocolate"], ["milk", "whipped-cream"], null],
  ["chai-tea-latte", "Chai Tea Latte", "sicak", 160, "Baharatlı chai ve köpüklü süt.", ["chai"], ["milk", "milk-foam", "cinnamon"], null],
  ["matcha-tea-latte", "Matcha Latte", "sicak", 170, "Çırpılmış matcha ve sıcak süt.", ["matcha"], ["milk", "milk-foam"], null],
  ["turkish-coffee", "Türk Kahvesi", "sicak", 100, "Közde pişmiş, lokumla.", [], ["turkish-delight"], "yok"],
  ["turkish-tea", "Çay", "sicak", 40, "İnce belli bardakta demleme çay.", [], [], ["sugar", "lemon"]],
  ["iced-americano", "Iced Americano", "soguk", 135, "Espresso, soğuk su ve buz.", ["espresso"], ["ice"], null],
  ["iced-latte", "Iced Latte", "soguk", 160, "Espresso, soğuk süt ve buz.", ["espresso"], ["milk", "ice"], null],
  ["iced-caramel-macchiato", "Iced Caramel Macchiato", "soguk", 185, "Vanilya, süt, buz, espresso ve karamel.", ["espresso"], ["vanilla", "milk", "ice", "caramel-sauce"], null],
  ["iced-mocha", "Iced Mocha", "soguk", 180, "Çikolata, espresso, süt ve buz.", ["espresso", "chocolate"], ["milk", "ice", "whipped-cream"], null],
  ["iced-white-chocolate-mocha", "Iced White Mocha", "soguk", 190, "Beyaz çikolata, espresso, buz, krem şanti.", ["espresso", "white-chocolate"], ["milk", "ice", "whipped-cream"], null],
  ["iced-matcha-latte", "Iced Matcha Latte", "soguk", 175, "Matcha, soğuk süt ve buz.", ["matcha"], ["milk", "ice"], null],
  ["shaken-espresso-oat", "Shaken Espresso Yulaf", "soguk", 185, "Çalkalanmış espresso, esmer şeker, yulaf sütü.", ["espresso", "extra-shot"], ["brown-sugar", "oat", "ice"], null],
  ["cold-brew", "Cold Brew", "soguk", 150, "20 saat soğuk demleme, buzla.", ["cold-brew"], ["ice"], null],
  ["sweet-cream-cold-brew", "Sweet Cream Cold Brew", "soguk", 170, "Cold brew üstünde vanilyalı tatlı krema.", ["cold-brew"], ["sweet-cream", "vanilla", "ice"], null],
  ["caramel-frappe", "Caramel Frappe", "frappe", 190, "Buzla çekilmiş kahve, karamel, krem şanti.", ["espresso", "ice"], ["milk", "caramel", "whipped-cream", "caramel-sauce"], null],
  ["mocha-frappe", "Mocha Frappe", "frappe", 190, "Kahve, çikolata, buz ve krem şanti.", ["espresso", "ice", "chocolate"], ["milk", "whipped-cream", "chocolate-sauce"], null],
  ["java-chip-frappe", "Java Chip Frappe", "frappe", 200, "Çikolata parçalı kahveli frappe.", ["espresso", "ice", "chocolate"], ["milk", "chocolate-chips", "whipped-cream", "chocolate-sauce"], null],
  ["vanilla-cream-frappe", "Vanilla Cream Frappe", "frappe", 180, "Kahvesiz vanilyalı kremalı frappe.", ["ice"], ["milk", "vanilla", "whipped-cream"], null],
  ["strawberry-cream-frappe", "Strawberry Cream Frappe", "frappe", 185, "Çilek püresi, süt, buz, krem şanti.", ["ice", "strawberry-puree"], ["milk", "whipped-cream"], null],
  ["matcha-cream-frappe", "Matcha Cream Frappe", "frappe", 190, "Matcha, süt, buz ve krem şanti.", ["ice", "matcha"], ["milk", "whipped-cream"], null],
  ["strawberry-acai-refresher", "Strawberry Açaí", "ferah", 165, "Çilek ve açaí özü, buz, çilek dilimi.", ["fruit-base"], ["ice", "strawberries"], null],
  ["mango-dragonfruit-refresher", "Mango Dragonfruit", "ferah", 165, "Mango ve ejder meyvesi, buzla.", ["fruit-base"], ["ice", "dragon-fruit"], null],
  ["pink-drink", "Pink Drink", "ferah", 175, "Çilek özü, hindistan cevizi sütü, çilek.", ["fruit-base"], ["coconut", "ice", "strawberries"], null],
  ["lemonade", "Limonata", "ferah", 120, "Taze sıkım limon, nane ve buz.", ["lemonade"], ["ice", "lemon", "mint"], null],
  ["iced-peach-tea", "Şeftalili Soğuk Çay", "ferah", 130, "Soğuk demleme çay, şeftali, buz.", ["demleme"], ["peach", "ice"], null],
];

// Görseli olan: normal (foto) ve/veya sıçramalı (splash). Gemini'de normali üretilmeyenler yalnız sıçramalıyla gösterilir.
const YALNIZ_SICRAMA = new Set(["cold-brew", "sweet-cream-cold-brew", "caramel-frappe", "mocha-frappe", "java-chip-frappe", "vanilla-cream-frappe", "strawberry-cream-frappe", "matcha-cream-frappe", "strawberry-acai-refresher", "mango-dragonfruit-refresher", "pink-drink", "lemonade", "iced-peach-tea"]);
const SICRAMASIZ = new Set(["turkish-coffee"]);

const URUNLER = URUN_HAM.map(([id, ad, kat, fiyat, acik, sabit, tarif, ek]) => ({
  id, ad, kat, fiyat, acik, sabit, tarif,
  ekstra: Array.isArray(ek) ? ek : EK[ek || kat],
  foto: YALNIZ_SICRAMA.has(id) ? R + id + "-splash.webp" : R + id + ".webp",
  sicrama: SICRAMASIZ.has(id) ? null : R + id + "-splash.webp",
  yalnizSicrama: YALNIZ_SICRAMA.has(id),
}));

const BARDAKLAR = [
  { id: "buzlu", ad: "Buzlu bardak" },
  { id: "porselen", ad: "Porselen fincan", foto: R + "empty-porcelain-cup.webp" },
  { id: "karton", ad: "Karton bardak", foto: R + "empty-paper-cup.webp" },
];
const KUR_FIYAT = 90; // kendi kahven: bardak + temel hazırlık (ÖRNEK)
const KUR_GRUP = [
  { id: "baz", ad: "Baz", liste: ["espresso", "extra-shot", "cold-brew", "matcha", "chai", "chocolate", "white-chocolate", "demleme", "fruit-base", "lemonade"] },
  { id: "sut", ad: "Süt", liste: ["milk", "oat", "almond", "coconut", "sweet-cream"] },
  { id: "surup", ad: "Şurup", liste: ["caramel", "vanilla", "hazelnut", "brown-sugar", "pumpkin-spice"] },
  { id: "ust", ad: "Üstü", liste: ["milk-foam", "cold-foam", "whipped-cream", "caramel-sauce", "chocolate-sauce", "cocoa", "cinnamon", "chocolate-chips"] },
  { id: "diger", ad: "Buz ve meyve", liste: ["ice", "strawberries", "peach", "lemon", "mint"] },
];
const KUR_UCRET = { baz: 30, sut: 15, surup: 15, ust: 15, meyve: 20, buz: 0 };
