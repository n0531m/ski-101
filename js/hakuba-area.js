/* ================= 08B: KUMA FAMILY NEIGHBORHOOD MAP (Google Maps Platform) ================= */
import { setOptions, importLibrary } from '@googlemaps/js-api-loader';

const KUMA_HOME = {
  lat: 36.681306,
  lng: 137.850209,
  url: 'https://maps.app.goo.gl/FoLkZTRyeWKKe42T8',
  nameJa: 'KUMA（宿泊拠点）',
  nameEn: 'KUMA (Base Stay)',
  areaJa: 'みそら野・平川沿い（北城828-102）',
  areaEn: 'Misorano · Hirakawa River (Hokujo 828-102)',
  descJa: '白馬みそら野の静かな森と平川沿いに佇む拠点。徒歩5分圏内にコンビニ・ラーメン・人気カフェ2軒があり、Hakuba47・エコーランド・大型スーパー・温泉へも車で2〜6分と、小学生連れファミリーの動きやすさ抜群です。',
  descEn: 'Peaceful base stay along the Hirakawa River in Misorano. A 7-Eleven, ramen shop, and two cozy cafes sit within a 4–6 min walk, while Hakuba47, Echoland, The Big supermarket, and day-use onsen are just a 2–6 min drive.'
};

const HAKUBA47_REF = {
  id: 'ref-hakuba47',
  lat: 36.684998,
  lng: 137.828432,
  nameJa: 'Hakuba47 ベース',
  nameEn: 'Hakuba47 Base',
  areaJa: '神城24196-47（車で約5分）',
  areaEn: 'Kamishiro 24196-47 (~5 min drive)'
};

const KUMA_CATEGORIES = [
  { id: 'all',    icon: '🗺', labelJa: 'すべて',           labelEn: 'All',           color: '#142436', soft: '#EEF3F9' },
  { id: 'rental', icon: '🎿', labelJa: 'スキーレンタル',   labelEn: 'Ski Rentals',   color: '#4F46E5', soft: '#EEF2FF' },
  { id: 'dining', icon: '🍽', labelJa: '飲食店・カフェ',   labelEn: 'Dining & Cafes', color: '#EA580C', soft: '#FFF3EC' },
  { id: 'shop',   icon: '🏪', labelJa: 'コンビニ・買出し', labelEn: 'Shops & Marts', color: '#0284C7', soft: '#EBF7FF' },
  { id: 'onsen',  icon: '♨',  labelJa: '温泉',             labelEn: 'Onsen',         color: '#0D9488', soft: '#EBFAF8' },
  { id: 'hot',    icon: '✨', labelJa: '話題・お出かけ',   labelEn: 'Trending & Fun', color: '#E11D48', soft: '#FFF0F3' },
  { id: 'hidden', icon: '🌿', labelJa: '隠れ家・穴場',     labelEn: 'Hidden Gems',   color: '#158056', soft: '#EAF6F0' },
  { id: 'pet',    icon: '🐾', labelJa: 'ペットホテル',     labelEn: 'Pet Hotels',    color: '#B45309', soft: '#FEF3C7' }
];

const KUMA_SCENARIOS = [
  { id: 'none',     icon: '✨', labelJa: 'すべて表示',             labelEn: 'Show All' },
  { id: 'walk',     icon: '🚶', labelJa: 'KUMAから徒歩圏 (500m)', labelEn: 'Walkable from KUMA (500m)' },
  { id: 'trending', icon: '🔥', labelJa: '話題・2025–26注目',     labelEn: 'Trending 2025–26' },
  { id: 'restday',  icon: '❄',  labelJa: '吹雪・スキー休養日',     labelEn: 'Storm / Rest Day' },
  { id: 'takeout',  icon: '🥡', labelJa: 'テイクアウト◎',         labelEn: 'Takeout Friendly' }
];

