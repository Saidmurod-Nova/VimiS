type Example = [group: string, product: string, description: string, price: string];
const examples: Record<string, Example> = {
  Elektronika: ['Smartfonlar', 'Galaxy A55', '128 GB, qora, 1 yil kafolat', '4200000'],
  'Oziq-ovqat': ['Sut mahsulotlari', 'Tabiiy yogurt', 'Shakarsiz, 250 g', '12000'],
  Ichimliklar: ['Sharbatlar', 'Olma sharbati', '100% tabiiy, 1 litr', '16000'],
  'Kiyim-kechak': ['Ko‘ylaklar', 'Yozgi ko‘ylak', 'Paxta, M o‘lcham, oq', '180000'],
  Poyabzal: ['Krossovkalar', 'Yugurish krossovkasi', '42 o‘lcham, yengil taglik', '320000'],
  'Go‘zallik va parvarish': ['Yuz parvarishi', 'Namlantiruvchi krem', 'Quruq teri uchun, 50 ml', '85000'],
  'Uy va bog‘': ['Bog‘ asboblari', 'Bog‘ qaychisi', 'Po‘lat tig‘, 20 sm', '65000'],
  'Bolalar tovarlari': ['O‘yinchoqlar', 'Yog‘och kubiklar', '24 dona, 3 yoshdan', '99000'],
  'Sport va dam olish': ['To‘plar', 'Futbol to‘pi', '5-o‘lcham, sun’iy charm', '150000'],
  Avtomobil: ['Salon aksessuarlari', 'Avtomobil gilamchasi', 'Rezina, 4 dona', '210000'],
  Dorixona: ['Tibbiy jihozlar', 'Elektron termometr', 'Raqamli ekran, g‘ilofli', '55000'],
  'Maishiy texnika': ['Oshxona texnikasi', 'Elektr choynak', '1,7 litr, 1800 Vt', '240000'],
  Kitoblar: ['Badiiy adabiyot', 'O‘tkan kunlar', 'Abdulla Qodiriy, qattiq muqova', '58000'],
  Mebel: ['Stullar', 'Oshxona stuli', 'Yong‘oq yog‘ochi, yumshoq o‘rindiq', '480000'],
  'Qurilish mollari': ['Bo‘yoqlar', 'Devor bo‘yog‘i', 'Oq, ichki devorlar uchun, 5 kg', '145000'],
  'Gullar va ko‘chatlar': ['Guldastalar', 'Qizil atirgullar', '11 dona, sovg‘a o‘ramida', '220000'],
  Kanselyariya: ['Daftarlar', 'Katak daftar', '96 varaq, A5', '9000'],
  'Uy hayvonlari': ['Ozuqa', 'Mushuk ozuqasi', 'Tovuqli, 400 g', '38000'],
  'Zargarlik buyumlari': ['Uzuklar', 'Kumush uzuk', '925 proba, 17 o‘lcham', '250000'],
  'Sumka va aksessuarlar': ['Ryukzaklar', 'Shahar ryukzagi', '20 litr, suv o‘tkazmaydi', '195000'],
  'Musiqa asboblari': ['Torli asboblar', 'Akustik gitara', '6 torli, g‘ilof bilan', '950000'],
  'Uy tekstili': ['Sochiqlar', 'Hammom sochig‘i', 'Paxta, 70 × 140 sm', '75000'],
  'Idish-tovoqlar': ['Choy to‘plamlari', 'Chinni piyola', '6 dona, milliy naqshli', '90000'],
  'Yoritish jihozlari': ['Chiroqlar', 'Stol chirog‘i', 'LED, uch xil yorug‘lik rejimi', '125000'],
  Hunarmandchilik: ['Kulolchilik', 'Rishton lagani', 'Qo‘lda ishlangan, 32 sm', '160000'],
  'Sovg‘alar': ['Sovg‘a to‘plamlari', 'Bayram qutisi', 'Tabriknoma va shirinliklar bilan', '130000'],
  Qandolatchilik: ['Tortlar', 'Asalli tort', '1 kg, qaymoqli', '165000'],
  'Non va pishiriqlar': ['Nonlar', 'Samarqand noni', 'Tandirda pishgan, 600 g', '10000'],
  Dehqonchilik: ['Urug‘lar', 'Pomidor urug‘i', 'Ertapishar nav, 5 g', '15000'],
  'Sayohat anjomlari': ['Chodirlar', 'Ikki kishilik chodir', 'Suvga chidamli, 2 kg', '580000'],
  Velosipedlar: ['Tog‘ velosipedlari', 'Tog‘ velosipedi', '26 dyuym, 21 tezlik', '2200000'],
  'Tozalash vositalari': ['Kir yuvish', 'Kir yuvish geli', 'Rangli kiyimlar uchun, 2 litr', '69000'],
  Tikuvchilik: ['Matolar', 'Atlas mato', 'Eni 90 sm, narx 1 metr uchun', '45000'],
};
export function categoryExamples(name?: string | null) {
  const key = name?.trim().replace(/['’`ʻ]/g, '‘') || '';
  const [group, product, description, price] = Object.hasOwn(examples, key)
    ? examples[key]
    : [
        'Eng mashhurlar',
        key ? key + ' mahsuloti' : 'Mahsulot nomi',
        'Mahsulotning turi va asosiy xususiyatlari',
        '50000',
      ];
  return {
    group: 'Masalan, ' + group,
    product: 'Masalan, ' + product,
    description: 'Masalan, ' + description,
    price,
  };
}
