/**
 * Shared trip data — modules B/C/D fill their sections without overwriting others.
 * Attach to window.TOKYO_DATA
 */
(function (global) {
  "use strict";

  const hotel = {
    nameZh: "KOKO Hotel Premier 日本橋濱町",
    nameEn: "Koko Hotel Premier Nihonbashi Hamacho",
    areaZh: "日本橋濱町",
    mapsQuery: "Koko Hotel Premier Nihonbashi Hamacho",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Koko+Hotel+Premier+Nihonbashi+Hamacho",
    stationsZh: [
      "都營新宿線・濱町站（步行約 1 分）",
      "日比谷線／淺草線・人形町站（步行約 6 分）",
      "半藏門線・水天宮前站（步行約 8–10 分）"
    ]
  };

  // Module B fills: weatherDays, days, spots（靜態天氣 · DESIGN.md §8）
  // 地理＋天氣：建議節奏（可在「景點」自行改 Day）
  // Day1 淺草暖身；Day2 江之島＋桑拿；Day3 上野／秋葉原（teamLab／台場在景點池可自行排）；
  // Day4 西東京；Day5 新宿收尾。河口湖／忠霊塔因土砂風險不進可選池。
  const weatherDays = [
    {
      date: "2026-09-11",
      dayIndex: 1,
      labelZh: "Day1 · 9/11 五",
      condition: "patchy_rain",
      conditionZh: "偶陣雨可能",
      highC: 30,
      lowC: 25,
      precipMm: 4,
      humidityHint: "悶熱，多補水",
      planningTipZh: "機場→酒店優先；建議淺草暖身，備折疊傘（可在景點頁改排）",
      sourceNote: "靜態快照 · 2026-03 綜合季節展望"
    },
    {
      date: "2026-09-12",
      dayIndex: 2,
      labelZh: "Day2 · 9/12 六",
      condition: "partly_cloudy",
      conditionZh: "多雲偏晴熱",
      highC: 32,
      lowC: 26,
      precipMm: 0.5,
      humidityHint: "高溫，避開正午暴晒",
      planningTipZh: "建議江之島＋HIDEOUT；早出、多補水、預留桑拿預約",
      sourceNote: "靜態快照 · 2026-03 綜合季節展望"
    },
    {
      date: "2026-09-13",
      dayIndex: 3,
      labelZh: "Day3 · 9/13 日",
      condition: "overcast",
      conditionZh: "陰天悶熱",
      highC: 30,
      lowC: 25,
      precipMm: 1,
      humidityHint: "悶熱，備薄外套",
      planningTipZh: "陰天適合室內：秋葉原／博物館，或自行排 teamLab／台場",
      sourceNote: "靜態快照 · 2026-03 綜合季節展望"
    },
    {
      date: "2026-09-14",
      dayIndex: 4,
      labelZh: "Day4 · 9/14 一",
      condition: "patchy_rain",
      conditionZh: "偶雨可能",
      highC: 31,
      lowC: 25,
      precipMm: 5,
      humidityHint: "仍熱，攜雨具",
      planningTipZh: "建議神宮綠地＋澀谷；半天戶外＋半天室內，攜雨具",
      sourceNote: "靜態快照 · 2026-03 綜合季節展望"
    },
    {
      date: "2026-09-15",
      dayIndex: 5,
      labelZh: "Day5 · 9/15 二",
      condition: "partly_cloudy",
      conditionZh: "多雲偏晴",
      highC: 30,
      lowC: 24,
      precipMm: 1,
      humidityHint: "回程日，精簡行程",
      planningTipZh: "建議御苑＋採買；預留機場緩衝；東京駅可掃伴手禮",
      sourceNote: "靜態快照 · 2026-03 綜合季節展望"
    }
  ];

  /** 預設景點→Day 對照（null＝在池中未排；使用者可在景點頁改） */
  const planDefaults = {
    sensoji: 1,
    "tokyo-station": 1,
    enoshima: 2,
    "hideout-sauna": 2,
    ueno: 3,
    akihabara: 3,
    "meiji-jingu": 4,
    "yoyogi-park": 4,
    omotesando: 4,
    "shibuya-sky": 4,
    shibuya: 4,
    "shinjuku-gyoen": 5,
    shinjuku: 5,
    // 可選池：自行指派到任一 Day
    "teamlab-planets": null,
    odaiba: null,
    nihonbashi: null
  };

  /** 土砂風險等：不進可選池 */
  const unavailableSpotIds = ["kawaguchiko", "chureito"];

  const spots = [
    {
      id: "akihabara",
      nameZh: "秋葉原",
      areaZh: "秋葉原",
      summaryZh: "電器・動漫・室內為主，抵達日偶雨也很合適。",
      recommendedRouteZh:
        "從酒店步行約 6 分至人形町站 → 日比谷線往北千住方向 → 秋葉原站（約 1 站，約 3 分）。出站即進入電器街與地下街覆蓋區。",
      nearbyFoodIds: ["food-aki-ramen", "food-sushi-zanmai", "food-yaki-gyu-kaku"],
      outdoor: false,
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E7%A7%8B%E8%91%89%E5%8E%9F",
      imageUrl: "images/spots/akihabara.jpg",
      imageAltZh: "秋葉原電器街街景"
    },
    {
      id: "nihonbashi",
      nameZh: "日本橋・COREDO",
      areaZh: "日本橋",
      summaryZh: "酒店周邊暖身：橋樑與商場室內冷氣，適合抵達午後。",
      recommendedRouteZh:
        "從酒店沿清洲橋通／濱町方向步行約 10–15 分至日本橋；或步行至人形町站搭淺草線 1 站至日本橋站。COREDO 室町可躲雨休息。",
      nearbyFoodIds: [
        "food-hotel-specialty",
        "food-hotel-sushi",
        "food-hotel-yaki",
        "food-ramen-ippudo",
        "food-yaki-tan",
        "food-specialty-soba",
        "food-specialty-monja",
        "food-tokyo-ichibangai"
      ],
      outdoor: true,
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%97%A5%E6%9C%AC%E6%A9%8B+COREDO",
      imageUrl: "images/spots/nihonbashi.jpg",
      imageAltZh: "日本橋橋樑與周邊街景"
    },
    {
      id: "tokyo-station",
      nameZh: "東京駅・一番街／地下美食",
      areaZh: "丸之內・八重洲（酒店很近）",
      summaryZh:
        "從濱町／日本橋過去約 15–25 分（步行或地鐵）。地下有一番街伴手禮、GranSta、拉麵街、Kitchen Street——吃與買都很齊，回程前也很適合掃貨。",
      recommendedRouteZh:
        "① 步行：酒店→日本橋方向往東京駅約 20–25 分。② 電車：人形町／日本橋 → 東京駅（銀座線／淺草線轉乘，約 10–15 分）。地下街出閘前／出閘後都有美食區，注意「駅構内」與「駅前」標示。",
      nearbyFoodIds: [
        "food-tokyo-ramen-street",
        "food-ramen-rokurinsha",
        "food-sushi-hanamaru",
        "food-tokyo-gransta",
        "food-tokyo-ichibangai",
        "food-tokyo-kitchen"
      ],
      outdoor: false,
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%9D%B1%E4%BA%AC%E9%A7%85%E4%B8%80%E7%95%AA%E8%A1%97",
      mapsLinks: [
        {
          labelZh: "酒店 → 東京駅",
          url: "https://www.google.com/maps/dir/?api=1&origin=Koko+Hotel+Premier+Nihonbashi+Hamacho&destination=%E6%9D%B1%E4%BA%AC%E9%A7%85&travelmode=transit"
        },
        {
          labelZh: "一番街地圖",
          url: "https://www.google.com/maps/search/?api=1&query=%E6%9D%B1%E4%BA%AC%E9%A7%85%E4%B8%80%E7%95%AA%E8%A1%97"
        },
        {
          labelZh: "GranSta",
          url: "https://www.google.com/maps/search/?api=1&query=GranSta+%E6%9D%B1%E4%BA%AC%E9%A7%85"
        }
      ],
      imageUrl: "images/spots/tokyo-station.jpg",
      imageAltZh: "東京駅丸之內紅磚站舍"
    },
    {
      id: "enoshima",
      nameZh: "江之島",
      areaZh: "藤澤・江之島",
      summaryZh: "海岸與島上神社步道；排在五日中最晴熱日，避開正午暴晒。午後可接片瀨海岸 HIDEOUT 桑拿。",
      recommendedRouteZh:
        "酒店步行至濱町站 → 都營新宿線至新宿（約 20 分）→ 轉小田急線急行／快速急行至片瀨江之島（約 60–70 分），步行至江之島入口。回程原路；預留傍晚尖峰緩衝。亦可新宿→藤澤轉江之島電鐵。",
      nearbyFoodIds: ["food-day2-local"],
      outdoor: true,
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%B1%9F%E3%81%AE%E5%B3%B6",
      mapsLinks: [
        {
          labelZh: "電車：酒店 → 片瀨江之島",
          url: "https://www.google.com/maps/dir/?api=1&origin=Koko+Hotel+Premier+Nihonbashi+Hamacho&destination=%E7%89%87%E7%80%AC%E6%B1%9F%E3%83%8E%E5%B3%B6%E9%A7%85&travelmode=transit"
        },
        {
          labelZh: "江之島地圖／入口",
          url: "https://www.google.com/maps/search/?api=1&query=%E6%B1%9F%E3%81%AE%E5%B3%B6"
        }
      ],
      imageUrl: "images/spots/enoshima.jpg",
      imageAltZh: "江之島與遠方富士山"
    },
    {
      id: "hideout-sauna",
      nameZh: "HIDEOUT 私人桑拿",
      areaZh: "片瀨海岸・藤澤",
      summaryZh:
        "片瀨江之島站步行約 2 分的預約制私人桑拿（SAUNA HIDE OUT）。每場 2.5 小時、需泳裝；建議 Day2 逛完江之島後預約 16:00–18:30 檔，熱天「ととのう」再回東京。",
      recommendedRouteZh:
        "① 酒店→濱町站→都營新宿線→新宿→小田急急行／快速急行→片瀨江之島（總約 90–110 分）。② 出站沿海邊／片瀨海岸方向步行約 2 分至片瀬海岸2-6-9。③ 亦可：新宿→JR 至藤澤→江之電至湘南海岸公園再步行約 8 分。完全預約制：Coubic／電話 070-1189-4340。",
      nearbyFoodIds: ["food-day2-local"],
      outdoor: false,
      mapsUrl:
        "https://www.google.com/maps/search/?api=1&query=HIDEOUT+%E3%83%97%E3%83%A9%E3%82%A4%E3%83%99%E3%83%BC%E3%83%88%E3%82%B5%E3%82%A6%E3%83%8A+%E7%89%87%E7%80%AC%E6%B5%B7%E5%B2%B8",
      bestTimeZh: "首選 16:00–18:30（週六檔）；備選 13:00–15:30 躲正午熱",
      bookingUrl: "https://coubic.com/SAUNAHIDEOUT",
      mapsLinks: [
        {
          labelZh: "Google 地圖・店家位置",
          url: "https://www.google.com/maps/search/?api=1&query=HIDEOUT+%E3%83%97%E3%83%A9%E3%82%A4%E3%83%99%E3%83%BC%E3%83%88%E3%82%B5%E3%82%A6%E3%83%8A+%E7%89%87%E7%80%AC%E6%B5%B7%E5%B2%B8+2-6-9"
        },
        {
          labelZh: "電車路線：酒店 → HIDEOUT",
          url: "https://www.google.com/maps/dir/?api=1&origin=Koko+Hotel+Premier+Nihonbashi+Hamacho&destination=%E7%A5%9E%E5%A5%88%E5%B7%9D%E7%9C%8C%E8%97%A4%E6%B2%A2%E5%B8%82%E7%89%87%E7%80%AC%E6%B5%B7%E5%B2%B82-6-9+HIDEOUT&travelmode=transit"
        },
        {
          labelZh: "步行：片瀨江之島站 → 店",
          url: "https://www.google.com/maps/dir/?api=1&origin=%E7%89%87%E7%80%AC%E6%B1%9F%E3%83%8E%E5%B3%B6%E9%A7%85&destination=HIDEOUT+%E7%89%87%E7%80%AC%E6%B5%B7%E5%B2%B8+2-6-9&travelmode=walking"
        },
        {
          labelZh: "小田急：新宿 → 片瀨江之島",
          url: "https://www.google.com/maps/dir/?api=1&origin=%E6%96%B0%E5%AE%BF%E9%A7%85&destination=%E7%89%87%E7%80%AC%E6%B1%9F%E3%83%8E%E5%B3%B6%E9%A7%85&travelmode=transit"
        }
      ],
      imageUrl: "images/spots/hideout-sauna.jpg",
      imageAltZh: "片瀨海岸沙灘（HIDEOUT 桑拿鄰近海邊）"
    },
    {
      id: "ueno",
      nameZh: "上野",
      areaZh: "上野",
      summaryZh: "公園、博物館與阿美橫町；陰天適合步行，雨則轉室內館。",
      recommendedRouteZh:
        "酒店步行至人形町站 → 日比谷線直達上野（約 10–12 分）。出站往公園口／阿美橫方向。",
      nearbyFoodIds: ["food-ueno-ramen", "food-sushi-uobei", "food-yaki-ueno", "food-asakusa-tempura"],
      outdoor: true,
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E4%B8%8A%E9%87%8E%E5%85%AC%E5%9C%92",
      imageUrl: "images/spots/ueno.jpg",
      imageAltZh: "上野公園櫻花與步道"
    },
    {
      id: "sensoji",
      nameZh: "淺草・淺草寺",
      areaZh: "淺草",
      summaryZh: "雷門與仲見世；從酒店人形町搭淺草線直達，抵達日傍晚也很適合。",
      recommendedRouteZh:
        "從酒店直達：人形町搭淺草線至淺草站（約 10 分）。若已在上野：銀座線／都電／步行約 5–10 分。",
      nearbyFoodIds: [
        "food-asakusa-tempura",
        "food-specialty-dojo",
        "food-specialty-umeen",
        "food-sushi-asakusa",
        "food-yaki-asakusa"
      ],
      outdoor: true,
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%B5%85%E8%8D%89%E5%AF%BA",
      imageUrl: "images/spots/sensoji.jpg",
      imageAltZh: "淺草寺本堂與參拜人潮"
    },
    {
      id: "meiji-jingu",
      nameZh: "明治神宮",
      areaZh: "原宿",
      summaryZh: "参道巨木成蔭，東京最安靜的綠意入口；適合慢慢走，拍完再出原宿。",
      recommendedRouteZh:
        "酒店步行至水天宮前站 → 半藏門線直達明治神宮前（約 20–25 分）→ 南参道／原宿口。亦可半藏門線至澀谷再轉 JR 山手線一站至原宿。",
      nearbyFoodIds: ["food-meiji-maisui", "food-ramen-afuri"],
      outdoor: true,
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%98%8E%E6%B2%BB%E7%A5%9E%E5%AE%AE",
      imageUrl: "images/spots/meiji-jingu.jpg",
      imageAltZh: "明治神宮參道樹林"
    },
    {
      id: "yoyogi-park",
      nameZh: "代代木公園",
      areaZh: "原宿／代代木",
      summaryZh: "神宮旁的大草坪與林蔭步道；週末有街頭表演，比竹下通更舒服透氣。",
      recommendedRouteZh:
        "明治神宮北参道或原宿站步行即到；也可從澀谷沿公園邊散步北上。",
      nearbyFoodIds: ["food-meiji-maisui", "food-ramen-afuri"],
      outdoor: true,
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E4%BB%A3%E3%80%85%E6%9C%A8%E5%85%AC%E5%9C%92",
      imageUrl: "images/spots/yoyogi-park.jpg",
      imageAltZh: "代代木公園綠地與步道"
    },
    {
      id: "omotesando",
      nameZh: "表参道・建築散步",
      areaZh: "表参道",
      summaryZh: "並木道＋名建築立面，適合慢逛拍照；比純逛街更有「漂亮東京」感。",
      recommendedRouteZh:
        "明治神宮前站 A2／表参道站步行；可往南接到澀谷，或往北回原宿。",
      nearbyFoodIds: ["food-meiji-maisui", "food-ramen-afuri"],
      outdoor: true,
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E8%A1%A8%E5%8F%82%E9%81%93",
      imageUrl: "images/spots/omotesando.jpg",
      imageAltZh: "表参道街景與建築"
    },
    {
      id: "shibuya-sky",
      nameZh: "Shibuya Sky 展望",
      areaZh: "澀谷",
      summaryZh: "Scramble Square 頂樓開放式展望；傍晚到藍調時刻最美，建議線上預約。",
      recommendedRouteZh:
        "澀谷站直通 Scramble Square；電梯上展望層。雨天仍可室內層，頂部開放區視天氣。",
      nearbyFoodIds: [
        "food-shibuya-ramen",
        "food-sushi-midori",
        "food-yaki-jojoen",
        "food-yaki-champion",
        "food-specialty-torikizoku"
      ],
      outdoor: true,
      bestTimeZh: "16:30–18:30 藍調／夜景（需預約）",
      bookingUrl: "https://www.shibuya-scramble-square.com/sky/",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Shibuya+Sky",
      mapsLinks: [
        {
          labelZh: "地圖・Shibuya Sky",
          url: "https://www.google.com/maps/search/?api=1&query=Shibuya+Sky+Scramble+Square"
        }
      ],
      imageUrl: "images/spots/shibuya-sky.jpg",
      imageAltZh: "澀谷 Scramble Square 大樓外觀（Shibuya Sky）"
    },
    {
      id: "shibuya",
      nameZh: "澀谷十字路口・街角氛圍",
      areaZh: "澀谷",
      summaryZh: "人潮劇場般的 scramble；重點是觀察與拍照，不一定要狂買。可接宮下公園步道透氣。",
      recommendedRouteZh:
        "水天宮前半藏門線直達澀谷（約 25 分）。Hachiko／十字路口；累了上宮下公園或進商場休息。",
      nearbyFoodIds: [
        "food-shibuya-ramen",
        "food-sushi-midori",
        "food-sushi-numazu",
        "food-yaki-jojoen",
        "food-meiji-maisui"
      ],
      outdoor: true,
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%B8%8B%E8%B0%B7%E3%82%B9%E3%82%AF%E3%83%A9%E3%83%B3%E3%83%96%E3%83%AB%E4%BA%A4%E5%B7%AE%E7%82%B9",
      imageUrl: "images/spots/shibuya.jpg",
      imageAltZh: "澀谷十字路口人潮"
    },
    {
      id: "teamlab-planets",
      nameZh: "teamLab Planets 豊洲",
      areaZh: "豐洲",
      summaryZh:
        "沉浸式數位藝術（需線上預約）。陰天／偶雨超適合；部分展區會濕腳，穿可涉水服裝或現場租用。",
      recommendedRouteZh:
        "酒店→人形町／日本橋轉乘至豐洲站（有樂町線／百合海鷗號等，約 25–35 分）→ 步行至館。務必先買時段票。",
      nearbyFoodIds: ["food-sushi-uobei", "food-hotel-sushi"],
      outdoor: false,
      bestTimeZh: "上午或早午後時段（避開最晚場趕車）",
      bookingUrl: "https://www.teamlab.art/e/planets/",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=teamLab+Planets+Toyosu",
      mapsLinks: [
        {
          labelZh: "酒店 → teamLab Planets",
          url: "https://www.google.com/maps/dir/?api=1&origin=Koko+Hotel+Premier+Nihonbashi+Hamacho&destination=teamLab+Planets+Toyosu&travelmode=transit"
        },
        {
          labelZh: "官方／購票",
          url: "https://www.teamlab.art/e/planets/"
        }
      ],
      imageUrl: "images/spots/teamlab-planets.jpg",
      imageAltZh: "teamLab Planets 豊洲展館外觀"
    },
    {
      id: "odaiba",
      nameZh: "台場・海邊展望",
      areaZh: "台場／青海",
      summaryZh:
        "現代灣岸風景：台場海濱公園看彩虹橋、DiverCity／商場室內。與淺草／江之島氣氛完全不同。",
      recommendedRouteZh:
        "酒店→人形町／日本橋轉乘至台場（有樂町線／百合海鷗號等）。可與豐洲 teamLab 同天搭配，也可單獨安排。回程經新橋／汐留回酒店圈。",
      nearbyFoodIds: ["food-sushi-zanmai", "food-specialty-torikizoku"],
      outdoor: true,
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E5%8F%B0%E5%A0%B4%E6%B5%B7%E6%B5%9C%E5%85%AC%E5%9C%92",
      mapsLinks: [
        {
          labelZh: "台場海濱公園",
          url: "https://www.google.com/maps/search/?api=1&query=%E5%8F%B0%E5%A0%B4%E6%B5%B7%E6%B5%9C%E5%85%AC%E5%9C%92"
        },
        {
          labelZh: "酒店 → 台場",
          url: "https://www.google.com/maps/dir/?api=1&origin=Koko+Hotel+Premier+Nihonbashi+Hamacho&destination=%E5%8F%B0%E5%A0%B4%E6%B5%B7%E6%B5%9C%E5%85%AC%E5%9C%92&travelmode=transit"
        }
      ],
      imageUrl: "images/spots/odaiba.jpg",
      imageAltZh: "台場海濱望向彩虹橋"
    },
    {
      id: "kawaguchiko",
      nameZh: "河口湖・富士山展望（本次不排）",
      areaZh: "山梨・富士五湖",
      summaryZh:
        "因富士五湖周邊土砂／土石流風險偏高，本次不進可選池。請改排市區景點（含可選的 teamLab／台場）。",
      recommendedRouteZh:
        "若未來狀況解除再考慮：濱町→新宿→高速巴士至河口湖。出發前務必查山梨縣道路與防災資訊。",
      nearbyFoodIds: [],
      outdoor: true,
      bestTimeZh: "本次行程略過",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%B2%B3%E5%8F%A3%E6%B9%96"
    },
    {
      id: "chureito",
      nameZh: "忠霊塔（本次不排）",
      areaZh: "下吉田／河口湖近郊",
      summaryZh: "隨河口湖一併略過；土砂風險期間不前往山區取景點。",
      recommendedRouteZh: "本次不安排。",
      nearbyFoodIds: [],
      outdoor: true,
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E5%BF%A0%E9%9C%8A%E5%A1%94+%E5%AF%8C%E5%A3%AB%E5%B1%B1"
    },
    {
      id: "shinjuku-gyoen",
      nameZh: "新宿御苑",
      areaZh: "新宿",
      summaryZh: "日式庭園＋廣闊草坪，城市裡最療癒的綠地；回程日上午走一圈再逛街剛剛好。",
      recommendedRouteZh:
        "新宿三丁目站步行或新宿站南口方向；門票現場／線上。園內禁止酒精野餐，適合安靜散步。",
      nearbyFoodIds: [
        "food-shinjuku-yaki",
        "food-ramen-ichiran",
        "food-ramen-fuunji",
        "food-sushi-itamai"
      ],
      outdoor: true,
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%96%B0%E5%AE%BF%E5%BE%A1%E8%8B%91",
      imageUrl: "images/spots/shinjuku-gyoen.jpg",
      imageAltZh: "新宿御苑木橋與庭園"
    },
    {
      id: "shinjuku",
      nameZh: "新宿",
      areaZh: "新宿",
      summaryZh: "回程日精簡：御苑綠意 → 百貨／GU／伴手禮 → 預留移動緩衝。",
      recommendedRouteZh:
        "酒店步行約 1 分至濱町站 A2 → 都營新宿線直達新宿（約 20 分）。",
      nearbyFoodIds: [
        "food-shinjuku-yaki",
        "food-ramen-ichiran",
        "food-ramen-nagi",
        "food-ramen-fuunji",
        "food-sushi-itamai",
        "food-yaki-monster",
        "food-specialty-kushi"
      ],
      outdoor: false,
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%96%B0%E5%AE%BF%E9%A7%85",
      imageUrl: "images/spots/shinjuku.jpg",
      imageAltZh: "西新宿摩天樓夜景"
    }
  ];

  const days = [
    {
      dayIndex: 1,
      date: "2026-09-11",
      titleZh: "抵達・淺草暖身",
      themeZh: "入住＋傍晚淺草（可改排）",
      weatherAwareNoteZh: "偶陣雨與悶熱：先入住開通網路。景點可在「景點」頁改排到其他天。",
      spotIds: ["sensoji", "tokyo-station"],
      blocks: [
        {
          timeZh: "下午 抵達後",
          titleZh: "機場 → KOKO 酒店辦理入住",
          bodyZh: "依航班時段前往日本橋濱町；先放行李、開通網路與 Suica。",
          indoorAltZh: "若下機後大雨，優先機場／車站室內動線。"
        },
        {
          timeZh: "傍晚",
          titleZh: "淺草寺・雷門・仲見世",
          bodyZh: "人形町淺草線約 10 分直達。傍晚燈光好看；參拜＋小吃／天婦羅。",
          spotId: "sensoji",
          indoorAltZh: "陣雨時進寺殿簷下或商場，縮短仲見世露天停留。"
        },
        {
          timeZh: "可加",
          titleZh: "東京駅地下摸路",
          bodyZh: "一番街／GranSta／拉麵街；也可留到回程前再掃貨。",
          spotId: "tokyo-station",
          indoorAltZh: "全程地下街，雨天超適合。"
        },
        {
          timeZh: "晚上",
          titleZh: "回濱町休息",
          bodyZh: "抵達日別排太滿；明天若排江之島要早起。"
        }
      ]
    },
    {
      dayIndex: 2,
      date: "2026-09-12",
      titleZh: "江之島＋HIDEOUT 桑拿",
      themeZh: "海邊一日・午後桑拿（可改排）",
      weatherAwareNoteZh: "偏晴熱：若排江之島請早出、多補水；HIDEOUT 需預約。",
      spotIds: ["enoshima", "hideout-sauna"],
      blocks: [
        {
          timeZh: "上午 08:00",
          titleZh: "濱町 → 新宿 → 片瀨江之島",
          bodyZh: "都營新宿線→新宿→小田急急行／快速急行→片瀨江之島（約 90–110 分）。",
          spotId: "enoshima"
        },
        {
          timeZh: "上午–午後",
          titleZh: "江之島神社・展望・海鮮午餐",
          bodyZh: "上島参拜與海岸散步；正午找陰影。若接桑拿，15:30 前回站周邊。",
          spotId: "enoshima",
          indoorAltZh: "陣雨改餐廳與覆蓋步道。"
        },
        {
          timeZh: "16:00–18:30 ★",
          titleZh: "HIDEOUT 私人桑拿（預約制）",
          bodyZh: "站步行約 2 分。每場 2.5 小時、需泳裝。請先 Coubic 預約。",
          spotId: "hideout-sauna",
          indoorAltZh: "桑拿為室內；取消檔期可提早回程。"
        },
        {
          timeZh: "晚上",
          titleZh: "回濱町休息",
          bodyZh: "遠足日早點回酒店補水。"
        }
      ]
    },
    {
      dayIndex: 3,
      date: "2026-09-13",
      titleZh: "上野・秋葉原（可改排）",
      themeZh: "陰天室內向・可自行加 teamLab／台場",
      weatherAwareNoteZh:
        "陰天悶熱：預設上野／秋葉原。想看 teamLab 或台場，到「景點」頁指派到這天即可。不排河口湖（土砂風險）。",
      spotIds: ["ueno", "akihabara"],
      blocks: [
        {
          timeZh: "上午",
          titleZh: "上野公園／阿美橫",
          bodyZh: "人形町日比谷線直達上野；公園散步後逛阿美橫或博物館。",
          spotId: "ueno",
          indoorAltZh: "濕熱則改博物館或車站大樓空調區。"
        },
        {
          timeZh: "午後／晚上",
          titleZh: "秋葉原電器・動漫店",
          bodyZh: "日比谷線一站即到；室內樓層為主，適合陰天。",
          spotId: "akihabara",
          indoorAltZh: "雨勢大時以 Yodobashi 等室內為主。"
        },
        {
          timeZh: "可自排",
          titleZh: "teamLab／台場在「景點」池",
          bodyZh: "預設未排。打開「景點」把 teamLab Planets 或台場指到 Day3（或任一天）即可。"
        }
      ]
    },
    {
      dayIndex: 4,
      date: "2026-09-14",
      titleZh: "明治神宮・綠地・澀谷",
      themeZh: "漂亮西東京（可改排）",
      weatherAwareNoteZh: "偶雨仍熱：神宮＋公園綠意，午後表参道，傍晚 Shibuya Sky（建議預約）。",
      spotIds: ["meiji-jingu", "yoyogi-park", "omotesando", "shibuya-sky", "shibuya"],
      blocks: [
        {
          timeZh: "上午",
          titleZh: "明治神宮参道",
          bodyZh: "半藏門線至明治神宮前；樹蔭裡慢慢参拜。",
          spotId: "meiji-jingu",
          indoorAltZh: "下雨則縮短参道，轉表参道室內。"
        },
        {
          timeZh: "上午",
          titleZh: "代代木公園透氣",
          bodyZh: "神宮旁大草坪散步；比商圈舒服。",
          spotId: "yoyogi-park",
          indoorAltZh: "雨大則略過，改咖啡。"
        },
        {
          timeZh: "中午",
          titleZh: "表参道建築散步＋午餐",
          bodyZh: "沿並木看立面與設計店；想血拼再進旁支巷。",
          spotId: "omotesando"
        },
        {
          timeZh: "下午",
          titleZh: "澀谷十字路口・宮下公園",
          bodyZh: "感受 scramble；不一定要進百貨。",
          spotId: "shibuya",
          indoorAltZh: "陣雨改 Scramble Square／PARCO。"
        },
        {
          timeZh: "傍晚 ★",
          titleZh: "Shibuya Sky 展望（預約）",
          bodyZh: "藍調到夜景最美；線上預約時段。",
          spotId: "shibuya-sky",
          indoorAltZh: "強風／雨時改室內展望層。"
        }
      ]
    },
    {
      dayIndex: 5,
      date: "2026-09-15",
      titleZh: "新宿御苑・採買・回程",
      themeZh: "綠意收尾＋緩衝（可改排）",
      weatherAwareNoteZh: "回程日：上午御苑，中午前採買，午後預留機場。東京駅可掃伴手禮。",
      spotIds: ["shinjuku-gyoen", "shinjuku"],
      blocks: [
        {
          timeZh: "上午",
          titleZh: "新宿御苑",
          bodyZh: "都營新宿線到新宿後往御苑；草坪與日式庭園走一圈。",
          spotId: "shinjuku-gyoen",
          indoorAltZh: "大雨改百貨室內。"
        },
        {
          timeZh: "中午",
          titleZh: "午餐＋GU／伴手禮",
          bodyZh: "東南口／東口百貨與平價衣；也可經東京駅一番街。",
          spotId: "shinjuku"
        },
        {
          timeZh: "下午",
          titleZh: "回酒店取行李・前往機場",
          bodyZh: "依航班預留充足時間；國際線建議起飛前 3 小時到機場。",
          indoorAltZh: "午後陣雨則車站／百貨室內等待。"
        }
      ]
    }
  ];

  // 拉麵／壽司／燒肉／特色各 10 + 東京駅地下
  const NOTE = "公開參考，會變動";
  const foods = [
    // —— 拉麵 10 ——
    {
      id: "food-aki-ramen",
      category: "ramen",
      nameZh: "麺処ほん田 秋葉原本店",
      areaZh: "秋葉原（Day1）",
      score: 3.79,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["雞白湯", "站旁"],
      whyZh: "逛完秋葉原直接吃，不用另跑。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E9%BA%BA%E5%87%A6%E3%81%BB%E3%82%93%E7%94%B0+%E7%A7%8B%E8%91%89%E5%8E%9F",
      nearSpotIds: ["akihabara"]
    },
    {
      id: "food-ueno-ramen",
      category: "ramen",
      nameZh: "麺屋武蔵 武骨",
      areaZh: "上野",
      score: 3.58,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["魚介豚骨", "份量足"],
      whyZh: "上野公園／阿美橫後就近補能量。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E9%BA%BA%E5%B1%8B%E6%AD%A6%E8%94%B5+%E6%AD%A6%E9%AA%A8+%E4%B8%8A%E9%87%8E",
      nearSpotIds: ["ueno", "sensoji"]
    },
    {
      id: "food-shibuya-ramen",
      category: "ramen",
      nameZh: "ラーメン 林",
      areaZh: "澀谷（Day4）",
      score: 3.71,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["清湯", "站近"],
      whyZh: "Scramble／Shibuya Sky 前後方便一碗。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E3%83%A9%E3%83%BC%E3%83%A1%E3%83%B3+%E6%9E%97+%E6%B8%8B%E8%B0%B7",
      nearSpotIds: ["shibuya", "shibuya-sky"]
    },
    {
      id: "food-ramen-rokurinsha",
      category: "ramen",
      nameZh: "六厘舎 東京駅店",
      areaZh: "東京駅一番街（酒店近）",
      score: 3.72,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["沾麵", "駅ナカ", "常排隊"],
      whyZh: "東京駅拉麵街代表；從濱町過去很近。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E5%85%AD%E7%A6%98%E8%88%8E+%E6%9D%B1%E4%BA%AC%E9%A7%85",
      nearSpotIds: ["tokyo-station", "nihonbashi"]
    },
    {
      id: "food-ramen-ippudo",
      category: "ramen",
      nameZh: "一風堂 日本橋店",
      areaZh: "日本橋（酒店近）",
      score: 3.52,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["豚骨", "連鎖穩", "COREDO 近"],
      whyZh: "回酒店圈想吃熟悉豚骨時很合適。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E4%B8%80%E9%A2%A8%E5%A0%82+%E6%97%A5%E6%9C%AC%E6%A9%8B",
      nearSpotIds: ["nihonbashi"]
    },
    {
      id: "food-ramen-ichiran",
      category: "ramen",
      nameZh: "一蘭 新宿歌舞伎町店",
      areaZh: "新宿（Day5）",
      score: 3.55,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["一人隔間", "觀光友善", "深夜也開"],
      whyZh: "御苑／新宿採買日想一人安靜吃。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E4%B8%80%E8%98%AD+%E6%96%B0%E5%AE%BF%E6%AD%8C%E8%88%9E%E4%BC%8E%E7%94%BA",
      nearSpotIds: ["shinjuku", "shinjuku-gyoen"]
    },
    {
      id: "food-ramen-afuri",
      category: "ramen",
      nameZh: "AFURI 原宿",
      areaZh: "原宿／表参道（Day4）",
      score: 3.6,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["柚子鹽", "清爽", "神宮後"],
      whyZh: "明治神宮、表参道散步後清爽一碗。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=AFURI+%E5%8E%9F%E5%AE%BF",
      nearSpotIds: ["meiji-jingu", "omotesando", "yoyogi-park"]
    },
    {
      id: "food-ramen-mugito",
      category: "ramen",
      nameZh: "むぎとオリーブ 銀座店",
      areaZh: "銀座（酒店可到）",
      score: 3.74,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["橄欖油", "清湯系", "銀座散步"],
      whyZh: "日本橋／東京駅延伸到銀座時可排。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E3%82%80%E3%81%8E%E3%81%A8%E3%82%AA%E3%83%AA%E3%83%BC%E3%83%96+%E9%8A%80%E5%BA%A7",
      nearSpotIds: ["nihonbashi", "tokyo-station"]
    },
    {
      id: "food-ramen-nagi",
      category: "ramen",
      nameZh: "ラーメン凪 新宿本店",
      areaZh: "新宿（Day5）",
      score: 3.62,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["豚骨魚介", "濃厚", "歌舞伎町"],
      whyZh: "新宿夜晚想吃重口味名店。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E3%83%A9%E3%83%BC%E3%83%A1%E3%83%B3%E5%87%AA+%E6%96%B0%E5%AE%BF%E6%9C%AC%E5%BA%97",
      nearSpotIds: ["shinjuku"]
    },
    {
      id: "food-ramen-fuunji",
      category: "ramen",
      nameZh: "風雲児 新宿本店",
      areaZh: "新宿（Day5）",
      score: 3.68,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["魚介沾麵", "常排隊", "西口"],
      whyZh: "新宿經典沾麵；早點去或錯峰。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E9%A2%A8%E9%9B%B2%E5%85%90+%E6%96%B0%E5%AE%BF",
      nearSpotIds: ["shinjuku", "shinjuku-gyoen"]
    },

    // —— 壽司 10 ——
    {
      id: "food-hotel-sushi",
      category: "sushi",
      nameZh: "寿司 日本橋 にのや",
      areaZh: "日本橋（酒店近）",
      score: 3.68,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥¥",
      tagsZh: ["江戶前", "午間友善"],
      whyZh: "回酒店前後可吃；COREDO／日本橋一帶。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E5%AF%BF%E5%8F%B8+%E6%97%A5%E6%9C%AC%E6%A9%8B+%E3%81%AB%E3%81%AE%E3%82%84",
      nearSpotIds: ["nihonbashi"]
    },
    {
      id: "food-sushi-hanamaru",
      category: "sushi",
      nameZh: "廻転寿司 根室花まる 東京駅店",
      areaZh: "東京駅（酒店近）",
      score: 3.58,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["迴轉", "駅ナカ", "北海道系"],
      whyZh: "東京駅地下好找；想快吃壽司首選。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%A0%B9%E5%AE%A4%E8%8A%B1%E3%81%BE%E3%82%8B+%E6%9D%B1%E4%BA%AC%E9%A7%85",
      nearSpotIds: ["tokyo-station", "nihonbashi"]
    },
    {
      id: "food-sushi-zanmai",
      category: "sushi",
      nameZh: "すしざんまい 秋葉原店",
      areaZh: "秋葉原（Day1）",
      score: 3.45,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["深夜友善", "觀光方便", "份量足"],
      whyZh: "電器街逛完想吃壽司、時間彈性大。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E3%81%99%E3%81%97%E3%81%96%E3%82%93%E3%81%BE%E3%81%84+%E7%A7%8B%E8%91%89%E5%8E%9F",
      nearSpotIds: ["akihabara"]
    },
    {
      id: "food-sushi-midori",
      category: "sushi",
      nameZh: "梅丘寿司の美登利 渋谷東急フードショー",
      areaZh: "澀谷（Day4）",
      score: 3.55,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["百貨美食街", "排隊名店", "CP 高"],
      whyZh: "澀谷站直結；Sky／十字路口前後可排。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E7%BE%8E%E7%99%BB%E5%88%A9+%E6%B8%8B%E8%B0%B7+%E6%9D%B1%E6%80%A5",
      nearSpotIds: ["shibuya", "shibuya-sky"]
    },
    {
      id: "food-sushi-itamai",
      category: "sushi",
      nameZh: "板前寿司 新宿西口店",
      areaZh: "新宿（Day5）",
      score: 3.5,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["迴轉＋板前", "西口", "外語菜單"],
      whyZh: "御苑後或採買日輕鬆吃壽司。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%9D%BF%E5%89%8D%E5%AF%BF%E5%8F%B8+%E6%96%B0%E5%AE%BF%E8%A5%BF%E5%8F%A3",
      nearSpotIds: ["shinjuku", "shinjuku-gyoen"]
    },
    {
      id: "food-sushi-uobei",
      category: "sushi",
      nameZh: "魚べい 上野店",
      areaZh: "上野",
      score: 3.42,
      scoreNoteZh: NOTE,
      priceHintZh: "¥",
      tagsZh: ["平價迴轉", "軌道送餐", "阿美橫近"],
      whyZh: "博物館／公園後想便宜快速吃壽司。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E9%AD%9A%E3%81%B9%E3%81%84+%E4%B8%8A%E9%87%8E",
      nearSpotIds: ["ueno"]
    },
    {
      id: "food-sushi-asakusa",
      category: "sushi",
      nameZh: "すし屋のげんさん 浅草ROX店",
      areaZh: "淺草（Day1）",
      score: 3.48,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["迴轉", "ROX", "觀光友善"],
      whyZh: "淺草寺／ROX 一帶好找的壽司。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E3%81%99%E3%81%97%E5%B1%8B%E3%81%AE%E3%81%92%E3%82%93%E3%81%95%E3%82%93+%E6%B5%85%E8%8D%89ROX",
      nearSpotIds: ["sensoji"]
    },
    {
      id: "food-sushi-numazu",
      category: "sushi",
      nameZh: "沼津魚がし鮨 渋谷店",
      areaZh: "澀谷（Day4）",
      score: 3.53,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["市場系", "生魚片厚", "站近"],
      whyZh: "澀谷想吃偏市場風壽司時可選。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%B2%BC%E6%B4%A5%E9%AD%9A%E3%81%8C%E3%81%97%E9%AE%A8+%E6%B8%8B%E8%B0%B7",
      nearSpotIds: ["shibuya"]
    },
    {
      id: "food-sushi-ginza",
      category: "sushi",
      nameZh: "すしざんまい 銀座本店",
      areaZh: "銀座（酒店可到）",
      score: 3.48,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["24 小時", "觀光友善", "銀座散步"],
      whyZh: "日本橋延伸銀座；時間彈性大。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E3%81%99%E3%81%97%E3%81%96%E3%82%93%E3%81%BE%E3%81%84+%E9%8A%80%E5%BA%A7%E6%9C%AC%E5%BA%97",
      nearSpotIds: ["nihonbashi", "tokyo-station"]
    },
    {
      id: "food-sushi-hamazushi",
      category: "sushi",
      nameZh: "はま寿司 蔵前店",
      areaZh: "藏前／淺草附近（Day1）",
      score: 3.4,
      scoreNoteZh: NOTE,
      priceHintZh: "¥",
      tagsZh: ["平價連鎖", "穩定", "家庭友善"],
      whyZh: "淺草一帶想省錢吃飽。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E3%81%AF%E3%81%BE%E5%AF%BF%E5%8F%B8+%E8%94%B2%E5%89%8D",
      nearSpotIds: ["sensoji", "ueno"]
    },

    // —— 燒肉 10 ——
    {
      id: "food-hotel-yaki",
      category: "yakiniku",
      nameZh: "炭火焼肉 日本橋 頂",
      areaZh: "日本橋（酒店近）",
      score: 3.66,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥¥",
      tagsZh: ["炭火和牛", "預約較穩"],
      whyZh: "不想跑遠的燒肉首選。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E7%82%AD%E7%81%AB%E7%84%BC%E8%82%89+%E6%97%A5%E6%9C%AC%E6%A9%8B+%E9%A0%82",
      nearSpotIds: ["nihonbashi"]
    },
    {
      id: "food-shinjuku-yaki",
      category: "yakiniku",
      nameZh: "焼肉ライク 新宿三丁目店",
      areaZh: "新宿（Day5）",
      score: 3.48,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["一人燒肉", "快速"],
      whyZh: "御苑／採買日的快速午餐或早晚餐。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E7%84%BC%E8%82%89%E3%83%A9%E3%82%A4%E3%82%AF+%E6%96%B0%E5%AE%BF%E4%B8%89%E4%B8%81%E7%9B%AE",
      nearSpotIds: ["shinjuku", "shinjuku-gyoen"]
    },
    {
      id: "food-yaki-gyu-kaku",
      category: "yakiniku",
      nameZh: "牛角 秋葉原店",
      areaZh: "秋葉原（Day1）",
      score: 3.42,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["連鎖", "吃到飽方案", "站近"],
      whyZh: "秋葉原晚餐想輕鬆吃燒肉。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E7%89%9B%E8%A7%92+%E7%A7%8B%E8%91%89%E5%8E%9F",
      nearSpotIds: ["akihabara"]
    },
    {
      id: "food-yaki-jojoen",
      category: "yakiniku",
      nameZh: "叙々苑 渋谷店",
      areaZh: "澀谷（Day4）",
      score: 3.58,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥¥",
      tagsZh: ["石鍋拌飯", "慶祝餐", "穩定"],
      whyZh: "Sky／澀谷夜晚想吃稍微升級的燒肉。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E5%8F%99%E3%80%85%E8%8B%91+%E6%B8%8B%E8%B0%B7",
      nearSpotIds: ["shibuya", "shibuya-sky"]
    },
    {
      id: "food-yaki-champion",
      category: "yakiniku",
      nameZh: "焼肉チャンピオン 渋谷店",
      areaZh: "澀谷（Day4）",
      score: 3.55,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥¥",
      tagsZh: ["和牛", "氣氛好", "預約"],
      whyZh: "澀谷想吃偏質感燒肉時可預約。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E7%84%BC%E8%82%89%E3%83%81%E3%83%A3%E3%83%B3%E3%83%94%E3%82%AA%E3%83%B3+%E6%B8%8B%E8%B0%B7",
      nearSpotIds: ["shibuya"]
    },
    {
      id: "food-yaki-tan",
      category: "yakiniku",
      nameZh: "焼肉ライク 日本橋店",
      areaZh: "日本橋（酒店近）",
      score: 3.45,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["一人燒肉", "酒店圈", "快速"],
      whyZh: "酒店附近想一人快速燒肉。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E7%84%BC%E8%82%89%E3%83%A9%E3%82%A4%E3%82%AF+%E6%97%A5%E6%9C%AC%E6%A9%8B",
      nearSpotIds: ["nihonbashi"]
    },
    {
      id: "food-yaki-ueno",
      category: "yakiniku",
      nameZh: "焼肉 万里 上野店",
      areaZh: "上野",
      score: 3.5,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["韓式風", "阿美橫近", "團體友善"],
      whyZh: "上野夜晚想吃燒肉／韓式風口味。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E7%84%BC%E8%82%89+%E4%B8%87%E9%87%8C+%E4%B8%8A%E9%87%8E",
      nearSpotIds: ["ueno"]
    },
    {
      id: "food-yaki-monster",
      category: "yakiniku",
      nameZh: "モンスタ 新宿本店",
      areaZh: "新宿（Day5）",
      score: 3.52,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["厚切", "年輕氣氛", "夜市感"],
      whyZh: "新宿想吃份量大、氣氛熱鬧的燒肉。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E3%83%A2%E3%83%B3%E3%82%B9%E3%82%BF+%E6%96%B0%E5%AE%BF",
      nearSpotIds: ["shinjuku"]
    },
    {
      id: "food-yaki-asakusa",
      category: "yakiniku",
      nameZh: "焼肉スタミナ苑 浅草本店",
      areaZh: "淺草（Day1）",
      score: 3.52,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["厚切", "觀光區", "份量足"],
      whyZh: "淺草夜晚想吃燒肉。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E7%84%BC%E8%82%89%E3%82%B9%E3%82%BF%E3%83%9F%E3%83%8A%E8%8B%91+%E6%B5%85%E8%8D%89",
      nearSpotIds: ["sensoji"]
    },
    {
      id: "food-yaki-ittoya",
      category: "yakiniku",
      nameZh: "東京焼肉 一頭や 渋谷道玄坂",
      areaZh: "澀谷（Day4）",
      score: 3.54,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥¥",
      tagsZh: ["一頭牛", "道玄坂", "預約"],
      whyZh: "澀谷夜晚偏質感一頭牛燒肉。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%9D%B1%E4%BA%AC%E7%84%BC%E8%82%89+%E4%B8%80%E9%A0%AD%E3%82%84+%E6%B8%8B%E8%B0%B7",
      nearSpotIds: ["shibuya"]
    },

    // —— 特色 10 ——
    {
      id: "food-hotel-specialty",
      category: "specialty",
      nameZh: "人形町今半 本店",
      areaZh: "人形町（酒店步行約 6–8 分）",
      score: 3.69,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥¥",
      tagsZh: ["壽喜燒", "酒店最近名店"],
      whyZh: "住濱町最方便的慶祝餐；人形町站旁。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E4%BA%BA%E5%BD%A2%E7%94%BA%E4%BB%8A%E5%8D%8A+%E6%9C%AC%E5%BA%97",
      nearSpotIds: ["nihonbashi"]
    },
    {
      id: "food-asakusa-tempura",
      category: "specialty",
      nameZh: "大黒家天麩羅 本店",
      areaZh: "淺草（Day1）",
      score: 3.6,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["天婦羅", "雷門近"],
      whyZh: "淺草寺參拜後走路就到。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E5%A4%A7%E9%BB%92%E5%AE%B6%E5%A4%A9%E9%BA%BA%E7%BE%85+%E6%9C%AC%E5%BA%97+%E6%B5%85%E8%8D%89",
      nearSpotIds: ["sensoji", "ueno"]
    },
    {
      id: "food-meiji-maisui",
      category: "specialty",
      nameZh: "とんかつ まい泉 青山本店",
      areaZh: "青山／表参道（Day4）",
      score: 3.64,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["豬排三明治", "外帶"],
      whyZh: "明治神宮、表参道散步時顺買外帶。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E3%81%A8%E3%82%93%E3%81%8B%E3%81%A4+%E3%81%BE%E3%81%84%E6%B3%89+%E9%9D%92%E5%B1%B1%E6%9C%AC%E5%BA%97",
      nearSpotIds: ["meiji-jingu", "omotesando", "yoyogi-park"]
    },
    {
      id: "food-day2-local",
      category: "specialty",
      nameZh: "Day2 當地味：江之島しらす丼",
      areaZh: "江之島（Day2）",
      score: 3.55,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["白魚丼", "海邊"],
      whyZh: "江之島午餐名物；河口湖因土砂風險本次不排。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%B1%9F%E3%81%AE%E5%B3%B6+%E3%81%97%E3%82%89%E3%81%99%E4%B8%BC",
      nearSpotIds: ["enoshima", "hideout-sauna"]
    },
    {
      id: "food-specialty-soba",
      category: "specialty",
      nameZh: "そば処 長寿庵 日本橋",
      areaZh: "日本橋（酒店近）",
      score: 3.52,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["蕎麥麵", "午餐輕食"],
      whyZh: "酒店圈想吃清爽蕎麥、不想太油。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E3%81%9D%E3%81%B0%E5%87%A6+%E9%95%B7%E5%AF%BF%E5%BA%B5+%E6%97%A5%E6%9C%AC%E6%A9%8B",
      nearSpotIds: ["nihonbashi"]
    },
    {
      id: "food-specialty-dojo",
      category: "specialty",
      nameZh: "駒形どぜう 本店",
      areaZh: "淺草（Day1）",
      score: 3.58,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["泥鰍鍋", "昭和風", "淺草名物"],
      whyZh: "淺草想吃老東京特色料理。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E9%A7%92%E5%BD%A2%E3%81%A9%E3%81%9C%E3%81%86+%E6%9C%AC%E5%BA%97",
      nearSpotIds: ["sensoji"]
    },
    {
      id: "food-specialty-umeen",
      category: "specialty",
      nameZh: "浅草 梅園",
      areaZh: "淺草（Day1）",
      score: 3.55,
      scoreNoteZh: NOTE,
      priceHintZh: "¥",
      tagsZh: ["Anmitsu", "和Sweets", "雷門近"],
      whyZh: "參拜後想吃甜點休息的老店。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%B5%85%E8%8D%89+%E6%A2%85%E5%9C%92",
      nearSpotIds: ["sensoji"]
    },
    {
      id: "food-specialty-torikizoku",
      category: "specialty",
      nameZh: "鳥貴族 渋谷センター街店",
      areaZh: "澀谷（Day4）",
      score: 3.35,
      scoreNoteZh: NOTE,
      priceHintZh: "¥",
      tagsZh: ["燒鳥", "均一價", "居酒屋"],
      whyZh: "澀谷夜晚想輕鬆喝酒吃串。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E9%B3%A5%E8%B2%B4%E6%97%8F+%E6%B8%8B%E8%B0%B7%E3%82%BB%E3%83%B3%E3%82%BF%E3%83%BC%E8%A1%97",
      nearSpotIds: ["shibuya"]
    },
    {
      id: "food-specialty-kushi",
      category: "specialty",
      nameZh: "串かつだるま 新宿店",
      areaZh: "新宿（Day5）",
      score: 3.48,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["串炸", "大阪風", "下酒菜"],
      whyZh: "新宿想換口味吃串炸。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E4%B8%B2%E3%81%8B%E3%81%A4%E3%81%A0%E3%82%8B%E3%81%BE+%E6%96%B0%E5%AE%BF",
      nearSpotIds: ["shinjuku"]
    },
    {
      id: "food-specialty-monja",
      category: "specialty",
      nameZh: "月島もんじゃ もへじ 本店",
      areaZh: "月島（酒店可到）",
      score: 3.5,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["文字燒", "月島本場", "團體好玩"],
      whyZh: "從濱町／人形町過去不遠；想玩月島文字燒。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%9C%88%E5%B3%B6%E3%82%82%E3%82%93%E3%81%98%E3%82%83+%E3%82%82%E3%81%B8%E3%81%98",
      nearSpotIds: ["nihonbashi"]
    },

    // —— 東京駅地下（另分類）——
    {
      id: "food-tokyo-ramen-street",
      category: "ekinaka",
      nameZh: "東京駅ラーメンストリート",
      areaZh: "東京駅一番街 B1（酒店近）",
      score: 3.55,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["拉麵街", "多家集合"],
      whyZh: "車站地下一次逛多家拉麵；雨天也舒服。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%9D%B1%E4%BA%AC%E9%A7%85%E3%83%A9%E3%83%BC%E3%83%A1%E3%83%B3%E3%82%B9%E3%83%88%E3%83%AA%E3%83%BC%E3%83%88",
      nearSpotIds: ["tokyo-station", "nihonbashi"]
    },
    {
      id: "food-tokyo-gransta",
      category: "ekinaka",
      nameZh: "GranSta（グランスタ）甜點・輕食",
      areaZh: "東京駅構内",
      score: 3.5,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["甜點", "便當", "咖啡"],
      whyZh: "改札附近補貨或下午茶。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=GranSta+%E6%9D%B1%E4%BA%AC%E9%A7%85",
      nearSpotIds: ["tokyo-station"]
    },
    {
      id: "food-tokyo-ichibangai",
      category: "ekinaka",
      nameZh: "東京駅一番街・伴手禮＆角色店",
      areaZh: "東京駅一番街 B1",
      score: 3.5,
      scoreNoteZh: NOTE,
      priceHintZh: "¥–¥¥",
      tagsZh: ["伴手禮", "角色商店"],
      whyZh: "地下掃貨；回程前再來補買也行。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%9D%B1%E4%BA%AC%E9%A7%85%E4%B8%80%E7%95%AA%E8%A1%97",
      nearSpotIds: ["tokyo-station", "nihonbashi"]
    },
    {
      id: "food-tokyo-kitchen",
      category: "ekinaka",
      nameZh: "Kitchen Street／地下飲食街",
      areaZh: "東京駅八重洲・地下",
      score: 3.48,
      scoreNoteZh: NOTE,
      priceHintZh: "¥¥",
      tagsZh: ["定食", "丼物"],
      whyZh: "不想排隊名店時，選擇多、冷氣足。",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%9D%B1%E4%BA%AC%E9%A7%85+Kitchen+Street",
      nearSpotIds: ["tokyo-station"]
    }
  ];

  // Module D fills: checklist, transitTips (mirrors data/checklist.json)
  const checklist = [
    // docs
    { id: "passport", group: "docs", labelZh: "護照", hintZh: "確認效期足夠（建議剩餘 6 個月以上），影印或雲端備份一頁" },
    { id: "visa_entry", group: "docs", labelZh: "簽證／免簽資格確認", hintZh: "台灣護照通常免簽短期觀光；再確認停留天數與規定" },
    { id: "visit_japan_web", group: "docs", labelZh: "Visit Japan Web 入境事前登錄", hintZh: "填寫入境・海關・防疫相關資料，出發前取得 QR 碼截圖備存" },
    { id: "immigration_forms", group: "docs", labelZh: "入境／海關相關表格或電子手續", hintZh: "若航空公司或機場仍要求紙本，預留填寫時間；優先完成電子登錄" },
    { id: "return_ticket", group: "docs", labelZh: "來回機票／登機證", hintZh: "線上值機完成後下載離線登機證；回程票資訊入境可能會問" },
    { id: "hotel_booking", group: "docs", labelZh: "酒店預約確認信", hintZh: "KOKO Hotel Premier 日本橋濱町：地址與確認編號截圖／離線保存" },
    { id: "travel_insurance", group: "docs", labelZh: "旅遊保險保單", hintZh: "含海外醫療；保單號與緊急聯絡電話存手機" },
    { id: "id_copy", group: "docs", labelZh: "身分證件備用影本", hintZh: "護照個資頁影本與數位備份分開放" },
    // comms
    { id: "sim_esim", group: "comms", labelZh: "日本 SIM 卡或 eSIM", hintZh: "出發前開通／安裝；確認啟用日涵蓋 9/11–9/15，落地可上網" },
    { id: "sim_pin_apk", group: "comms", labelZh: "SIM 說明與客服資訊", hintZh: "APN、啟用步驟、客服 LINE／信箱截圖；實體卡備小針開卡槽" },
    { id: "pocket_wifi", group: "comms", labelZh: "口袋 WiFi（若不用 SIM）", hintZh: "取機地點、營業時間、歸還方式確認" },
    { id: "roaming_off", group: "comms", labelZh: "關閉原門號高額漫遊（可選）", hintZh: "改用日本 SIM／eSIM 時關閉數據漫遊，避免雙重扣款" },
    { id: "apps_ready", group: "comms", labelZh: "必要 App 已安裝並登入", hintZh: "Google Maps、翻譯、航空公司、酒店、Suica／Wallet、Visit Japan Web" },
    { id: "offline_maps", group: "comms", labelZh: "離線地圖／酒店釘選", hintZh: "下載東京離線區；釘選酒店與機場路線" },
    // money
    { id: "jpy_cash", group: "money", labelZh: "日圓現金", hintZh: "小面額方便自動販賣機、小吃攤；機場或市區再補也可" },
    { id: "credit_cards", group: "money", labelZh: "信用卡（建議兩張）", hintZh: "通知銀行出國消費；備一張主卡＋一張備用" },
    { id: "suica_pasmo", group: "money", labelZh: "Suica／PASMO（實體或 Apple Wallet）", hintZh: "iPhone 可加 Wallet Suica；預先儲值較省事" },
    { id: "emergency_cash", group: "money", labelZh: "緊急備用金／第二支付方式", hintZh: "與日常錢包分開放置" },
    // gadgets
    { id: "phone_charger", group: "gadgets", labelZh: "手機充電器＋傳輸線", hintZh: "隨身行李必帶，勿全放托運" },
    { id: "jp_adapter", group: "gadgets", labelZh: "日本兩腳轉接頭／延長線", hintZh: "日本多為 A 型插座；多孔延長線飯店很實用" },
    { id: "power_bank", group: "gadgets", labelZh: "行動電源", hintZh: "確認航空公司 Wh 限制；放隨身行李" },
    { id: "earphones", group: "gadgets", labelZh: "耳機", hintZh: "飛機與地鐵用" },
    { id: "extra_cable", group: "gadgets", labelZh: "備用充電線", hintZh: "一人一條以上較安心" },
    // packing
    { id: "clothes_sep", group: "packing", labelZh: "9 月東京衣物", hintZh: "仍偏熱濕；短袖為主＋一件薄外套／防曬" },
    { id: "walking_shoes", group: "packing", labelZh: "好走的鞋子", hintZh: "秋葉原、澀谷、江之島步行量大" },
    { id: "umbrella", group: "packing", labelZh: "摺疊傘／輕便雨具", hintZh: "依 9/11–9/15 預報調整；梅雨後仍可能陣雨" },
    { id: "toiletries", group: "packing", labelZh: "盥洗用品與隱形眼鏡", hintZh: "液體遵守登機規定；隱形眼鏡藥水可托運" },
    { id: "meds", group: "packing", labelZh: "個人常備藥", hintZh: "腸胃、止痛、過敏、處方藥＋處方箋影本" },
    { id: "mask_wipes", group: "packing", labelZh: "口罩、濕紙巾、衛生紙", hintZh: "地鐵與廁所很實用" },
    { id: "laundry_bag", group: "packing", labelZh: "束口袋／洗衣袋", hintZh: "髒衣與乾衣分開" },
    // flight_day
    { id: "airport_time", group: "flight_day", labelZh: "預留足夠到機場時間", hintZh: "國際線建議起飛前 3 小時到達；含安檢與入境手續緩衝" },
    { id: "boarding_pass", group: "flight_day", labelZh: "登機證已下載／列印", hintZh: "離線可開；護照姓名一致" },
    { id: "carry_on_rules", group: "flight_day", labelZh: "隨身行李液體／電池合規", hintZh: "100ml 規則、行動電源不可托運" },
    { id: "hotel_address_card", group: "flight_day", labelZh: "酒店中英文地址備存", hintZh: "給計程車／迷路時用：Koko Hotel Premier Nihonbashi Hamacho" },
    { id: "home_security", group: "flight_day", labelZh: "出門前家中檢查", hintZh: "瓦斯、電源、門窗、垃圾、植物澆水、停自動扣款通知" },
    { id: "emergency_contacts", group: "flight_day", labelZh: "緊急聯絡人與使館資訊", hintZh: "家人電話、保險熱線、駐日代表處／辦事處資訊" },
    // japan_arrival
    { id: "activate_sim", group: "japan_arrival", labelZh: "啟用 SIM／eSIM 並測速", hintZh: "飛機降落後開啟數據；確認 Maps 可用" },
    { id: "suica_topup", group: "japan_arrival", labelZh: "幫 Suica／交通卡加值", hintZh: "機場或車站加值；先確保能進出閘門" },
    { id: "route_to_hotel", group: "japan_arrival", labelZh: "確認機場 → 濱町酒店路線", hintZh: "成田／羽田轉乘＋人形町／濱町／水天宮前下車" },
    { id: "vjw_qr_ready", group: "japan_arrival", labelZh: "Visit Japan Web QR 已備好過關", hintZh: "螢幕亮度調高；截圖備援" }
  ];

  const transitTips = [
    {
      titleZh: "酒店最近車站",
      itemsZh: [
        "都營新宿線・濱町站 A2 · 步行約 1 分（直達新宿方向）",
        "日比谷線／淺草線・人形町站 · 步行約 6 分（秋葉原／上野／機場方便）",
        "半藏門線・水天宮前站 · 步行約 8–10 分（直達澀谷；連 T-CAT）"
      ]
    },
    {
      titleZh: "常用轉乘提示",
      itemsZh: [
        "東京駅一番街／GranSta：酒店約 15–25 分，地下吃拉麵、買伴手禮超近",
        "秋葉原：人形町搭日比谷線 → 秋葉原（約 1 站）",
        "上野：人形町日比谷線 → 上野，或淺草線轉乘",
        "澀谷／明治神宮：水天宮前半藏門線直達澀谷；明治神宮前（原宿）同線",
        "新宿：濱町都營新宿線直達；或 JR 山手線",
        "淺草：人形町淺草線 → 淺草，或日比谷線經上野轉乘",
        "teamLab／台場：人形町／日本橋轉有樂町線或百合海鷗號往豐洲・台場",
        "江之島／HIDEOUT：濱町→新宿→小田急至片瀨江之島；桑拿店在片瀬海岸2-6-9（站步行約 2 分）"
      ]
    },
    {
      titleZh: "票券建議",
      itemsZh: [
        "手機 Suica／PASMO（Apple Wallet）最省事；實體 IC 亦可",
        "江之島日歸可考慮小田急箱根 Freepass（視路線）或一般 IC 搭乘",
        "Google Maps／Yahoo!乗換案内 查即時轉乘",
        "從酒店出發時優先選濱町／人形町／水天宮前，再對照 Maps 最少轉乘"
      ]
    }
  ];

  /** JR 可跟隨路線（示意＋官方圖連結） */
  const jrGuide = {
    titleZh: "JR 路線圖・跟著搭",
    noteZh:
      "酒店附近以地鐵為主；轉 JR 多在「新宿／東京／上野／秋葉原／品川」。山手線（綠）最常用：順時針／逆時針環狀，看月台標示方向即可。",
    officialMaps: [
      {
        labelZh: "JR 東日本・路線圖（官方）",
        url: "https://www.jreast.co.jp/map/"
      },
      {
        labelZh: "JR East Maps & Flyers（英／PDF）",
        url: "https://www.jreast.co.jp/e/download/"
      },
      {
        labelZh: "東京地鐵＋JR 合圖（東京 Metro）",
        url: "https://www.tokyometro.jp/en/subwaymap/"
      }
    ],
    yamanoteStops: [
      "東京",
      "神田",
      "秋葉原",
      "御徒町",
      "上野",
      "日暮里",
      "西日暮里",
      "田端",
      "駒込",
      "巣鴨",
      "大塚",
      "池袋",
      "目白",
      "高田馬場",
      "新大久保",
      "新宿",
      "代々木",
      "原宿",
      "渋谷",
      "恵比寿",
      "目黒",
      "五反田",
      "大崎",
      "品川",
      "高輪ゲートウェイ",
      "田町",
      "浜松町",
      "新橋",
      "有楽町",
      "東京"
    ],
    followRoutes: [
      {
        id: "jr-day2",
        dayLabelZh: "Day2 主路線・江之島",
        color: "#00AC9B",
        steps: [
          "濱町 → 都營新宿線 → 新宿（地鐵）",
          "新宿 → 小田急 → 片瀨江之島",
          "午後 HIDEOUT（站步行約 2 分）→ 回程原路"
        ],
        mapsUrl:
          "https://www.google.com/maps/dir/?api=1&origin=Koko+Hotel+Premier+Nihonbashi+Hamacho&destination=%E7%89%87%E7%80%AC%E6%B1%9F%E3%83%8E%E5%B3%B6%E9%A7%85&travelmode=transit"
      },
      {
        id: "jr-day3-flex",
        dayLabelZh: "Day3 彈性・上野／秋葉原／豐洲",
        color: "#5B8DEF",
        steps: [
          "上野：人形町 → 日比谷線 → 上野",
          "秋葉原：人形町 → 日比谷線 → 秋葉原（約 1 站）",
          "teamLab／台場（若你有排）：轉乘至豐洲／台場"
        ],
        mapsUrl:
          "https://www.google.com/maps/dir/?api=1&origin=Koko+Hotel+Premier+Nihonbashi+Hamacho&destination=%E4%B8%8A%E9%87%8E%E9%A7%85&travelmode=transit"
      },
      {
        id: "jr-yamanote-shibuya",
        dayLabelZh: "Day4 原宿／澀谷（JR 山手線）",
        color: "#9ACD32",
        steps: [
          "水天宮前 → 半藏門線 → 澀谷／明治神宮前（地鐵直達）",
          "JR 走法：先到東京或新宿 → 山手線 → 原宿（明治神宮）→ 下一站渋谷",
          "月台看「外回り／内回り」或終點站方向，對照車內路線圖綠線"
        ],
        mapsUrl:
          "https://www.google.com/maps/dir/?api=1&origin=%E6%96%B0%E5%AE%BF%E9%A7%85&destination=%E6%B8%8B%E8%B0%B7%E9%A7%85&travelmode=transit"
      },
      {
        id: "jr-day5-shinjuku",
        dayLabelZh: "Day5 新宿",
        color: "#6CBB3C",
        steps: [
          "濱町 → 都營新宿線 → 新宿（不用 JR，最快）",
          "JR：任意山手線站 → 山手線到「新宿」",
          "中央線快速也停新宿（橘色），來自東京方向"
        ],
        mapsUrl:
          "https://www.google.com/maps/dir/?api=1&origin=Koko+Hotel+Premier+Nihonbashi+Hamacho&destination=%E6%96%B0%E5%AE%BF%E9%A7%85&travelmode=transit"
      }
    ]
  };


  global.TOKYO_DATA = {
    hotel,
    tripDates: { start: "2026-09-11", end: "2026-09-15" },
    weatherDays,
    days,
    spots,
    foods,
    checklist,
    transitTips,
    jrGuide,
    planDefaults,
    unavailableSpotIds,
    shareTitleZh: "東京五日行",
    shareTextZh: "日本橋濱町五日旅伴：行程・景點・美食・清單・交通"
  };
})(typeof window !== "undefined" ? window : globalThis);