const KUMA_POIS = [
  /* ---- SHOP: Convenience & Groceries ---- */
  {
    id: 'seven-misorano',
    cat: 'shop',
    lat: 36.683156, lng: 137.851898,
    distKm: 0.3, walkMin: 5, driveMin: 1,
    walkable: true, trending: false, restday: false, takeout: true,
    nameJa: 'セブン-イレブン 白馬みそら野店',
    nameEn: '7-Eleven Hakuba Misorano',
    areaJa: 'みそら野', areaEn: 'Misorano',
    badgeJa: '最寄りコンビニ', badgeEn: 'Nearest Konbini',
    hoursJa: '24時間営業（年中無休）', hoursEn: 'Open 24h',
    familyTipJa: 'KUMAから歩いて約5分！出発前のおにぎり・カイロ・飲み物や、夜のおやつ補充に毎日頼れる最短スポット。',
    familyTipEn: 'Just a ~5 min walk from KUMA—go-to stop for morning onigiri, hand warmers, drinks, and late-night snacks.',
    mapQuery: 'セブン-イレブン 白馬みそら野店 長野県白馬村'
  },
  {
    id: 'the-big-hakuba',
    cat: 'shop',
    lat: 36.686499, lng: 137.856590,
    distKm: 1.0, walkMin: 15, driveMin: 2,
    walkable: false, trending: false, restday: false, takeout: true,
    nameJa: 'ザ・ビッグ 白馬店（イオン系大型スーパー）',
    nameEn: 'The Big Hakuba (Supermarket)',
    areaJa: '国道148号沿い', areaEn: 'Route 148',
    badgeJa: 'ファミリー買出し鉄板', badgeEn: 'Main Grocery',
    hoursJa: '9:00〜22:00（目安）', hoursEn: '9:00–22:00 (approx.)',
    familyTipJa: '白馬最大のディスカウントスーパー。KUMA滞在中の朝食パン・牛乳・フルーツ・鍋食材・お惣菜・子ども用お菓子をまとめて調達できます。',
    familyTipEn: 'Largest budget supermarket in Hakuba—ideal for stocking chalet breakfasts, fruit, hot-pot ingredients, snacks, and drinks.',
    mapQuery: 'ザ・ビッグ白馬店 長野県白馬村北城1007'
  },
  {
    id: 'lawson-kamishiro',
    cat: 'shop',
    lat: 36.675599, lng: 137.851961,
    distKm: 0.8, walkMin: 12, driveMin: 2,
    walkable: false, trending: false, restday: false, takeout: true,
    nameJa: 'ローソン 白馬神城店',
    nameEn: 'Lawson Hakuba Kamishiro',
    areaJa: '国道148号・神城', areaEn: 'Route 148 · Kamishiro',
    badgeJa: '五竜・47帰り道', badgeEn: 'On Way to Goryu/47',
    hoursJa: '24時間営業', hoursEn: 'Open 24h',
    familyTipJa: '白馬五竜方面から国道148号で戻る途中に寄りやすいコンビニ。からあげクンやスイーツ補給に。',
    familyTipEn: 'Easy pit stop along Route 148 heading to or from Hakuba Goryu / 47.',
    mapQuery: 'ローソン 白馬神城店 長野県白馬村'
  },
  {
    id: 'lawson-happo',
    cat: 'shop',
    lat: 36.700845, lng: 137.846802,
    distKm: 2.8, walkMin: 40, driveMin: 6,
    walkable: false, trending: false, restday: false, takeout: true,
    nameJa: 'ローソン 信州白馬八方店',
    nameEn: 'Lawson Shinshu Hakuba Happo',
    areaJa: '八方エリア', areaEn: 'Happo Area',
    badgeJa: '八方の湯すぐ近く', badgeEn: 'Near Happo Onsen',
    hoursJa: '24時間営業', hoursEn: 'Open 24h',
    familyTipJa: '「八方の湯」や八方バスターミナルのすぐ隣。温泉上がりの牛乳・アイス調達にぴったり。',
    familyTipEn: 'Steps from Happo-no-Yu onsen and Happo Bus Terminal—great for post-onsen drinks and ice cream.',
    mapQuery: 'ローソン 信州白馬八方店 長野県白馬村'
  },

  /* ---- DINING: Family-friendly Dining & Cafes ---- */
  {
    id: 'hakuzo-ramen',
    cat: 'dining',
    lat: 36.682641, lng: 137.851922,
    distKm: 0.3, walkMin: 4, driveMin: 1,
    walkable: true, trending: false, restday: false, takeout: false,
    nameJa: '白蔵製麺 ハクゾウ（ラーメン）',
    nameEn: 'Hakuzo Seimen (Ramen)',
    areaJa: 'みそら野入口', areaEn: 'Misorano Entrance',
    badgeJa: '徒歩4分・子連れ歓迎', badgeEn: '4 min Walk · Kids OK',
    hoursJa: '昼・夜営業（季節変動あり）', hoursEn: 'Lunch & Dinner (seasonal)',
    familyTipJa: 'KUMAから徒歩わずか約4分！スキー後に車で出直さずに温かい本格ラーメンを食べられるのが小学生ファミリーには最高に助かります。',
    familyTipEn: 'Just a 4 min walk from KUMA! Warm, rich ramen after skiing without needing to drive back out in the snow.',
    mapQuery: '白蔵製麺 ハクゾウ 白馬村'
  },
  {
    id: 'sounds-like-cafe',
    cat: 'dining',
    lat: 36.690873, lng: 137.841617,
    distKm: 1.7, walkMin: 24, driveMin: 4,
    walkable: false, trending: false, restday: false, takeout: true,
    nameJa: 'Sounds Like Cafe（サウンズライクカフェ）',
    nameEn: 'Sounds Like Cafe',
    areaJa: 'エコーランド', areaEn: 'Echoland',
    badgeJa: '絶品バーガー＆珈琲', badgeEn: 'Famous Burgers',
    hoursJa: '8:30〜16:00（定休日は要確認）', hoursEn: '8:30–16:00 (check days)',
    familyTipJa: 'エコーランド大通りの大人気カフェ（評価4.6）。自家製バンズのジューシーなハンバーガーやケーキは小学生も大満足。親は店内自家焙煎コーヒーで一息。',
    familyTipEn: 'Beloved Echoland cafe (4.6★) known for huge homemade-bun burgers, cakes kids love, and house-roasted Australian-style coffee.',
    mapQuery: 'Sounds Like Cafe 白馬村北城3020-504'
  },
  {
    id: 'penguin-cafe',
    cat: 'dining',
    lat: 36.691254, lng: 137.843400,
    distKm: 1.6, walkMin: 23, driveMin: 3,
    walkable: false, trending: false, restday: false, takeout: true,
    nameJa: 'ペンギンカフェ 白馬（Penguin Cafe）',
    nameEn: 'Penguin Cafe Hakuba',
    areaJa: 'エコーランド', areaEn: 'Echoland',
    badgeJa: '子連れ歓迎・朝昼夜', badgeEn: 'Kid-Friendly Diner',
    hoursJa: '11:30〜15:30 / 17:30〜20:30（水木定休目安）', hoursEn: '11:30–15:30 / 17:30–20:30',
    familyTipJa: 'エコーランドで子連れ歓迎を掲げる安心カフェ。手ごねビーフ100%ハンバーガーやサンドイッチが人気で、小学生が食べやすいメニュー豊富。',
    familyTipEn: 'Welcoming Echoland family cafe with 100% hand-formed beef burgers, hearty sandwiches, and kid-friendly options.',
    mapQuery: 'ペンギンカフェ 白馬村北城3020-961'
  },
  {
    id: 'nagomitei-soba',
    cat: 'dining',
    lat: 36.697485, lng: 137.846228,
    distKm: 2.4, walkMin: 34, driveMin: 5,
    walkable: false, trending: false, restday: false, takeout: false,
    nameJa: '手打蕎麦 和味亭（なごみてい）',
    nameEn: 'Teuchi Soba Nagomi-tei',
    areaJa: '八方エリア', areaEn: 'Happo Area',
    badgeJa: '信州手打ち二八蕎麦', badgeEn: 'Shinshu Soba',
    hoursJa: '11:00〜15:00（ランチ中心）', hoursEn: '11:00–15:00 (Lunch)',
    familyTipJa: '白馬産含む信州産石臼挽きそば粉の喉越しよい二八蕎麦。サクサク天ぷらと合わせて、スキー休養日の和食ランチにぴったり。',
    familyTipEn: 'Fresh stone-milled Shinshu soba noodles with crisp tempura—a classic local lunch spot near Happo.',
    mapQuery: '手打蕎麦 和味亭 白馬村北城3140'
  },
  {
    id: 'fujiya-shokudo',
    cat: 'dining',
    lat: 36.696173, lng: 137.863368,
    distKm: 2.6, walkMin: 37, driveMin: 6,
    walkable: false, trending: false, restday: false, takeout: false,
    nameJa: '藤屋食堂（白馬駅前・老舗食堂）',
    nameEn: 'Fujiya Shokudo (Classic Diner)',
    areaJa: '白馬駅前', areaEn: 'Hakuba Station',
    badgeJa: '和洋中なんでも揃う', badgeEn: 'Wide Family Menu',
    hoursJa: '日中〜夕方中心（白馬駅徒歩30秒）', hoursEn: 'Daytime–Early Evening',
    familyTipJa: '90年続く広い老舗食堂。蕎麦・ラーメン・カレー・定食まで揃うので「子どもはカレー、大人は蕎麦」と好みが分かれても揉めない頼れる一軒。',
    familyTipEn: 'Spacious 90-year-old diner steps from Hakuba Station serving soba, ramen, curry, and set meals—easy when everyone wants something different.',
    mapQuery: '藤屋食堂 白馬駅前 長野県白馬村'
  },

  /* ---- ONSEN: Family-Friendly Day-Use Hot Springs ---- */
  {
    id: 'happo-no-yu',
    cat: 'onsen',
    lat: 36.700753, lng: 137.845908,
    distKm: 2.8, walkMin: 40, driveMin: 6,
    walkable: false, trending: false, restday: true, takeout: false,
    nameJa: '白馬八方温泉 八方の湯',
    nameEn: 'Hakuba Happo Onsen — Happo-no-Yu',
    areaJa: '八方エリア', areaEn: 'Happo Area',
    badgeJa: 'ファミリー一番人気', badgeEn: 'Best for Families',
    hoursJa: '10:00〜21:00（最終受付20:30目安）', hoursEn: '10:00–21:00 (last entry 20:30)',
    familyTipJa: '白馬八方温泉で最大・新しく清潔な日帰り温泉。内湯・露天とも広く、休憩スペースもゆったりしていて小学生連れでも落ち着いて入れます。',
    familyTipEn: 'Largest, cleanest modern day-use onsen in Happo with spacious indoor/outdoor baths and lounge—easiest choice with elementary kids.',
    mapQuery: '白馬八方温泉 八方の湯 長野県白馬村北城5701-2'
  },
  {
    id: 'mimizuku-no-yu',
    cat: 'onsen',
    lat: 36.697129, lng: 137.855593,
    distKm: 2.3, walkMin: 33, driveMin: 5,
    walkable: false, trending: false, restday: false, takeout: false,
    nameJa: '白馬八方温泉 みみずくの湯',
    nameEn: 'Mimizuku-no-Yu Onsen',
    areaJa: '八方口・Snow Peak隣', areaEn: 'Next to Snow Peak',
    badgeJa: '白馬三山ビュー露天', badgeEn: 'Alps View Bath',
    hoursJa: '10:00〜21:00（最終受付20:30目安）', hoursEn: '10:00–21:00',
    familyTipJa: '露天風呂から白馬三山を一望できる定番名湯。お湯はつるつるの美肌の湯。すぐ隣の Snow Peak で雪遊び＆カフェのあとに立ち寄る動線が最高！',
    familyTipEn: 'Iconic outdoor bath facing the Hakuba Sanzan peaks with silky alkaline water. Right next to Snow Peak Land Station.',
    mapQuery: '白馬八方温泉 みみずくの湯 長野県白馬村北城5480-1'
  },
  {
    id: 'ryujin-no-yu',
    cat: 'onsen',
    lat: 36.662929, lng: 137.836666,
    distKm: 3.0, walkMin: 43, driveMin: 7,
    walkable: false, trending: false, restday: true, takeout: false,
    nameJa: '白馬姫川温泉 竜神の湯（五竜エスカルプラザB1F）',
    nameEn: 'Ryujin-no-Yu Onsen (Goryu Escal Plaza)',
    areaJa: '白馬五竜ベース', areaEn: 'Hakuba Goryu Base',
    badgeJa: '室内キッズ＆スキー直結', badgeEn: 'Slopeside + Kids Zone',
    hoursJa: '冬期 12:00〜22:00（受付21:30）※こども450円', hoursEn: 'Winter 12:00–22:00 (Kids ¥450)',
    familyTipJa: 'Hakuba47と繋がる五竜エスカルプラザ地下の温泉！滑走後そのまま入浴でき、館内に室内キッズエリア（ウッドランド）やフードコートも完備。',
    familyTipEn: 'Inside Goryu Escal Plaza (linked to Hakuba47): jump straight into the hot spring after skiing, plus an indoor kids play zone and food court.',
    mapQuery: '白馬五竜 エスカルプラザ 竜神の湯'
  },
  {
    id: 'tenjin-no-yu',
    cat: 'onsen',
    lat: 36.690561, lng: 137.866559,
    distKm: 2.3, walkMin: 33, driveMin: 5,
    walkable: false, trending: false, restday: false, takeout: false,
    nameJa: '白馬姫川温泉 天神の湯（白馬ハイランドホテル）',
    nameEn: 'Tenjin-no-Yu (Hakuba Highland Hotel)',
    areaJa: '蕨平（高台）', areaEn: 'Warabidaira Hill',
    badgeJa: '絶景パノラマ露天', badgeEn: 'Panoramic Ridge View',
    hoursJa: '日帰り 11:00〜18:00〜20:00（季節変動あり）', hoursEn: 'Day-use ~11:00–18:00/20:00',
    familyTipJa: '少し高台にあるため白馬連峰のパノラマが圧巻！晴れた日の夕方、赤く染まる雪山を眺めながら温まる体験は子どもにも忘れられない思い出に。',
    familyTipEn: 'Perched on a scenic rise overlooking the entire Northern Alps—unforgettable sunset snow-peak views from the open-air bath.',
    mapQuery: '白馬ハイランドホテル 天神の湯 長野県白馬村北城21582'
  },
  {
    id: 'kurashita-no-yu',
    cat: 'onsen',
    lat: 36.709181, lng: 137.848733,
    distKm: 4.0, walkMin: 57, driveMin: 9,
    walkable: false, trending: false, restday: false, takeout: false,
    nameJa: '白馬塩の道温泉 倉下の湯',
    nameEn: 'Kurashita-no-Yu (Iron-Rich Onsen)',
    areaJa: '倉下・松川沿い', areaEn: 'Kurashita · Matsukawa',
    badgeJa: '茶褐色のにごり湯', badgeEn: 'Mineral Brown Bath',
    hoursJa: '平日 12:00〜20:00 / 土日 10:00〜20:00（受付19:30）', hoursEn: 'Wkday 12:00–20:00 / Wkend 10:00–20:00',
    familyTipJa: '鉄分・塩分たっぷりの茶褐色「にごり湯」が特徴の檜露天風呂！体の芯からポカポカになり、八方温泉とは違ったお湯の違いを子どもと楽しめます。',
    familyTipEn: 'Distinctive mineral-rich amber hot spring in a cedar open-air bath—warms chilled legs deeply with sweeping mountain views.',
    mapQuery: '白馬塩の道温泉 倉下の湯 長野県白馬村北城9549-8'
  },

  /* ---- HOT: Trending 2025-26 & Elementary Family Spots ---- */
  {
    id: 'snowpeak-hakuba',
    cat: 'hot',
    lat: 36.697523, lng: 137.856354,
    distKm: 2.4, walkMin: 34, driveMin: 5,
    walkable: false, trending: true, restday: true, takeout: true,
    nameJa: 'Snow Peak LAND STATION HAKUBA（雪峰食堂・スタバ）',
    nameEn: 'Snow Peak LAND STATION HAKUBA',
    areaJa: '白馬駅〜八方間', areaEn: 'Central Hakuba',
    badgeJa: '話題・雪遊び＆グルメ', badgeEn: 'Trending · Family Hub',
    hoursJa: 'スタバ 7:00〜19:00 / ショップ 11:00〜19:00 / 雪峰食堂 11:30〜19:00', hoursEn: 'Starbucks 7–19 / Store 11–19 / Diner 11:30–19',
    familyTipJa: '隈研吾氏設計の圧巻の木造空間！併設スタバ、広い雪原での雪遊びに加え、話題の「雪峰食堂」では長野県唯一の「食堂ミサの味噌ラーメン」や和定食も楽しめます。',
    familyTipEn: 'Kengo Kuma wooden architecture, Starbucks, a wide open snowfield for kids to play, plus Seppou Diner serving famous Misa miso ramen and local set meals.',
    mapQuery: 'Snow Peak LAND STATION HAKUBA 長野県白馬村北城5497'
  },
  {
    id: 'and-deli-iwatake',
    cat: 'hot',
    lat: 36.716193, lng: 137.861679,
    distKm: 5.1, walkMin: 73, driveMin: 11,
    walkable: false, trending: true, restday: true, takeout: true,
    nameJa: '&Deli（アンドデリ／B&D HAKUBA IWATAKE）',
    nameEn: '&Deli (Chef Tetsuo Ota · New 2026)',
    areaJa: '岩岳・切久保', areaEn: 'Iwatake Area',
    badgeJa: '2026年1月OPEN話題店', badgeEn: 'New 2026 · Buzz',
    hoursJa: '15:00〜21:00（L.O.20:30・季節変動あり）', hoursEn: '15:00–21:00 (seasonal)',
    familyTipJa: '2026年1月開業の超注目スポット！白馬出身・軽井沢「LA CASA DI Tetsuo Ota」太田哲雄シェフ監修の本格ピッツァ＆ロティサリーチキン。子連れ歓迎＆テイクアウトでKUMAディナーにも最高！',
    familyTipEn: 'Opened Jan 2026! Produced by famed Hakuba-born Chef Tetsuo Ota—wood-fired pizza & rotisserie chicken. Family-friendly dine-in or takeout back to KUMA.',
    mapQuery: 'B&D HAKUBA IWATAKE &Deli 長野県白馬村北城12130-2'
  },
  {
    id: 'iwatake-whitepark',
    cat: 'hot',
    lat: 36.716450, lng: 137.859700,
    distKm: 5.1, walkMin: 73, driveMin: 11,
    walkable: false, trending: true, restday: true, takeout: false,
    nameJa: '白馬岩岳マウンテンリゾート（MOUNTAIN HARBOR / WHITE PARK）',
    nameEn: 'Hakuba Iwatake (Mountain Harbor & White Park)',
    areaJa: '岩岳ゴンドラ山麓駅', areaEn: 'Iwatake Gondola Base',
    badgeJa: '絶景テラス＆雪遊び', badgeEn: 'Viral Terrace & Snow Park',
    hoursJa: 'ゴンドラ 8:00〜16:00 / カフェ 9:00〜15:30目安', hoursEn: 'Gondola 8:00–16:00 / Cafe 9:00–15:30',
    familyTipJa: 'スキー板なしでも観光チケットでゴンドラ乗車OK！標高1,289mの絶景テラス「HAKUBA MOUNTAIN HARBOR」＆THE CITY BAKERY、かまくらや雪遊びの「IWATAKE WHITE PARK」で小学生が大興奮。',
    familyTipEn: 'Ride the gondola even without skis! Visit the iconic 1,289m cliff terrace + THE CITY BAKERY and play in snow domes at IWATAKE WHITE PARK.',
    mapQuery: '白馬岩岳マウンテンリゾート ゴンドラ山麓駅 長野県白馬村北城12056'
  },
  {
    id: 'hakuba-jump-stadium',
    cat: 'hot',
    lat: 36.695369, lng: 137.835603,
    distKm: 2.6, walkMin: 37, driveMin: 6,
    walkable: false, trending: false, restday: true, takeout: false,
    nameJa: '白馬ジャンプ競技場（1998長野五輪会場）',
    nameEn: 'Hakuba Ski Jumping Stadium (1998 Olympics)',
    areaJa: '八方エリア', areaEn: 'Happo Area',
    badgeJa: '小学生大興奮・五輪体験', badgeEn: 'Kids Must-See',
    hoursJa: '冬期リフト 9:00〜15:10上り最終（小中学生440円）', hoursEn: 'Winter Lift 9:00–15:10 (Kids ¥440)',
    familyTipJa: 'リフト＋展望エレベーターで地上138mのラージヒル・スタート地点へ！選手と同じ目線で見下ろす急斜面の迫力は小学生に強烈なインパクト。五輪記念ギャラリーも必見。',
    familyTipEn: 'Ride the lift & elevator up to the 138m Olympic Large Hill start gate! Kids are blown away by the real ski-jumper view plus the 1998 Olympic museum.',
    mapQuery: '白馬ジャンプ競技場 長野県白馬村北城3609'
  },
  {
    id: 'glass-studio-gaku',
    cat: 'hot',
    lat: 36.694809, lng: 137.847541,
    distKm: 2.0, walkMin: 28, driveMin: 4,
    walkable: false, trending: false, restday: true, takeout: false,
    nameJa: '白馬ガラス工房 GAKU（吹きガラス体験）',
    nameEn: 'Hakuba Glass Studio GAKU',
    areaJa: '瑞穂（エコーランド北）', areaEn: 'Mizuho (North of Echoland)',
    badgeJa: '吹雪の日の体験スポット', badgeEn: 'Indoor Craft Activity',
    hoursJa: '9:00〜17:00目安（体験は事前予約推奨）', hoursEn: '9:00–17:00 (booking advised)',
    familyTipJa: '評価4.8の人気工房！吹雪の日やスキー休養日に、小学生でも安全に吹きガラスやとんぼ玉作りに挑戦でき、旅の最高のお土産になります。',
    familyTipEn: '4.8★ glass studio where elementary kids can try glassblowing or bead-making—an awesome indoor backup on snowy storm days.',
    mapQuery: '白馬ガラス工房GAKU 長野県白馬村北城3020-52'
  },
  {
    id: 'tnf-gravity',
    cat: 'hot',
    lat: 36.694174, lng: 137.863740,
    distKm: 2.4, walkMin: 34, driveMin: 5,
    walkable: false, trending: false, restday: true, takeout: true,
    nameJa: 'THE NORTH FACE GRAVITY HAKUBA（Cafe greens）',
    nameEn: 'THE NORTH FACE GRAVITY HAKUBA',
    areaJa: '白馬駅徒歩4分', areaEn: 'Near Hakuba Station',
    badgeJa: 'キッズ冬ギア＆2F絶景カフェ', badgeEn: 'Kids Gear & View Cafe',
    hoursJa: '冬期 12:00〜20:00/21:00目安', hoursEn: 'Winter ~12:00–20:00/21:00',
    familyTipJa: '白馬限定アイテムやキッズの防寒ギア・手袋の買い足しにも便利。2階「Cafe greens」は北アルプスを一望でき、本を読みながらゆったり休憩できます。',
    familyTipEn: 'Flagship outdoor store with kids winter gear and Hakuba exclusives, plus an upstairs cafe overlooking the Northern Alps.',
    mapQuery: 'THE NORTH FACE GRAVITY HAKUBA 長野県白馬村北城5930-1'
  },

  /* ---- HIDDEN: Cozy Hideaways & Local Gems ---- */
  {
    id: 'coccola-j',
    cat: 'hidden',
    lat: 36.683687, lng: 137.850732,
    distKm: 0.3, walkMin: 5, driveMin: 1,
    walkable: true, trending: false, restday: false, takeout: true,
    nameJa: 'Coccola J（コッコラJ / カフェ＆ギャラリー）',
    nameEn: 'Coccola J (Forest Cafe & Gallery)',
    areaJa: 'みそら野（KUMA同区画）', areaEn: 'Misorano (Same Block)',
    badgeJa: '徒歩5分・森の隠れ家', badgeEn: '5 min Walk · Hideaway',
    hoursJa: '11:30〜17:00（月・木定休目安）', hoursEn: '11:30–17:00 (Closed Mon/Thu)',
    familyTipJa: 'KUMAと同じみそら野828番地の森の中に佇む木の温もりあふれる小さなカフェ（評価4.7）。注文後に淹れる珈琲とふわとろフレンチシフォンが人気、子連れ歓迎＆テイクアウト可。',
    familyTipEn: 'Tucked in the same Misorano 828 forest block as KUMA (4.7★). Beloved for hand-dripped coffee, fluffy French chiffon cake, and warm kid-friendly hospitality.',
    mapQuery: 'Coccola J 白馬村北城828-309'
  },
  {
    id: 'sweet-shot',
    cat: 'hidden',
    lat: 36.678666, lng: 137.851355,
    distKm: 0.4, walkMin: 6, driveMin: 1,
    walkable: true, trending: false, restday: false, takeout: true,
    nameJa: 'Sweet Shot（無添加手作りケーキ）',
    nameEn: 'Sweet Shot (Homemade Cakes)',
    areaJa: '平川南・徒歩圏', areaEn: 'South of Hirakawa',
    badgeJa: '徒歩6分・ご褒美スイーツ', badgeEn: '6 min Walk · Cakes',
    hoursJa: '12:30〜18:30（月・火定休目安）', hoursEn: '12:30–18:30 (Closed Mon/Tue)',
    familyTipJa: 'KUMAから平川を渡ってすぐの穴場ケーキカフェ！無添加の手作りケーキをテイクアウトして、スキーを頑張った小学生へのご褒美ティータイムに。',
    familyTipEn: 'Cozy neighborhood patisserie just across the Hirakawa River—pick up additive-free homemade cakes as a post-ski treat for the kids.',
    mapQuery: 'Sweet Shot 白馬村神城24196-36'
  },
  {
    id: 'meteor-dining',
    cat: 'hidden',
    lat: 36.689388, lng: 137.843313,
    distKm: 1.4, walkMin: 20, driveMin: 3,
    walkable: false, trending: false, restday: false, takeout: false,
    nameJa: '案山子の隠れ家（Meteor Dining）',
    nameEn: 'Kakashi no Kakurega (Meteor Dining)',
    areaJa: 'みそら野・エコーランド裏', areaEn: 'Misorano Forest',
    badgeJa: '評価4.9・冬の創作うどん', badgeEn: '4.9★ · Winter Udon',
    hoursJa: '冬期ディナー 17:30〜21:00（水曜定休目安）', hoursEn: 'Winter Dinner 17:30–21:00 (Closed Wed)',
    familyTipJa: 'エコーランドから森へ一本入った名隠れ家（評価4.9）！冬は信州豚を10時間煮込んだ優しい出汁の創作うどん＋野菜天ぷら。子どもも食べやすく夕食の超穴場。',
    familyTipEn: '4.9★ forest hideaway just off Echoland. In winter, serves comforting 10-hour Shinshu pork-and-veggie broth udon with tempura—a hidden dinner gem kids love.',
    mapQuery: '案山子の隠れ家 白馬村北城みそら野2937-730'
  },
  {
    id: 'ouchi-cafe-hogaraka',
    cat: 'hidden',
    lat: 36.688549, lng: 137.834540,
    distKm: 2.1, walkMin: 29, driveMin: 4,
    walkable: false, trending: false, restday: false, takeout: true,
    nameJa: 'おうちカフェ ほがらか',
    nameEn: 'Ouchi Cafe Hogaraka',
    areaJa: 'みそら野別荘地', areaEn: 'Misorano Woods',
    badgeJa: '評価4.8・森のバーガー＆シュー', badgeEn: '4.8★ · Forest Burgers',
    hoursJa: '11:00〜15:00 / 18:00〜21:00目安（要確認）', hoursEn: '11:00–15:00 / 18:00–21:00',
    familyTipJa: 'みそら野の森奥にある小さな名店（評価4.8）。サクサク自家製バンズのバーガーと、注文後にクリームを詰める2層シュークリームが小学生に大ヒット！テイクアウトOK。',
    familyTipEn: '4.8★ cottage hideaway deep in Misorano woods—famous for handmade-bun burgers and freshly filled cream puffs (takeout available).',
    mapQuery: 'おうちカフェ ほがらか 白馬村北城2937-359'
  },
  {
    id: 'koubo-nikki',
    cat: 'hidden',
    lat: 36.692664, lng: 137.847896,
    distKm: 1.6, walkMin: 23, driveMin: 4,
    walkable: false, trending: false, restday: false, takeout: true,
    nameJa: '白馬の酵母パン koubo-nikki',
    nameEn: 'koubo-nikki (Natural Yeast Bakery)',
    areaJa: 'エコーランド北東', areaEn: 'NE Echoland',
    badgeJa: '翌朝パンの穴場', badgeEn: 'Artisan Bakery',
    hoursJa: '9:30〜16:00（売切終了・水曜定休目安）', hoursEn: '9:30–16:00 (until sold out, Closed Wed)',
    familyTipJa: '白馬の季節の野菜・果物・花から起こした天然酵母のハードパン＆焼き菓子。テイクアウト専門なので、午後に買って翌朝 KUMA で焼いて食べるのが最高！',
    familyTipEn: 'Tiny craft bakery fermenting wild yeast from local Hakuba fruits & veggies—grab loaves for an unforgettable chalet breakfast at KUMA.',
    mapQuery: '白馬の酵母パン koubo-nikki 白馬村北城3020-142'
  },
  {
    id: 'city-coffee-hakuba',
    cat: 'hidden',
    lat: 36.714113, lng: 137.869252,
    distKm: 5.2, walkMin: 74, driveMin: 11,
    walkable: false, trending: true, restday: true, takeout: true,
    nameJa: 'CITY COFFEE HAKUBA（旅籠丸八 弐番館）',
    nameEn: 'CITY COFFEE HAKUBA (Kominka Cafe)',
    areaJa: '岩岳・新田エリア', areaEn: 'Iwatake · Shinden',
    badgeJa: '2025年OPEN・古民家隠れ家', badgeEn: 'New 2025 · Kominka',
    hoursJa: '9:00〜17:00（季節により7:00〜21:00）', hoursEn: '9:00–17:00 (seasonal extended)',
    familyTipJa: '2025年春に古民家リゾート内へ進出した世田谷発の人気店（10席だけの隠れ家）。おむすび・味噌汁・季節の和菓子＆珈琲で、岩岳帰りにほっと一息。',
    familyTipEn: 'Opened spring 2025 inside a historic kominka lodge (just 10 seats). Serves warm rice balls, miso soup, seasonal Japanese sweets, and craft coffee.',
    mapQuery: 'City Coffee Hakuba 長野県白馬村北城10833'
  },

  /* ---- PET: Nearby Pet Hotels & Daycare ---- */
  {
    id: 'minamiya-animal-clinic',
    cat: 'pet',
    lat: 36.695140, lng: 137.846043,
    distKm: 2.0, walkMin: 28, driveMin: 4,
    walkable: false, trending: false, restday: false, takeout: false,
    nameJa: '白馬 みなみや動物病院（日中一時預かり＆動物病院）',
    nameEn: 'Minamiya Animal Clinic Hakuba (Daycare & Vet)',
    areaJa: '瑞穂（エコーランド北）', areaEn: 'Mizuho (North of Echoland)',
    badgeJa: '最寄り・動物病院併設', badgeEn: 'Nearest · Vet-Backed',
    hoursJa: '一時預かり 9:00〜19:00目安（10:00〜16:00 5,000円〜・要初診＆予約／水・金休診目安）', hoursEn: 'Daycare ~9:00–19:00 (10:00–16:00 ¥5,000, first visit & booking req., Closed Wed/Fri)',
    familyTipJa: '2025年4月開院の白馬村唯一の動物病院（評価4.5★）。スキー中の日中一時預かりに対応し、大型犬もゆったり預けられます（要初診＆事前予約）。獣医師・愛玩動物看護士が見守るため、雪山滞在中の体調チェックや急病時にも最寄りで安心です。',
    familyTipEn: 'Hakuba’s only veterinary clinic (opened Apr 2025, 4.5★). Offers daytime pet sitting while you ski (spacious cages incl. large dogs; first vet check & advance booking required), plus peace of mind if your pet needs medical care.',
    mapQuery: '白馬 みなみや動物病院 長野県白馬村北城3020-26'
  },
  {
    id: 'doghouse-82s',
    cat: 'pet',
    lat: 36.699673, lng: 137.863190,
    distKm: 2.9, walkMin: 41, driveMin: 6,
    walkable: false, trending: false, restday: false, takeout: false,
    nameJa: 'ドッグハウス 82\'s（バーニーズ）',
    nameEn: 'Dog House 82\'s (Hakuba Dog Hotel)',
    areaJa: '白馬駅北側（北城7078）', areaEn: 'North of Hakuba Station',
    badgeJa: '白馬村内・宿泊＆一時預かり', badgeEn: 'In Hakuba · Boarding & Day',
    hoursJa: '要事前予約（電話 090-8925-8282）', hoursEn: 'Advance reservation required (Tel: 090-8925-8282)',
    familyTipJa: '白馬商工会登録の村内ドッグホテル。犬の宿泊預かり・日中のみの一時預かりに対応し、時期によっては白馬・小谷エリアでのペットシッター相談も可能です。白馬村内で宿泊対応できる貴重な施設のため、冬期は早めの連絡がおすすめです。',
    familyTipEn: 'Registered local Hakuba dog hotel offering overnight boarding and daytime drop-off (plus seasonal pet-sitting in Hakuba/Otari). One of the very few overnight options right inside Hakuba Village—book ahead in winter.',
    mapQuery: 'ドッグハウス82s 長野県白馬村北城7078-7'
  },
  {
    id: 'doghouse-pawpaw',
    cat: 'pet',
    lat: 36.775469, lng: 137.887537,
    distKm: 14.5, walkMin: 180, driveMin: 22,
    walkable: false, trending: false, restday: false, takeout: false,
    nameJa: 'ドッグハウス PAWPAW（ホテルグリーンプラザ白馬）',
    nameEn: 'Dog House PAWPAW (Hakuba Cortina)',
    areaJa: '小谷・白馬コルチナ隣', areaEn: 'Otari · Hakuba Cortina',
    badgeJa: '日中ケージフリー・冬期営業', badgeEn: 'Cage-Free Day · Winter',
    hoursJa: '8:30〜17:30（冬期 12月中旬〜3月末・金土＆年末年始宿泊可・要予約）', hoursEn: '8:30–17:30 (Winter mid-Dec–Mar; Fri/Sat & New Year stays; booking req.)',
    familyTipJa: 'ホテルグリーンプラザ白馬（コルチナスキー場）隣のペットホテル。日中はスタッフ見守りのケージフリーでのびのび過ごせ、夜は個別ケージで休息。小・中・大型犬対応（1年以内の混合＆狂犬病ワクチン証明書持参・要事前予約）。',
    familyTipEn: 'Slopeside pet hotel next to Hotel Green Plaza Hakuba (Cortina). Cage-free supervised play during the day and private cages at night for small to large dogs. Bring current combo & rabies vaccine certificates.',
    mapQuery: 'ホテルグリーンプラザ白馬 ドッグハウスPAWPAW 長野県小谷村千国乙12860-1'
  },
  {
    id: 'lovely-whine',
    cat: 'pet',
    lat: 36.519958, lng: 137.852325,
    distKm: 21.0, walkMin: 260, driveMin: 26,
    walkable: false, trending: false, restday: false, takeout: false,
    nameJa: 'ペットトリミング＆ホテル ラブリーワイン',
    nameEn: 'Pet Hotel & Trimming Lovely Wine (Omachi)',
    areaJa: '大町市（国道148号・白馬アクセス線上）', areaEn: 'Omachi (Along Route 148)',
    badgeJa: '早朝8時相談可・犬専用', badgeEn: '8am Drop-Off · Dogs',
    hoursJa: '9:00〜16:30（預かり早朝8:00〜相談可・水曜＆12/30〜1/3休・完全予約制）', hoursEn: '9:00–16:30 (8:00 drop-off by request; Closed Wed & Dec 30–Jan 3; booking req.)',
    familyTipJa: '安曇野IC方面から白馬へ向かう国道148号沿いの犬専用ホテル＆一時預かり（小・中・大型犬OK、朝夕散歩付き）。白馬村内が満室時の有力候補で、早朝8時から預けてゲレンデへ向かう相談も可能です（5種以上混合＋狂犬病ワクチン必須）。',
    familyTipEn: 'Dogs-only boarding & daycare along Route 148 between Azumino IC and Hakuba (small–large dogs, morning/evening walks). Great backup when Hakuba is booked; 8:00 AM drop-off available by request.',
    mapQuery: 'ペットトリミング＆ホテル ラブリーワイン 長野県大町市俵町1860-3'
  },
  {
    id: 'pet-salon-gina',
    cat: 'pet',
    lat: 36.510098, lng: 137.839096,
    distKm: 22.0, walkMin: 270, driveMin: 27,
    walkable: false, trending: false, restday: false, takeout: false,
    nameJa: 'ペットサロン ジーナ（Gina）',
    nameEn: 'Pet Salon Gina (Omachi)',
    areaJa: '大町市北原町', areaEn: 'Omachi (Kitahara)',
    badgeJa: 'ペットタクシー併設・評価4.5★', badgeEn: 'Pet Taxi · 4.5★',
    hoursJa: '9:00〜17:00（日・月・祝定休・要予約）', hoursEn: '9:00–17:00 (Closed Sun/Mon/Holidays; booking req.)',
    familyTipJa: '大町市観光協会掲載のペットホテル・一時預かり・トリミングサロン（評価4.5★）。大町市唯一のペットタクシーも運行しており移動相談もしやすいのが魅力。火〜土曜の滞在時のバックアップ先として頼れます。',
    familyTipEn: '4.5★ boarding, daycare, and grooming salon listed by the Omachi Tourism Association—also operates Omachi’s only pet taxi. Reliable Tue–Sat backup near Hakuba.',
    mapQuery: 'ペットサロンジーナ 長野県大町市大町5040-11'
  },
  {
    id: 'petshop-chime',
    cat: 'pet',
    lat: 36.489307, lng: 137.844666,
    distKm: 24.5, walkMin: 300, driveMin: 30,
    walkable: false, trending: false, restday: false, takeout: false,
    nameJa: 'Petshop チャイム（ペットショップチャイム）',
    nameEn: 'Petshop Chime (Dogs & Cats · 24h Care)',
    areaJa: '大町市常盤', areaEn: 'Omachi (Tokiwa)',
    badgeJa: '評価4.9★・犬猫OK＆24h見守り', badgeEn: '4.9★ · Dogs & Cats 24h',
    hoursJa: '10:00〜19:00（火曜定休・時間外相談可・LINE事前予約制）', hoursEn: '10:00–19:00 (Closed Tue; after-hours by request; advance LINE booking)',
    familyTipJa: '1996年創業・評価4.9★の老舗ペットホテル。自宅兼店舗で夜間も24時間見守り＆朝夕散歩付き、さらに猫ちゃんの宿泊にも対応する貴重な存在！安曇野IC〜白馬間の行き帰りに預けやすい立地です（1年以内のワクチン証明書必須）。',
    familyTipEn: 'Established 1996 (4.9★) family-run pet hotel with 24-hour live-in overnight care, daily walks, and rare cat boarding alongside dogs. Convenient along the Azumino IC–Hakuba route (vaccine certificate required).',
    mapQuery: 'ペットショップチャイム 長野県大町市常盤6918-20'
  },

  /* ---- RENTAL: Ski & Snowboard Rental Shops ---- */
  {
    id: 'woody-misorano',
    cat: 'rental',
    lat: 36.683969, lng: 137.847488,
    distKm: 0.4, walkMin: 5, driveMin: 1,
    walkable: true, trending: true, restday: false, takeout: false,
    nameJa: 'ウッディレンタル みそら野店（Woody Rentals）',
    nameEn: 'Woody Rentals Misorano (Nearest · 4.9★)',
    areaJa: 'みそら野（ホテルカルチャード目の前）', areaEn: 'Misorano (Front of Hotel Cultured)',
    badgeJa: '徒歩5分・25-26新店舗・キッズ小物無料', badgeEn: '5m Walk · New · Free Kids Gear',
    hoursJa: '7:00〜18:00（更衣室・駐車場・荷物預かりあり）', hoursEn: '7:00–18:00 (Changing room, parking & luggage storage)',
    familyTipJa: 'KUMAと同じみそら野828番地に25-26シーズン新オープン（評価4.9★）！徒歩約5分＆朝7時開店で出発前にサッと借りられ、キッズは小物類が無料付属・ウェアは80cm〜対応。八方・八方ゴンドラ・栂池店での途中交換や別店舗返却もOKです。',
    familyTipEn: 'Opened for the 25-26 season right in Misorano (~5 min walk from KUMA, 4.9★)! Opens at 7:00 AM with free kid accessories and outerwear from 80cm+. Supports mid-trip gear swaps and drop-off at other Woody branches (Happo/Tsugaike).',
    mapQuery: 'ウッディレンタルみそら野店 長野県白馬村北城828-110'
  },
  {
    id: 'spicy-echoland',
    cat: 'rental',
    lat: 36.692159, lng: 137.845047,
    distKm: 1.3, walkMin: 18, driveMin: 3,
    walkable: false, trending: false, restday: false, takeout: false,
    nameJa: 'スパイシー レンタルサービス エコーランド店（SPICY）',
    nameEn: 'SPICY Rentals Echoland',
    areaJa: 'エコーランド通り（北城3020-118）', areaEn: 'Echoland Main Street',
    badgeJa: '老舗・白馬5店舗で相互交換＆返却OK', badgeEn: '5 Branches · Swap & Return Anywhere',
    hoursJa: '8:00〜17:00（WEB予約＆当日ウォークイン対応）', hoursEn: '8:00–17:00 (Online booking & walk-ins welcome)',
    familyTipJa: '1984年創業の白馬定番レンタルショップ。エコーランド中心にありKUMAから車3分。エコーランド・和田野・八方ラウンジ・岩岳・栂池の直営5店舗どこでも無料でギア交換や返却ができるので、日替わりでゲレンデを回るファミリーに最適です。',
    familyTipEn: 'Trusted Hakuba rental icon since 1984, just a 3 min drive in Echoland. Freely swap or return gear across all 5 SPICY locations (Echoland, Wadano, Happo Lounge, Iwatake, Tsugaike) as your family explores different resorts.',
    mapQuery: 'スパイシーレンタルサービス エコーランド店 長野県白馬村北城3020-118'
  },
  {
    id: 'hakuba47-rental',
    cat: 'rental',
    lat: 36.685150, lng: 137.828750,
    distKm: 2.0, walkMin: 30, driveMin: 5,
    walkable: false, trending: false, restday: false, takeout: false,
    nameJa: 'Hakuba47 公式レンタルショップ（ベースセンター）',
    nameEn: 'Hakuba47 Official Rental Shop (Base Center)',
    areaJa: 'Hakuba47 ベースセンター内', areaEn: 'Inside Hakuba47 Base Center',
    badgeJa: 'ゴンドラ目の前・サイズ交換最速', badgeEn: 'Slopeside · Instant Size Swaps',
    hoursJa: '7:45〜17:00（返却は16:30まで）', hoursEn: '7:45–17:00 (Returns by 16:30)',
    familyTipJa: 'ゴンドラ Line 8 乗り場のすぐ横にある公式レンタル。車にスキー板を積まずに手ぶらでゲレンデへ行けて、小学生の「ブーツが痛い」「板の長さを変えたい」にも滑走の合間にすぐ対応してもらえる安心感が抜群です。',
    familyTipEn: 'Steps from Gondola Line 8—no need to load skis into your car. Ideal with elementary kids because boot adjustments or size swaps take minutes right at the base.',
    mapQuery: 'Hakuba47 ウィンタースポーツパーク レンタル 長野県白馬村神城24196-47'
  },
  {
    id: 'rhythm-happo',
    cat: 'rental',
    lat: 36.701226, lng: 137.843149,
    distKm: 2.3, walkMin: 33, driveMin: 5,
    walkable: false, trending: true, restday: false, takeout: false,
    nameJa: 'Rhythm Happo, Hakuba（リズムジャパン 八方店）',
    nameEn: 'Rhythm Happo, Hakuba (4.9★ · Open till 20:00)',
    areaJa: '八方中心（北城5090・The Happo隣）', areaEn: 'Central Happo (Hokujo 5090)',
    badgeJa: '評価4.9★・前日13時受取＆無制限交換', badgeEn: '4.9★ · Day-Before Pickup & Swaps',
    hoursJa: '8:00〜20:00（事前予約は前日13:00〜受取可・翌日10:00返却）', hoursEn: '8:00–20:00 (Day-before pickup from 13:00; return by 10:00 next day)',
    familyTipJa: '白馬トップクラスの評価（4.9★）を誇る大型ショップ。夜20時まで営業し、事前予約なら前日13時から優先受取できるため、翌朝スムーズに初滑走へ！スキー⇔スノボ無制限交換＆48時間前までキャンセル無料で最新ブランドも充実（隣にRhythm Summit併設）。',
    familyTipEn: 'Top-rated (4.9★) flagship hub open until 8:00 PM. Pre-booked families can pick up gear from 1:00 PM the day before (return by 10:00 AM next day), enjoy unlimited ski/board swaps, and browse Rhythm Summit retail next door.',
    mapQuery: 'Rhythm Happo Hakuba 長野県白馬村北城5090'
  },
  {
    id: 'goryu-rentals',
    cat: 'rental',
    lat: 36.663080, lng: 137.836450,
    distKm: 2.4, walkMin: 35, driveMin: 5,
    walkable: false, trending: false, restday: false, takeout: false,
    nameJa: 'GORYU RENTALS（白馬五竜 エスカルプラザ 2F）',
    nameEn: 'Goryu Rentals (Hakuba Goryu Escal Plaza 2F)',
    areaJa: '白馬五竜 エスカルプラザ2F', areaEn: 'Hakuba Goryu Escal Plaza 2F',
    badgeJa: 'ゲレンデ30歩・温泉と同じ建物', badgeEn: '30 Steps to Snow · Same Bldg as Onsen',
    hoursJa: '8:00〜17:00目安（返却は16:30まで・シーズン変動あり）', hoursEn: '8:00–17:00 approx. (Returns by 16:30; seasonal)',
    familyTipJa: '「白銀の世界へ30歩」のゲレンデ直結大型公式レンタル。五竜とおみゲレンデやナイター、地下の日帰り温泉「竜神の湯」、フードコートがすべて同じ建物内で完結するため、子ども連れでも移動疲れが最小限で済みます。',
    familyTipEn: 'Official slopeside rental hub just 30 steps from the snow inside Escal Plaza—combining rentals, Toomi base slopes, food court, and Ryujin-no-Yu hot spring under one roof.',
    mapQuery: 'GORYU RENTALS 白馬五竜エスカルプラザ 長野県白馬村神城22184-10'
  },
  {
    id: 'central-snowsports-happo',
    cat: 'rental',
    lat: 36.701403, lng: 137.838391,
    distKm: 2.5, walkMin: 36, driveMin: 6,
    walkable: false, trending: false, restday: false, takeout: false,
    nameJa: 'Central Snowsports Hakuba（セントラルスノースポーツ 八方店）',
    nameEn: 'Central Snowsports Hakuba (Happo · Free Shuttle)',
    areaJa: '八方ゴンドラ徒歩1分（北城4256）', areaEn: '100m from Happo Gondola',
    badgeJa: '宿泊先無料送迎・夜20時まで営業', badgeEn: 'Free Lodging Shuttle · Till 20:00',
    hoursJa: '8:00〜20:00（エコーランド店・和田野店あり）', hoursEn: '8:00–20:00 (Also Echoland & Wadano branches)',
    familyTipJa: '八方ゴンドラ「アダム」から約100m（評価4.4★）。宿泊先〜店舗間の無料ゲストシャトル送迎が充実しており、子連れ＋大荷物でもドアツードアで丁寧にブーツフィッティングを受けられます。エコーランド通りにも系列店あり。',
    familyTipEn: 'Just 100m from Happo Gondola (4.4★) with a complimentary door-to-door guest shuttle between your chalet and the shop—making family boot fittings effortless. Also has an Echoland Main St. branch.',
    mapQuery: 'Central Snowsports Hakuba Happo 長野県白馬村北城4256'
  },
  {
    id: 'spicy-iwatake',
    cat: 'rental',
    lat: 36.717100, lng: 137.858780,
    distKm: 4.0, walkMin: 56, driveMin: 8,
    walkable: false, trending: false, restday: true, takeout: false,
    nameJa: 'スパイシー 岩岳ゴンドラ店（SPICY Iwatake）',
    nameEn: 'SPICY Rentals Iwatake Gondola',
    areaJa: '白馬岩岳 ゴンドラ山麓駅1F横', areaEn: 'Hakuba Iwatake Gondola Base 1F',
    badgeJa: '岩岳ゴンドラ直結・他店舗返却OK', badgeEn: 'Iwatake Gondola Base · Multi-Store',
    hoursJa: '8:00〜17:00', hoursEn: '8:00–17:00',
    familyTipJa: '白馬岩岳マウンテンリゾートのゴンドラ山麓駅横にあり、借りてそのまま山頂エリアへ直行可能。SPICYエコーランド店で借りたギアの途中交換や返却にも対応しているため、岩岳での滑走・雪遊びの日に便利です。',
    familyTipEn: 'Located right beside the Iwatake Gondola base station. Supports gear swaps and returns for equipment rented at SPICY Echoland—super convenient on Iwatake ski or snow-play days.',
    mapQuery: 'スパイシーレンタルサービス岩岳ゴンドラ店 長野県白馬村北城12056'
  }
];

