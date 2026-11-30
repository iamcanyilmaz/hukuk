// Notlarda geçmeyen ama son yılların ara sınavlarında sorulmuş konular.
// Uygulamada "Bonus" olarak ayrı işaretlenir.
export default {
  id: 5,
  title: 'Notlarda Yok, Sınavda Çıktı',
  short: 'Bonus: Çıkmış ekstra',
  bonus: true,
  topics: [
    {
      id: 'b-ek', title: 'Notlarda geçmeyen çıkmış kavramlar', hot: 5,
      notes: [
        'Bu bölümdekiler senin notlarında **yok** ama son yılların ara sınavlarında soruldu. Hızlıca bir göz at, yeter.',
        '**Tedvin (kodifikasyon)**: dağınık hukuk kurallarının, hukuk dallarına göre **sistemli biçimde derlenip** tek metinde toplanması. 2014, 2018 ve 2025 vizelerinde soruldu.',
        '**Muâmelât**: fıkhın (İslam hukuk bilimi) bölümlerinden; kişiler arası **alışveriş, sözleşme, aile** gibi ilişkileri düzenler. Diğer bölümler: **ibâdât** (ibadetler) ve **ukûbât** (cezalar).',
        '**Şerh**: kanun hükümlerini madde madde açıklayan bilimsel eser; **doktrinin** bir türüdür → hukukun **yardımcı** kaynağı.',
        '**Soyut norm denetimi (iptal davası)**: Cumhurbaşkanı, TBMM\'de en fazla üyeye sahip **iki siyasi parti grubu** veya TBMM üye tam sayısının **en az 1/5**\'i, kanunun yayımından itibaren **60 gün** içinde AYM\'de dava açabilir.',
        '**Somut norm denetimi (itiraz yolu)**: bir davaya bakan mahkeme, uygulayacağı kuralı Anayasa\'ya aykırı görürse AYM\'ye gönderir. AYM **5 ay** içinde karar verir.',
        '**Bireysel başvuru**: kamu gücü temel hakkı ihlal ettiyse, **olağan kanun yolları tüketildikten** sonra **30 gün** içinde AYM\'ye yapılır.',
        '**Anayasa değişikliği teklifi**: TBMM üye tam sayısının **en az 1/3**\'ü tarafından yazılı olarak yapılır (600 üye → 200 milletvekili).',
      ],
    },
  ],
  terms: [
    ['b-ek', 'Tedvin (kodifikasyon)', 'Dağınık hukuk kurallarının hukuk dallarına göre sistemli biçimde derlenmesi.', 1],
    ['b-ek', 'Muâmelât', 'Fıkhın kişiler arası ilişkileri (alışveriş, sözleşme, aile) düzenleyen bölümü. Diğerleri: ibâdât, ukûbât.', 1],
    ['b-ek', 'Şerh', 'Kanun hükümlerini madde madde açıklayan eser; doktrin türü, yardımcı kaynak.', 1],
    ['b-ek', 'Somut norm denetimi', 'Davaya bakan mahkemenin uygulayacağı kuralı AYM\'ye göndermesi (itiraz yolu); AYM 5 ayda karar verir.', 1],
    ['b-ek', 'Soyut norm denetimi', 'CB, iki büyük parti grubu veya TBMM üyelerinin 1/5\'inin yayımdan itibaren 60 gün içinde AYM\'de açtığı iptal davası.'],
    ['b-ek', 'Anayasa değişikliği teklifi', 'TBMM üye tam sayısının en az 1/3\'ü tarafından yazılı olarak yapılır.', 1],
  ],
  lists: [
    { topic: 'b-ek', title: 'Fıkhın bölümleri', items: ['İbâdât (ibadetler)', 'Muâmelât (kişiler arası ilişkiler)', 'Ukûbât (cezalar)'] },
    { topic: 'b-ek', title: 'Süreler (AYM)', items: ['Soyut norm: yayımdan itibaren 60 gün', 'Somut norm: AYM 5 ayda karar verir', 'Bireysel başvuru: 30 gün'] },
  ],
  compare: [],
  qs: [
    { t: 'b-ek', q: 'Dağınık hâldeki hukuk kurallarının hukuk dallarına göre sistemli biçimde derlenmesine ne ad verilir?', o: ['Tedvin', 'Tefsir', 'İçtihat', 'Şerh', 'İlga'], e: 'Tedvin = kodifikasyon. Notlarında yok ama 3 farklı vizede soruldu.', hot: 1 },
    { t: 'b-ek', q: 'Fıkhın kişiler arası alışveriş, sözleşme ve aile ilişkilerini düzenleyen bölümü hangisidir?', o: ['Muâmelât', 'İbâdât', 'Ukûbât', 'Kelam', 'İcmâ'], e: 'Fıkıh: ibâdât (ibadetler), muâmelât (kişiler arası ilişkiler), ukûbât (cezalar).', hot: 1 },
    { t: 'b-ek', q: 'Kanun hükümlerini madde madde açıklayan ve hukukun yardımcı kaynakları arasında yer alan bilimsel esere ne ad verilir?', o: ['Şerh', 'Kanun', 'Yönetmelik', 'Tüzük', 'Genelge'], e: 'Şerh doktrinin bir türüdür; doktrin yardımcı kaynaktır.', hot: 1 },
    { t: 'b-ek', q: 'Somut norm denetiminde Anayasa Mahkemesi kural olarak kaç ay içinde karar verir?', o: ['5 ay', '3 ay', '6 ay', '2 ay', '1 yıl'], e: 'İtiraz yoluyla gelen işlerde AYM 5 ay içinde karar verir.', hot: 1 },
    { t: 'b-ek', q: 'Anayasa değişikliği teklifi TBMM üye tam sayısının en az kaçta kaçı tarafından yazılı olarak yapılabilir?', o: ['1/3', '1/5', '2/3', '3/5', '1/2'], e: 'Anayasa m.175: üye tam sayısının en az üçte biri.', hot: 1 },
    { t: 'b-ek', q: 'Kanunlara karşı Anayasa Mahkemesinde iptal davası (soyut norm denetimi) yayımdan itibaren kaç gün içinde açılabilir?', o: ['60 gün', '30 gün', '45 gün', '90 gün', '15 gün'], e: 'Soyut norm denetiminde dava açma süresi yayımdan itibaren 60 gündür.' },
  ],
};
