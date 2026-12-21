// MADO · KONSEPT site verisi (resmi site değildir). İçerikler MADO'nun resmi menüsünden (mado.com.tr, MADO-CAFE-MENU PDF, 2025) alınmıştır.
// Menüde fiyat yok: sitede fiyat gösterilmez. Görseller: Gemini ile üretilen temsili görseller (menüdeki gibi "imaj fotoğrafı").
const SITE = {
  marka: "MADO", altyazi: "Maraş'ın dövme dondurması, kahvaltısı ve tatlıları",
  resim: "../motor/resim/mado/", foto: "../motor/resim/mado-foto/", fiyatli: false, konsept: "Konsept tasarım çalışmasıdır · MADO'nun resmi sitesi değildir · İçerikler resmi menüden alınmıştır, servis şekli şubeye göre değişebilir.",
  dairesel: "DÖVME DONDURMA · KAHVALTI · TATLI · MARAŞ · ",
  arka: { genis: "mado-bg-masa-genis", dik: "mado-bg-masa-dik" },
  sini: "mado-bos-sini",
};
// Dönen sinide gösterilecek tabaklar: [dosya, ad, kategori, içindekiler]
const TABAKLAR = [
  ["mado-serpme-kahvalti", "Serpme Kahvaltı", "İki kişilik kahvaltı", ["Sahanda tereyağlı yumurta", "Maraş peyniri", "Tam yağlı beyaz peynir", "Eski kaşar", "Otlu peynir", "Tulum peyniri", "Kuru kayısı", "İki Maraş çöreği", "Acuka", "Maraş peynirli su böreği", "Kıymalı avcı böreği", "Tatlı ve tuzlu mini pide", "Süt reçeli", "Pişi", "Maraş peynirli sucuk şiş", "Patates kızartması", "Sosis", "Zeytin", "Kiraz domates, salatalık, köy biberi", "Tahin & pekmez", "Meyve reçeli", "Petek bal, kaymak, tereyağı", "Sınırsız çay (iki kişilik)"]],
  ["mado-sini-kahvalti", "Sini Kahvaltı", "İki kişilik kahvaltı", ["Sahanda yumurta", "Maraş peyniri", "Beyaz peynir", "Tulum peyniri", "Kaşar", "Maraş çöreği", "Acuka", "Maraş peynirli su böreği", "Mini pide", "Sucuk şiş", "Bal ve kaymak", "Zeytin, domates, salatalık", "Sınırsız çay"]],
  ["mado-geleneksel-dondurma", "Geleneksel Dövme Dondurma", "Dövme dondurmalı lezzetler", ["Sade dövme dondurma (100 g)", "Süt reçeli", "1 dilim fıstıklı baklava", "Toz fıstık"]],
  ["mado-kunefe", "Künefe", "Sıcak tatlılar", ["Künefe", "Bir kat sade dondurma", "Küçük bardak ılık süt", "Sıcak şerbet veya süzme bal"]],
  ["mado-fistikli-tatli", "Fıstıklı Tatlı Tabağı", "Şerbetli tatlılar", ["Fıstıklı şöbiyet", "Fıstıklı tel kadayıf", "Fıstıklı dolama", "Fıstıklı baklava", "1 dilim sade kesme dondurma", "Toz fıstık"]],
  ["mado-etli-durum", "MADO Etli Dürüm", "Dürümler", ["Dürüm ekmeği", "Sotelenmiş dana bonfile dilimleri", "Mantar", "Yeşil ve kırmızı biber", "Soğan", "Akdeniz yeşilliği", "Patates kızartması", "Tatlı-acı sos"]],
  ["mado-menemen-sinisi", "Menemenli Kahvaltı Sinisi", "İki kişilik kahvaltı", ["Sahanda menemen", "Maraş peyniri", "Ceviz", "Kuru kayısı", "Petek bal, kaymak", "Zeytin", "Maraş peynirli su böreği", "Kiraz domates, salatalık, maydanoz", "Patates kızartması", "Mevsim meyveleri", "Sınırsız çay (iki kişilik)"]],
  ["mado-tatli-sinisi", "Dondurmalı Tatlı Sinisi", "Şerbetli tatlılar", ["Fıstıklı şöbiyet (2 dilim)", "Bal börek (2 dilim)", "Cevizli baklava (2 dilim)", "Cevizli ev baklavası (2 dilim)", "Sade dondurma", "Muz dilimleri", "Bal", "Ilık süt", "Toz ceviz ve fıstık"]],
];
// Sinini kur: menüdeki "Kahvaltı ekstraları" [dosya, ad, not]
const MALZEMELER = [
  ["mado-m-yumurta", "Haşlanmış yumurta"], ["mado-m-kavurma", "Sahanda kavurma"],
  ["mado-m-peynir", "Peynir tabağı"], ["mado-m-zeytin", "Siyah & yeşil zeytin"], ["mado-m-domates-salatalik", "Söğüş tabağı"], ["mado-m-acuka", "Acuka"],
  ["mado-m-tereyagi", "Tereyağı"], ["mado-m-bal-kaymak", "Petek bal & kaymak"], ["mado-m-tahin-pekmez", "Tahin & pekmez"], ["mado-m-sut-receli", "Süt reçeli"], ["mado-m-recel", "Meyve reçeli"],
  ["mado-m-sucuk-sis", "Maraş peynirli sucuk şiş", "1 adet"], ["mado-m-su-boregi", "Maraş peynirli su böreği", "1 dilim"], ["mado-m-avci-boregi", "Kıymalı avcı böreği", "1 adet"],
  ["mado-m-rulo-borek", "Peynirli rulo börek", "5 adet"], ["mado-m-mini-pide", "Tatlı & tuzlu mini pide", "4 adet"], ["mado-m-gozleme", "Mini gözleme", "4 adet"],
  ["mado-m-pisi", "Pişi", "2 adet"], ["mado-m-pancake", "Pancake", "2 adet"], ["mado-m-patates", "Küçük patates kızartması"],
];
// Kat kat dondurma (menü: 1-4 kat; çeşitler menüden)
const DONDURMA = { enFazla: 4, cesit: [["mado-d-sade", "Sade (salepli)", "#f6f1e4"], ["mado-d-fistik", "Fıstıklı", "#b9c98a"], ["mado-d-cikolata", "Bitter çikolatalı", "#4a2a1c"], ["mado-d-karadut", "Karadutlu", "#5b1f3f"], ["mado-d-hindistancevizi", "Hindistan cevizi sütlü", "#f3ede0"]] };
// Menü defteri sayfaları: [başlık, [[ad, içerik]...]]
const DEFTER = [
  ["Dövme Dondurmalı Lezzetler", [["Havuç Dilimi Arası Dövme Dondurma", "Fıstıklı havuç dilimi arasında sade dövme dondurma (100 g) ve toz fıstık."], ["Fıstıklı Tel Kadayıflı Dövme Dondurma", "Fıstıklı tel kadayıf üzerine sade dövme dondurma (100 g), toz fıstık."], ["Soslu Dövme Dondurma", "Sade dövme dondurma, toz fıstık; süt reçeli, balkabağı veya frambuaz sosu."], ["Geleneksel Dövme Dondurma", "Sade dövme dondurma, süt reçeli, 1 dilim fıstıklı baklava, toz fıstık."]]],
  ["Sıcak Tatlılar", [["Künefe", "Bir kat sade dondurma, küçük bardak ılık süt, sıcak şerbet veya süzme bal."], ["Bal Börek", "Bir kat sade dondurma, süzme bal, ılık süt ve toz fıstık."], ["Atıştırmalık Künefe", "Bir kat sade dondurma, ılık süt, toz fıstık, şerbet veya bal."]]],
  ["Sütlü Tatlılar", [["Fırın Sütlaç", "Yanında pirinç fındık."], ["Tavuk Göğsü", "Toz tarçın ile."], ["Kazandibi", "Muz dilimleri, toz fıstık ve pirinç fındık."], ["Supangle", "Toz fıstık ile."], ["Keşkül", "Yanında pirinç fındık."], ["Trileçe", "Karamel soslu."]]],
  ["Şerbetli Tatlılar", [["Fıstıklı Baklava", ""], ["Fıstıklı Şöbiyet", "Toz fıstık ile."], ["Fıstıklı Burma Kadayıf", ""], ["Fıstıklı Maraş Sarma", ""], ["Karışık Tatlı Tabağı", "Fıstıklı dolama, fıstıklı baklava, cevizli baklava, cevizli ev baklavası, 1 dilim kesme dondurma."]]],
  ["Kahvaltılar", [["Sini Kahvaltı", "Yumurta, Maraş peyniri, beyaz peynir, tulum, kaşar, Maraş çöreği, acuka, su böreği, mini pide, sucuk şiş, bal ve kaymak; sınırsız çay."], ["Kavurmalı Kahvaltı Sinisi", "Kavurmalı yumurta, peynirler, süt reçeli, acuka, ceviz, bal, kaymak, Maraş çöreği; sınırsız çay."], ["Pideli Kahvaltı Sinisi", "Peynirler, kuru kayısı, reçel, acuka, ceviz, bal; seçeceğiniz kapalı pide; sınırsız çay."], ["Geç Kahvaltı", "Sade omlet, sosis, patates, peynirler, su böreği, şiş börek, pişi, pancake ve gözleme; sınırsız çay."]]],
  ["Atıştırmalık & Dürüm", [["Çıtır Parmak Tavuk", "Patates kızartması ve yoğurtlu dip sos."], ["Yöresel Atıştırmalıklar", "Sömelek köfte, iki kıymalı içli köfte, lavaş, yoğurt, biberli yağ."], ["Tahin Soslu Falafel", "Lavaş, tahin, yoğurtlu & tahinli sos, mevsim yeşilliği."], ["MADO Tavuk Dürüm", "Sotelenmiş tavuk, mantar, biber, soğan; yeşillik, patates, tatlı-acı sos."], ["Yoğurtlu Tantuni Dürüm", "Akdeniz yeşilliği, maydanoz, biber, patates, yoğurt, tereyağlı domates sos."]]],
];
const GALERI = [["mado-g-dovme", "Dövme", "Uzun kürekle, bakır kazanda"], ["mado-g-maras", "Maraş", "Dağlar ve fıstık bahçeleri"], ["mado-g-kahvalti-masasi", "Sofra", "Kalabalık kahvaltı"], ["mado-g-vitrin", "Vitrin", "Kesme dondurma ve tatlılar"], ["mado-g-cay", "Çay", "Sınırsız, ince belli bardakta"]];
const AKAN = ["DÖVME DONDURMA", "KÜNEFE", "SİNİ KAHVALTI", "FISTIKLI BAKLAVA", "SALEP", "TÜRK KAHVESİ"];
const ICECEK = [["mado-salep", "Salep", "Toz tarçın ile"], ["mado-turk-kahvesi", "Türk Kahvesi", "Yanında lokum"], ["mado-tavuk-gogsu", "Tavuk Göğsü", "Toz tarçın ile"], ["mado-kazandibi", "Kazandibi", "Muz, fıstık, pirinç fındık"], ["mado-havuc-dilimi", "Havuç Dilimi Arası", "Dövme dondurmalı"], ["mado-tavuk-durum", "MADO Tavuk Dürüm", "Patates ve tatlı-acı sos"]];
const SON = { baslik: "Sana en yakın MADO", yazi: "Şube listesi ve çalışma saatleri MADO'nun resmi sitesinde.", dugme: "Şubeleri gör", link: "https://mado.com.tr/" };