const REMOTE_MAPS_CONFIG_URL = 'https://ski-101-200156779454.asia-northeast1.run.app/api/maps-config';
const MAPS_CONFIG_ENDPOINT = (
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1' ||
  window.location.hostname.endsWith('.run.app')
) ? '/api/maps-config' : REMOTE_MAPS_CONFIG_URL;

const VALID_MAP_TYPES = new Set(['roadmap', '3d', 'hybrid', 'terrain']);
const DEFAULT_VECTOR_HEADING = 325;
const DEFAULT_VECTOR_TILT = 45;
const DEFAULT_3D_HEADING = -65;
const DEFAULT_3D_TILT = 65;

// Verified Hakuba Valley ski gondolas & mountain ridge links for 3D Winter Ski Mode
const HAKUBA_SKI_GONDOLAS = [
  {
    id: 'gondola-hakuba47',
    strokeColor: '#0284C7',
    outerColor: '#FFFFFF',
    strokeWidth: 6,
    path: [
      { lat: 36.684998, lng: 137.828432, altitude: 22 }, // Hakuba47 Base (820m)
      { lat: 36.674939, lng: 137.816152, altitude: 28 }  // Hakuba47 Alpine Hub (1,180m)
    ]
  },
  {
    id: 'gondola-goryu',
    strokeColor: '#0284C7',
    outerColor: '#FFFFFF',
    strokeWidth: 6,
    path: [
      { lat: 36.662929, lng: 137.836666, altitude: 22 }, // Goryu Escal Plaza (840m)
      { lat: 36.661991, lng: 137.817053, altitude: 30 }  // Goryu Alps Daira (1,515m)
    ]
  },
  {
    id: 'link-47-goryu',
    strokeColor: '#38BDF8',
    outerColor: '#FFFFFF',
    strokeWidth: 4,
    path: [
      { lat: 36.674939, lng: 137.816152, altitude: 24 }, // Hakuba47 Alpine Hub
      { lat: 36.661991, lng: 137.817053, altitude: 26 }  // Goryu Alps Daira ridge connector
    ]
  },
  {
    id: 'gondola-happo',
    strokeColor: '#0369A1',
    outerColor: '#FFFFFF',
    strokeWidth: 6,
    path: [
      { lat: 36.702344, lng: 137.836567, altitude: 22 }, // Happo Gondola "Adam" Base (770m)
      { lat: 36.698320, lng: 137.806178, altitude: 30 }  // Usagidaira Terrace (1,400m)
    ]
  },
  {
    id: 'gondola-iwatake',
    strokeColor: '#0284C7',
    outerColor: '#FFFFFF',
    strokeWidth: 5,
    path: [
      { lat: 36.716982, lng: 137.858583, altitude: 22 }, // Iwatake Base (750m)
      { lat: 36.729841, lng: 137.838107, altitude: 28 }  // Hakuba Mountain Harbor (1,289m)
    ]
  }
];

