// EL Digital 3D Sipariş · demo menüleri (örnek marka, ÖRNEK fiyatlar). Gerçek işletmede bu dosya işletmenin menüsüyle değişir.
// kat: { id, ad:{tr,en}, sekil, sira (aşağıdan yukarı doğal yer), alerjen:[...] }
// ekstra: kat + fiyat + en (en fazla adet).  sos: { id, ad, renk, fiyat (tarifte yoksa), seviye (tarifteki varsayılan, 0=yok) }

export const ALERJEN = {
  gluten: { tr: "Gluten", en: "Gluten" }, sut: { tr: "Süt", en: "Milk" }, yumurta: { tr: "Yumurta", en: "Egg" },
  susam: { tr: "Susam", en: "Sesame" }, hardal: { tr: "Hardal", en: "Mustard" }, soya: { tr: "Soya", en: "Soy" },
  kereviz: { tr: "Kereviz", en: "Celery" }, balik: { tr: "Balık", en: "Fish" }, sulfit: { tr: "Sülfit", en: "Sulphites" },
};

const ad = (tr, en) => ({ tr, en });

export const URUNLER = {
  burger: {
    id: "burger", marka: "EL Digital Burger", urun: ad("Klasik Burger", "Classic Burger"), taban: 290,
    tema: { zemin1: "#1a0f0a", zemin2: "#3a1c0e", vurgu: "#ffb347", vurgu2: "#ff7a3d", isik: "#ffd9a8" },
    katlar: [
      { id: "ekmek-alt", ad: ad("Alt ekmek", "Bottom bun"), sira: 0, alerjen: ["gluten", "susam"], sekil: { tip: "ekmekAlt" } },
      { id: "marul", ad: ad("Marul", "Lettuce"), sira: 10, alerjen: [], sekil: { tip: "yaprak" } },
      { id: "kofte", ad: ad("Dana köfte", "Beef patty"), sira: 20, alerjen: [], sekil: { tip: "kofte" } },
      { id: "domates", ad: ad("Domates", "Tomato"), sira: 40, alerjen: [], sekil: { tip: "dilimler", renk: "#e2442f", kabuk: "#c8321f", ic: "#f2735e" } },
      { id: "ekmek-ust", ad: ad("Üst ekmek", "Top bun"), sira: 100, alerjen: ["gluten", "susam"], sekil: { tip: "ekmekUst" } },
    ],
    ekstralar: [
      { id: "cheddar", ad: ad("Cheddar", "Cheddar"), fiyat: 35, en: 2, sira: 25, alerjen: ["sut"], sekil: { tip: "peynir" } },
      { id: "ekstra-kofte", ad: ad("Ekstra köfte", "Extra patty"), fiyat: 120, en: 2, sira: 21, alerjen: [], sekil: { tip: "kofte" } },
      { id: "karamelize", ad: ad("Karamelize soğan", "Caramelised onion"), fiyat: 30, en: 1, sira: 45, alerjen: [], sekil: { tip: "halkalar", renkler: ["#8f4f22", "#a8622c"] } },
      { id: "fume", ad: ad("Dana füme", "Beef bacon"), fiyat: 55, en: 2, sira: 30, alerjen: [], sekil: { tip: "serit" } },
      { id: "jalapeno", ad: ad("Jalapeño", "Jalapeño"), fiyat: 25, en: 1, sira: 46, alerjen: [], sekil: { tip: "halkalar", sayi: 10, r: 0.14, k: 0.045, renkler: ["#3f8f2a", "#57a83a"] } },
      { id: "tursu", ad: ad("Turşu", "Pickles"), fiyat: 15, en: 1, sira: 42, alerjen: ["sulfit"], sekil: { tip: "dilimler", sayi: 5, r: 0.22, h: 0.05, yay: 0.6, renk: "#7c9a35", kabuk: "#4f6b22", ic: "#a9c45a" } },
      { id: "yumurta", ad: ad("Sahanda yumurta", "Fried egg"), fiyat: 30, en: 1, sira: 27, alerjen: ["yumurta"], sekil: { tip: "dagilim", parca: "kure", sayi: 1, r: 0.32, yayil: 0, renkler: ["#ffb81c"], h: 0.12 } },
      { id: "mantar", ad: ad("Mantar", "Mushrooms"), fiyat: 35, en: 1, sira: 28, alerjen: [], sekil: { tip: "dagilim", parca: "mantar", sayi: 12, r: 0.16, renkler: ["#b8916a", "#9c7652"], h: 0.1 } },
    ],
    soslar: [
      { id: "ketcap", ad: ad("Ketçap", "Ketchup"), renk: "#b8231b", fiyat: 0, seviye: 2, sira: 35 },
      { id: "mayonez", ad: ad("Mayonez", "Mayonnaise"), renk: "#fbf7ea", fiyat: 0, seviye: 2, sira: 12, alerjen: ["yumurta"] },
      { id: "hardal", ad: ad("Hardal", "Mustard"), renk: "#d9a400", fiyat: 0, seviye: 0, sira: 36, alerjen: ["hardal"] },
      { id: "barbeku", ad: ad("Barbekü", "BBQ"), renk: "#5b240f", fiyat: 15, seviye: 0, sira: 37 },
      { id: "aci", ad: ad("Acı sos", "Hot sauce"), renk: "#d4380d", fiyat: 15, seviye: 0, sira: 38 },
      { id: "truf", ad: ad("Trüf mayonez", "Truffle mayo"), renk: "#d8c8a0", fiyat: 30, seviye: 0, sira: 13, alerjen: ["yumurta"] },
      { id: "burger-sos", ad: ad("Burger sos", "Burger sauce"), renk: "#e9967a", fiyat: 15, seviye: 0, sira: 36, alerjen: ["yumurta", "hardal"] },
    ],
    oneriler: [
      { ad: ad("Double Cheese", "Double Cheese"), ekle: ["ekstra-kofte", "cheddar", "cheddar"], soslar: { ketcap: 3 } },
      { ad: ad("BBQ Füme", "BBQ Bacon"), ekle: ["fume", "karamelize", "cheddar"], soslar: { barbeku: 3, ketcap: 0 } },
      { ad: ad("Acı Seven", "Spicy"), ekle: ["jalapeno", "cheddar"], soslar: { aci: 4 } },
    ],
  },

  pizza: {
    id: "pizza", sosR: 1.3, gorunum: "dilim", marka: "EL Digital Pizza", urun: ad("Margarita", "Margherita"), taban: 320, kamera: { y: 3.6, z: 9.4, bakY: 0.9 }, aralik: 0.55,
    tema: { zemin1: "#130d0b", zemin2: "#3b1210", vurgu: "#ff5a3c", vurgu2: "#ffb03b", isik: "#ffe2c4" },
    katlar: [
      { id: "hamur", ad: ad("İnce hamur", "Thin crust"), sira: 0, sabit: true, alerjen: ["gluten"], sekil: { tip: "pizzaTaban" } },
      { id: "domates-sos", ad: ad("Domates sosu", "Tomato sauce"), sira: 10, sosGibi: true, seviye: 2, alerjen: [], sekil: { tip: "pizzaKat", renk: "#b8291a", seviyeli: true } },
      { id: "mozzarella", ad: ad("Mozzarella", "Mozzarella"), sira: 20, alerjen: ["sut"], sekil: { tip: "pizzaKat", renk: "#f6e7b8", kabarcik: "#fff6d8", p: 0.5 } },
      { id: "feslegen", ad: ad("Taze fesleğen", "Fresh basil"), sira: 90, alerjen: [], sekil: { tip: "dagilim", parca: "yaprakcik", sayi: 9, r: 0.16, yayil: 1.05, renkler: ["#2f7d2a", "#3e9a35"] } },
    ],
    ekstralar: [
      { id: "sucuk", ad: ad("Sucuk", "Sucuk"), fiyat: 45, en: 1, sira: 40, alerjen: [], sekil: { tip: "dagilim", parca: "disk", sayi: 16, r: 0.15, yayil: 1.15, renkler: ["#8f2a1e", "#7a2318"] } },
      { id: "pepperoni", ad: ad("Pepperoni", "Pepperoni"), fiyat: 50, en: 1, sira: 41, alerjen: [], sekil: { tip: "dagilim", parca: "disk", sayi: 14, r: 0.2, yayil: 1.1, renkler: ["#b8361f"] } },
      { id: "mantar", ad: ad("Mantar", "Mushrooms"), fiyat: 30, en: 1, sira: 45, alerjen: [], sekil: { tip: "dagilim", parca: "mantar", sayi: 16, r: 0.15, yayil: 1.1, renkler: ["#c9a27a", "#a8835e"] } },
      { id: "zeytin", ad: ad("Siyah zeytin", "Black olives"), fiyat: 25, en: 1, sira: 50, alerjen: [], sekil: { tip: "dagilim", parca: "halka", sayi: 22, r: 0.08, k: 0.035, yayil: 1.15, renkler: ["#1d1a1a"] } },
      { id: "misir", ad: ad("Mısır", "Sweetcorn"), fiyat: 20, en: 1, sira: 52, alerjen: [], sekil: { tip: "dagilim", parca: "kure", sayi: 60, r: 0.045, yayil: 1.15, renkler: ["#f5c518"] } },
      { id: "biber", ad: ad("Yeşil biber", "Green pepper"), fiyat: 20, en: 1, sira: 51, alerjen: [], sekil: { tip: "dagilim", parca: "halka", sayi: 12, r: 0.13, k: 0.03, yayil: 1.1, renkler: ["#3c8d2f"] } },
      { id: "ekstra-peynir", ad: ad("Ekstra mozzarella", "Extra mozzarella"), fiyat: 40, en: 1, sira: 25, alerjen: ["sut"], sekil: { tip: "pizzaKat", renk: "#fbefc6", kabarcik: "#fff9e3", p: 0.5 } },
      { id: "roka", ad: ad("Roka", "Rocket"), fiyat: 20, en: 1, sira: 95, alerjen: [], sekil: { tip: "dagilim", parca: "yaprakcik", sayi: 24, r: 0.14, yayil: 1.1, renkler: ["#4f8f2c", "#3f7a22"], dondur: false } },
    ],
    soslar: [
      { id: "aci-yag", ad: ad("Acı yağ", "Chilli oil"), renk: "#e0461c", fiyat: 15, seviye: 0, sira: 92 },
      { id: "sarimsak", ad: ad("Sarımsaklı sos", "Garlic sauce"), renk: "#f3eedc", fiyat: 15, seviye: 0, sira: 93, alerjen: ["sut"] },
      { id: "barbeku", ad: ad("Barbekü", "BBQ"), renk: "#5b240f", fiyat: 15, seviye: 0, sira: 94 },
    ],
    oneriler: [
      { ad: ad("Karışık", "Mixed"), ekle: ["sucuk", "mantar", "zeytin", "biber", "misir"] },
      { ad: ad("Pepperoni Lover", "Pepperoni Lover"), ekle: ["pepperoni", "ekstra-peynir"], soslar: { "aci-yag": 2 } },
      { ad: ad("Roka & Mantar", "Rocket & Mushroom"), ekle: ["mantar", "roka"] },
    ],
  },

  sandvic: {
    id: "sandvic", sosR: 1.05, basiklik: 0.74, marka: "EL Digital Sandwich", urun: ad("Hindi Füme Sandviç", "Smoked Turkey Sandwich"), taban: 230,
    tema: { zemin1: "#0e1410", zemin2: "#20331f", vurgu: "#c7e36b", vurgu2: "#f2c14e", isik: "#eef7d8" },
    katlar: [
      { id: "ekmek-alt", ad: ad("Alt ekmek", "Bottom slice"), sira: 0, alerjen: ["gluten"], sekil: { tip: "dilimEkmek" } },
      { id: "marul", ad: ad("Marul", "Lettuce"), sira: 10, alerjen: [], sekil: { tip: "yaprak", r: 1.25 } },
      { id: "hindi", ad: ad("Hindi füme", "Smoked turkey"), sira: 20, alerjen: [], sekil: { tip: "serit", sayi: 4, renk: "#e3a59a", en: 0.6, boy: 2.2 } },
      { id: "kasar", ad: ad("Kaşar", "Kashar cheese"), sira: 25, alerjen: ["sut"], sekil: { tip: "peynir", renk: "#f7d266" } },
      { id: "domates", ad: ad("Domates", "Tomato"), sira: 40, alerjen: [], sekil: { tip: "dilimler", renk: "#e2442f", kabuk: "#c8321f", ic: "#f2735e", sayi: 3, yay: 0.65 } },
      { id: "salatalik", ad: ad("Salatalık", "Cucumber"), sira: 42, alerjen: [], sekil: { tip: "dilimler", renk: "#cfe6a8", kabuk: "#3f7a2a", ic: "#e6f3c9", sayi: 5, r: 0.3, h: 0.06, yay: 0.7 } },
      { id: "ekmek-ust", ad: ad("Üst ekmek", "Top slice"), sira: 100, alerjen: ["gluten", "susam"], sekil: { tip: "dilimEkmek", tohum: "#f2e3bb" } },
    ],
    ekstralar: [
      { id: "ekstra-hindi", ad: ad("Ekstra hindi", "Extra turkey"), fiyat: 50, en: 2, sira: 21, alerjen: [], sekil: { tip: "serit", sayi: 4, renk: "#e3a59a", en: 0.6, boy: 2.2 } },
      { id: "cheddar", ad: ad("Cheddar", "Cheddar"), fiyat: 30, en: 1, sira: 26, alerjen: ["sut"], sekil: { tip: "peynir" } },
      { id: "avokado", ad: ad("Avokado", "Avocado"), fiyat: 45, en: 1, sira: 44, alerjen: [], sekil: { tip: "dilimler", renk: "#b5cf5a", kabuk: "#4d6b1f", ic: "#d6e58c", sayi: 4, r: 0.3, yay: 0.65 } },
      { id: "yumurta", ad: ad("Haşlanmış yumurta", "Boiled egg"), fiyat: 30, en: 1, sira: 43, alerjen: ["yumurta"], sekil: { tip: "dilimler", renk: "#fafaf2", kabuk: "#fafaf2", ic: "#ffc22e", sayi: 4, r: 0.26, h: 0.07, yay: 0.65 } },
      { id: "tursu", ad: ad("Turşu", "Pickles"), fiyat: 15, en: 1, sira: 45, alerjen: ["sulfit"], sekil: { tip: "dilimler", sayi: 5, r: 0.22, h: 0.05, yay: 0.7, renk: "#7c9a35", kabuk: "#4f6b22", ic: "#a9c45a" } },
      { id: "jalapeno", ad: ad("Jalapeño", "Jalapeño"), fiyat: 20, en: 1, sira: 46, alerjen: [], sekil: { tip: "halkalar", sayi: 10, r: 0.14, k: 0.045, renkler: ["#3f8f2a"] } },
      { id: "roka", ad: ad("Roka", "Rocket"), fiyat: 15, en: 1, sira: 12, alerjen: [], sekil: { tip: "yaprak", renk: "#4f8f2c", renk2: "#5fa036" } },
    ],
    soslar: [
      { id: "mayonez", ad: ad("Mayonez", "Mayonnaise"), renk: "#f1e6c6", fiyat: 0, seviye: 2, sira: 11, alerjen: ["yumurta"] },
      { id: "hardal", ad: ad("Ballı hardal", "Honey mustard"), renk: "#d9a400", fiyat: 0, seviye: 0, sira: 47, alerjen: ["hardal"] },
      { id: "pesto", ad: ad("Pesto", "Pesto"), renk: "#4d7a2a", fiyat: 20, seviye: 0, sira: 48, alerjen: ["sut"] },
      { id: "ranch", ad: ad("Ranch", "Ranch"), renk: "#efeee4", fiyat: 15, seviye: 0, sira: 49, alerjen: ["sut", "yumurta"] },
    ],
    oneriler: [
      { ad: ad("Club", "Club"), ekle: ["ekstra-hindi", "yumurta", "cheddar"] },
      { ad: ad("Yeşil", "Green"), ekle: ["avokado", "roka"], soslar: { pesto: 2, mayonez: 0 } },
      { ad: ad("Acılı", "Spicy"), ekle: ["jalapeno", "tursu"], soslar: { hardal: 2 } },
    ],
  },

  doner: {
    id: "doner", sosR: 1.15, basiklik: 0.74, marka: "EL Digital Döner", urun: ad("Et Döner Dürüm", "Beef Döner Wrap"), taban: 260, aralik: 0.5,
    tema: { zemin1: "#140c08", zemin2: "#3a210f", vurgu: "#ff9f1c", vurgu2: "#e85d04", isik: "#ffe0b5" },
    katlar: [
      { id: "lavas", ad: ad("Lavaş", "Lavash"), sira: 0, alerjen: ["gluten"], sekil: { tip: "lavas" } },
      { id: "et", ad: ad("Yaprak döner eti", "Sliced döner meat"), sira: 10, alerjen: [], sekil: { tip: "donerEt" } },
      { id: "domates", ad: ad("Domates", "Tomato"), sira: 30, alerjen: [], sekil: { tip: "dilimler", renk: "#e2442f", kabuk: "#c8321f", ic: "#f2735e", sayi: 4, r: 0.32, yay: 0.65 } },
      { id: "sogan", ad: ad("Sumaklı soğan", "Sumac onion"), sira: 40, alerjen: [], sekil: { tip: "halkalar", sayi: 12, r: 0.22, k: 0.035, renkler: ["#d9b8d4", "#b98ab8"] } },
      { id: "marul", ad: ad("Marul", "Lettuce"), sira: 45, alerjen: [], sekil: { tip: "yaprak", r: 1.1 } },
    ],
    ekstralar: [
      { id: "ekstra-et", ad: ad("Ekstra et", "Extra meat"), fiyat: 110, en: 2, sira: 11, alerjen: [], sekil: { tip: "donerEt" } },
      { id: "kasar", ad: ad("Kaşar", "Kashar cheese"), fiyat: 30, en: 1, sira: 12, alerjen: ["sut"], sekil: { tip: "peynir", renk: "#f7d266" } },
      { id: "patates", ad: ad("Patates kızartması", "Fries"), fiyat: 25, en: 1, sira: 20, alerjen: [], sekil: { tip: "dagilim", parca: "kutu", sayi: 22, en: 0.1, h: 0.1, boy: 0.6, yayil: 0.9, renkler: ["#f2c14e", "#e8b23a"], dondur: false } },
      { id: "biber", ad: ad("Közlenmiş biber", "Roasted pepper"), fiyat: 20, en: 1, sira: 35, alerjen: [], sekil: { tip: "serit", sayi: 3, renk: "#b8321f", en: 0.25, boy: 1.6 } },
      { id: "tursu", ad: ad("Turşu", "Pickles"), fiyat: 10, en: 1, sira: 46, alerjen: ["sulfit"], sekil: { tip: "dilimler", sayi: 6, r: 0.2, h: 0.05, yay: 0.7, renk: "#7c9a35", kabuk: "#4f6b22", ic: "#a9c45a" } },
      { id: "jalapeno", ad: ad("Jalapeño", "Jalapeño"), fiyat: 20, en: 1, sira: 47, alerjen: [], sekil: { tip: "halkalar", sayi: 10, r: 0.13, k: 0.04, renkler: ["#3f8f2a"] } },
    ],
    soslar: [
      { id: "yogurt", ad: ad("Yoğurtlu sos", "Yoghurt sauce"), renk: "#f4f1e6", fiyat: 0, seviye: 2, sira: 48, alerjen: ["sut"] },
      { id: "aci", ad: ad("Acı sos", "Hot sauce"), renk: "#d4380d", fiyat: 0, seviye: 0, sira: 49 },
      { id: "mayonez", ad: ad("Mayonez", "Mayonnaise"), renk: "#f1e6c6", fiyat: 0, seviye: 0, sira: 50, alerjen: ["yumurta"] },
      { id: "ketcap", ad: ad("Ketçap", "Ketchup"), renk: "#b8231b", fiyat: 0, seviye: 0, sira: 51 },
      { id: "sarimsak", ad: ad("Sarımsaklı sos", "Garlic sauce"), renk: "#f3eedc", fiyat: 10, seviye: 0, sira: 52, alerjen: ["sut"] },
    ],
    oneriler: [
      { ad: ad("Kaşarlı Bol Et", "Cheesy Extra Meat"), ekle: ["ekstra-et", "kasar"] },
      { ad: ad("Patatesli", "With Fries"), ekle: ["patates"], soslar: { ketcap: 2, mayonez: 2 } },
      { ad: ad("Acılı", "Spicy"), ekle: ["jalapeno", "biber"], soslar: { aci: 4 } },
    ],
  },

  cigkofte: {
    id: "cigkofte", sosR: 1.1, basiklik: 0.74, marka: "EL Digital Çiğ Köfte", urun: ad("Çiğ Köfte Dürüm", "Çiğ Köfte Wrap"), taban: 140, aralik: 0.5,
    tema: { zemin1: "#120b0a", zemin2: "#3d1310", vurgu: "#ff4d3d", vurgu2: "#8fd14f", isik: "#ffdcd2" },
    katlar: [
      { id: "lavas", ad: ad("Lavaş", "Lavash"), sira: 0, alerjen: ["gluten"], sekil: { tip: "lavas" } },
      { id: "cigkofte", ad: ad("Etsiz çiğ köfte", "Meat-free çiğ köfte"), sira: 10, alerjen: ["gluten", "kereviz"], sekil: { tip: "dagilim", parca: "kapsul", sayi: 7, r: 0.16, boy: 0.55, yayil: 0.75, renkler: ["#8e2f20", "#7d281b"], p: 0.95 } },
      { id: "marul", ad: ad("Göbek marul", "Romaine"), sira: 20, alerjen: [], sekil: { tip: "yaprak", r: 1.15, renk: "#7cc04a", renk2: "#a5d86e" } },
      { id: "maydanoz", ad: ad("Maydanoz", "Parsley"), sira: 30, alerjen: [], sekil: { tip: "dagilim", parca: "yaprakcik", sayi: 40, r: 0.08, yayil: 1.0, renkler: ["#2f7d2a", "#3f9634"] } },
      { id: "nane", ad: ad("Taze nane", "Fresh mint"), sira: 32, alerjen: [], sekil: { tip: "dagilim", parca: "yaprakcik", sayi: 18, r: 0.11, yayil: 1.0, renkler: ["#4aa64a"] } },
      { id: "limon", ad: ad("Limon", "Lemon"), sira: 60, alerjen: [], sekil: { tip: "dilimler", renk: "#f7e05a", kabuk: "#e8c51f", ic: "#fbee9a", sayi: 2, r: 0.3, h: 0.06, yay: 0.5 } },
    ],
    ekstralar: [
      { id: "ekstra-cigkofte", ad: ad("Ekstra çiğ köfte", "Extra çiğ köfte"), fiyat: 40, en: 2, sira: 11, alerjen: ["gluten", "kereviz"], sekil: { tip: "dagilim", parca: "kapsul", sayi: 6, r: 0.16, boy: 0.55, yayil: 0.75, renkler: ["#8e2f20"], p: 0.95 } },
      { id: "roka", ad: ad("Roka", "Rocket"), fiyat: 10, en: 1, sira: 25, alerjen: [], sekil: { tip: "yaprak", r: 1.05, renk: "#4f8f2c", renk2: "#5fa036" } },
      { id: "tursu", ad: ad("Turşu", "Pickles"), fiyat: 10, en: 1, sira: 40, alerjen: ["sulfit"], sekil: { tip: "dilimler", sayi: 6, r: 0.2, h: 0.05, yay: 0.7, renk: "#7c9a35", kabuk: "#4f6b22", ic: "#a9c45a" } },
      { id: "misir", ad: ad("Mısır", "Sweetcorn"), fiyat: 10, en: 1, sira: 41, alerjen: [], sekil: { tip: "dagilim", parca: "kure", sayi: 50, r: 0.045, yayil: 1.0, renkler: ["#f5c518"] } },
      { id: "biber-tursu", ad: ad("Acı biber turşusu", "Pickled chillies"), fiyat: 10, en: 1, sira: 42, alerjen: ["sulfit"], sekil: { tip: "dagilim", parca: "kapsul", sayi: 6, r: 0.06, boy: 0.4, yayil: 0.9, renkler: ["#8aa83a"] } },
      { id: "nar", ad: ad("Nar taneleri", "Pomegranate seeds"), fiyat: 15, en: 1, sira: 55, alerjen: [], sekil: { tip: "dagilim", parca: "kure", sayi: 40, r: 0.05, yayil: 1.0, renkler: ["#c41e3a", "#a8132c"] } },
    ],
    soslar: [
      { id: "nar-eksisi", ad: ad("Nar ekşisi", "Pomegranate molasses"), renk: "#5a0f14", fiyat: 0, seviye: 2, sira: 50 },
      { id: "aci", ad: ad("Acı sos", "Hot sauce"), renk: "#d4380d", fiyat: 0, seviye: 0, sira: 51 },
      { id: "limon-sos", ad: ad("Limon sosu", "Lemon sauce"), renk: "#f3e27a", fiyat: 0, seviye: 0, sira: 52 },
      { id: "mayonez", ad: ad("Mayonez", "Mayonnaise"), renk: "#f1e6c6", fiyat: 5, seviye: 0, sira: 53, alerjen: ["yumurta"] },
      { id: "burger-sos", ad: ad("Burger sos", "Burger sauce"), renk: "#e9967a", fiyat: 10, seviye: 0, sira: 54, alerjen: ["yumurta", "hardal"] },
      { id: "afrika", ad: ad("Afrika ateşi", "African fire"), renk: "#b5300f", fiyat: 10, seviye: 0, sira: 55 },
    ],
    oneriler: [
      { ad: ad("Bol Acılı", "Extra Hot"), ekle: ["biber-tursu"], soslar: { aci: 4 } },
      { ad: ad("Narlı", "Pomegranate"), ekle: ["nar", "roka"], soslar: { "nar-eksisi": 3 } },
      { ad: ad("Doyurucu", "Hearty"), ekle: ["ekstra-cigkofte", "misir", "tursu"] },
    ],
  },

  // Tantunİstan (ilk gerçek müşteri, 6 Ara 2026). Fiyatlar dükkândaki basılı menüden (paket servis fiyatları farklı, kullanılmadı).
  // cesitler: müşteri önce çeşidi seçer (tavuk/et × lavaş/ekmek/yoğurtlu); her çeşidin kendi taban fiyatı, katları ve sosları var.
  // Panelde çeşit fiyatı menu.fiyat["__taban:<çeşit>"] olarak saklanır; sunucu da aynı yolla hesaplar.
  // "İçi 1,5" (1,5 porsiyon) seçeneği fiyatı netleşince ekstra olarak eklenecek.
  tantuni: (() => {
    const lavas = { id: "lavas", ad: ad("Lavaş", "Lavash"), sira: 0, sabit: true, alerjen: ["gluten"], sekil: { tip: "lavas" } };
    const ekmek = { id: "ekmek", ad: ad("Sandviç ekmeği", "Sandwich bread"), sira: 0, sabit: true, alerjen: ["gluten"], sekil: { tip: "dilimEkmek" } };
    const tavuk = { id: "tavuk", ad: ad("Tavuk tantuni", "Chicken tantuni"), sira: 10, sabit: true, alerjen: [], sekil: { tip: "donerEt", renk: "#c98a4b" } };
    const et = { id: "et", ad: ad("Et tantuni", "Beef tantuni"), sira: 10, sabit: true, alerjen: [], sekil: { tip: "donerEt" } };
    const domates = { id: "domates", ad: ad("Domates", "Tomato"), sira: 30, alerjen: [], sekil: { tip: "dilimler", renk: "#e2442f", kabuk: "#c8321f", ic: "#f2735e", sayi: 4, r: 0.3, yay: 0.65 } };
    const sogan = { id: "sogan", ad: ad("Sumaklı soğan", "Sumac onion"), sira: 40, alerjen: [], sekil: { tip: "halkalar", sayi: 12, r: 0.22, k: 0.035, renkler: ["#d9b8d4", "#b98ab8"] } };
    const maydanoz = { id: "maydanoz", ad: ad("Maydanoz", "Parsley"), sira: 45, alerjen: [], sekil: { tip: "dagilim", parca: "yaprakcik", sayi: 36, r: 0.08, yayil: 1.0, renkler: ["#2f7d2a", "#3f9634"] } };
    const aci = { id: "aci", ad: ad("Pul biber (acı)", "Chilli flakes (hot)"), renk: "#b5300f", fiyat: 0, seviye: 0, sira: 60 };
    const yogurt = { id: "yogurt", ad: ad("Yoğurt", "Yoghurt"), renk: "#f4f1e6", fiyat: 0, seviye: 2, sira: 50, alerjen: ["sut"] };
    const sos = { id: "tereyag-sos", ad: ad("Tereyağlı sos", "Butter sauce"), renk: "#c2410c", fiyat: 0, seviye: 2, sira: 55, alerjen: ["sut"] };
    const sarma = (taban, ic) => [taban, ic, domates, sogan, maydanoz]; // işletme (6 Ara): standart sumaklı soğan, maydanoz, domates; turşu içine girmez
    // 1,5 porsiyon (işletme, 6 Ara): fiyat tabanın 1,5 katı (200 -> 300). "İçi 1,5" her çeşitte; "1,5 porsiyon" (ekstra lavaşla) lavaş ve yoğurtluda, sandviç ekmekte yok.
    // oran: fiyat = çeşidin taban fiyatı × oran (panelde taban değişince kendiliğinden değişir). grup: aynı gruptan yalnız biri seçilir.
    const ic15 = (r, rs) => ({ id: "ic15", resim: rs, ad: ad("İçi 1,5 porsiyon", "1.5x filling"), oran: 0.5, grup: "porsiyon", en: 1, sira: 11, alerjen: [], sekil: { tip: "donerEt", renk: r } });
    const por15 = (r, rs) => ({ id: "por15", resim: rs, ad: ad("1,5 porsiyon (ekstra lavaş)", "1.5 portion (extra lavash)"), oran: 0.5, grup: "porsiyon", en: 1, sira: 12, alerjen: ["gluten"], sekil: { tip: "donerEt", renk: r } });
    const c = (id, tr, en, taban, katlar, soslar) => { const tv = id.startsWith("tavuk"), r = tv ? "#c98a4b" : undefined, rs = tv ? "tavuk" : "et"; return { id, urun: ad(tr, en), taban, katlar, soslar, ekstralar: id.endsWith("ekmek") ? [ic15(r, rs)] : [ic15(r, rs), por15(r, rs)] }; };
    const cesitler = [
      c("tavuk-lavas", "Tavuk Tantuni (Lavaş)", "Chicken Tantuni (Lavash)", 200, sarma(lavas, tavuk), [aci]),
      c("tavuk-ekmek", "Tavuk Tantuni (Sandviç Ekmek)", "Chicken Tantuni (Sandwich)", 220, sarma(ekmek, tavuk), [aci]),
      c("tavuk-yogurtlu", "Yoğurtlu Tavuk Tantuni", "Chicken Tantuni with Yoghurt", 300, sarma(lavas, tavuk), [yogurt, sos, aci]),
      c("et-lavas", "Et Tantuni (Lavaş)", "Beef Tantuni (Lavash)", 340, sarma(lavas, et), [aci]),
      c("et-ekmek", "Et Tantuni (Sandviç Ekmek)", "Beef Tantuni (Sandwich)", 350, sarma(ekmek, et), [aci]),
      c("et-yogurtlu", "Yoğurtlu Et Tantuni", "Beef Tantuni with Yoghurt", 450, sarma(lavas, et), [yogurt, sos, aci]),
    ];
    const ilk = cesitler[0];
    return {
      id: "tantuni", sosR: 1.15, basiklik: 0.74, marka: "Tantunİstan", sabitTL: true, masaSayi: 15, logo: "img/tantunistan/logo-koyu.png", urun: ilk.urun, taban: ilk.taban, aralik: 0.5,
      tema: { zemin1: "#0f0d0c", zemin2: "#3a1410", vurgu: "#ff6a1a", vurgu2: "#e0301e", isik: "#ffe0c8" },
      // varsayılan ek ürünler (dükkân menüsü, 6 Ara 2026). Panelde ilk değişiklikte işletmenin menüsüne kopyalanır; sonra panelden yönetilir.
      ekUrun: [
        ["icli-kofte", "İçli Köfte (Kızartma, Antep usulü)", "Fried içli köfte (Antep style)", 150, "yan", 1], ["kitel", "Kitel (Siirt usulü)", "Kitel (Siirt style)", 150, "yan", 0],
        ["diyet-icli-kofte", "Diyet İçli Köfte", "Light içli köfte", 150, "yan", 1], ["reyhanli-kitel", "Reyhanlı Kitel", "Kitel with basil", 150, "yan", 0],
        ["mercimek", "Mercimek Çorbası", "Lentil soup", 120, "yan", 1], ["kadayif", "Fıstıklı Kadayıf", "Kadayif with pistachio", 250, "tatli", 0],
        ["su", "Su", "Water", 25, "icecek", 1], ["ayran", "Ayran", "Ayran", 50, "icecek", 1],
        ["yayik-ayran", "Yayık Ayran", "Churned ayran", 60, "icecek", 1], ["acili-ayran", "Acılı Ayran", "Spicy ayran", 60, "icecek", 1],
        ["eksi-ayran", "Ekşi Ayran", "Sour ayran", 60, "icecek", 1], ["naneli-ayran", "Naneli Ayran", "Mint ayran", 60, "icecek", 0],
        ["kola", "Kola", "Cola", 80, "icecek", 1], ["gazoz", "Çamlıca Gazoz", "Çamlıca soda pop", 60, "icecek", 1],
        ["didi", "Didi", "Didi iced tea", 80, "icecek", 0], ["salgam-acili", "Şalgam (Acılı)", "Shalgam (spicy)", 60, "icecek", 1],
        ["salgam-acisiz", "Şalgam (Acısız)", "Shalgam (mild)", 60, "icecek", 1], ["limonata", "Limonata", "Lemonade", 80, "icecek", 0],
        ["soda-sade", "Soda (Sade)", "Mineral water", 40, "icecek", 1], ["soda-limonlu", "Soda (Limonlu)", "Lemon mineral water", 50, "icecek", 1],
      ].map(([id, tr, en, fiyat, kat, f]) => ({ id: "t-" + id, ad: ad(tr, en), fiyat, kat, foto: false, ...(f ? { gorsel: `img/tantunistan/ek/${id}.webp` } : {}) })),
      cesitler, katlar: ilk.katlar, soslar: ilk.soslar, ekstralar: ilk.ekstralar, oneriler: [],
    };
  })(),
  // Kafe / kahvehane (7 Ara 2026): cam bardak görünümü (motor/bardak.js). ÖRNEK fiyatlar; gerçek kafede panelden değişir.
  // Sıvılar bardağın içinde bant; müşteri oranı dokunup ayarlar (Az/Normal/Bol), kaydırıp çıkarır. Şuruplar dipte, köpük/krema/sos/toz üstte.
  kahve: (() => {
    const K = (id, tr, en, sira, pay, ek = {}) => ({ id, ad: ad(tr, en), sira, pay, sosGibi: true, seviye: 2, alerjen: [], ...ek });
    const esp = (pay = 1, sira = 20) => K("espresso", "Espresso", "Espresso", sira, pay);
    const sut = (pay = 2, sira = 30) => K("sut", "Süt", "Milk", sira, pay, { alerjen: ["sut"] });
    const latte = (pay = 2.4) => K("sutlu-kahve", "Sütlü kahve", "Coffee with milk", 30, pay, { alerjen: ["sut"] });
    const su = (pay = 2) => K("su", "Sıcak su", "Hot water", 30, pay, { resim: "cold-brew" });
    const soguksu = (pay = 2) => K("su", "Soğuk su", "Cold water", 30, pay, { resim: "cold-brew" });
    const cb = (pay = 3) => K("cold-brew", "Cold brew kahve", "Cold brew coffee", 20, pay);
    const mat = (pay = 2) => K("matcha", "Matcha", "Matcha", 25, pay, { alerjen: ["sut"] });
    const cik = (pay = 1, sira = 10) => K("cikolata", "Çikolata", "Chocolate", sira, pay, { alerjen: ["sut"] });
    const bcik = (pay = 1) => K("beyaz-cikolata", "Beyaz çikolata", "White chocolate", 10, pay, { alerjen: ["sut"] });
    const chai = (pay = 2.6) => K("chai", "Chai", "Chai", 25, pay, { alerjen: ["sut"] });
    const U = (id, tr, en, sira, oran, ek = {}) => ({ id, ad: ad(tr, en), sira, yer: "ust", boyOran: oran, alerjen: [], ...ek }); // üst kat (çıkarılabilir)
    const kopuk = (sira = 80) => U("sut-kopugu", "Süt köpüğü", "Milk foam", sira, 0.98, { bat: 0.45, alerjen: ["sut"] });
    const krema = () => U("krema", "Krema", "Whipped cream", 90, 0.72, { olcek: 1.08, bat: 0.12, alerjen: ["sut"] });
    const karsos = () => U("karamel-sos", "Karamel sos", "Caramel drizzle", 95, 0.75, { olcek: 1.05, bat: 0.3, alerjen: ["sut"] });
    const ciksos = () => U("cikolata-sos", "Çikolata sos", "Chocolate drizzle", 95, 0.7, { olcek: 1.05, bat: 0.3, alerjen: ["sut"] });
    const tarcin = () => U("tarcin", "Tarçın", "Cinnamon", 97, 1.2, { bat: 0.9 });
    const kakao = () => U("kakao", "Kakao", "Cocoa", 97, 1.24, { bat: 0.9 });
    const buz = () => ({ id: "buz", ad: ad("Buz", "Ice"), sira: 60, yer: "buz", alerjen: [] });
    const tek = (id, tr, en) => ({ id, ad: ad(tr, en), sira: 0, sabit: true, yer: "tek", alerjen: [] });
    // şuruplar (dipte ince bant; 0 = yok)
    const S = (id, tr, en, sv = 0, renk = "#c98a2b") => ({ id, ad: ad(tr, en), renk, fiyat: 15, seviye: sv, sira: 5 });
    const suruplar = (v = 0, k = 0, f = 0) => [S("vanilya-surup", "Vanilya şurubu", "Vanilla syrup", v, "#e8c46a"), S("karamel-surup", "Karamel şurubu", "Caramel syrup", k, "#c27a1e"), S("findik-surup", "Fındık şurubu", "Hazelnut syrup", f, "#9a5b2b")];
    const seker = () => [{ id: "seker", ad: ad("Şeker", "Sugar"), renk: "#ffffff", fiyat: 0, seviye: 0, sira: 5 }];
    // ekstralar (Starbucks tarzı tam liste; görseli olanlar bardakta görünür)
    const E = (id, tr, en, fiyat, ek = {}) => ({ id, ad: ad(tr, en), fiyat, en: 1, sira: 50, alerjen: [], ...ek });
    const boy = [E("buyuk", "Büyük boy", "Large", 0, { oran: 0.2, grup: "boy", sira: 1 }), E("cok-buyuk", "Çok büyük boy", "Extra large", 0, { oran: 0.35, grup: "boy", sira: 2 })];
    const sutTur = [E("yulaf", "Yulaf sütüyle", "With oat milk", 25, { resim: "yulaf-sutu", degistir: "sut" }), E("badem", "Badem sütüyle", "With almond milk", 25, { resim: "yulaf-sutu", degistir: "sut" }), E("soya", "Soya sütüyle", "With soy milk", 25, { resim: "sut", degistir: "sut", alerjen: ["soya"] }), E("laktozsuz", "Laktozsuz sütle", "Lactose-free milk", 15), E("yagsiz", "Yağsız sütle", "Skimmed milk", 0)];
    const ust = [
      E("ekstra-shot", "Ekstra shot", "Extra shot", 30, { resim: "espresso", en: 3, sira: 21, pay: 0.8 }),
      E("kafeinsiz", "Kafeinsiz", "Decaf", 0),
      E("e-kopuk", "Süt köpüğü", "Milk foam", 15, { resim: "sut-kopugu", yer: "ust", boyOran: 0.98, bat: 0.45, sira: 80, alerjen: ["sut"] }),
      E("soguk-kopuk", "Soğuk köpük", "Cold foam", 30, { resim: "sut-kopugu", yer: "ust", boyOran: 0.98, bat: 0.45, sira: 82, alerjen: ["sut"] }),
      E("e-krema", "Krema", "Whipped cream", 20, { resim: "krema", yer: "ust", boyOran: 0.72, olcek: 1.08, bat: 0.12, sira: 90, alerjen: ["sut"] }),
      E("e-karamel-sos", "Karamel sos", "Caramel drizzle", 15, { resim: "karamel-sos", yer: "ust", boyOran: 0.75, olcek: 1.05, bat: 0.3, sira: 95, alerjen: ["sut"] }),
      E("e-cikolata-sos", "Çikolata sos", "Chocolate drizzle", 15, { resim: "cikolata-sos", yer: "ust", boyOran: 0.7, olcek: 1.05, bat: 0.3, sira: 95, alerjen: ["sut"] }),
      E("e-tarcin", "Tarçın", "Cinnamon", 0, { resim: "tarcin", yer: "ust", boyOran: 1.2, bat: 0.9, sira: 97 }),
      E("e-kakao", "Kakao", "Cocoa", 0, { resim: "kakao", yer: "ust", boyOran: 1.24, bat: 0.9, sira: 97 }),
      E("e-matcha-tozu", "Matcha tozu", "Matcha powder", 10, { resim: "matcha-tozu", yer: "ust", boyOran: 1.3, bat: 0.9, sira: 97 }),
      E("e-buz", "Buz", "Ice", 0, { resim: "buz", yer: "buz", sira: 60 }),
    ];
    // kap seçimi (kupa3d.js çizer): müşteri içeceği hangi kapta istediğini seçer; fiyatı yok, siparişte ve panelde görünür
    const kapEk = [["cam", "Cam bardakta", "In a glass"], ["karton", "Karton bardakta", "In a paper cup"], ["fincan", "Fincanda", "In a cup"], ["kupa", "Kupada", "In a mug"]].map(([k, tr, en], i) => E("kap-" + k, tr, en, 0, { grup: "kap", kap: k, sira: i * 0.01 }));
    const tumEk = [...kapEk, ...boy, ...sutTur, ...ust];
    const c = (id, tr, en, taban, katlar, soslar = suruplar(), ekstralar = tumEk) => ({ id, urun: ad(tr, en), taban, katlar, soslar, ekstralar });
    const cesitler = [
      c("latte", "Latte", "Caffè Latte", 140, [latte(), kopuk()]),
      c("cappuccino", "Cappuccino", "Cappuccino", 140, [latte(1.6), kopuk(), kakao()]),
      c("flat-white", "Flat White", "Flat White", 150, [esp(1.2), latte(1.8)]),
      c("americano", "Americano", "Caffè Americano", 110, [su(), esp(1.2, 35)]),
      c("espresso", "Espresso", "Espresso", 90, [esp(1)], suruplar(), [...kapEk, ...ust]),
      c("karamel-macchiato", "Karamel Macchiato", "Caramel Macchiato", 165, [sut(2.2), esp(1, 40), karsos()], suruplar(2)),
      c("mocha", "Mocha", "Caffè Mocha", 160, [cik(), esp(1, 20), sut(1.6), krema()]),
      c("beyaz-mocha", "Beyaz Çikolatalı Mocha", "White Chocolate Mocha", 165, [bcik(), esp(1, 20), sut(1.6), krema()]),
      c("matcha-latte", "Matcha Latte", "Matcha Latte", 160, [mat(2.6), kopuk()]),
      c("chai-latte", "Chai Tea Latte", "Chai Tea Latte", 150, [chai(), kopuk(), tarcin()]),
      c("sicak-cikolata", "Sıcak Çikolata", "Hot Chocolate", 140, [cik(2.6), krema(), kakao()]),
      c("cold-brew", "Cold Brew", "Cold Brew", 150, [cb(), buz()]),
      c("buzlu-latte", "Buzlu Latte", "Iced Latte", 150, [sut(2.2), esp(1, 40), buz()]),
      c("buzlu-americano", "Buzlu Americano", "Iced Americano", 120, [soguksu(), esp(1.2, 35), buz()]),
      c("buzlu-karamel-macchiato", "Buzlu Karamel Macchiato", "Iced Caramel Macchiato", 175, [sut(2.2), esp(1, 40), buz(), karsos()], suruplar(2)),
      c("buzlu-matcha", "Buzlu Matcha Latte", "Iced Matcha Latte", 170, [sut(1.2), mat(1.8), buz()]),
      c("buzlu-mocha", "Buzlu Mocha", "Iced Mocha", 170, [cik(), esp(1, 20), sut(1.6), buz(), krema()]),
      // kahvehane
      c("turk-kahvesi", "Türk Kahvesi", "Turkish Coffee", 90, [tek("turk-kahvesi-fincan", "Türk kahvesi", "Turkish coffee")], seker(), [E("duble", "Duble", "Double", 0, { oran: 0.6, grup: "boy" }), E("sutlu", "Sütlü", "With milk", 10, { alerjen: ["sut"] }), E("lokum", "Lokum", "Turkish delight", 0)]),
      c("cay", "Çay", "Turkish Tea", 30, [tek("cay", "Çay", "Turkish tea")], seker(), [E("acik", "Açık demli", "Light brew", 0), E("koyu", "Koyu demli", "Strong brew", 0), E("limon", "Limonlu", "With lemon", 0)]),
    ];
    // varsayılan kap ve menü kategorisi (sicak / soguk / kahvehane)
    const VARS = { latte: "cam", cappuccino: "fincan", "flat-white": "fincan", americano: "kupa", espresso: "fincan", "karamel-macchiato": "cam", mocha: "kupa", "beyaz-mocha": "kupa", "matcha-latte": "cam", "chai-latte": "kupa", "sicak-cikolata": "kupa" };
    for (const c of cesitler) { c.kap = VARS[c.id] || (c.id.startsWith("buzlu") || c.id === "cold-brew" ? "cam" : null); c.kat = c.id === "turk-kahvesi" || c.id === "cay" ? "kahvehane" : c.id.startsWith("buzlu") || c.id === "cold-brew" ? "soguk" : "sicak"; if (c.id === "espresso") c.kucuk = true; }
    // arayüzdeki renk noktaları için şekil (görsel bardak.js'den gelir, şekil yalnız renk taşır)
    const RENK = { espresso: "#3b2314", sut: "#f3ead8", "sutlu-kahve": "#c9a27a", su: "#7a3a12", "cold-brew": "#6b2e10", matcha: "#7fae4a", cikolata: "#5a3420", "beyaz-cikolata": "#efe0c4", chai: "#c08a55", "sut-kopugu": "#f7f1e6", krema: "#fffaf0", "karamel-sos": "#c27a1e", "cikolata-sos": "#3b2116", tarcin: "#a0582c", kakao: "#4a2a1a", buz: "#d9eef5" };
    for (const c of cesitler) for (const x of [...c.katlar, ...c.ekstralar, ...c.soslar]) if (!x.sekil) x.sekil = { tip: "sos", renk: x.renk || RENK[x.resim || x.id] || "#b07a4a" };
    const ilk = cesitler[0];
    return {
      id: "kahve", gorunum: "kupa3d", marka: "EL Digital Kahve", urun: ilk.urun, taban: ilk.taban, aralik: 0.5,
      // 8 Ara 2026 sahip seçimi: A (krem) + C'nin sekme, kap seçici, sipariş düğmesi; 3'ün şeftali zemini; kartlar fotoğraf (Gemini), 3D seramik renkli
      tema: { acik: true, zemin1: "#F6EFE5", zemin2: "#EFE3D3", vurgu: "#4F7A5A", vurgu2: "#B5562E", isik: "#ffe6c8", arkaIsik: "#ffb26b" },
      kartFoto: true,
      kupaStil: { seramik: { kupa: "#c8643c", fincan: "#86a98f", turk: "#2f5d8a" }, tabak: { fincan: "#f3ece1" }, karton: "#fbf6ee", kilif: "#b5562e", sir: true },
      cesitler, katlar: ilk.katlar, soslar: ilk.soslar, ekstralar: ilk.ekstralar, oneriler: [],
    };
  })(),
};