const HAKUBA_SKI_PEAKS = [
  {
    id: 'peak-hakuba47',
    lat: 36.674939,
    lng: 137.816152,
    elevM: 1180,
    glyph: '🚡',
    labelJa: 'Hakuba47 山上 1,180m',
    labelEn: 'Hakuba47 Top 1,180m',
    nameJa: 'Hakuba47 ゴンドラ山上拠点（Line-8）',
    nameEn: 'Hakuba47 Gondola Alpine Hub (Line-8)',
    areaJa: 'Hakuba47 ウィンタースポーツパーク · 標高 1,180m',
    areaEn: 'Hakuba47 Winter Sports Park · Elev. 1,180m',
    descJa: 'ゴンドラ Line-8 で一気に上がれる山上ハブ。初心者向け R-5・R-6 や最長 3.6km の林間 R-7、五竜アルプス平への連絡コースの起点になります。',
    descEn: 'Alpine hub reached directly via Gondola Line-8. Starting point for beginner runs R-5/R-6, the 3.6km forest run R-7, and the ridge link to Able Hakuba Goryu.',
    hasCh08: true,
    mapQuery: 'Hakuba47 ウィンタースポーツパーク'
  },
  {
    id: 'peak-goryu',
    lat: 36.661991,
    lng: 137.817053,
    elevM: 1515,
    glyph: '🏔',
    labelJa: '五竜アルプス平 1,515m',
    labelEn: 'Goryu Alps Daira 1,515m',
    nameJa: 'エイブル白馬五竜 アルプス平（標高 1,515m）',
    nameEn: 'Able Hakuba Goryu Alps Daira (1,515m)',
    areaJa: '白馬五竜テレキャビン山頂 · 標高 1,515m',
    areaEn: 'Goryu Telecabin Summit · Elev. 1,515m',
    descJa: '白馬五竜テレキャビン山頂駅。北アルプスの大パノラマが広がり、上部ゲレンデから Hakuba47 側へ滑り込めます（15時前の戻り時間に注意）。',
    descEn: 'Top of the Goryu Telecabin with panoramic Northern Alps views and direct ridge access to Hakuba47 (plan your return before 15:00).',
    hasCh08: true,
    mapQuery: '白馬五竜アルプス平'
  },
  {
    id: 'peak-happo',
    lat: 36.698320,
    lng: 137.806178,
    elevM: 1400,
    glyph: '⛷',
    labelJa: '八方うさぎ平 1,400m',
    labelEn: 'Happo Usagidaira 1,400m',
    nameJa: '白馬八方尾根 うさぎ平テラス（標高 1,400m）',
    nameEn: 'Hakuba Happo-One Usagidaira Terrace (1,400m)',
    areaJa: '八方ゴンドラ「アダム」山頂 · 標高 1,400m',
    areaEn: 'Happo Gondola "Adam" Top · Elev. 1,400m',
    descJa: '長野五輪の舞台・八方尾根のメイン山上テラス。ゴンドラ「アダム」で8分、晴れれば白馬三山と妙高連山まで一望できます。',
    descEn: 'Main alpine terrace of Olympic resort Happo-One, 8 minutes up via Gondola "Adam", with sweeping views of the Hakuba Sanzan peaks.',
    hasCh08: false,
    mapQuery: 'うさぎ平テラス 白馬八方尾根'
  },
  {
    id: 'peak-iwatake',
    lat: 36.729841,
    lng: 137.838107,
    elevM: 1289,
    glyph: '🏔',
    labelJa: '岩岳山頂 1,289m',
    labelEn: 'Iwatake Summit 1,289m',
    nameJa: '白馬岩岳 HAKUBA MOUNTAIN HARBOR（標高 1,289m）',
    nameEn: 'Hakuba Iwatake Mountain Harbor (1,289m)',
    areaJa: '白馬岩岳ゴンドラ山頂 · 標高 1,289m',
    areaEn: 'Iwatake Gondola Summit · Elev. 1,289m',
    descJa: '360°の独立峰パノラマと絶景テラス、ファミリー向け雪遊び「IWATAKE WHITE PARK」がある山頂エリア。スキーなしでもゴンドラ観光が楽しめます。',
    descEn: '360° summit panorama with the famous Mountain Harbor terrace and IWATAKE WHITE PARK snow play zone—accessible even for non-skiers.',
    hasCh08: false,
    mapQuery: 'HAKUBA MOUNTAIN HARBOR 白馬岩岳'
  }
];

const kumaAreaState = {
  category: 'all',
  scenario: 'none',
  selectedId: 'home',
  mapTypeId: 'roadmap', // 'roadmap' (Vector) | '3d' (Photorealistic 3D Terrain) | 'hybrid' | 'terrain'
  winter3d: true,
  map: null,
  libs: null,
  markers: {},
  homeMarker: null,
  refMarker: null,
  routeLine: null,
  rings: [],
  map3d: null,
  libs3d: null,
  markers3d: [],
  skiPolylines3d: [],
  routeLine3d: null,
  initializing3d: false,
  isFullscreen: false,
  fsPanelOpen: false,
  initialized: false,
  initializing: false,
  optionsConfigured: false,
  configPromise: null,
  authError: null
};

// Lightweight drifting snowfall overlay for Winter 3D mode
const kuma3dSnowState = {
  rafId: null,
  flakes: [],
  resizeObserver: null,
  width: 0,
  height: 0
};

function prefersReducedMotion() {
  return typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function resizeKuma3dSnowCanvas() {
  const canvas = document.getElementById('kuma3dSnowCanvas');
  if (!canvas) return false;
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return false;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const nextW = Math.round(rect.width);
  const nextH = Math.round(rect.height);
  if (kuma3dSnowState.width !== nextW || kuma3dSnowState.height !== nextH) {
    kuma3dSnowState.width = nextW;
    kuma3dSnowState.height = nextH;
    canvas.width = Math.round(nextW * dpr);
    canvas.height = Math.round(nextH * dpr);
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = Math.min(95, Math.max(48, Math.round((nextW * nextH) / 9500)));
    kuma3dSnowState.flakes = Array.from({ length: targetCount }, () => ({
      x: Math.random() * nextW,
      y: Math.random() * nextH,
      r: 1.1 + Math.random() * 2.1,
      vy: 0.45 + Math.random() * 0.95,
      vx: -0.25 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      sway: 0.25 + Math.random() * 0.45,
      alpha: 0.42 + Math.random() * 0.46
    }));
  }
  return true;
}

function stopKuma3dSnow() {
  if (kuma3dSnowState.rafId !== null) {
    cancelAnimationFrame(kuma3dSnowState.rafId);
    kuma3dSnowState.rafId = null;
  }
  const canvas = document.getElementById('kuma3dSnowCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, kuma3dSnowState.width || canvas.width, kuma3dSnowState.height || canvas.height);
  }
}

function startKuma3dSnow() {
  const shouldRun = kumaAreaState.mapTypeId === '3d' &&
    kumaAreaState.winter3d &&
    !document.hidden &&
    !prefersReducedMotion();
  if (!shouldRun) {
    stopKuma3dSnow();
    return;
  }

  const canvas = document.getElementById('kuma3dSnowCanvas');
  if (!canvas) return;
  if (!kuma3dSnowState.resizeObserver && typeof ResizeObserver === 'function') {
    kuma3dSnowState.resizeObserver = new ResizeObserver(() => {
      if (kumaAreaState.mapTypeId === '3d' && kumaAreaState.winter3d) {
        resizeKuma3dSnowCanvas();
      }
    });
    kuma3dSnowState.resizeObserver.observe(canvas);
  }

  resizeKuma3dSnowCanvas();
  if (kuma3dSnowState.rafId !== null) return;

  const tick = (now) => {
    if (kumaAreaState.mapTypeId !== '3d' || !kumaAreaState.winter3d || document.hidden) {
      kuma3dSnowState.rafId = null;
      return;
    }
    if (!kuma3dSnowState.width || !kuma3dSnowState.height) {
      resizeKuma3dSnowCanvas();
    }
    const ctx = canvas.getContext('2d');
    const w = kuma3dSnowState.width;
    const h = kuma3dSnowState.height;
    if (ctx && w > 0 && h > 0) {
      ctx.clearRect(0, 0, w, h);
      const tSec = now * 0.001;
      for (const f of kuma3dSnowState.flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(tSec * 1.1 + f.phase) * f.sway;
        if (f.y > h + 6) {
          f.y = -6;
          f.x = Math.random() * w;
        }
        if (f.x < -8) f.x = w + 6;
        else if (f.x > w + 8) f.x = -6;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha.toFixed(2)})`;
        ctx.fill();
      }
    }
    kuma3dSnowState.rafId = requestAnimationFrame(tick);
  };
  kuma3dSnowState.rafId = requestAnimationFrame(tick);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopKuma3dSnow();
  else startKuma3dSnow();
});

function syncKumaWinterUi() {
  const is3d = kumaAreaState.mapTypeId === '3d';
  const winterOn = kumaAreaState.winter3d;
  const el3d = document.getElementById('kumaGoogleMap3d');
  const winterBtn = document.getElementById('kumaWinterBtn');
  const skiViewBtn = document.getElementById('kumaSkiViewBtn');

  if (el3d) {
    el3d.classList.toggle('is-winter-3d', winterOn);
  }
  if (kumaAreaState.map3d) {
    const MapMode = kumaAreaState.libs3d?.MapMode;
    const desiredMode = winterOn
      ? (MapMode?.SATELLITE || 'SATELLITE')
      : (MapMode?.HYBRID || 'HYBRID');
    if (kumaAreaState.map3d.mode !== desiredMode) {
      kumaAreaState.map3d.mode = desiredMode;
    }
  }
  if (winterBtn) {
    winterBtn.hidden = !is3d;
    winterBtn.classList.toggle('active', winterOn);
    winterBtn.setAttribute('aria-pressed', String(winterOn));
    winterBtn.textContent = winterOn
      ? t('❄ 冬景色 ON', '❄ Winter ON')
      : t('☀ 自然色', '☀ Natural');
  }
  if (skiViewBtn) {
    skiViewBtn.hidden = !is3d;
    skiViewBtn.textContent = t('⛷ ゲレンデ眺望', '⛷ Ski View');
  }

  if (is3d && winterOn) {
    requestAnimationFrame(() => startKuma3dSnow());
  } else {
    stopKuma3dSnow();
  }
}

function toggleKumaWinter3d() {
  kumaAreaState.winter3d = !kumaAreaState.winter3d;
  syncKumaWinterUi();
}

async function flyKumaSkiPanorama() {
  if (kumaAreaState.mapTypeId !== '3d') {
    await setKumaMapTile('3d');
  } else if (!kumaAreaState.map3d) {
    await ensureKuma3dMap();
  }
  const m3 = kumaAreaState.map3d;
  if (!m3) return;
  const endCamera = {
    center: { lat: 36.6805, lng: 137.8260, altitude: 1050 },
    range: 5400,
    tilt: 68,
    heading: -70
  };
  if (typeof m3.flyCameraTo === 'function') {
    m3.flyCameraTo({ endCamera, durationMillis: 1100 });
  } else {
    m3.center = endCamera.center;
    m3.range = endCamera.range;
    m3.tilt = endCamera.tilt;
    m3.heading = endCamera.heading;
  }
}

function getNativeFullscreenEl() {
  return document.fullscreenElement || document.webkitFullscreenElement || null;
}

function syncKumaFullscreenUi() {
  const stage = document.getElementById('kumaMapStage');
  const fsBtn = document.getElementById('kumaFsBtn');
  const panelBtn = document.getElementById('kumaFsPanelBtn');
  const active = kumaAreaState.isFullscreen;

  if (stage) {
    stage.classList.toggle('is-fullscreen', active);
    stage.classList.toggle('fs-panel-open', active && kumaAreaState.fsPanelOpen);
  }
  document.body.classList.toggle('kuma-fs-lock', active);

  if (fsBtn) {
    fsBtn.classList.toggle('active', active);
    fsBtn.setAttribute('aria-pressed', String(active));
    fsBtn.textContent = active
      ? t('✕ 全画面終了', '✕ Exit')
      : t('⛶ 全画面', '⛶ Fullscreen');
  }

  if (panelBtn) {
    panelBtn.hidden = !active;
    panelBtn.classList.toggle('active', active && kumaAreaState.fsPanelOpen);
    panelBtn.setAttribute('aria-pressed', String(active && kumaAreaState.fsPanelOpen));
    panelBtn.textContent = (active && kumaAreaState.fsPanelOpen)
      ? t('📋 詳細を隠す', '📋 Hide Info')
      : t('📋 詳細', '📋 Details');
  }

  if (kumaAreaState.map && window.google?.maps?.event) {
    requestAnimationFrame(() => {
      window.google.maps.event.trigger(kumaAreaState.map, 'resize');
    });
  }
  if (kumaAreaState.mapTypeId === '3d' && kumaAreaState.winter3d) {
    requestAnimationFrame(() => resizeKuma3dSnowCanvas());
  }
}

function setKumaFsPanelOpen(open) {
  kumaAreaState.fsPanelOpen = Boolean(open);
  syncKumaFullscreenUi();
}

function toggleKumaFsPanel() {
  setKumaFsPanelOpen(!kumaAreaState.fsPanelOpen);
}

async function toggleKumaFullscreen() {
  const stage = document.getElementById('kumaMapStage');
  if (!stage) return;

  const nativeEl = getNativeFullscreenEl();
  if (nativeEl === stage || kumaAreaState.isFullscreen) {
    kumaAreaState.isFullscreen = false;
    kumaAreaState.fsPanelOpen = false;
    kumaAreaState.usedNativeFullscreen = false;
    kumaAreaState.nativeFullscreenEnteredAt = 0;
    if (nativeEl === stage) {
      try {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      } catch {
        // Fallback already clears CSS fullscreen below
      }
    }
    syncKumaFullscreenUi();
    return;
  }

  kumaAreaState.isFullscreen = true;
  kumaAreaState.usedNativeFullscreen = false;
  kumaAreaState.nativeFullscreenEnteredAt = 0;
  syncKumaFullscreenUi();

  try {
    if (stage.requestFullscreen) {
      await stage.requestFullscreen();
    } else if (stage.webkitRequestFullscreen) {
      stage.webkitRequestFullscreen();
    }
    if (getNativeFullscreenEl() === stage) {
      kumaAreaState.usedNativeFullscreen = true;
      kumaAreaState.nativeFullscreenEnteredAt = Date.now();
    }
  } catch {
    // Keep CSS viewport fullscreen fallback active (e.g., iOS Safari or restricted iframe)
  }
}

function handleFullscreenChange() {
  const stage = document.getElementById('kumaMapStage');
  if (!stage) return;
  const nativeEl = getNativeFullscreenEl();
  if (nativeEl === stage) {
    kumaAreaState.isFullscreen = true;
    kumaAreaState.usedNativeFullscreen = true;
    kumaAreaState.nativeFullscreenEnteredAt = Date.now();
    syncKumaFullscreenUi();
  } else if (!nativeEl && kumaAreaState.isFullscreen) {
    const heldNative = kumaAreaState.usedNativeFullscreen &&
      (Date.now() - (kumaAreaState.nativeFullscreenEnteredAt || 0) > 400);
    kumaAreaState.usedNativeFullscreen = false;
    if (heldNative) {
      kumaAreaState.isFullscreen = false;
      kumaAreaState.fsPanelOpen = false;
      syncKumaFullscreenUi();
    }
  }
}

document.addEventListener('fullscreenchange', handleFullscreenChange);
document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && kumaAreaState.isFullscreen && !getNativeFullscreenEl()) {
    kumaAreaState.isFullscreen = false;
    kumaAreaState.fsPanelOpen = false;
    kumaAreaState.usedNativeFullscreen = false;
    syncKumaFullscreenUi();
  }
});

function getKumaCat(catId) {
  return KUMA_CATEGORIES.find(c => c.id === catId) || KUMA_CATEGORIES[0];
}

function approxGroundAlt(lat, lng) {
  if (lat > 36.75) return 830; // Cortina / Otari
  if (lat < 36.60) return 720; // Omachi valley
  if (lng < 137.835) return 820; // Hakuba47 / Goryu slope base
  return 740; // Misorano / Echoland / Happo / Hakuba floor
}

function syncKumaTileButtons() {
  const active = kumaAreaState.mapTypeId;
  const mapIds = {
    roadmap: 'kumaTileRoadmap',
    '3d': 'kumaTile3d',
    hybrid: 'kumaTileHybrid',
    terrain: 'kumaTileTerrain'
  };
  Object.entries(mapIds).forEach(([k, id]) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('active', k === active);
  });

  const is3d = active === '3d';
  const el2d = document.getElementById('kumaGoogleMap');
  const el3d = document.getElementById('kumaGoogleMap3d');
  if (el2d) el2d.hidden = is3d;
  if (el3d) el3d.hidden = !is3d;

  syncKumaWinterUi();
}

async function setKumaMapTile(kind) {
  if (!VALID_MAP_TYPES.has(kind)) return;
  kumaAreaState.mapTypeId = kind;
  syncKumaTileButtons();

  if (kind === '3d') {
    const existed = Boolean(kumaAreaState.map3d);
    await ensureKuma3dMap();
    if (kumaAreaState.map3d) {
      renderKuma3dOverlays();
      if (existed || kumaAreaState.selectedId !== 'home') {
        sync3dCameraToSelection();
      }
    }
    return;
  }

  if (kumaAreaState.map) {
    kumaAreaState.map.setMapTypeId(kind);
    if (kind === 'roadmap' || kind === 'hybrid') {
      kumaAreaState.map.setTiltInteractionEnabled?.(true);
      kumaAreaState.map.setHeadingInteractionEnabled?.(true);
    }
  }
}

function rotateKumaMap() {
  if (kumaAreaState.mapTypeId === '3d' && kumaAreaState.map3d) {
    const m3 = kumaAreaState.map3d;
    const curHeading = Number.isFinite(m3.heading) ? m3.heading : DEFAULT_3D_HEADING;
    const nextHeading = ((curHeading + 45 + 180) % 360) - 180;
    const center = m3.center || { lat: KUMA_HOME.lat, lng: KUMA_HOME.lng, altitude: 740 };
    if (typeof m3.flyCameraTo === 'function') {
      m3.flyCameraTo({
        endCamera: {
          center,
          range: m3.range || 3800,
          tilt: Number.isFinite(m3.tilt) ? m3.tilt : DEFAULT_3D_TILT,
          heading: nextHeading
        },
        durationMillis: 650
      });
    } else {
      m3.heading = nextHeading;
    }
    return;
  }

  const map = kumaAreaState.map;
  if (!map) return;
  if (kumaAreaState.mapTypeId === 'terrain') {
    // Terrain mapTypeId is 2D raster; switch back to Vector roadmap so rotation is visible
    setKumaMapTile('roadmap');
  }
  const curHeading = map.getHeading() || 0;
  const curTilt = map.getTilt() || 0;
  map.moveCamera({
    heading: (curHeading + 45) % 360,
    tilt: curTilt < 20 ? DEFAULT_VECTOR_TILT : curTilt
  });
}

function toggleKumaTilt() {
  if (kumaAreaState.mapTypeId === '3d' && kumaAreaState.map3d) {
    const m3 = kumaAreaState.map3d;
    const curTilt = Number.isFinite(m3.tilt) ? m3.tilt : DEFAULT_3D_TILT;
    const nextTilt = curTilt > 55 ? 35 : 68;
    const center = m3.center || { lat: KUMA_HOME.lat, lng: KUMA_HOME.lng, altitude: 740 };
    if (typeof m3.flyCameraTo === 'function') {
      m3.flyCameraTo({
        endCamera: {
          center,
          range: m3.range || 3800,
          tilt: nextTilt,
          heading: Number.isFinite(m3.heading) ? m3.heading : DEFAULT_3D_HEADING
        },
        durationMillis: 650
      });
    } else {
      m3.tilt = nextTilt;
    }
    return;
  }

  const map = kumaAreaState.map;
  if (!map) return;
  if (kumaAreaState.mapTypeId === 'terrain') {
    setKumaMapTile('roadmap');
  }
  const curTilt = map.getTilt() || 0;
  map.moveCamera({
    tilt: curTilt >= 20 ? 0 : DEFAULT_VECTOR_TILT
  });
}

function renderKumaMapAlert() {
  const banner = document.getElementById('kumaMapAlert');
  if (!banner) return;
  if (!kumaAreaState.authError) {
    banner.hidden = true;
    banner.innerHTML = '';
    return;
  }

  let titleJa = 'Google Maps を読み込めませんでした';
  let titleEn = 'Unable to load Google Maps';
  let bodyJa = '通信状況または API キー設定を確認してください。下のスポット一覧や Google Maps 経路リンクはそのまま利用できます。';
  let bodyEn = 'Please check your network or API key configuration. The spot cards and Google Maps direction links below still work.';

  if (kumaAreaState.authError === 'missing_key') {
    titleJa = 'Google Maps API キーが未設定です';
    titleEn = 'Google Maps API key is not configured';
    bodyJa = '環境変数 <code>GOOGLE_MAPS_CLIENT_KEY</code>（HTTP リファラー制限付きクライアントキー）を設定すると Google Maps ベースマップが表示されます。スポット一覧と経路リンクはそのままご利用いただけます。';
    bodyEn = 'Configure <code>GOOGLE_MAPS_CLIENT_KEY</code> (an HTTP-referrer-restricted browser key) on the server to display the Google Maps basemap. Spot cards and Google Maps links below remain fully usable.';
  } else if (kumaAreaState.authError === 'auth') {
    titleJa = 'Google Maps の認証エラーが発生しました (gm_authFailure)';
    titleEn = 'Google Maps authentication failed (gm_authFailure)';
    bodyJa = 'Google Cloud Console で Maps JavaScript API の有効化と、このオリジンに対する HTTP リファラー制限を確認してください。';
    bodyEn = 'Verify that Maps JavaScript API is enabled and this origin is allowed in your API key HTTP referrer restrictions in Google Cloud Console.';
  }

  banner.innerHTML = `<strong>⚠ ${t(titleJa, titleEn)}</strong><span>${t(bodyJa, bodyEn)}</span>`;
  banner.hidden = false;
}

function getFilteredKumaPois() {
  return KUMA_POIS.filter(p => {
    if (kumaAreaState.category !== 'all' && p.cat !== kumaAreaState.category) return false;
    if (kumaAreaState.scenario === 'walk' && !p.walkable) return false;
    if (kumaAreaState.scenario === 'trending' && !p.trending) return false;
    if (kumaAreaState.scenario === 'restday' && !p.restday) return false;
    if (kumaAreaState.scenario === 'takeout' && !p.takeout) return false;
    return true;
  }).sort((a, b) => a.distKm - b.distKm);
}

function buildDirectionsUrl(poi) {
  const mode = poi.walkable ? 'walking' : 'driving';
  return `https://www.google.com/maps/dir/?api=1&origin=${KUMA_HOME.lat},${KUMA_HOME.lng}&destination=${poi.lat},${poi.lng}&travelmode=${mode}`;
}

function buildPlaceUrl(poi) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(poi.mapQuery)}`;
}

function formatTravelTag(poi) {
  if (poi.walkable) {
    return t(`🚶 徒歩約${poi.walkMin}分（約${Math.round(poi.distKm * 1000)}m）`, `🚶 ~${poi.walkMin} min walk (~${Math.round(poi.distKm * 1000)}m)`);
  }
  return t(`🚗 車約${poi.driveMin}分（約${poi.distKm.toFixed(1)}km）`, `🚗 ~${poi.driveMin} min drive (~${poi.distKm.toFixed(1)}km)`);
}

function formatTravelShort(poi) {
  if (poi.walkable) {
    return t(`徒歩${poi.walkMin}分`, `${poi.walkMin}m walk`);
  }
  return t(`車${poi.driveMin}分`, `${poi.driveMin}m drive`);
}

function buildHomeMarkerNode(isSelected) {
  const anchor = document.createElement('div');
  anchor.className = 'kuma-gmp-anchor';
  const wrap = document.createElement('div');
  wrap.className = `kuma-pin-home${isSelected ? ' selected' : ''}`;

  const pulse = document.createElement('span');
  pulse.className = 'kuma-home-pulse';
  pulse.setAttribute('aria-hidden', 'true');

  const core = document.createElement('span');
  core.className = 'kuma-home-core';
  core.textContent = '🏠';

  const label = document.createElement('span');
  label.className = 'kuma-home-label';
  label.textContent = t('KUMA 宿泊拠点', 'KUMA Stay');

  wrap.append(pulse, core, label);
  anchor.append(wrap);
  return anchor;
}

function buildRefMarkerNode() {
  const anchor = document.createElement('div');
  anchor.className = 'kuma-gmp-anchor';
  const wrap = document.createElement('div');
  wrap.className = 'kuma-pin-ref';

  const core = document.createElement('span');
  core.className = 'kuma-ref-core';
  core.textContent = '⛷';

  const label = document.createElement('span');
  label.className = 'kuma-ref-label';
  label.textContent = t('Hakuba47 ベース', 'Hakuba47 Base');

  wrap.append(core, label);
  anchor.append(wrap);
  return anchor;
}

function buildPoiMarkerNode(poi, isSelected) {
  const cat = getKumaCat(poi.cat);
  const name = t(poi.nameJa, poi.nameEn).split('（')[0].split('(')[0].trim();

  const anchor = document.createElement('div');
  anchor.className = 'kuma-gmp-anchor';

  const dot = document.createElement('div');
  dot.className = `kuma-pin-dot${isSelected ? ' selected' : ''}`;
  dot.style.setProperty('--pin-color', cat.color);

  const glyph = document.createElement('span');
  glyph.className = 'kuma-pin-glyph';
  glyph.textContent = cat.icon;
  dot.append(glyph);

  if (poi.trending) {
    const star = document.createElement('span');
    star.className = 'kuma-pin-star';
    star.setAttribute('aria-hidden', 'true');
    star.textContent = '★';
    dot.append(star);
  }

  const tip = document.createElement('span');
  tip.className = 'kuma-pin-tip';
  tip.textContent = name;
  dot.append(tip);

  anchor.append(dot);
  return anchor;
}

function fetchMapsConfig() {
  if (!kumaAreaState.configPromise) {
    kumaAreaState.configPromise = fetch(MAPS_CONFIG_ENDPOINT, { cache: 'no-store' })
      .then(async res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .catch(() => null);
  }
  return kumaAreaState.configPromise;
}

async function ensureKuma3dMap() {
  if (kumaAreaState.map3d || kumaAreaState.initializing3d || kumaAreaState.authError) return;
  const host = document.getElementById('kuma3dMapHost') || document.getElementById('kumaGoogleMap3d');
  if (!host) return;

  if (!kumaAreaState.initialized) {
    await initKumaGoogleMap();
  }
  if (!kumaAreaState.optionsConfigured || kumaAreaState.authError) return;

  kumaAreaState.initializing3d = true;
  try {
    const [maps3dLib, markerLib] = await Promise.all([
      importLibrary('maps3d'),
      importLibrary('marker')
    ]);
    const {
      Map3DElement,
      MarkerInteractiveElement,
      Marker3DInteractiveElement,
      Polyline3DElement,
      MapMode,
      AltitudeMode,
      CollisionBehavior
    } = maps3dLib;
    const { PinElement } = markerLib;

    const map3d = new Map3DElement({
      center: { lat: 36.6835, lng: 137.8425, altitude: 820 },
      range: 3900,
      tilt: DEFAULT_3D_TILT,
      heading: DEFAULT_3D_HEADING,
      mode: kumaAreaState.winter3d
        ? (MapMode?.SATELLITE || 'SATELLITE')
        : (MapMode?.HYBRID || 'HYBRID'),
      gestureHandling: 'COOPERATIVE'
    });
    map3d.setAttribute('internal-usage-attribution-ids', 'gmp_git_agentskills_v1');

    host.replaceChildren(map3d);
    kumaAreaState.map3d = map3d;
    kumaAreaState.libs3d = {
      Map3DElement,
      MarkerInteractiveElement,
      Marker3DInteractiveElement,
      Polyline3DElement,
      MapMode,
      AltitudeMode,
      CollisionBehavior,
      PinElement
    };
    renderKuma3dOverlays();
    syncKumaWinterUi();
  } catch (err) {
    console.error('[hakuba-area] 3D Terrain Map init failed:', err);
    kumaAreaState.mapTypeId = 'roadmap';
    syncKumaTileButtons();
  } finally {
    kumaAreaState.initializing3d = false;
  }
}

function build3dMarkerNode({ label, bg, glyphText, isSel, kind }) {
  const wrap = document.createElement('div');
  const cls = ['kuma-3d-pin'];
  if (isSel) cls.push('is-selected');
  if (kind === 'home') cls.push('is-home');
  else if (kind === 'peak') cls.push('is-peak');
  else if (kind === 'ref') cls.push('is-ref');
  wrap.className = cls.join(' ');
  wrap.style.setProperty('--pin-color', bg);

  const pill = document.createElement('span');
  pill.className = 'kuma-3d-pin-pill';

  const badge = document.createElement('span');
  badge.className = 'kuma-3d-pin-badge';
  badge.setAttribute('aria-hidden', 'true');
  badge.textContent = glyphText;

  const text = document.createElement('span');
  text.className = 'kuma-3d-pin-label';
  text.textContent = label;

  pill.append(badge, text);

  const stem = document.createElement('span');
  stem.className = 'kuma-3d-pin-stem';
  stem.setAttribute('aria-hidden', 'true');

  const dot = document.createElement('span');
  dot.className = 'kuma-3d-pin-dot';
  dot.setAttribute('aria-hidden', 'true');

  wrap.append(pill, stem, dot);
  return wrap;
}

function renderKuma3dOverlays() {
  const map3d = kumaAreaState.map3d;
  const libs3d = kumaAreaState.libs3d;
  if (!map3d || !libs3d) return;

  const {
    MarkerInteractiveElement,
    Marker3DInteractiveElement,
    Polyline3DElement,
    AltitudeMode,
    CollisionBehavior,
    PinElement
  } = libs3d;
  const relMode = AltitudeMode?.RELATIVE_TO_GROUND || 'RELATIVE_TO_GROUND';
  const reqHideOpt = CollisionBehavior?.REQUIRED_AND_HIDES_OPTIONAL || 'REQUIRED_AND_HIDES_OPTIONAL';
  const reqOnly = CollisionBehavior?.REQUIRED || 'REQUIRED';
  const optHideLow = CollisionBehavior?.OPTIONAL_AND_HIDES_LOWER_PRIORITY || 'OPTIONAL_AND_HIDES_LOWER_PRIORITY';

  // Clear previous 3D overlays
  kumaAreaState.markers3d.forEach(el => el.remove());
  kumaAreaState.markers3d = [];
  kumaAreaState.skiPolylines3d.forEach(el => el.remove());
  kumaAreaState.skiPolylines3d = [];
  if (kumaAreaState.routeLine3d) {
    kumaAreaState.routeLine3d.remove();
    kumaAreaState.routeLine3d = null;
  }

  const list = getFilteredKumaPois();
  const isCompactFilter = list.length <= 10;

  const add3dPin = ({
    id,
    lat,
    lng,
    label,
    title,
    bg,
    glyphText,
    isSel,
    alt,
    fallbackAlt,
    kind,
    collisionBehavior,
    collisionPriority,
    zIndex
  }) => {
    if (MarkerInteractiveElement) {
      const opts = {
        position: { lat, lng, altitude: alt },
        altitudeMode: relMode,
        anchorLeft: '-50%',
        anchorTop: '-100%',
        collisionBehavior,
        title
      };
      if (Number.isFinite(collisionPriority)) {
        opts.collisionPriority = collisionPriority;
      }
      const m = new MarkerInteractiveElement(opts);
      m.style.zIndex = String(zIndex || 200);
      m.append(build3dMarkerNode({ label, bg, glyphText, isSel, kind }));
      m.addEventListener('gmp-click', () => selectKumaSpot(id, { pan: true }));
      map3d.append(m);
      kumaAreaState.markers3d.push(m);
    } else {
      const pin = new PinElement({
        background: bg,
        borderColor: '#FFFFFF',
        glyphColor: '#FFFFFF',
        glyphText,
        scale: isSel ? 1.35 : 1.05
      });
      const opts = {
        position: { lat, lng, altitude: fallbackAlt },
        altitudeMode: relMode,
        extruded: true,
        label,
        title,
        collisionBehavior,
        zIndex
      };
      if (Number.isFinite(collisionPriority)) {
        opts.collisionPriority = collisionPriority;
      }
      const m = new Marker3DInteractiveElement(opts);
      m.append(pin);
      m.addEventListener('gmp-click', () => selectKumaSpot(id, { pan: true }));
      map3d.append(m);
      kumaAreaState.markers3d.push(m);
    }
  };

  // 3D Ski Gondola cables & alpine ridge links
  if (Polyline3DElement) {
    HAKUBA_SKI_GONDOLAS.forEach(line => {
      const poly = new Polyline3DElement({
        path: line.path,
        altitudeMode: relMode,
        strokeColor: line.strokeColor,
        strokeWidth: line.strokeWidth,
        outerColor: line.outerColor,
        outerWidth: 0.4,
        drawsOccludedSegments: true
      });
      map3d.append(poly);
      kumaAreaState.skiPolylines3d.push(poly);
    });
  }

  // Clickable 3D Ski Summit Landmarks
  HAKUBA_SKI_PEAKS.forEach(peak => {
    const isSel = kumaAreaState.selectedId === peak.id;
    add3dPin({
      id: peak.id,
      lat: peak.lat,
      lng: peak.lng,
      label: t(peak.labelJa, peak.labelEn),
      title: t(peak.nameJa, peak.nameEn),
      bg: '#0369A1',
      glyphText: peak.glyph,
      isSel,
      alt: 8,
      fallbackAlt: isSel ? 58 : 34,
      kind: 'peak',
      collisionBehavior: isSel ? reqHideOpt : optHideLow,
      collisionPriority: isSel ? undefined : 600,
      zIndex: isSel ? 1000 : 600
    });
  });

  // KUMA home 3D pin
  const isHomeSel = kumaAreaState.selectedId === 'home';
  add3dPin({
    id: 'home',
    lat: KUMA_HOME.lat,
    lng: KUMA_HOME.lng,
    label: t('KUMA 宿泊拠点', 'KUMA Stay'),
    title: t(KUMA_HOME.nameJa, KUMA_HOME.nameEn),
    bg: '#6D28D9',
    glyphText: '🏠',
    isSel: isHomeSel,
    alt: 4,
    fallbackAlt: 45,
    kind: 'home',
    collisionBehavior: reqHideOpt,
    zIndex: isHomeSel ? 1000 : 950
  });

  // Hakuba47 reference 3D pin
  const isRefSel = kumaAreaState.selectedId === 'ref-hakuba47';
  add3dPin({
    id: 'ref-hakuba47',
    lat: HAKUBA47_REF.lat,
    lng: HAKUBA47_REF.lng,
    label: t('Hakuba47 ベース', 'Hakuba47 Base'),
    title: t(HAKUBA47_REF.nameJa, HAKUBA47_REF.nameEn),
    bg: '#142436',
    glyphText: '⛷',
    isSel: isRefSel,
    alt: 4,
    fallbackAlt: 40,
    kind: 'ref',
    collisionBehavior: isRefSel ? reqHideOpt : optHideLow,
    collisionPriority: isRefSel ? undefined : 700,
    zIndex: isRefSel ? 1000 : 700
  });

  // Filtered POI 3D pins
  list.forEach((poi, idx) => {
    const cat = getKumaCat(poi.cat);
    const isSel = kumaAreaState.selectedId === poi.id;
    const shortName = t(poi.nameJa, poi.nameEn).split('（')[0].split('(')[0].trim();
    const basePriority = poi.walkable ? 500 : (poi.trending ? 420 : 320);
    const baseZ = poi.walkable ? 450 : (poi.trending ? 380 : 300);
    add3dPin({
      id: poi.id,
      lat: poi.lat,
      lng: poi.lng,
      label: shortName,
      title: t(poi.nameJa, poi.nameEn),
      bg: cat.color,
      glyphText: cat.icon,
      isSel,
      alt: 4,
      fallbackAlt: isSel ? 50 : 24,
      kind: 'poi',
      collisionBehavior: isSel ? reqHideOpt : (isCompactFilter ? reqOnly : optHideLow),
      collisionPriority: (isSel || isCompactFilter) ? undefined : basePriority - idx,
      zIndex: isSel ? 1000 : (isCompactFilter ? 420 - idx : baseZ - idx)
    });
  });

  // 3D Route connector polyline
  let target = null;
  let lineColor = '#2563A6';
  const selPoi = list.find(p => p.id === kumaAreaState.selectedId);
  if (selPoi) {
    target = { lat: selPoi.lat, lng: selPoi.lng };
    lineColor = getKumaCat(selPoi.cat).color;
  } else if (kumaAreaState.selectedId === 'ref-hakuba47') {
    target = { lat: HAKUBA47_REF.lat, lng: HAKUBA47_REF.lng };
    lineColor = '#2563A6';
  }

  if (target && Polyline3DElement) {
    const poly = new Polyline3DElement({
      path: [
        { lat: KUMA_HOME.lat, lng: KUMA_HOME.lng, altitude: 18 },
        { lat: target.lat, lng: target.lng, altitude: 18 }
      ],
      altitudeMode: relMode,
      strokeColor: lineColor,
      strokeWidth: 5,
      outerColor: '#FFFFFF',
      outerWidth: 0.35,
      drawsOccludedSegments: true
    });
    map3d.append(poly);
    kumaAreaState.routeLine3d = poly;
  }
}

function fly3dCameraTo(lat, lng, range = 2200, tilt = DEFAULT_3D_TILT, altitude = null, heading = null) {
  const m3 = kumaAreaState.map3d;
  if (!m3) return;
  const endCamera = {
    center: { lat, lng, altitude: Number.isFinite(altitude) ? altitude : approxGroundAlt(lat, lng) },
    range,
    tilt,
    heading: Number.isFinite(heading) ? heading : (Number.isFinite(m3.heading) ? m3.heading : DEFAULT_3D_HEADING)
  };
  if (typeof m3.flyCameraTo === 'function') {
    m3.flyCameraTo({ endCamera, durationMillis: 850 });
  } else {
    m3.center = endCamera.center;
    m3.range = endCamera.range;
    m3.tilt = endCamera.tilt;
    m3.heading = endCamera.heading;
  }
}

function sync3dCameraToSelection() {
  if (!kumaAreaState.map3d) return;
  const id = kumaAreaState.selectedId;
  const peak = HAKUBA_SKI_PEAKS.find(p => p.id === id);
  if (peak) {
    fly3dCameraTo(peak.lat, peak.lng, 2300, 67, peak.elevM, -65);
    return;
  }
  if (id === 'home') {
    fly3dCameraTo(KUMA_HOME.lat, KUMA_HOME.lng, 2400, DEFAULT_3D_TILT);
  } else if (id === 'ref-hakuba47') {
    fly3dCameraTo((KUMA_HOME.lat + HAKUBA47_REF.lat) / 2, (KUMA_HOME.lng + HAKUBA47_REF.lng) / 2, 4200, 65);
  } else {
    const poi = KUMA_POIS.find(p => p.id === id);
    if (poi) {
      const range = poi.walkable ? 1200 : (poi.distKm > 10 ? 3500 : 2200);
      fly3dCameraTo(poi.lat, poi.lng, range, DEFAULT_3D_TILT);
    }
  }
}

async function initKumaGoogleMap() {
  if (kumaAreaState.initialized || kumaAreaState.initializing || kumaAreaState.authError) return;
  const el = document.getElementById('kumaGoogleMap');
  if (!el) return;

  kumaAreaState.initializing = true;
  try {
    const cfg = await fetchMapsConfig();
    const apiKey = typeof cfg?.apiKey === 'string' ? cfg.apiKey.trim() : '';
    const mapId = typeof cfg?.mapId === 'string' && cfg.mapId.trim() ? cfg.mapId.trim() : 'DEMO_MAP_ID';

    if (!apiKey) {
      kumaAreaState.authError = 'missing_key';
      renderKumaMapAlert();
      return;
    }

    window.gm_authFailure = () => {
      kumaAreaState.authError = 'auth';
      renderKumaMapAlert();
    };

    if (!kumaAreaState.optionsConfigured) {
      setOptions({
        key: apiKey,
        v: 'weekly',
        language: state.lang === 'en' ? 'en' : 'ja',
        region: 'JP'
      });
      kumaAreaState.optionsConfigured = true;
    }

    const [mapsLib, markerLib, coreLib] = await Promise.all([
      importLibrary('maps'),
      importLibrary('marker'),
      importLibrary('core')
    ]);

    const { Map, Circle, Polyline, RenderingType } = mapsLib;
    const { AdvancedMarkerElement, PinElement } = markerLib;
    const { LatLngBounds } = coreLib;

    const map = new Map(el, {
      center: { lat: 36.6885, lng: 137.8485 },
      zoom: 14.5,
      mapId,
      renderingType: RenderingType?.VECTOR || 'VECTOR',
      tilt: DEFAULT_VECTOR_TILT,
      heading: DEFAULT_VECTOR_HEADING,
      tiltInteractionEnabled: true,
      headingInteractionEnabled: true,
      rotateControl: true,
      mapTypeId: kumaAreaState.mapTypeId === '3d' ? 'roadmap' : kumaAreaState.mapTypeId,
      mapTypeControl: false,
      streetViewControl: true,
      fullscreenControl: false,
      zoomControl: true,
      gestureHandling: 'cooperative',
      internalUsageAttributionIds: ['gmp_git_agentskills_v1']
    });

    map.setTiltInteractionEnabled?.(true);
    map.setHeadingInteractionEnabled?.(true);

    kumaAreaState.map = map;
    kumaAreaState.libs = { Map, Circle, Polyline, RenderingType, AdvancedMarkerElement, PinElement, LatLngBounds };
    syncKumaTileButtons();

    // Distance rings around KUMA (500m walkable, 2000m ~5 min drive)
    const ring500 = new Circle({
      map,
      center: { lat: KUMA_HOME.lat, lng: KUMA_HOME.lng },
      radius: 500,
      strokeColor: '#6D28D9',
      strokeOpacity: 0.6,
      strokeWeight: 1.8,
      fillColor: '#6D28D9',
      fillOpacity: 0.06,
      clickable: false
    });
    const ring2000 = new Circle({
      map,
      center: { lat: KUMA_HOME.lat, lng: KUMA_HOME.lng },
      radius: 2000,
      strokeColor: '#475569',
      strokeOpacity: 0.35,
      strokeWeight: 1.2,
      fillOpacity: 0,
      clickable: false
    });
    kumaAreaState.rings = [ring500, ring2000];

    // KUMA home anchor
    const homeMarker = new AdvancedMarkerElement({
      map,
      position: { lat: KUMA_HOME.lat, lng: KUMA_HOME.lng },
      title: t(KUMA_HOME.nameJa, KUMA_HOME.nameEn),
      zIndex: 900
    });
    homeMarker.append(buildHomeMarkerNode(kumaAreaState.selectedId === 'home'));
    homeMarker.addListener('click', () => selectKumaSpot('home', { pan: true }));
    kumaAreaState.homeMarker = homeMarker;

    // Hakuba47 reference pin
    const refMarker = new AdvancedMarkerElement({
      map,
      position: { lat: HAKUBA47_REF.lat, lng: HAKUBA47_REF.lng },
      title: t(HAKUBA47_REF.nameJa, HAKUBA47_REF.nameEn),
      zIndex: 300
    });
    refMarker.append(buildRefMarkerNode());
    refMarker.addListener('click', () => selectKumaSpot('ref-hakuba47', { pan: true }));
    kumaAreaState.refMarker = refMarker;

    kumaAreaState.initialized = true;
    kumaAreaState.authError = null;
    renderKumaMapAlert();
    renderKumaMarkers();
  } catch (err) {
    console.error('[hakuba-area] Google Maps init failed:', err);
    kumaAreaState.authError = 'load_failed';
    renderKumaMapAlert();
  } finally {
    kumaAreaState.initializing = false;
  }
}

function renderKumaMarkers() {
  const map = kumaAreaState.map;
  const libs = kumaAreaState.libs;
  if (map && libs) {
    const { AdvancedMarkerElement, Polyline } = libs;

    // Clear old POI markers
    Object.values(kumaAreaState.markers).forEach(m => {
      m.map = null;
    });
    kumaAreaState.markers = {};

    if (kumaAreaState.homeMarker) {
      kumaAreaState.homeMarker.title = t(KUMA_HOME.nameJa, KUMA_HOME.nameEn);
      kumaAreaState.homeMarker.replaceChildren(buildHomeMarkerNode(kumaAreaState.selectedId === 'home'));
    }
    if (kumaAreaState.refMarker) {
      kumaAreaState.refMarker.title = t(HAKUBA47_REF.nameJa, HAKUBA47_REF.nameEn);
      kumaAreaState.refMarker.replaceChildren(buildRefMarkerNode());
    }

    const list = getFilteredKumaPois();
    list.forEach(poi => {
      const isSel = kumaAreaState.selectedId === poi.id;
      const marker = new AdvancedMarkerElement({
        map,
        position: { lat: poi.lat, lng: poi.lng },
        title: t(poi.nameJa, poi.nameEn),
        zIndex: isSel ? 800 : (poi.trending ? 450 : 200)
      });
      marker.append(buildPoiMarkerNode(poi, isSel));
      marker.addListener('click', () => selectKumaSpot(poi.id, { pan: true }));
      kumaAreaState.markers[poi.id] = marker;
    });

    // Update dashed route connector line from KUMA to selected spot
    if (kumaAreaState.routeLine) {
      kumaAreaState.routeLine.setMap(null);
      kumaAreaState.routeLine = null;
    }

    let target = null;
    let lineColor = '#2563A6';
    const selPoi = KUMA_POIS.find(p => p.id === kumaAreaState.selectedId);
    if (selPoi && kumaAreaState.markers[selPoi.id]) {
      target = { lat: selPoi.lat, lng: selPoi.lng };
      lineColor = getKumaCat(selPoi.cat).color;
    } else if (kumaAreaState.selectedId === 'ref-hakuba47') {
      target = { lat: HAKUBA47_REF.lat, lng: HAKUBA47_REF.lng };
      lineColor = '#2563A6';
    }

    if (target) {
      kumaAreaState.routeLine = new Polyline({
        map,
        path: [
          { lat: KUMA_HOME.lat, lng: KUMA_HOME.lng },
          target
        ],
        strokeOpacity: 0,
        icons: [
          {
            icon: {
              path: 'M 0,-1 0,1',
              strokeOpacity: 0.9,
              strokeColor: lineColor,
              strokeWeight: 3,
              scale: 3
            },
            offset: '0',
            repeat: '14px'
          }
        ],
        clickable: false,
        zIndex: 50
      });
    }
  }

  if (kumaAreaState.map3d) {
    renderKuma3dOverlays();
  }
}

function renderKumaCategoryBar() {
  const bar = document.getElementById('kumaCategoryBar');
  if (!bar) return;
  bar.innerHTML = KUMA_CATEGORIES.map(cat => {
    const count = cat.id === 'all'
      ? KUMA_POIS.length
      : KUMA_POIS.filter(p => p.cat === cat.id).length;
    const active = kumaAreaState.category === cat.id;
    return `<button type="button" class="kuma-cat-btn${active ? ' active' : ''}" style="--cat-color:${cat.color};--cat-soft:${cat.soft};" aria-pressed="${active}" onclick="setKumaCategory('${cat.id}')">
      <span aria-hidden="true">${cat.icon}</span>
      <span>${t(cat.labelJa, cat.labelEn)}</span>
      <span class="kuma-cat-count">${count}</span>
    </button>`;
  }).join('');
}

function renderKumaScenarioBar() {
  const bar = document.getElementById('kumaScenarioBar');
  if (!bar) return;
  bar.innerHTML = `<span class="kuma-scenario-label">${t('ファミリー目的別：', 'Family quick filters:')}</span>` +
    KUMA_SCENARIOS.map(sc => {
      const active = kumaAreaState.scenario === sc.id;
      return `<button type="button" class="kuma-scenario-chip${active ? ' active' : ''}" aria-pressed="${active}" onclick="setKumaScenario('${sc.id}')">
        <span aria-hidden="true">${sc.icon}</span>
        <span>${t(sc.labelJa, sc.labelEn)}</span>
      </button>`;
    }).join('');
}

function renderKumaDetailPanel() {
  const panel = document.getElementById('kumaDetailPanel');
  if (!panel) return;

  if (kumaAreaState.selectedId === 'ref-hakuba47') {
    panel.innerHTML = `
      <div class="kuma-detail-head">
        <span class="kuma-detail-cat" style="background:#EBF2FA;color:#2563A6;border-color:#B6D0EE;">⛷ ${t('ゲレンデ拠点', 'Ski Resort Base')}</span>
        <span class="kuma-detail-dist">${t('🚗 車約5分（約2.5km）', '🚗 ~5 min drive (~2.5km)')}</span>
      </div>
      <h3 class="kuma-detail-title">${t(HAKUBA47_REF.nameJa, HAKUBA47_REF.nameEn)}</h3>
      <p class="kuma-detail-area">${t(HAKUBA47_REF.areaJa, HAKUBA47_REF.areaEn)}</p>
      <p class="kuma-detail-desc">${t('KUMA から車で約5分のメインゲレンデ。ゴンドラ Line 8 や初心者攻略ルート、リアルタイムのライブカメラは「08 白馬47攻略ルート」で確認できます。', 'Main ski base just ~5 min drive from KUMA. View Gondola Line 8, beginner runs, and live slope cameras in Chapter 08.')}</p>
      <div class="kuma-detail-actions">
        <button type="button" class="kuma-action-primary" onclick="selectChapter('ch08')">${t('⛷ 白馬47攻略＆ライブカメラへ →', '⛷ Open Hakuba47 Route & Cams →')}</button>
        <a class="kuma-action-secondary" href="https://www.google.com/maps/dir/?api=1&origin=${KUMA_HOME.lat},${KUMA_HOME.lng}&destination=${HAKUBA47_REF.lat},${HAKUBA47_REF.lng}&travelmode=driving" target="_blank" rel="noopener noreferrer">${t('Google Maps で経路 ↗', 'Directions ↗')}</a>
      </div>
    `;
    return;
  }

  const skiPeak = HAKUBA_SKI_PEAKS.find(p => p.id === kumaAreaState.selectedId);
  if (skiPeak) {
    panel.innerHTML = `
      <div class="kuma-detail-head">
        <span class="kuma-detail-cat" style="background:#E0F2FE;color:#0369A1;border-color:#7DD3FC;">${skiPeak.glyph} ${t('スキー山頂・ゴンドラ', 'Ski Summit & Gondola')}</span>
        <span class="kuma-detail-dist">${t(`標高 ${skiPeak.elevM.toLocaleString()}m`, `Elev. ${skiPeak.elevM.toLocaleString()}m`)}</span>
      </div>
      <h3 class="kuma-detail-title">${t(skiPeak.nameJa, skiPeak.nameEn)}</h3>
      <p class="kuma-detail-area">🏔 ${t(skiPeak.areaJa, skiPeak.areaEn)}</p>
      <p class="kuma-detail-desc">${t(skiPeak.descJa, skiPeak.descEn)}</p>
      <div class="kuma-detail-actions">
        ${skiPeak.hasCh08 ? `<button type="button" class="kuma-action-primary" onclick="selectChapter('ch08')">${t('⛷ 白馬47攻略＆ライブカメラへ →', '⛷ Open Hakuba47 Route & Cams →')}</button>` : ''}
        <a class="${skiPeak.hasCh08 ? 'kuma-action-secondary' : 'kuma-action-primary'}" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(skiPeak.mapQuery)}" target="_blank" rel="noopener noreferrer">${t('Google Maps で確認 ↗', 'View on Google Maps ↗')}</a>
      </div>
    `;
    return;
  }

  const poi = KUMA_POIS.find(p => p.id === kumaAreaState.selectedId);
  if (!poi) {
    const walkCount = KUMA_POIS.filter(p => p.walkable).length;
    const rentalCount = KUMA_POIS.filter(p => p.cat === 'rental').length;
    const onsenCount = KUMA_POIS.filter(p => p.cat === 'onsen').length;
    const petCount = KUMA_POIS.filter(p => p.cat === 'pet').length;
    panel.innerHTML = `
      <div class="kuma-detail-head">
        <span class="kuma-detail-cat" style="background:#F5F3FF;color:#6D28D9;border-color:#DDD6FE;">🏠 ${t('宿泊拠点', 'BASE STAY')}</span>
        <span class="kuma-detail-dist">${t(`全${KUMA_POIS.length}スポット掲載`, `${KUMA_POIS.length} spots mapped`)}</span>
      </div>
      <h3 class="kuma-detail-title">${t(KUMA_HOME.nameJa, KUMA_HOME.nameEn)}</h3>
      <p class="kuma-detail-area">${t(KUMA_HOME.areaJa, KUMA_HOME.areaEn)}</p>
      <p class="kuma-detail-desc">${t(KUMA_HOME.descJa, KUMA_HOME.descEn)}</p>
      <div class="kuma-home-stats">
        <button type="button" class="kuma-stat-pill" onclick="setKumaScenario('walk')">
          <strong>${walkCount}</strong>
          <span>${t('徒歩圏スポット', 'Walkable')}</span>
        </button>
        <button type="button" class="kuma-stat-pill" onclick="setKumaCategory('rental')">
          <strong>${rentalCount}</strong>
          <span>${t('スキーレンタル', 'Ski Rentals')}</span>
        </button>
        <button type="button" class="kuma-stat-pill" onclick="setKumaCategory('onsen')">
          <strong>${onsenCount}</strong>
          <span>${t('日帰り温泉', 'Onsen')}</span>
        </button>
        <button type="button" class="kuma-stat-pill" onclick="setKumaCategory('pet')">
          <strong>${petCount}</strong>
          <span>${t('ペットホテル', 'Pet Hotels')}</span>
        </button>
      </div>
      <div class="kuma-detail-actions">
        <a class="kuma-action-primary" href="${KUMA_HOME.url}" target="_blank" rel="noopener noreferrer">${t('KUMA を Google Maps で開く ↗', 'Open KUMA in Google Maps ↗')}</a>
      </div>
      <p class="kuma-detail-hint">${t('💡 地図上のピンまたは下のカードを押すと、KUMAからの距離・利用ポイント・経路リンクが表示されます。', '💡 Tap any map pin or card below to view distance from KUMA, tips, and turn-by-turn directions.')}</p>
    `;
    return;
  }

  const cat = getKumaCat(poi.cat);
  const tags = [];
  if (poi.walkable) tags.push(`<span class="kuma-mini-tag tag-walk">${t('🚶 徒歩OK', '🚶 Walkable')}</span>`);
  if (poi.trending) tags.push(`<span class="kuma-mini-tag tag-trend">${t('🔥 話題', '🔥 Trending')}</span>`);
  if (poi.restday) tags.push(`<span class="kuma-mini-tag tag-rest">${t('❄ 休養日◎', '❄ Rest Day')}</span>`);
  if (poi.takeout) tags.push(`<span class="kuma-mini-tag tag-takeout">${t('🥡 テイクアウト', '🥡 Takeout')}</span>`);

  const tipHeading = poi.cat === 'pet'
    ? t('🐾 ペット連れ・お預かりのポイント', '🐾 Pet Boarding & Care Notes')
    : poi.cat === 'rental'
      ? t('🎿 スキーレンタル＆ファミリー利用のポイント', '🎿 Ski Rental & Family Fitting Tips')
      : t('👨‍👩‍👧‍👦 小学生ファミリーのおすすめポイント', '👨‍👩‍👧‍👦 Why Elementary Families Love It');

  panel.innerHTML = `
    <div class="kuma-detail-head">
      <span class="kuma-detail-cat" style="background:${cat.soft};color:${cat.color};border-color:${cat.color}33;">${cat.icon} ${t(cat.labelJa, cat.labelEn)}</span>
      <span class="kuma-detail-dist">${formatTravelTag(poi)}</span>
    </div>
    <h3 class="kuma-detail-title">${t(poi.nameJa, poi.nameEn)}</h3>
    <p class="kuma-detail-area">📍 ${t(poi.areaJa, poi.areaEn)} · <strong>${t(poi.badgeJa, poi.badgeEn)}</strong></p>
    ${tags.length ? `<div class="kuma-detail-tags">${tags.join('')}</div>` : ''}
    <div class="kuma-detail-family-box">
      <div class="kuma-detail-family-label">${tipHeading}</div>
      <p>${t(poi.familyTipJa, poi.familyTipEn)}</p>
    </div>
    <div class="kuma-detail-hours">
      <span>🕒 ${t('営業目安：', 'Hours: ')}</span>
      <span>${t(poi.hoursJa, poi.hoursEn)}</span>
    </div>
    <div class="kuma-detail-actions">
      <a class="kuma-action-primary" href="${buildDirectionsUrl(poi)}" target="_blank" rel="noopener noreferrer">${t('KUMA からの経路を見る ↗', 'Directions from KUMA ↗')}</a>
      <a class="kuma-action-secondary" href="${buildPlaceUrl(poi)}" target="_blank" rel="noopener noreferrer">${t('Google Maps で確認 ↗', 'View on Google Maps ↗')}</a>
    </div>
  `;
}

function renderKumaSpotGrid() {
  const grid = document.getElementById('kumaSpotGrid');
  const countEl = document.getElementById('kumaSpotCount');
  if (!grid) return;

  const list = getFilteredKumaPois();
  if (countEl) {
    countEl.textContent = t(`${list.length} 件表示（KUMAから近い順）`, `${list.length} spots (nearest to KUMA)`);
  }

  if (!list.length) {
    grid.innerHTML = `<div class="kuma-empty-state">
      <p>${t('この条件に一致するスポットがありません。フィルターをリセットしてください。', 'No spots match this filter combination. Try resetting filters.')}</p>
      <button type="button" class="pill-btn active-primary" onclick="resetKumaFilters()">${t('フィルターをリセット', 'Reset Filters')}</button>
    </div>`;
    return;
  }

  grid.innerHTML = list.map(poi => {
    const cat = getKumaCat(poi.cat);
    const active = kumaAreaState.selectedId === poi.id;
    return `<button type="button" class="kuma-spot-card${active ? ' active' : ''}" style="--cat-color:${cat.color};--cat-soft:${cat.soft};" onclick="selectKumaSpot('${poi.id}', { pan: true, scrollMap: true })">
      <div class="kuma-card-top">
        <span class="kuma-card-cat">${cat.icon} ${t(cat.labelJa, cat.labelEn)}</span>
        <span class="kuma-card-dist${poi.walkable ? ' is-walk' : ''}">${formatTravelShort(poi)}</span>
      </div>
      <div class="kuma-card-title">${t(poi.nameJa, poi.nameEn)}</div>
      <div class="kuma-card-sub">
        <span>${t(poi.areaJa, poi.areaEn)}</span>
        <span class="kuma-card-badge${poi.trending ? ' is-trend' : ''}">${t(poi.badgeJa, poi.badgeEn)}</span>
      </div>
      <p class="kuma-card-desc">${t(poi.familyTipJa, poi.familyTipEn)}</p>
    </button>`;
  }).join('');
}

function fitPointsWithMaxZoom(points, maxZoom) {
  if (kumaAreaState.mapTypeId === '3d' && kumaAreaState.map3d && points.length) {
    let minLat = 90, maxLat = -90, minLng = 180, maxLng = -180;
    points.forEach(pt => {
      minLat = Math.min(minLat, pt.lat);
      maxLat = Math.max(maxLat, pt.lat);
      minLng = Math.min(minLng, pt.lng);
      maxLng = Math.max(maxLng, pt.lng);
    });
    const centerLat = (minLat + maxLat) / 2;
    const centerLng = (minLng + maxLng) / 2;
    const latSpanM = (maxLat - minLat) * 111000;
    const lngSpanM = (maxLng - minLng) * 89000;
    const span = Math.max(latSpanM, lngSpanM, 800);
    const minRange = kumaAreaState.scenario === 'walk' ? 950 : 1400;
    const range = Math.min(48000, Math.max(minRange, span * 1.9));
    fly3dCameraTo(centerLat, centerLng, range, range > 15000 ? 52 : DEFAULT_3D_TILT);
    return;
  }

  const map = kumaAreaState.map;
  const libs = kumaAreaState.libs;
  if (!map || !libs || !points.length) return;

  if (points.length === 1) {
    map.panTo(points[0]);
    map.setZoom(Math.min(15, maxZoom));
    return;
  }

  const bounds = new libs.LatLngBounds();
  points.forEach(pt => bounds.extend(pt));
  map.fitBounds(bounds, { top: 56, right: 44, bottom: 44, left: 44 });

  if (window.google?.maps?.event) {
    window.google.maps.event.addListenerOnce(map, 'idle', () => {
      if ((map.getZoom() || 14) > maxZoom) {
        map.setZoom(maxZoom);
      }
    });
  }
}

function selectKumaSpot(id, opts = {}) {
  kumaAreaState.selectedId = id;
  renderKumaMarkers();
  renderKumaDetailPanel();
  renderKumaSpotGrid();

  if (kumaAreaState.isFullscreen && id !== 'home') {
    setKumaFsPanelOpen(true);
  }

  if (opts.pan) {
    if (kumaAreaState.mapTypeId === '3d' && kumaAreaState.map3d) {
      sync3dCameraToSelection();
    } else if (kumaAreaState.map) {
      const map = kumaAreaState.map;
      if (id === 'home') {
        map.panTo({ lat: KUMA_HOME.lat, lng: KUMA_HOME.lng });
        map.setZoom(15);
      } else if (id === 'ref-hakuba47') {
        fitPointsWithMaxZoom([
          { lat: KUMA_HOME.lat, lng: KUMA_HOME.lng },
          { lat: HAKUBA47_REF.lat, lng: HAKUBA47_REF.lng }
        ], 15);
      } else {
        const peak = HAKUBA_SKI_PEAKS.find(p => p.id === id);
        if (peak) {
          map.panTo({ lat: peak.lat, lng: peak.lng });
          map.setZoom(14);
        } else {
          const poi = KUMA_POIS.find(p => p.id === id);
          if (poi) {
            const targetZoom = poi.walkable ? 16 : (poi.distKm > 10 ? 13 : Math.max(map.getZoom() || 14, 14));
            map.panTo({ lat: poi.lat, lng: poi.lng });
            map.setZoom(targetZoom);
          }
        }
      }
    }
  }

  if (opts.scrollMap && !kumaAreaState.isFullscreen) {
    const stage = document.querySelector('#ch08b .kuma-map-stage');
    if (stage && typeof stage.getBoundingClientRect === 'function') {
      const rect = stage.getBoundingClientRect();
      if (rect.top < 80 || rect.bottom > window.innerHeight + 60) {
        stage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }
}

function setKumaCategory(catId) {
  kumaAreaState.category = catId;
  const filtered = getFilteredKumaPois();
  if (kumaAreaState.selectedId !== 'home' && !filtered.some(p => p.id === kumaAreaState.selectedId)) {
    kumaAreaState.selectedId = filtered.length ? filtered[0].id : 'home';
  }
  renderKumaCategoryBar();
  renderKumaMarkers();
  renderKumaDetailPanel();
  renderKumaSpotGrid();
  fitKumaMapBounds();
}

function setKumaScenario(scId) {
  kumaAreaState.scenario = kumaAreaState.scenario === scId && scId !== 'none' ? 'none' : scId;
  if (kumaAreaState.scenario !== 'none') {
    kumaAreaState.category = 'all';
  }
  const filtered = getFilteredKumaPois();
  if (kumaAreaState.selectedId !== 'home' && !filtered.some(p => p.id === kumaAreaState.selectedId)) {
    kumaAreaState.selectedId = filtered.length ? filtered[0].id : 'home';
  }
  renderKumaCategoryBar();
  renderKumaScenarioBar();
  renderKumaMarkers();
  renderKumaDetailPanel();
  renderKumaSpotGrid();
  fitKumaMapBounds();
}

function resetKumaFilters() {
  kumaAreaState.category = 'all';
  kumaAreaState.scenario = 'none';
  kumaAreaState.selectedId = 'home';
  renderKumaCategoryBar();
  renderKumaScenarioBar();
  renderKumaMarkers();
  renderKumaDetailPanel();
  renderKumaSpotGrid();
  fitKumaMapBounds();
}

function centerKumaMap() {
  selectKumaSpot('home', { pan: true });
}

function fitKumaMapBounds() {
  const list = getFilteredKumaPois();
  // Keep default "All" view framed on Hakuba Valley unless a specific wide category (e.g. Pet Hotels) is active
  const visibleForBounds = (kumaAreaState.category === 'all' && kumaAreaState.scenario === 'none')
    ? list.filter(p => p.distKm <= 10)
    : list;
  const pts = [{ lat: KUMA_HOME.lat, lng: KUMA_HOME.lng }];
  visibleForBounds.forEach(p => pts.push({ lat: p.lat, lng: p.lng }));
  const maxZ = kumaAreaState.scenario === 'walk' ? 16 : 15;
  fitPointsWithMaxZoom(pts, maxZ);
}

function refreshKumaAreaMap() {
  renderKumaCategoryBar();
  renderKumaScenarioBar();
  renderKumaDetailPanel();
  renderKumaSpotGrid();
  renderKumaMapAlert();
  syncKumaTileButtons();
  syncKumaFullscreenUi();

  if (!kumaAreaState.initialized) {
    initKumaGoogleMap();
  } else {
    renderKumaMarkers();
  }
}

window.refreshKumaAreaMap = refreshKumaAreaMap;
window.setKumaCategory = setKumaCategory;
window.setKumaScenario = setKumaScenario;
window.selectKumaSpot = selectKumaSpot;
window.setKumaMapTile = setKumaMapTile;
window.rotateKumaMap = rotateKumaMap;
window.toggleKumaTilt = toggleKumaTilt;
window.toggleKumaWinter3d = toggleKumaWinter3d;
window.flyKumaSkiPanorama = flyKumaSkiPanorama;
window.toggleKumaFullscreen = toggleKumaFullscreen;
window.toggleKumaFsPanel = toggleKumaFsPanel;
window.centerKumaMap = centerKumaMap;
window.fitKumaMapBounds = fitKumaMapBounds;
window.resetKumaFilters = resetKumaFilters;

if (typeof state !== 'undefined' && state.activeChapter === 'ch08b') {
  refreshKumaAreaMap();
}
