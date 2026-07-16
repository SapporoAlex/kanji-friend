import type { KanjiEntry } from "./types";

/**
 * Grade 6 (Kyōiku kanji) — add all ~181 grade 6 kanji here, in exactly the
 * shape used by GRADE5_KANJI (see grade5.ts): each entry needs id, kanji,
 * strokeCount, meanings, onyomi, kunyomi, vocab (a couple of vocab words),
 * and sentences (one example sentence with its own full reading). The sample
 * entry below is a template — delete it once real data is added.
 */
export const GRADE6_KANJI: KanjiEntry[] = [
    {
    "id": "G6-001",
    "kanji": "域",
    "strokeCount": 11,
    "meanings": ["range", "region", "limits"],
    "onyomi": ["イキ"],
    "kunyomi": [],
    "vocab": [
      {"word": "地域", "reading": "ちいき", "meaning": "region/area"},
      {"word": "領域", "reading": "りょういき", "meaning": "territory/domain"}
    ],
    "sentences": [
      {
        "text": "この地域は雨が多いです。",
        "reading": "このちいきはあめがおおいです。",
        "meaning": "There is a lot of rain in this region."
      }
    ]
  },
  {
    "id": "G6-002",
    "kanji": "宇",
    "strokeCount": 6,
    "meanings": ["universe", "eaves", "roof", "house"],
    "onyomi": ["ウ"],
    "kunyomi": [],
    "vocab": [
      {"word": "宇宙", "reading": "うちゅう", "meaning": "universe/space"},
      {"word": "宇都宮", "reading": "うつのみや", "meaning": "Utsunomiya (place name)"}
    ],
    "sentences": [
      {
        "text": "宇宙船が月に着陸した。",
        "reading": "うちゅうせんがつきにちゃくりくした。",
        "meaning": "The spaceship landed on the moon."
      }
    ]
  },
  {
    "id": "G6-003",
    "kanji": "映",
    "strokeCount": 9,
    "meanings": ["reflect", "reflection", "projection"],
    "onyomi": ["エイ"],
    "kunyomi": ["うつ(る)", "うつ(す)", "は(える)"],
    "vocab": [
      {"word": "映画", "reading": "えいが", "meaning": "movie/film"},
      {"word": "上映", "reading": "じょうえい", "meaning": "screening a movie"}
    ],
    "sentences": [
      {
        "text": "昨夜は映画を見に行きました。",
        "reading": "ゆうべはえいがをみにいきました。",
        "meaning": "I went to see a movie last night."
      }
    ]
  },
  {
    "id": "G6-004",
    "kanji": "延",
    "strokeCount": 8,
    "meanings": ["prolong", "stretch", "delay"],
    "onyomi": ["エン"],
    "kunyomi": ["の(びる)", "の(べる)", "の(ばす)"],
    "vocab": [
      {"word": "延長", "reading": "えんちょう", "meaning": "extension/prolongation"},
      {"word": "延期", "reading": "えんき", "meaning": "postponement"}
    ],
    "sentences": [
      {
        "text": "試合は雨で延期された。",
        "reading": "しあいはあめでえんきされた。",
        "meaning": "The match was postponed due to rain."
      }
    ]
  },
  {
    "id": "G6-005",
    "kanji": "沿",
    "strokeCount": 8,
    "meanings": ["along", "follow", "parallel"],
    "onyomi": ["エン"],
    "kunyomi": ["そ(う)"],
    "vocab": [
      {"word": "沿岸", "reading": "えんがん", "meaning": "coast/shore"},
      {"word": "沿線", "reading": "えんせん", "meaning": "along a railway line"}
    ],
    "sentences": [
      {
        "text": "線路に沿って歩きました。",
        "reading": "せんろにそってあるきました。",
        "meaning": "I walked along the railway tracks."
      }
    ]
  },
  {
    "id": "G6-006",
    "kanji": "我",
    "strokeCount": 7,
    "meanings": ["ego", "I", "self", "our"],
    "onyomi": ["ガ"],
    "kunyomi": ["われ", "わ"],
    "vocab": [
      {"word": "自我", "reading": "じが", "meaning": "self/ego"},
      {"word": "我慢", "reading": "がまん", "meaning": "patience/endurance"}
    ],
    "sentences": [
      {
        "text": "痛みをおさえて我慢した。",
        "reading": "いたみをおさえてがまんした。",
        "meaning": "I suppressed the pain and endured it."
      }
    ]
  },
  {
    "id": "G6-007",
    "kanji": "灰",
    "strokeCount": 6,
    "meanings": ["ashes", "grey"],
    "onyomi": ["カイ"],
    "kunyomi": ["はい"],
    "vocab": [
      {"word": "灰皿", "reading": "はいざら", "meaning": "ashtray"},
      {"word": "灰色", "reading": "はいいろ", "meaning": "grey/ash colour"}
    ],
    "sentences": [
      {
        "text": "空が灰色に曇っている。",
        "reading": "そらがはいいろにくもっている。",
        "meaning": "The sky is cloudy and grey."
      }
    ]
  },
  {
    "id": "G6-008",
    "kanji": "拡",
    "strokeCount": 8,
    "meanings": ["broaden", "extend", "expand"],
    "onyomi": ["カク"],
    "kunyomi": ["ひろ(がる)", "ひろ(げる)"],
    "vocab": [
      {"word": "拡大", "reading": "かくだい", "meaning": "magnification/expansion"},
      {"word": "拡張", "reading": "かくちょう", "meaning": "expansion/extension"}
    ],
    "sentences": [
      {
        "text": "地図を拡大して見ました。",
        "reading": "ちずをかくだいしてみました。",
        "meaning": "I magnified the map to look at it."
      }
    ]
  },
  {
    "id": "G6-009",
    "kanji": "革",
    "strokeCount": 9,
    "meanings": ["leather", "reform", "become serious"],
    "onyomi": ["カク"],
    "kunyomi": ["かわ"],
    "vocab": [
      {"word": "革命", "reading": "かくめい", "meaning": "revolution"},
      {"word": "革靴", "reading": "かわぐつ", "meaning": "leather shoes"}
    ],
    "sentences": [
      {
        "text": "新しい革靴を買いました。",
        "reading": "あたらしいかわぐつをかいました。",
        "meaning": "I bought new leather shoes."
      }
    ]
  },
  {
    "id": "G6-010",
    "kanji": "閣",
    "strokeCount": 14,
    "meanings": ["tower", "tall building", "palace", "cabinet"],
    "onyomi": ["カク"],
    "kunyomi": [],
    "vocab": [
      {"word": "内閣", "reading": "ないかく", "meaning": "cabinet (government)"},
      {"word": "閣下", "reading": "かっか", "meaning": "Your Excellency"}
    ],
    "sentences": [
      {
        "text": "内閣が新しい方針を発表した。",
        "reading": "ないかくがあたらしいほうしんをはっぴょうした。",
        "meaning": "The cabinet announced a new policy."
      }
    ]
  },
  {
    "id": "G6-011",
    "kanji": "割",
    "strokeCount": 12,
    "meanings": ["proportion", "divide", "separate", "split"],
    "onyomi": ["カツ"],
    "kunyomi": ["わ(る)", "わり", "わ(れる)", "さ(く)"],
    "vocab": [
      {"word": "割合", "reading": "わりあい", "meaning": "ratio/proportion"},
      {"word": "分割", "reading": "ぶんかつ", "meaning": "division/partition"}
    ],
    "sentences": [
      {
        "text": "卵を二つに割った。",
        "reading": "たまごをふたつにわった。",
        "meaning": "I split the egg in two."
      }
    ]
  },
  {
    "id": "G6-012",
    "kanji": "株",
    "strokeCount": 10,
    "meanings": ["stocks", "stump", "shares"],
    "onyomi": ["チュウ"],
    "kunyomi": ["かぶ"],
    "vocab": [
      {"word": "株式", "reading": "かぶしき", "meaning": "stock/share"},
      {"word": "切り株", "reading": "きりかぶ", "meaning": "tree stump"}
    ],
    "sentences": [
      {
        "text": "株を少し買ってみました。",
        "reading": "かぶをすこしかってみました。",
        "meaning": "I tried buying some stocks."
      }
    ]
  },
  {
    "id": "G6-013",
    "kanji": "干",
    "strokeCount": 3,
    "meanings": ["dry", "parch", "ebb tide"],
    "onyomi": ["カン"],
    "kunyomi": ["ほ(す)", "ひ(る)"],
    "vocab": [
      {"word": "干物", "reading": "ひもの", "meaning": "dried food"},
      {"word": "若干", "reading": "じゃっかん", "meaning": "some/few"}
    ],
    "sentences": [
      {
        "text": "洗濯物を外に干した。",
        "reading": "せんたくものをそとにほした。",
        "meaning": "I hung the laundry outside to dry."
      }
    ]
  },
  {
    "id": "G6-014",
    "kanji": "観",
    "strokeCount": 18,
    "meanings": ["outlook", "appearance", "view", "condition"],
    "onyomi": ["カン"],
    "kunyomi": ["み(る)"],
    "vocab": [
      {"word": "観光", "reading": "かんこう", "meaning": "sightseeing"},
      {"word": "観察", "reading": "かんさつ", "meaning": "observation"}
    ],
    "sentences": [
      {
        "text": "植物の成長を観察する。",
        "reading": "しょくぶつのせいちょうをかんさつする。",
        "meaning": "Observe the growth of plants."
      }
    ]
  },
  {
    "id": "G6-015",
    "kanji": "韓",
    "strokeCount": 18,
    "meanings": ["Korea"],
    "onyomi": ["カン"],
    "kunyomi": [],
    "vocab": [
      {"word": "韓国", "reading": "かんこく", "meaning": "South Korea"},
      {"word": "北韓", "reading": "ほっかん", "meaning": "North Korea (uncommon in JP, usually Kita-Chosen)"}
    ],
    "sentences": [
      {
        "text": "来月韓国へ旅行に行きます。",
        "reading": "らいげつかんこくへりょこうにいきます。",
        "meaning": "I will go on a trip to Korea next month."
      }
    ]
  },
  {
    "id": "G6-016",
    "kanji": "巻",
    "strokeCount": 9,
    "meanings": ["scroll", "volume", "roll up", "wind up"],
    "onyomi": ["カン", "ケン"],
    "kunyomi": ["ま(く)", "まき"],
    "vocab": [
      {"word": "巻末", "reading": "かんまつ", "meaning": "end of a book"},
      {"word": "包帯を巻く", "reading": "ほうたいをまく", "meaning": "to wind a bandage"}
    ],
    "sentences": [
      {
        "text": "時計のねじを巻きました。",
        "reading": "とけいのねじをまきました。",
        "meaning": "I wound up the watch."
      }
    ]
  },
  {
    "id": "G6-017",
    "kanji": "看",
    "strokeCount": 9,
    "meanings": ["watch over", "see"],
    "onyomi": ["カン"],
    "kunyomi": ["み(る)"],
    "vocab": [
      {"word": "看板", "reading": "かんばん", "meaning": "signboard"},
      {"word": "看護師", "reading": "かんごし", "meaning": "nurse"}
    ],
    "sentences": [
      {
        "text": "大きな看板が立っている。",
        "reading": "おおきなかんばんがたっている。",
        "meaning": "A large signboard is standing there."
      }
    ]
  },
  {
    "id": "G6-018",
    "kanji": "簡",
    "strokeCount": 18,
    "meanings": ["simplicity", "brief"],
    "onyomi": ["カン"],
    "kunyomi": [],
    "vocab": [
      {"word": "簡単", "reading": "かんたん", "meaning": "easy/simple"},
      {"word": "簡潔", "reading": "かんけつ", "meaning": "concise/brief"}
    ],
    "sentences": [
      {
        "text": "この問題はとても簡単です。",
        "reading": "このもんだいはとてもかんたんです。",
        "meaning": "This problem is very simple."
      }
    ]
  },
  {
    "id": "G6-019",
    "kanji": "危",
    "strokeCount": 6,
    "meanings": ["dangerous", "fear", "uneasy"],
    "onyomi": ["キ"],
    "kunyomi": ["あぶ(ない)", "あや(うい)", "あや(ぶむ)"],
    "vocab": [
      {"word": "危険", "reading": "きけん", "meaning": "danger/peril"},
      {"word": "危機", "reading": "きき", "meaning": "crisis"}
    ],
    "sentences": [
      {
        "text": "ここは危険だから入らないで。",
        "reading": "ここはきけんだからはいらないで。",
        "meaning": "It is dangerous here, so please do not enter."
      }
    ]
  },
  {
    "id": "G6-020",
    "kanji": "机",
    "strokeCount": 6,
    "meanings": ["desk", "table"],
    "onyomi": ["キ"],
    "kunyomi": ["つくえ"],
    "vocab": [
      {"word": "学習机", "reading": "がくしゅうづくえ", "meaning": "study desk"},
      {"word": "机上", "reading": "きじょう", "meaning": "on the desk/theoretical"}
    ],
    "sentences": [
      {
        "text": "机の上に本を置きました。",
        "reading": "つくえのうえにほんをおきました。",
        "meaning": "I placed the book on the desk."
      }
    ]
  },
  {
    "id": "G6-021",
    "kanji": "貴",
    "strokeCount": 12,
    "meanings": ["precious", "valuable", "noble", "high rank"],
    "onyomi": ["キ"],
    "kunyomi": ["とうと(い)", "たっと(い)", "とうと(ぶ)", "たっと(ぶ)"],
    "vocab": [
      {"word": "貴重", "reading": "きちょう", "meaning": "precious/valuable"},
      {"word": "貴族", "reading": "きぞく", "meaning": "noble/aristocrat"}
    ],
    "sentences": [
      {
        "text": "貴重な時間を無駄にするな。",
        "reading": "きちょうなじかんをむだにするな。",
        "meaning": "Do not waste precious time."
      }
    ]
  },
  {
    "id": "G6-022",
    "kanji": "疑",
    "strokeCount": 14,
    "meanings": ["doubt", "distrust", "suspicion", "question"],
    "onyomi": ["ギ"],
    "kunyomi": ["うたぐ(う)"],
    "vocab": [
      {"word": "疑問", "reading": "ぎもん", "meaning": "question/doubt"},
      {"word": "容疑", "reading": "ようぎ", "meaning": "suspicion/charge"}
    ],
    "sentences": [
      {
        "text": "彼の言葉を疑った。",
        "reading": "かれのことばをうたぐった。",
        "meaning": "I doubted his words."
      }
    ]
  },
  {
    "id": "G6-023",
    "kanji": "吸",
    "strokeCount": 6,
    "meanings": ["suck", "inhale", "sip", "imbibe"],
    "onyomi": ["キュウ"],
    "kunyomi": ["す(う)"],
    "vocab": [
      {"word": "呼吸", "reading": "こきゅう", "meaning": "breathing"},
      {"word": "吸収", "reading": "きゅうしゅう", "meaning": "absorption"}
    ],
    "sentences": [
      {
        "text": "深く息を吸いなさい。",
        "reading": "ふかくいきをすいなさい。",
        "meaning": "Take a deep breath."
      }
    ]
  },
  {
    "id": "G6-024",
    "kanji": "供",
    "strokeCount": 8,
    "meanings": ["submit", "offer", "present", "accompany"],
    "onyomi": ["キョウ", "ク"],
    "kunyomi": ["そな(える)", "とも", "たむ(ける)"],
    "vocab": [
      {"word": "子供", "reading": "こども", "meaning": "child"},
      {"word": "提供", "reading": "ていきょう", "meaning": "offer/provision"}
    ],
    "sentences": [
      {
        "text": "公園で子供たちが遊んでいる。",
        "reading": "こうえんでこどもたちがあそんでいる。",
        "meaning": "Children are playing in the park."
      }
    ]
  },
  {
    "id": "G6-025",
    "kanji": "胸",
    "strokeCount": 10,
    "meanings": ["chest", "breast", "heart", "feelings"],
    "onyomi": ["キョウ"],
    "kunyomi": ["むね", "むな"],
    "vocab": [
      {"word": "胸中", "reading": "きょうちゅう", "meaning": "one's heart/inner thoughts"},
      {"word": "度胸", "reading": "どきょう", "meaning": "courage/nerve"}
    ],
    "sentences": [
      {
        "text": "胸がドキドキした。",
        "reading": "むねがどきどきした。",
        "meaning": "My heart throbbed."
      }
    ]
  },
  {
    "id": "G6-026",
    "kanji": "郷",
    "strokeCount": 11,
    "meanings": ["home town", "village", "native place"],
    "onyomi": ["キョウ", "ゴウ"],
    "kunyomi": ["さと"],
    "vocab": [
      {"word": "故郷", "reading": "こきょう", "meaning": "hometown/birthplace"},
      {"word": "帰郷", "reading": "ききょう", "meaning": "returning home"}
    ],
    "sentences": [
      {
        "text": "故郷の海が懐かしい。",
        "reading": "こきょうのうみがなつかしい。",
        "meaning": "I miss the sea of my hometown."
      }
    ]
  },
  {
    "id": "G6-027",
    "kanji": "勤",
    "strokeCount": 12,
    "meanings": ["diligence", "employed", "serve", "work"],
    "onyomi": ["キン", "ゴン"],
    "kunyomi": ["つと(める)", "つと(まる)"],
    "vocab": [
      {"word": "通勤", "reading": "つうきん", "meaning": "commuting to work"},
      {"word": "勤勉", "reading": "きんべん", "meaning": "diligent"}
    ],
    "sentences": [
      {
        "text": "父は銀行に勤めています。",
        "reading": "ちちはぎんこうにつとめています。",
        "meaning": "My father works for a bank."
      }
    ]
  },
  {
    "id": "G6-028",
    "kanji": "筋",
    "strokeCount": 12,
    "meanings": ["muscle", "sinew", "fibre", "plot", "line"],
    "onyomi": ["キン"],
    "kunyomi": ["すじ"],
    "vocab": [
      {"word": "筋肉", "reading": "きんにく", "meaning": "muscle"},
      {"word": "筋道", "reading": "すじみち", "meaning": "reason/logic"}
    ],
    "sentences": [
      {
        "text": "話の筋が通っていない。",
        "reading": "はなしのすじがとおっていない。",
        "meaning": "The plot of the story does not make sense."
      }
    ]
  },
  {
    "id": "G6-029",
    "kanji": "系",
    "strokeCount": 7,
    "meanings": ["lineage", "system", "group", "connection"],
    "onyomi": ["ケイ"],
    "kunyomi": [],
    "vocab": [
      {"word": "体系", "reading": "たいけい", "meaning": "system/organisation"},
      {"word": "系列", "reading": "けいれつ", "meaning": "series/sequence"}
    ],
    "sentences": [
      {
        "text": "太陽系には八つの惑星がある。",
        "reading": "たいようけいにはやっつのわくせいがある。",
        "meaning": "There are eight planets in the solar system."
      }
    ]
  },
  {
    "id": "G6-030",
    "kanji": "敬",
    "strokeCount": 12,
    "meanings": ["awe", "respect", "reverence", "honour"],
    "onyomi": ["ケイ", "キョウ"],
    "kunyomi": ["うやま(う)"],
    "vocab": [
      {"word": "敬語", "reading": "けいご", "meaning": "honorific speech"},
      {"word": "尊敬", "reading": "そんけい", "meaning": "respect/esteem"}
    ],
    "sentences": [
      {
        "text": "先生を心から尊敬している。",
        "reading": "せんせいをこころからそんけいしている。",
        "meaning": "I respect my teacher from the bottom of my heart."
      }
    ]
  },
  {
    "id": "G6-031",
    "kanji": "警",
    "strokeCount": 19,
    "meanings": ["admonish", "commandment", "guard", "warn"],
    "onyomi": ["ケイ"],
    "kunyomi": [],
    "vocab": [
      {"word": "警察", "reading": "けいさつ", "meaning": "police"},
      {"word": "警報", "reading": "けいほう", "meaning": "alarm/warning"}
    ],
    "sentences": [
      {
        "text": "大雨警報が出されました。",
        "reading": "おおあめけいほうだだされました。",
        "meaning": "A heavy rain warning was issued."
      }
    ]
  },
  {
    "id": "G6-032",
    "kanji": "劇",
    "strokeCount": 15,
    "meanings": ["drama", "play"],
    "onyomi": ["ゲキ"],
    "kunyomi": [],
    "vocab": [
      {"word": "劇場", "reading": "げきじょう", "meaning": "theatre"},
      {"word": "演劇", "reading": "えんげき", "meaning": "drama/theatrical play"}
    ],
    "sentences": [
      {
        "text": "学校で演劇の練習をする。",
        "reading": "がっこうでえんげきのれんしゅうをする。",
        "meaning": "We practise drama at school."
      }
    ]
  },
  {
    "id": "G6-033",
    "kanji": "激",
    "strokeCount": 16,
    "meanings": ["violent", "get excited", "enrage", "fierce"],
    "onyomi": ["ゲキ"],
    "kunyomi": ["はげ(しい)"],
    "vocab": [
      {"word": "激烈", "reading": "げきれつ", "meaning": "violent/fierce"},
      {"word": "感激", "reading": "かんげき", "meaning": "deep emotion"}
    ],
    "sentences": [
      {
        "text": "激しい雨が降り始めた。",
        "reading": "はげしいあめがふりはじめた。",
        "meaning": "Violent rain started to fall."
      }
    ]
  },
  {
    "id": "G6-034",
    "kanji": "穴",
    "strokeCount": 5,
    "meanings": ["hole", "aperture", "cave"],
    "onyomi": ["ケツ"],
    "kunyomi": ["あな"],
    "vocab": [
      {"word": "墓穴", "reading": "ぼけつ", "meaning": "grave"},
      {"word": "穴場", "reading": "あなば", "meaning": "little-known good place"}
    ],
    "sentences": [
      {
        "text": "靴下に穴があいてしまった。",
        "reading": "くつしたにあながあいてしまった。",
        "meaning": "A hole appeared in my sock."
      }
    ]
  },
  {
    "id": "G6-035",
    "kanji": "絹",
    "strokeCount": 13,
    "meanings": ["silk"],
    "onyomi": ["ケン"],
    "kunyomi": ["きぬ"],
    "vocab": [
      {"word": "絹糸", "reading": "きぬいと", "meaning": "silk thread"},
      {"word": "人絹", "reading": "じんけん", "meaning": "rayon/artificial silk"}
    ],
    "sentences": [
      {
        "text": "絹のハンカチは手触りが良い。",
        "reading": "きぬのはんかちはてざわりがよい。",
        "meaning": "The silk handkerchief feels nice to the touch."
      }
    ]
  },
  {
    "id": "G6-036",
    "kanji": "権",
    "strokeCount": 15,
    "meanings": ["authority", "power", "rights"],
    "onyomi": ["ケン", "ゴン"],
    "kunyomi": ["おもんぱか(る)"],
    "vocab": [
      {"word": "権利", "reading": "けんり", "meaning": "right/privilege"},
      {"word": "政権", "reading": "せいけん", "meaning": "political power"}
    ],
    "sentences": [
      {
        "text": "発言する権利があります。",
        "reading": "はつげんするけんりがあります。",
        "meaning": "I have the right to speak."
      }
    ]
  },
  {
    "id": "G6-037",
    "kanji": "憲",
    "strokeCount": 16,
    "meanings": ["constitution", "law"],
    "onyomi": ["ケン"],
    "kunyomi": [],
    "vocab": [
      {"word": "憲法", "reading": "けんぽう", "meaning": "constitution"},
      {"word": "改憲", "reading": "かいけん", "meaning": "constitutional reform"}
    ],
    "sentences": [
      {
        "text": "日本国憲法は平和を願っている。",
        "reading": "にほんこくけんぽうはへいわをねがっている。",
        "meaning": "The Constitution of Japan prays for peace."
      }
    ]
  },
  {
    "id": "G6-038",
    "kanji": "源",
    "strokeCount": 13,
    "meanings": ["source", "origin"],
    "onyomi": ["ゲン"],
    "kunyomi": ["みなもと"],
    "vocab": [
      {"word": "資源", "reading": "しげん", "meaning": "natural resources"},
      {"word": "水源", "reading": "すいげん", "meaning": "source of water"}
    ],
    "sentences": [
      {
        "text": "この川の源は山奥にある。",
        "reading": "このかわのみなもとはやまおくにある。",
        "meaning": "The source of this river is deep in the mountains."
      }
    ]
  },
  {
    "id": "G6-039",
    "kanji": "厳",
    "strokeCount": 17,
    "meanings": ["stern", "strictness", "severity", "rigid"],
    "onyomi": ["ゲン", "ゴン"],
    "kunyomi": ["おごそ(か)", "きび(しい)"],
    "vocab": [
      {"word": "厳重", "reading": "げんじゅう", "meaning": "strict/severe"},
      {"word": "荘厳", "reading": "そうごん", "meaning": "solemn/sublime"}
    ],
    "sentences": [
      {
        "text": "父はしつけに厳しい。",
        "reading": "ちちはしつけにきびしい。",
        "meaning": "My father is strict with discipline."
      }
    ]
  },
  {
    "id": "G6-040",
    "kanji": "己",
    "strokeCount": 3,
    "meanings": ["self", "serpent"],
    "onyomi": ["コ", "キ"],
    "kunyomi": ["おのれ", "つちのと"],
    "vocab": [
      {"word": "自己", "reading": "じこ", "meaning": "self/oneself"},
      {"word": "利己", "reading": "りこ", "meaning": "selfish"}
    ],
    "sentences": [
      {
        "text": "自己紹介をしてください。",
        "reading": "じこしょうかいをしてください。",
        "meaning": "Please introduce yourself."
      }
    ]
  },
  {
    "id": "G6-041",
    "kanji": "呼",
    "strokeCount": 8,
    "meanings": ["call", "invite", "summon"],
    "onyomi": ["コ"],
    "kunyomi": ["よ(ぶ)"],
    "vocab": [
      {"word": "呼気", "reading": "こき", "meaning": "exhalation"},
      {"word": "呼び名", "reading": "よびな", "meaning": "name/title"}
    ],
    "sentences": [
      {
        "text": "友達を家に呼んだ。",
        "reading": "ともだちをいえによんだ。",
        "meaning": "I invited my friend to my house."
      }
    ]
  },
  {
    "id": "G6-042",
    "kanji": "誤",
    "strokeCount": 14,
    "meanings": ["mistake", "err", "fallacy"],
    "onyomi": ["ゴ"],
    "kunyomi": ["あやま(る)"],
    "vocab": [
      {"word": "誤差", "reading": "ごさ", "meaning": "error/margin"},
      {"word": "誤解", "reading": "ごかい", "meaning": "misunderstanding"}
    ],
    "sentences": [
      {
        "text": "計算を誤ってしまった。",
        "reading": "けいさんをあやまってしまった。",
        "meaning": "I made a mistake in the calculation."
      }
    ]
  },
  {
    "id": "G6-043",
    "kanji": "后",
    "strokeCount": 6,
    "meanings": ["empress", "queen"],
    "onyomi": ["コウ", "ゴ"],
    "kunyomi": ["きさき"],
    "vocab": [
      {"word": "皇后", "reading": "こうごう", "meaning": "empress"},
      {"word": "后妃", "reading": "こうひ", "meaning": "queen/empress consort"}
    ],
    "sentences": [
      {
        "text": "皇后陛下が式典に出席された。",
        "reading": "こうごうへいかがしきてんにしゅっせきされた。",
        "meaning": "Her Majesty the Empress attended the ceremony."
      }
    ]
  },
  {
    "id": "G6-044",
    "kanji": "孝",
    "strokeCount": 7,
    "meanings": ["filial piety", "child's devotion"],
    "onyomi": ["コウ"],
    "kunyomi": [],
    "vocab": [
      {"word": "親孝行", "reading": "おやこうこう", "meaning": "filial piety"},
      {"word": "不孝", "reading": "ふこう", "meaning": "lack of filial piety"}
    ],
    "sentences": [
      {
        "text": "親孝行をしたいと思っている。",
        "reading": "おやこうこうをしたいとおもっている。",
        "meaning": "I want to be devoted to my parents."
      }
    ]
  },
  {
    "id": "G6-045",
    "kanji": "皇",
    "strokeCount": 9,
    "meanings": ["emperor"],
    "onyomi": ["コウ", "オウ"],
    "kunyomi": [],
    "vocab": [
      {"word": "天皇", "reading": "てんのう", "meaning": "Emperor of Japan"},
      {"word": "皇居", "reading": "こうきょ", "meaning": "Imperial Palace"}
    ],
    "sentences": [
      {
        "text": "皇居の周りを散歩した。",
        "reading": "こうきょのまわりをさんぽした。",
        "meaning": "I took a walk around the Imperial Palace."
      }
    ]
  },
  {
    "id": "G6-046",
    "kanji": "紅",
    "strokeCount": 9,
    "meanings": ["crimson", "deep red"],
    "onyomi": ["コウ", "ク"],
    "kunyomi": ["べに", "くれない"],
    "vocab": [
      {"word": "紅葉", "reading": "こうよう", "meaning": "autumn colours/red leaves"},
      {"word": "口紅", "reading": "くちべに", "meaning": "lipstick"}
    ],
    "sentences": [
      {
        "text": "山が紅葉で赤くなっている。",
        "reading": "やまがこうようであかくなっている。",
        "meaning": "The mountains are turning red with autumn foliage."
      }
    ]
  },
  {
    "id": "G6-047",
    "kanji": "降",
    "strokeCount": 10,
    "meanings": ["descend", "precipitate", "surrender"],
    "onyomi": ["コウ", "ゴ"],
    "kunyomi": ["お(りる)", "お(ろす)", "ふ(る)", "くだ(る)", "くだ(す)"],
    "vocab": [
      {"word": "降下", "reading": "こうか", "meaning": "descent/fall"},
      {"word": "降雨", "reading": "こうう", "meaning": "rainfall"}
    ],
    "sentences": [
      {
        "text": "次の駅で降ります。",
        "reading": "つぎのえきでおります。",
        "meaning": "I am getting off at the next station."
      }
    ]
  },
  {
    "id": "G6-048",
    "kanji": "鋼",
    "strokeCount": 16,
    "meanings": ["steel"],
    "onyomi": ["コウ"],
    "kunyomi": ["はがね"],
    "vocab": [
      {"word": "鉄鋼", "reading": "てっこう", "meaning": "iron and steel"},
      {"word": "鋼鉄", "reading": "こうてつ", "meaning": "steel"}
    ],
    "sentences": [
      {
        "text": "このナイフは鋼でできている。",
        "reading": "このないふははがねでできている。",
        "meaning": "This knife is made of steel."
      }
    ]
  },
  {
    "id": "G6-049",
    "kanji": "刻",
    "strokeCount": 8,
    "meanings": ["engrave", "cut fine", "chop", "time"],
    "onyomi": ["コク"],
    "kunyomi": ["きざ(む)", "きざ(み)"],
    "vocab": [
      {"word": "時刻", "reading": "じこく", "meaning": "time/hour"},
      {"word": "彫刻", "reading": "ちょうこく", "meaning": "sculpture/carving"}
    ],
    "sentences": [
      {
        "text": "柱に名前を刻んだ。",
        "reading": "はしらになまえをきざんだ。",
        "meaning": "I engraved my name on the pillar."
      }
    ]
  },
  {
    "id": "G6-050",
    "kanji": "穀",
    "strokeCount": 14,
    "meanings": ["cereals", "grain"],
    "onyomi": ["コク"],
    "kunyomi": [],
    "vocab": [
      {"word": "穀物", "reading": "こくもつ", "meaning": "grain/cereal"},
      {"word": "穀類", "reading": "こくるい", "meaning": "grains"}
    ],
    "sentences": [
      {
        "text": "日本人は多くの穀物を食べる。",
        "reading": "にほんじんはおおくのこくもつをたべる。",
        "meaning": "Japanese people eat a lot of grain."
      }
    ]
  },
  {
    "id": "G6-051",
    "kanji": "骨",
    "strokeCount": 10,
    "meanings": ["skeleton", "bone", "frame"],
    "onyomi": ["コツ"],
    "kunyomi": ["ほね"],
    "vocab": [
      {"word": "骨折", "reading": "こっせつ", "meaning": "bone fracture"},
      {"word": "骸骨", "reading": "がいこつ", "meaning": "skeleton"}
    ],
    "sentences": [
      {
        "text": "転んで足を骨折した。",
        "reading": "ころんであしをこっせつした。",
        "meaning": "I fell and fractured my leg."
      }
    ]
  },
  {
    "id": "G6-052",
    "kanji": "困",
    "strokeCount": 7,
    "meanings": ["quandary", "distressed", "annoyed", "trouble"],
    "onyomi": ["コン"],
    "kunyomi": ["こま(る)"],
    "vocab": [
      {"word": "困難", "reading": "こんなん", "meaning": "difficulty/hardship"},
      {"word": "困惑", "reading": "こんわく", "meaning": "bewilderment/puzzle"}
    ],
    "sentences": [
      {
        "text": "道に迷って困っている。",
        "reading": "みちにまよってこまっている。",
        "meaning": "I am in trouble because I am lost."
      }
    ]
  },
  {
    "id": "G6-053",
    "kanji": "砂",
    "strokeCount": 9,
    "meanings": ["sand"],
    "onyomi": ["サ", "シャ"],
    "kunyomi": ["すな"],
    "vocab": [
      {"word": "砂漠", "reading": "さばく", "meaning": "desert"},
      {"word": "砂糖", "reading": "さとう", "meaning": "sugar"}
    ],
    "sentences": [
      {
        "text": "砂浜で城を作った。",
        "reading": "すなはまでしろをつくった。",
        "meaning": "I made a castle on the sandy beach."
      }
    ]
  },
  {
    "id": "G6-054",
    "kanji": "座",
    "strokeCount": 10,
    "meanings": ["squat", "seat", "cushion", "gathering"],
    "onyomi": ["ザ"],
    "kunyomi": ["すわ(る)"],
    "vocab": [
      {"word": "座席", "reading": "ざせき", "meaning": "seat"},
      {"word": "星座", "reading": "せいざ", "meaning": "constellation"}
    ],
    "sentences": [
      {
        "text": "椅子に座ってください。",
        "reading": "いすにすわってください。",
        "meaning": "Please sit on the chair."
      }
    ]
  },
  {
    "id": "G6-055",
    "kanji": "済",
    "strokeCount": 11,
    "meanings": ["finish", "come to an end", "expiate"],
    "onyomi": ["サイ", "セイ"],
    "kunyomi": ["す(む)", "す(ます)"],
    "vocab": [
      {"word": "経済", "reading": "けいざい", "meaning": "economy"},
      {"word": "返済", "reading": "へんさい", "meaning": "repayment"}
    ],
    "sentences": [
      {
        "text": "宿題がやっと済んだ。",
        "reading": "しゅくだいがやっとすんだ。",
        "meaning": "The homework is finally finished."
      }
    ]
  },
  {
    "id": "G6-056",
    "kanji": "裁",
    "strokeCount": 12,
    "meanings": ["tailor", "judge", "decision", "cut out"],
    "onyomi": ["サイ"],
    "kunyomi": ["た(つ)", "さば(く)"],
    "vocab": [
      {"word": "裁判", "reading": "さいばん", "meaning": "trial/court"},
      {"word": "制裁", "reading": "せいさい", "meaning": "sanctions/punishment"}
    ],
    "sentences": [
      {
        "text": "事件を公正に裁く。",
        "reading": "じけんをこうせいにさばく。",
        "meaning": "Judge the case fairly."
      }
    ]
  },
  {
    "id": "G6-057",
    "kanji": "策",
    "strokeCount": 12,
    "meanings": ["scheme", "plan", "policy", "step"],
    "onyomi": ["サク"],
    "kunyomi": [],
    "vocab": [
      {"word": "対策", "reading": "たいさく", "meaning": "countermeasure"},
      {"word": "方策", "reading": "ほうさく", "meaning": "plan/strategy"}
    ],
    "sentences": [
      {
        "text": "新しい対策を考える。",
        "reading": "あたらしいたいさくをかんがえる。",
        "meaning": "Think of a new countermeasure."
      }
    ]
  },
  {
    "id": "G6-058",
    "kanji": "冊",
    "strokeCount": 5,
    "meanings": ["counter for books", "volume"],
    "onyomi": ["サツ", "サク"],
    "kunyomi": ["ふみ"],
    "vocab": [
      {"word": "別冊", "reading": "べっさつ", "meaning": "separate volume"},
      {"word": "数冊", "reading": "すうさつ", "meaning": "several books"}
    ],
    "sentences": [
      {
        "text": "本を三冊買いました。",
        "reading": "ほんをさんさつかいました。",
        "meaning": "I bought three books."
      }
    ]
  },
  {
    "id": "G6-059",
    "kanji": "視",
    "strokeCount": 11,
    "meanings": ["inspection", "regard as", "see"],
    "onyomi": ["シ"],
    "kunyomi": ["み(る)"],
    "vocab": [
      {"word": "視界", "reading": "しかい", "meaning": "visibility/field of vision"},
      {"word": "重視", "reading": "じゅうし", "meaning": "importance/priority"}
    ],
    "sentences": [
      {
        "text": "霧で視界が悪い。",
        "reading": "きりでしかいがわるい。",
        "meaning": "Visibility is poor due to the fog."
      }
    ]
  },
  {
    "id": "G6-060",
    "kanji": "至",
    "strokeCount": 6,
    "meanings": ["climax", "arrive", "proceed", "reach"],
    "onyomi": ["シ"],
    "kunyomi": ["いた(る)"],
    "vocab": [
      {"word": "至急", "reading": "しきゅう", "meaning": "urgent/immediate"},
      {"word": "至福", "reading": "しふく", "meaning": "beatitude/supreme bliss"}
    ],
    "sentences": [
      {
        "text": "至急連絡してください。",
        "reading": "しきゅうれんらくしてください。",
        "meaning": "Please contact me immediately."
      }
    ]
  },
  {
    "id": "G6-061",
    "kanji": "姿",
    "strokeCount": 9,
    "meanings": ["figure", "form", "shape", "appearance"],
    "onyomi": ["シ"],
    "kunyomi": ["すがた"],
    "vocab": [
      {"word": "姿勢", "reading": "しせい", "meaning": "posture/attitude"},
      {"word": "後ろ姿", "reading": "うしろすがた", "meaning": "appearance from behind"}
    ],
    "sentences": [
      {
        "text": "美しい富士山の姿が見える。",
        "reading": "うつくしいふじさんのすがたがみえる。",
        "meaning": "One can see the beautiful form of Mt. Fuji."
      }
    ]
  },
  {
    "id": "G6-062",
    "kanji": "詞",
    "strokeCount": 12,
    "meanings": ["part of speech", "words", "lyrics"],
    "onyomi": ["シ"],
    "kunyomi": ["ことば"],
    "vocab": [
      {"word": "歌詞", "reading": "かし", "meaning": "song lyrics"},
      {"word": "名詞", "reading": "めいし", "meaning": "noun"}
    ],
    "sentences": [
      {
        "text": "この歌の歌詞を覚えた。",
        "reading": "このうたのかしをおぼえた。",
        "meaning": "I memorised the lyrics to this song."
      }
    ]
  },
  {
    "id": "G6-063",
    "kanji": "誌",
    "strokeCount": 14,
    "meanings": ["document", "magazine", "record"],
    "onyomi": ["シ"],
    "kunyomi": [],
    "vocab": [
      {"word": "雑誌", "reading": "ざっし", "meaning": "magazine"},
      {"word": "誌面", "reading": "しめん", "meaning": "space in a magazine"}
    ],
    "sentences": [
      {
        "text": "毎週、漫画雑誌を買う。",
        "reading": "まいしゅう、まんがざっしをかう。",
        "meaning": "I buy a manga magazine every week."
      }
    ]
  },
  {
    "id": "G6-064",
    "kanji": "磁",
    "strokeCount": 14,
    "meanings": ["magnet", "porcelain"],
    "onyomi": ["ジ"],
    "kunyomi": [],
    "vocab": [
      {"word": "磁石", "reading": "じしゃく", "meaning": "magnet"},
      {"word": "磁気", "reading": "じき", "meaning": "magnetism"}
    ],
    "sentences": [
      {
        "text": "磁石は鉄を引きつける。",
        "reading": "じしゃくはてつをひきつける。",
        "meaning": "Magnets attract iron."
      }
    ]
  },
  {
    "id": "G6-065",
    "kanji": "射",
    "strokeCount": 10,
    "meanings": ["shoot", "shine", "emit"],
    "onyomi": ["シャ"],
    "kunyomi": ["い(る)"],
    "vocab": [
      {"word": "反射", "reading": "はんしゃ", "meaning": "reflection"},
      {"word": "発射", "reading": "はっしゃ", "meaning": "launch/firing"}
    ],
    "sentences": [
      {
        "text": "鏡が光を反射した。",
        "reading": "かがみがひかりをはんしゃした。",
        "meaning": "The mirror reflected the light."
      }
    ]
  },
  {
    "id": "G6-066",
    "kanji": "捨",
    "strokeCount": 11,
    "meanings": ["discard", "throw away", "abandon"],
    "onyomi": ["シャ"],
    "kunyomi": ["す(てる)"],
    "vocab": [
      {"word": "使い捨て", "reading": "つかいすて", "meaning": "disposable"},
      {"word": "取捨", "reading": "しゅしゃ", "meaning": "selection/choice"}
    ],
    "sentences": [
      {
        "text": "ゴミはゴミ箱に捨てましょう。",
        "reading": "ごみはごみばこにすてましょう。",
        "meaning": "Let's throw the rubbish in the bin."
      }
    ]
  },
  {
    "id": "G6-067",
    "kanji": "尺",
    "strokeCount": 4,
    "meanings": ["shaku (unit of length)", "measure", "scale"],
    "onyomi": ["シャク"],
    "kunyomi": [],
    "vocab": [
      {"word": "尺度", "reading": "しゃくど", "meaning": "linear measure/scale"},
      {"word": "尺八", "reading": "しゃくはち", "meaning": "shakuhachi (flute)"}
    ],
    "sentences": [
      {
        "text": "祖父は尺八を上手に演奏します。",
        "reading": "そふはしゃくはちをじょうずにえんそうします。",
        "meaning": "My grandfather skillfully plays the shakuhachi flute."
      }
    ]
  },
  {
    "id": "G6-068",
    "kanji": "若",
    "strokeCount": 8,
    "meanings": ["young", "if", "perhaps"],
    "onyomi": ["ジャク", "ニャク"],
    "kunyomi": ["わか(い)", "も(しくわ)", "も(し)"],
    "vocab": [
      {"word": "若者", "reading": "わかもの", "meaning": "young person"},
      {"word": "老若", "reading": "ろうにゃく", "meaning": "young and old"}
    ],
    "sentences": [
      {
        "text": "彼はまだ若いです。",
        "reading": "かれはまだわかいです。",
        "meaning": "He is still young."
      }
    ]
  },
  {
    "id": "G6-069",
    "kanji": "樹",
    "strokeCount": 16,
    "meanings": ["trees", "wood"],
    "onyomi": ["ジュ"],
    "kunyomi": [],
    "vocab": [
      {"word": "樹木", "reading": "じゅもく", "meaning": "trees and shrubs"},
      {"word": "果樹", "reading": "かじゅ", "meaning": "fruit tree"}
    ],
    "sentences": [
      {
        "text": "古い樹木が並んでいる。",
        "reading": "ふるいじゅもくがならんでいる。",
        "meaning": "Old trees are lined up."
      }
    ]
  },
  {
    "id": "G6-070",
    "kanji": "収",
    "strokeCount": 4,
    "meanings": ["income", "obtain", "reap", "settle"],
    "onyomi": ["シュウ"],
    "kunyomi": ["おさ(める)", "おさ(まる)"],
    "vocab": [
      {"word": "収入", "reading": "しゅうにゅう", "meaning": "income/revenue"},
      {"word": "吸収", "reading": "きゅうしゅう", "meaning": "absorption"}
    ],
    "sentences": [
      {
        "text": "秋に米を収穫する。",
        "reading": "あきにこめをしゅうかくする。",
        "meaning": "Harvest the rice in autumn."
      }
    ]
  },
  {
    "id": "G6-071",
    "kanji": "宗",
    "strokeCount": 8,
    "meanings": ["religion", "sect", "origin"],
    "onyomi": ["シュウ", "ソウ"],
    "kunyomi": ["むね"],
    "vocab": [
      {"word": "宗教", "reading": "しゅうきょう", "meaning": "religion"},
      {"word": "改宗", "reading": "かいしゅう", "meaning": "conversion"}
    ],
    "sentences": [
      {
        "text": "世界には多くの宗教がある。",
        "reading": "せかいにはおおくのしゅうきょうがある。",
        "meaning": "There are many religions in the world."
      }
    ]
  },
  {
    "id": "G6-072",
    "kanji": "就",
    "strokeCount": 12,
    "meanings": ["concerning", "settle", "take a position"],
    "onyomi": ["シュウ", "ジュ"],
    "kunyomi": ["つ(く)", "つ(ける)"],
    "vocab": [
      {"word": "就職", "reading": "しゅうしょく", "meaning": "finding employment"},
      {"word": "就任", "reading": "しゅうにん", "meaning": "inauguration"}
    ],
    "sentences": [
      {
        "text": "大学を卒業して就職する。",
        "reading": "だいがくをそつぎょうしてしゅうしょくする。",
        "meaning": "Graduate university and find a job."
      }
    ]
  },
  {
    "id": "G6-073",
    "kanji": "衆",
    "strokeCount": 12,
    "meanings": ["masses", "great number", "populace"],
    "onyomi": ["シュウ", "シュ"],
    "kunyomi": [],
    "vocab": [
      {"word": "衆議院", "reading": "しゅうぎいん", "meaning": "House of Representatives"},
      {"word": "民衆", "reading": "みんしゅう", "meaning": "people/populace"}
    ],
    "sentences": [
      {
        "text": "民衆の声に耳を傾ける。",
        "reading": "みんしゅうのこえにみみをかたむける。",
        "meaning": "Listen to the voices of the people."
      }
    ]
  },
  {
    "id": "G6-074",
    "kanji": "従",
    "strokeCount": 10,
    "meanings": ["accompany", "obey", "follow", "secondary"],
    "onyomi": ["ジュウ", "ショウ", "ジュ"],
    "kunyomi": ["したが(う)", "したが(える)"],
    "vocab": [
      {"word": "服従", "reading": "ふくじゅう", "meaning": "obedience"},
      {"word": "従事", "reading": "じゅうじ", "meaning": "engaging in"}
    ],
    "sentences": [
      {
        "text": "命令に従ってください。",
        "reading": "めいれいにしたがってください。",
        "meaning": "Please obey the orders."
      }
    ]
  },
  {
    "id": "G6-075",
    "kanji": "縦",
    "strokeCount": 16,
    "meanings": ["vertical", "length", "height", "self-indulgent"],
    "onyomi": ["ジュウ"],
    "kunyomi": ["たて"],
    "vocab": [
      {"word": "縦断", "reading": "じゅうだん", "meaning": "crossing vertically"},
      {"word": "縦書き", "reading": "たてがき", "meaning": "vertical writing"}
    ],
    "sentences": [
      {
        "text": "日本の本は縦書きが多い。",
        "reading": "にほんのほんはたてがきがおおい。",
        "meaning": "Many Japanese books are written vertically."
      }
    ]
  },
  {
    "id": "G6-076",
    "kanji": "縮",
    "strokeCount": 17,
    "meanings": ["shrink", "contract", "reduce", "shrivel"],
    "onyomi": ["シュク"],
    "kunyomi": ["ちぢ(む)", "ちぢ(まる)", "ちぢ(める)", "ちぢ(れる)", "ちぢ(らす)"],
    "vocab": [
      {"word": "短縮", "reading": "たんしゅく", "meaning": "shortening/reduction"},
      {"word": "圧縮", "reading": "あっしゅく", "meaning": "compression"}
    ],
    "sentences": [
      {
        "text": "洗濯で服が縮んだ。",
        "reading": "せんたくでふくがちぢんだ。",
        "meaning": "The clothes shrank in the wash."
      }
    ]
  },
  {
    "id": "G6-077",
    "kanji": "熟",
    "strokeCount": 15,
    "meanings": ["mellow", "ripen", "mature", "acquire skill"],
    "onyomi": ["ジュク"],
    "kunyomi": ["う(れる)"],
    "vocab": [
      {"word": "熟成", "reading": "じゅくせい", "meaning": "maturation/aging"},
      {"word": "熟練", "reading": "じゅくれん", "meaning": "skill/proficiency"}
    ],
    "sentences": [
      {
        "text": "果物が赤く熟している。",
        "reading": "くだものがあかくじゅくしている。",
        "meaning": "The fruit is ripe and red."
      }
    ]
  },
  {
    "id": "G6-078",
    "kanji": "純",
    "strokeCount": 10,
    "meanings": ["pure", "innocent", "chaste"],
    "onyomi": ["ジュン"],
    "kunyomi": [],
    "vocab": [
      {"word": "純粋", "reading": "じゅんすい", "meaning": "pure/genuine"},
      {"word": "単純", "reading": "たんじゅん", "meaning": "simple"}
    ],
    "sentences": [
      {
        "text": "彼は純粋な心の持ち主だ。",
        "reading": "かれはじゅんすいなこころのもちぬしだ。",
        "meaning": "He is the owner of a pure heart."
      }
    ]
  },
  {
    "id": "G6-079",
    "kanji": "処",
    "strokeCount": 5,
    "meanings": ["dispose", "manage", "deal with"],
    "onyomi": ["ショ"],
    "kunyomi": ["ところ"],
    "vocab": [
      {"word": "処理", "reading": "しょり", "meaning": "processing/disposal"},
      {"word": "処分", "reading": "しょぶん", "meaning": "disposal/punishment"}
    ],
    "sentences": [
      {
        "text": "古い家具を処分した。",
        "reading": "ふるいかぐをしょぶんした。",
        "meaning": "I disposed of the old furniture."
      }
    ]
  },
  {
    "id": "G6-080",
    "kanji": "署",
    "strokeCount": 13,
    "meanings": ["signature", "government office", "station"],
    "onyomi": ["ショ"],
    "kunyomi": [],
    "vocab": [
      {"word": "署名", "reading": "しょめい", "meaning": "signature"},
      {"word": "消防署", "reading": "しょうぼうしょ", "meaning": "fire station"}
    ],
    "sentences": [
      {
        "text": "書類に署名をしてください。",
        "reading": "しょるいにしょめいをしてください。",
        "meaning": "Please sign the document."
      }
    ]
  },
  {
    "id": "G6-081",
    "kanji": "諸",
    "strokeCount": 15,
    "meanings": ["various", "many", "several"],
    "onyomi": ["ショ"],
    "kunyomi": ["もろ"],
    "vocab": [
      {"word": "諸国", "reading": "しょこく", "meaning": "various countries"},
      {"word": "諸説", "reading": "しょせつ", "meaning": "various theories"}
    ],
    "sentences": [
      {
        "text": "諸国を巡る旅に出る。",
        "reading": "しょこくをめぐるたびにでる。",
        "meaning": "I am going on a trip around various countries."
      }
    ]
  },
  {
    "id": "G6-082",
    "kanji": "除",
    "strokeCount": 10,
    "meanings": ["exclude", "remove", "abolish"],
    "onyomi": ["ジョ", "ジ"],
    "kunyomi": ["のぞ(く)"],
    "vocab": [
      {"word": "除去", "reading": "じょきょ", "meaning": "removal/elimination"},
      {"word": "掃除", "reading": "そうじ", "meaning": "cleaning"}
    ],
    "sentences": [
      {
        "text": "部屋の掃除をする。",
        "reading": "へやのそうじをする。",
        "meaning": "I clean the room."
      }
    ]
  },
  {
    "id": "G6-083",
    "kanji": "将",
    "strokeCount": 10,
    "meanings": ["leader", "commander", "future", "from now on"],
    "onyomi": ["ショウ"],
    "kunyomi": ["はた", "まさ(に)", "もって"],
    "vocab": [
      {"word": "将来", "reading": "しょうらい", "meaning": "future"},
      {"word": "将軍", "reading": "しょうぐん", "meaning": "shogun/general"}
    ],
    "sentences": [
      {
        "text": "将来の夢は医者です。",
        "reading": "しょうらいのゆめはいしゃです。",
        "meaning": "My future dream is to be a doctor."
      }
    ]
  },
  {
    "id": "G6-084",
    "kanji": "傷",
    "strokeCount": 13,
    "meanings": ["wound", "injury", "scar", "flaw"],
    "onyomi": ["ショウ"],
    "kunyomi": ["きず", "いた(む)", "いた(める)"],
    "vocab": [
      {"word": "負傷", "reading": "ふしょう", "meaning": "injury/wound"},
      {"word": "損傷", "reading": "そんしょう", "meaning": "damage"}
    ],
    "sentences": [
      {
        "text": "転んで膝に傷ができた。",
        "reading": "ころんでひざにきずができた。",
        "meaning": "I fell and got a cut on my knee."
      }
    ]
  },
  {
    "id": "G6-085",
    "kanji": "障",
    "strokeCount": 14,
    "meanings": ["hinder", "harm", "barrier"],
    "onyomi": ["ショウ"],
    "kunyomi": ["さわ(る)"],
    "vocab": [
      {"word": "故障", "reading": "こしょう", "meaning": "breakdown/failure"},
      {"word": "障害", "reading": "しょうがい", "meaning": "obstacle/disability"}
    ],
    "sentences": [
      {
        "text": "車が故障して動かない。",
        "reading": "くるまがこしょうしてうごかない。",
        "meaning": "The car broke down and won't move."
      }
    ]
  },
  {
    "id": "G6-086",
    "kanji": "城",
    "strokeCount": 9,
    "meanings": ["castle"],
    "onyomi": ["ジョウ"],
    "kunyomi": ["しろ"],
    "vocab": [
      {"word": "城跡", "reading": "しろあと", "meaning": "castle ruins"},
      {"word": "落城", "reading": "らくじょう", "meaning": "fall of a castle"}
    ],
    "sentences": [
      {
        "text": "有名な城を見学した。",
        "reading": "ゆうめいなしろをけんがくした。",
        "meaning": "I toured a famous castle."
      }
    ]
  },
  {
    "id": "G6-087",
    "kanji": "蒸",
    "strokeCount": 13,
    "meanings": ["steam", "evaporate", "foment"],
    "onyomi": ["ジョウ"],
    "kunyomi": ["む(す)", "む(れる)", "む(らす)"],
    "vocab": [
      {"word": "蒸気", "reading": "じょうき", "meaning": "steam/vapour"},
      {"word": "蒸発", "reading": "じょうはつ", "meaning": "evaporation"}
    ],
    "sentences": [
      {
        "text": "水が蒸発して雲になる。",
        "reading": "みずがじょうはつしてくもになる。",
        "meaning": "Water evaporates and becomes clouds."
      }
    ]
  },
  {
    "id": "G6-088",
    "kanji": "針",
    "strokeCount": 10,
    "meanings": ["needle", "pin", "staple", "stitch"],
    "onyomi": ["シン"],
    "kunyomi": ["はり"],
    "vocab": [
      {"word": "針路", "reading": "しんろ", "meaning": "course/direction"},
      {"word": "方針", "reading": "ほうしん", "meaning": "policy/plan"}
    ],
    "sentences": [
      {
        "text": "針に糸を通す。",
        "reading": "はりにはりを通す。",
        "meaning": "Pass a thread through a needle."
      }
    ]
  },
  {
    "id": "G6-089",
    "kanji": "仁",
    "strokeCount": 4,
    "meanings": ["humanity", "virtue", "benevolence"],
    "onyomi": ["ジン", "ニ", "ニン"],
    "kunyomi": [],
    "vocab": [
      {"word": "仁義", "reading": "じんぎ", "meaning": "humanity and justice"},
      {"word": "仁王", "reading": "におう", "meaning": "Deity King (Guardian statue)"}
    ],
    "sentences": [
      {
        "text": "彼は仁徳のある人だ。",
        "reading": "かれはじんとくのあるひとだ。",
        "meaning": "He is a man of benevolence."
      }
    ]
  },
  {
    "id": "G6-090",
    "kanji": "垂",
    "strokeCount": 8,
    "meanings": ["droop", "suspend", "hang", "dangle"],
    "onyomi": ["スイ"],
    "kunyomi": ["た(れる)", "た(らす)", "なんなん(とする)", "しで"],
    "vocab": [
      {"word": "垂直", "reading": "すいちょく", "meaning": "vertical/perpendicular"},
      {"word": "垂訓", "reading": "すいくん", "meaning": "instruction/moral teaching"}
    ],
    "sentences": [
      {
        "text": "壁から旗が垂れている。",
        "reading": "かべからはたがたれている。",
        "meaning": "A flag is hanging from the wall."
      }
    ]
  },
  {
    "id": "G6-091",
    "kanji": "推",
    "strokeCount": 11,
    "meanings": ["conjecture", "infer", "guess", "support"],
    "onyomi": ["スイ"],
    "kunyomi": ["お(す)"],
    "vocab": [
      {"word": "推理", "reading": "すいり", "meaning": "reasoning/inference"},
      {"word": "推進", "reading": "すいしん", "meaning": "propulsion/promotion"}
    ],
    "sentences": [
      {
        "text": "犯人を推理してみよう。",
        "reading": "はんにんをすいりしてみよう。",
        "meaning": "Let's try to infer who the culprit is."
      }
    ]
  },
  {
    "id": "G6-092",
    "kanji": "寸",
    "strokeCount": 3,
    "meanings": ["measurement", "sun (unit of length)", "little"],
    "onyomi": ["スン"],
    "kunyomi": [],
    "vocab": [
      {"word": "寸法", "reading": "すんぽう", "meaning": "measure/dimensions"},
      {"word": "一寸", "reading": "ちょっと", "meaning": "a little/just a minute"}
    ],
    "sentences": [
      {
        "text": "正確な寸法を測る。",
        "reading": "せいかくなすんぽうをはかる。",
        "meaning": "Measure accurate dimensions."
      }
    ]
  },
  {
    "id": "G6-093",
    "kanji": "盛",
    "strokeCount": 11,
    "meanings": ["prosper", "flourish", "heap up", "thrive"],
    "onyomi": ["セイ", "ジョウ"],
    "kunyomi": ["も(る)", "さか(る)", "さか(ん)"],
    "vocab": [
      {"word": "盛大", "reading": "せいだい", "meaning": "grand/magnificent"},
      {"word": "盛装", "reading": "せいそう", "meaning": "dressed up"}
    ],
    "sentences": [
      {
        "text": "盛大な拍手が送られた。",
        "reading": "せいだいなはくしゅがおくられた。",
        "meaning": "Grand applause was given."
      }
    ]
  },
  {
    "id": "G6-094",
    "kanji": "聖",
    "strokeCount": 13,
    "meanings": ["holy", "sacred", "saint"],
    "onyomi": ["セイ", "ショウ"],
    "kunyomi": ["ひじり"],
    "vocab": [
      {"word": "聖書", "reading": "せいしょ", "meaning": "the Bible"},
      {"word": "聖域", "reading": "せいいき", "meaning": "sanctuary/sacred area"}
    ],
    "sentences": [
      {
        "text": "聖歌隊が歌を歌う。",
        "reading": "せいかたいがうたをうたう。",
        "meaning": "The choir sings a song."
      }
    ]
  },
  {
    "id": "G6-095",
    "kanji": "誠",
    "strokeCount": 13,
    "meanings": ["sincerity", "truth", "fidelity"],
    "onyomi": ["セイ"],
    "kunyomi": ["まこと"],
    "vocab": [
      {"word": "誠実", "reading": "せいじつ", "meaning": "sincere/honest"},
      {"word": "誠意", "reading": "せいい", "meaning": "good faith/sincerity"}
    ],
    "sentences": [
      {
        "text": "誠意を持って対応する。",
        "reading": "せいいをもってたいおうする。",
        "meaning": "Handle the matter with sincerity."
      }
    ]
  },
  {
    "id": "G6-096",
    "kanji": "宣",
    "strokeCount": 9,
    "meanings": ["proclaim", "announce", "say", "declare"],
    "onyomi": ["セン"],
    "kunyomi": ["のたま(う)"],
    "vocab": [
      {"word": "宣言", "reading": "せんげん", "meaning": "declaration/proclamation"},
      {"word": "宣伝", "reading": "せんでん", "meaning": "advertisement/propaganda"}
    ],
    "sentences": [
      {
        "text": "独立を宣言した。",
        "reading": "どくりつをせんげんした。",
        "meaning": "Declared independence."
      }
    ]
  },
  {
    "id": "G6-097",
    "kanji": "専",
    "strokeCount": 9,
    "meanings": ["specialty", "exclusive", "solely"],
    "onyomi": ["セン"],
    "kunyomi": ["もっぱ(ら)"],
    "vocab": [
      {"word": "専門", "reading": "せんもん", "meaning": "specialty/profession"},
      {"word": "専用", "reading": "せんよう", "meaning": "exclusive use"}
    ],
    "sentences": [
      {
        "text": "これは女性専用の車両です。",
        "reading": "これはじょせいせんようのしゃりょうです。",
        "meaning": "This is a carriage for women's exclusive use."
      }
    ]
  },
  {
    "id": "G6-098",
    "kanji": "泉",
    "strokeCount": 9,
    "meanings": ["spring", "fountain"],
    "onyomi": ["セン"],
    "kunyomi": ["いずみ"],
    "vocab": [
      {"word": "温泉", "reading": "おんせん", "meaning": "hot spring"},
      {"word": "噴泉", "reading": "ふんせん", "meaning": "fountain/geyser"}
    ],
    "sentences": [
      {
        "text": "山の中に美しい泉がある。",
        "reading": "やまのなかにうつくしいいずみがある。",
        "meaning": "There is a beautiful spring in the mountains."
      }
    ]
  },
  {
    "id": "G6-099",
    "kanji": "洗",
    "strokeCount": 9,
    "meanings": ["wash", "inquire into", "probe"],
    "onyomi": ["セン"],
    "kunyomi": ["あら(う)"],
    "vocab": [
      {"word": "洗濯", "reading": "せんたく", "meaning": "washing/laundry"},
      {"word": "洗顔", "reading": "せんがん", "meaning": "face washing"}
    ],
    "sentences": [
      {
        "text": "食事の前に手を洗いなさい。",
        "reading": "しょくじのまえにてをあらいなさい。",
        "meaning": "Wash your hands before eating."
      }
    ]
  },
  {
    "id": "G6-100",
    "kanji": "染",
    "strokeCount": 9,
    "meanings": ["dye", "colour", "stain", "infect"],
    "onyomi": ["セン"],
    "kunyomi": ["そ(める)", "そ(まる)", "し(みる)", "し(める)"],
    "vocab": [
      {"word": "染色", "reading": "せんしょく", "meaning": "dyeing"},
      {"word": "伝染", "reading": "でんせん", "meaning": "contagion/infection"}
    ],
    "sentences": [
      {
        "text": "布を青く染めた。",
        "reading": "ぬのをあおくそめた。",
        "meaning": "I dyed the cloth blue."
      }
    ]
  },
  {
    "id": "G6-101",
    "kanji": "善",
    "strokeCount": 12,
    "meanings": ["virtuous", "good", "goodness"],
    "onyomi": ["ゼン"],
    "kunyomi": ["よ(い)"],
    "vocab": [
      {"word": "善悪", "reading": "ぜんあく", "meaning": "good and evil"},
      {"word": "改善", "reading": "かいぜん", "meaning": "improvement"}
    ],
    "sentences": [
      {
        "text": "生活習慣を改善する。",
        "reading": "せいかつしゅうかんをかいぜんする。",
        "meaning": "Improve lifestyle habits."
      }
    ]
  },
  {
    "id": "G6-102",
    "kanji": "奏",
    "strokeCount": 9,
    "meanings": ["play music", "report to a throne"],
    "onyomi": ["ソウ"],
    "kunyomi": ["かな(でる)"],
    "vocab": [
      {"word": "演奏", "reading": "えんそう", "meaning": "musical performance"},
      {"word": "合奏", "reading": "がっそう", "meaning": "ensemble/concerted music"}
    ],
    "sentences": [
      {
        "text": "ピアノで美しい曲を奏でる。",
        "reading": "ぴあのでうつくしいきょくをかなでる。",
        "meaning": "Play a beautiful tune on the piano."
      }
    ]
  },
  {
    "id": "G6-103",
    "kanji": "窓",
    "strokeCount": 11,
    "meanings": ["window", "pane"],
    "onyomi": ["ソウ"],
    "kunyomi": ["まど"],
    "vocab": [
      {"word": "窓口", "reading": "まどぐち", "meaning": "window/counter"},
      {"word": "同窓会", "reading": "どうそうかい", "meaning": "school reunion"}
    ],
    "sentences": [
      {
        "text": "窓を開けて空気を入れ替える。",
        "reading": "まどをあけてくうきをいれかえる。",
        "meaning": "Open the window to change the air."
      }
    ]
  },
  {
    "id": "G6-104",
    "kanji": "創",
    "strokeCount": 12,
    "meanings": ["genesis", "create", "originate"],
    "onyomi": ["ソウ"],
    "kunyomi": ["つく(る)", "きず"],
    "vocab": [
      {"word": "創作", "reading": "そうさく", "meaning": "creation/creative work"},
      {"word": "創造", "reading": "そうぞう", "meaning": "creation"}
    ],
    "sentences": [
      {
        "text": "新しい価値を創造する。",
        "reading": "あたらしいかちをそうぞうする。",
        "meaning": "Create new value."
      }
    ]
  },
  {
    "id": "G6-105",
    "kanji": "装",
    "strokeCount": 12,
    "meanings": ["attire", "dress", "pretend", "equip"],
    "onyomi": ["ソウ", "ショウ"],
    "kunyomi": ["よそお(う)"],
    "vocab": [
      {"word": "装置", "reading": "そうち", "meaning": "device/apparatus"},
      {"word": "服装", "reading": "ふくそう", "meaning": "attire/clothing"}
    ],
    "sentences": [
      {
        "text": "暖かい服装で出かける。",
        "reading": "あたたかいふくそうででかける。",
        "meaning": "Go out in warm attire."
      }
    ]
  },
  {
    "id": "G6-106",
    "kanji": "層",
    "strokeCount": 14,
    "meanings": ["stratum", "layer", "social class", "story"],
    "onyomi": ["ソウ"],
    "kunyomi": [],
    "vocab": [
      {"word": "地層", "reading": "ちそう", "meaning": "geological stratum"},
      {"word": "階層", "reading": "かいそう", "meaning": "social class/layer"}
    ],
    "sentences": [
      {
        "text": "地層から化石が発見された。",
        "reading": "ちそうからかせきがはっけんされた。",
        "meaning": "Fossils were discovered from the stratum."
      }
    ]
  },
  {
    "id": "G6-107",
    "kanji": "操",
    "strokeCount": 16,
    "meanings": ["manoeuvre", "operate", "manipulate", "chastity"],
    "onyomi": ["ソウ"],
    "kunyomi": ["みさお", "あやつ(る)"],
    "vocab": [
      {"word": "操作", "reading": "そうさ", "meaning": "operation/handling"},
      {"word": "体操", "reading": "たいそう", "meaning": "gymnastics/physical exercise"}
    ],
    "sentences": [
      {
        "text": "機械を正しく操作する。",
        "reading": "きかいをただしくそうさする。",
        "meaning": "Operate the machine correctly."
      }
    ]
  },
  {
    "id": "G6-108",
    "kanji": "蔵",
    "strokeCount": 15,
    "meanings": ["storehouse", "hide", "own", "have"],
    "onyomi": ["ゾウ"],
    "kunyomi": ["くら", "おく(れる)"],
    "vocab": [
      {"word": "冷蔵庫", "reading": "れいぞうこ", "meaning": "refrigerator"},
      {"word": "貯蔵", "reading": "ちょぞう", "meaning": "storage"}
    ],
    "sentences": [
      {
        "text": "お米を蔵に貯蔵する。",
        "reading": "おこめをくらにちょぞうする。",
        "meaning": "Store the rice in a storehouse."
      }
    ]
  },
  {
    "id": "G6-109",
    "kanji": "臓",
    "strokeCount": 19,
    "meanings": ["internal organs", "viscera"],
    "onyomi": ["ゾウ"],
    "kunyomi": [],
    "vocab": [
      {"word": "心臓", "reading": "しんぞう", "meaning": "heart"},
      {"word": "内臓", "reading": "ないぞう", "meaning": "internal organs"}
    ],
    "sentences": [
      {
        "text": "心臓が激しく動いている。",
        "reading": "しんぞうがはげしくうごいている。",
        "meaning": "My heart is beating violently."
      }
    ]
  },
  {
    "id": "G6-110",
    "kanji": "存",
    "strokeCount": 6,
    "meanings": ["exist", "suppose", "be aware of", "believe"],
    "onyomi": ["ソン", "ゾン"],
    "kunyomi": [],
    "vocab": [
      {"word": "存在", "reading": "そんざい", "meaning": "existence"},
      {"word": "保存", "reading": "ほぞん", "meaning": "preservation/storage"}
    ],
    "sentences": [
      {
        "text": "ファイルの保存を忘れないで。",
        "reading": "ふぁいるのほぞんをわすれないで。",
        "meaning": "Do not forget to save the file."
      }
    ]
  },
  {
    "id": "G6-111",
    "kanji": "尊",
    "strokeCount": 12,
    "meanings": ["revered", "valuable", "noble", "precious"],
    "onyomi": ["ソン"],
    "kunyomi": ["とうと(い)", "たっと(い)", "とうと(ぶ)", "たっと(ぶ)"],
    "vocab": [
      {"word": "尊敬", "reading": "そんけい", "meaning": "respect/esteem"},
      {"word": "自尊心", "reading": "じそんしん", "meaning": "self-respect/pride"}
    ],
    "sentences": [
      {
        "text": "互いに尊敬し合うことが大切だ。",
        "reading": "たがいにそんけいしあうことがたいせつだ。",
        "meaning": "It is important to respect one another."
      }
    ]
  },
  {
    "id": "G6-112",
    "kanji": "退",
    "strokeCount": 9,
    "meanings": ["retreat", "withdraw", "retire", "expel"],
    "onyomi": ["タイ"],
    "kunyomi": ["しりぞ(く)", "しりぞ(ける)", "ど(く)", "ど(ける)", "の(く)", "の(ける)"],
    "vocab": [
      {"word": "退院", "reading": "たいいん", "meaning": "discharge from hospital"},
      {"word": "引退", "reading": "いんたい", "meaning": "retirement"}
    ],
    "sentences": [
      {
        "text": "明日、退院できることになった。",
        "reading": "あした、たいいんできることになった。",
        "meaning": "It was decided that I can be discharged from hospital tomorrow."
      }
    ]
  },
  {
    "id": "G6-113",
    "kanji": "宅",
    "strokeCount": 6,
    "meanings": ["home", "house", "residence", "husband"],
    "onyomi": ["タク"],
    "kunyomi": [],
    "vocab": [
      {"word": "自宅", "reading": "じたく", "meaning": "one's home"},
      {"word": "住宅", "reading": "じゅうたく", "meaning": "housing/residence"}
    ],
    "sentences": [
      {
        "text": "どうぞ、お宅へお入りください。",
        "reading": "どうぞ、おたくへおはいりください。",
        "meaning": "Please, enter the house."
      }
    ]
  },
  {
    "id": "G6-114",
    "kanji": "担",
    "strokeCount": 8,
    "meanings": ["shouldering", "carry", "bear"],
    "onyomi": ["タン"],
    "kunyomi": ["かつ(ぐ)", "にな(う)"],
    "vocab": [
      {"word": "担任", "reading": "たんにん", "meaning": "homeroom teacher"},
      {"word": "担当", "reading": "たんとう", "meaning": "being in charge"}
    ],
    "sentences": [
      {
        "text": "私がこの仕事を計画を担当する。",
        "reading": "わたしがこのしごとをけいかくをたんとうする。",
        "meaning": "I will be in charge of planning this work."
      }
    ]
  },
  {
    "id": "G6-115",
    "kanji": "探",
    "strokeCount": 11,
    "meanings": ["grope", "search", "probe", "explore"],
    "onyomi": ["タン"],
    "kunyomi": ["さが(す)", "さぐ(る)"],
    "vocab": [
      {"word": "探検", "reading": "たんけん", "meaning": "exploration/expedition"},
      {"word": "探求", "reading": "たんきゅう", "meaning": "quest/pursuit"}
    ],
    "sentences": [
      {
        "text": "なくなった鍵を探している。",
        "reading": "なくなったかぎをさがしている。",
        "meaning": "I am searching for the lost key."
      }
    ]
  },
  {
    "id": "G6-116",
    "kanji": "誕",
    "strokeCount": 15,
    "meanings": ["nativity", "be born", "lie", "be arbitrary"],
    "onyomi": ["タン"],
    "kunyomi": [],
    "vocab": [
      {"word": "誕生日", "reading": "たんじょうび", "meaning": "birthday"},
      {"word": "生誕", "reading": "せいたん", "meaning": "birth"}
    ],
    "sentences": [
      {
        "text": "誕生日にケーキを食べた。",
        "reading": "たんじょうびにけーきをたべた。",
        "meaning": "I ate cake on my birthday."
      }
    ]
  },
  {
    "id": "G6-117",
    "kanji": "段",
    "strokeCount": 9,
    "meanings": ["grade", "steps", "stairs"],
    "onyomi": ["ダン"],
    "kunyomi": ["きざはし"],
    "vocab": [
      {"word": "階段", "reading": "かいだん", "meaning": "stairs/staircase"},
      {"word": "手段", "reading": "しゅだん", "meaning": "means/way"}
    ],
    "sentences": [
      {
        "text": "階段を走って登った。",
        "reading": "かいだんをはしってのぼった。",
        "meaning": "I ran up the stairs."
      }
    ]
  },
  {
    "id": "G6-118",
    "kanji": "暖",
    "strokeCount": 13,
    "meanings": ["warm"],
    "onyomi": ["ダン"],
    "kunyomi": ["あたた(かい)", "あたた(まる)", "あたた(める)"],
    "vocab": [
      {"word": "温暖", "reading": "おんだん", "meaning": "warm/mild"},
      {"word": "暖房", "reading": "だんぼう", "meaning": "heating"}
    ],
    "sentences": [
      {
        "text": "今日はとても暖かいですね。",
        "reading": "きょうはとてもあたたかいですね。",
        "meaning": "It is very warm today, isn't it?"
      }
    ]
  },
  {
    "id": "G6-119",
    "kanji": "値",
    "strokeCount": 10,
    "meanings": ["price", "cost", "value"],
    "onyomi": ["チ"],
    "kunyomi": ["ね", "あたい"],
    "vocab": [
      {"word": "値段", "reading": "ねだん", "meaning": "price/cost"},
      {"word": "価値", "reading": "かち", "meaning": "value/worth"}
    ],
    "sentences": [
      {
        "text": "この本の値段はいくらですか。",
        "reading": "このほんのねだんはいくらですか。",
        "meaning": "How much is the price of this book?"
      }
    ]
  },
  {
    "id": "G6-120",
    "kanji": "宙",
    "strokeCount": 8,
    "meanings": ["mid-air", "air", "space", "sky", "memorisation"],
    "onyomi": ["チュウ"],
    "kunyomi": [],
    "vocab": [
      {"word": "宇宙", "reading": "うちゅう", "meaning": "universe/space"},
      {"word": "宙返り", "reading": "ちゅうがえり", "meaning": "somersault"}
    ],
    "sentences": [
      {
        "text": "宇宙の謎を解明したい。",
        "reading": "うちゅうのなぞをかいめいしたい。",
        "meaning": "I want to solve the mysteries of the universe."
      }
    ]
  },
  {
    "id": "G6-121",
    "kanji": "忠",
    "strokeCount": 8,
    "meanings": ["loyalty", "fidelity", "faithfulness"],
    "onyomi": ["チュウ"],
    "kunyomi": [],
    "vocab": [
      {"word": "忠実", "reading": "ちゅうじつ", "meaning": "faithful/loyal"},
      {"word": "忠告", "reading": "ちゅうこく", "meaning": "advice/warning"}
    ],
    "sentences": [
      {
        "text": "彼は主人に忠実な犬だ。",
        "reading": "かれはしゅじんにちゅうじつないぬだ。",
        "meaning": "He is a dog faithful to his master."
      }
    ]
  },
  {
    "id": "G6-122",
    "kanji": "著",
    "strokeCount": 11,
    "meanings": ["renowned", "publish", "write", "remarkable"],
    "onyomi": ["チョ", "チャク"],
    "kunyomi": ["あらわ(す)", "いちじる(しい)"],
    "vocab": [
      {"word": "著名", "reading": "ちょめい", "meaning": "famous/celebrated"},
      {"word": "著作", "reading": "ちょさく", "meaning": "writing/literary work"}
    ],
    "sentences": [
      {
        "text": "彼は有名な小説を著した。",
        "reading": "かれはゆうめいなしょうせつをあらわした。",
        "meaning": "He wrote a famous novel."
      }
    ]
  },
  {
    "id": "G6-123",
    "kanji": "庁",
    "strokeCount": 5,
    "meanings": ["government office", "agency"],
    "onyomi": ["チョウ"],
    "kunyomi": ["やくしょ"],
    "vocab": [
      {"word": "官公庁", "reading": "かんこうちょう", "meaning": "government offices"},
      {"word": "気象庁", "reading": "きしょうちょう", "meaning": "Meteorological Agency"}
    ],
    "sentences": [
      {
        "text": "気象庁が予報を発表した。",
        "reading": "きしょうちょうがよほうをはっぴょうした。",
        "meaning": "The Meteorological Agency announced the forecast."
      }
    ]
  },
  {
    "id": "G6-124",
    "kanji": "頂",
    "strokeCount": 11,
    "meanings": ["summit", "peak", "receive"],
    "onyomi": ["チョウ"],
    "kunyomi": ["いただ(く)", "いただき"],
    "vocab": [
      {"word": "山頂", "reading": "さんちょう", "meaning": "mountain summit"},
      {"word": "頂上", "reading": "ちょうじょう", "meaning": "top/summit"}
    ],
    "sentences": [
      {
        "text": "山の頂上から景色を眺める。",
        "reading": "やまのちょうじょうからけしきをながめる。",
        "meaning": "View the scenery from the top of the mountain."
      }
    ]
  },
  {
    "id": "G6-125",
    "kanji": "潮",
    "strokeCount": 15,
    "meanings": ["tide", "salt water", "opportunity"],
    "onyomi": ["チョウ"],
    "kunyomi": ["しお", "うしお"],
    "vocab": [
      {"word": "満潮", "reading": "まんちょう", "meaning": "high tide"},
      {"word": "風潮", "reading": "ふうちょう", "meaning": "tendency/trend"}
    ],
    "sentences": [
      {
        "text": "潮が満ちてきた。",
        "reading": "しおがみちてきた。",
        "meaning": "The tide has come in."
      }
    ]
  },
  {
    "id": "G6-126",
    "kanji": "賃",
    "strokeCount": 13,
    "meanings": ["fare", "fee", "hire", "rent", "wages"],
    "onyomi": ["チン"],
    "kunyomi": [],
    "vocab": [
      {"word": "家賃", "reading": "やちん", "meaning": "rent (house)"},
      {"word": "運賃", "reading": "うんちん", "meaning": "fare/freight rate"}
    ],
    "sentences": [
      {
        "text": "毎月、家賃を払う。",
        "reading": "まいしゅう、やちんをはらう。",
        "meaning": "I pay the rent every month."
      }
    ]
  },
  {
    "id": "G6-127",
    "kanji": "痛",
    "strokeCount": 12,
    "meanings": ["pain", "hurt", "damage", "bruise"],
    "onyomi": ["ツウ"],
    "kunyomi": ["いた(い)", "いた(む)", "いた(める)", "いた(まる)"],
    "vocab": [
      {"word": "苦痛", "reading": "くつう", "meaning": "pain/suffering"},
      {"word": "頭痛", "reading": "ずつう", "meaning": "headache"}
    ],
    "sentences": [
      {
        "text": "昨日から頭痛がする。",
        "reading": "きのうからずつうがする。",
        "meaning": "I have had a headache since yesterday."
      }
    ]
  },
  {
    "id": "G6-128",
    "kanji": "展",
    "strokeCount": 10,
    "meanings": ["unfold", "expand", "exhibit"],
    "onyomi": ["テン"],
    "kunyomi": [],
    "vocab": [
      {"word": "展示", "reading": "てんじ", "meaning": "exhibition/display"},
      {"word": "展開", "reading": "てんかい", "meaning": "development/expansion"}
    ],
    "sentences": [
      {
        "text": "物語が意外な展開を見せる。",
        "reading": "ものがたりがいがいなてんかいをみせる。",
        "meaning": "The story takes an unexpected turn."
      }
    ]
  },
  {
    "id": "G6-129",
    "kanji": "討",
    "strokeCount": 10,
    "meanings": ["chastise", "attack", "defeat", "discuss"],
    "onyomi": ["トウ"],
    "kunyomi": ["う(つ)"],
    "vocab": [
      {"word": "討論", "reading": "とうろん", "meaning": "debate/discussion"},
      {"word": "検討", "reading": "けんとう", "meaning": "consideration/examination"}
    ],
    "sentences": [
      {
        "text": "問題を詳しく検討する。",
        "reading": "もんだいをくわしくけんとうする。",
        "meaning": "Examine the problem in detail."
      }
    ]
  },
  {
    "id": "G6-130",
    "kanji": "党",
    "strokeCount": 10,
    "meanings": ["party", "faction", "clique"],
    "onyomi": ["トウ"],
    "kunyomi": ["なかま"],
    "vocab": [
      {"word": "政党", "reading": "せいとう", "meaning": "political party"},
      {"word": "与党", "reading": "よとう", "meaning": "ruling party"}
    ],
    "sentences": [
      {
        "text": "どの政党を支持しますか。",
        "reading": "どのせいとうをしじしますか。",
        "meaning": "Which political party do you support?"
      }
    ]
  },
  {
    "id": "G6-131",
    "kanji": "糖",
    "strokeCount": 18,
    "meanings": ["sugar"],
    "onyomi": ["トウ"],
    "kunyomi": [],
    "vocab": [
      {"word": "砂糖", "reading": "さとう", "meaning": "sugar"},
      {"word": "糖分", "reading": "とうぶん", "meaning": "sugar content"}
    ],
    "sentences": [
      {
        "text": "糖分の取りすぎに注意する。",
        "reading": "とうぶんのとりすぎにちゅういする。",
        "meaning": "Be careful of consuming too much sugar."
      }
    ]
  },
  {
    "id": "G6-132",
    "kanji": "届",
    "strokeCount": 8,
    "meanings": ["deliver", "reach", "arrive", "report"],
    "onyomi": ["カイ"],
    "kunyomi": ["とど(ける)", "とど(く)"],
    "vocab": [
      {"word": "届け出", "reading": "とどけで", "meaning": "report/notification"},
      {"word": "送り届ける", "reading": "おくりとどける", "meaning": "to deliver"}
    ],
    "sentences": [
      {
        "text": "荷物が無事に届きました。",
        "reading": "にもつがぶじにとどきました。",
        "meaning": "The parcel arrived safely."
      }
    ]
  },
  {
    "id": "G6-133",
    "kanji": "難",
    "strokeCount": 18,
    "meanings": ["difficult", "trouble", "hardship", "accident"],
    "onyomi": ["ナン"],
    "kunyomi": ["むずか(しい)", "かた(い)", "あらかた(い)", "にく(い)", "わざわ(い)"],
    "vocab": [
      {"word": "困難", "reading": "こんなん", "meaning": "difficulty/hardship"},
      {"word": "避難", "reading": "ひなん", "meaning": "evacuation/refuge"}
    ],
    "sentences": [
      {
        "text": "高台へ避難してください。",
        "reading": "たかだいへひなんしてください。",
        "meaning": "Please evacuate to high ground."
      }
    ]
  },
  {
    "id": "G6-134",
    "kanji": "乳",
    "strokeCount": 8,
    "meanings": ["milk", "breasts"],
    "onyomi": ["ニュウ"],
    "kunyomi": ["ちち", "ち"],
    "vocab": [
      {"word": "牛乳", "reading": "ぎゅうにゅう", "meaning": "cow's milk"},
      {"word": "乳児", "reading": "にゅうじ", "meaning": "infant/baby"}
    ],
    "sentences": [
      {
        "text": "毎日牛乳を飲みます。",
        "reading": "まいにちぎゅうにゅうをのみます。",
        "meaning": "I drink milk every day."
      }
    ]
  },
  {
    "id": "G6-135",
    "kanji": "認",
    "strokeCount": 14,
    "meanings": ["acknowledge", "witness", "recognise", "approve"],
    "onyomi": ["ニン"],
    "kunyomi": ["みと(める)", "したた(める)"],
    "vocab": [
      {"word": "確認", "reading": "かくにん", "meaning": "confirmation"},
      {"word": "認識", "reading": "にんしき", "meaning": "recognition/awareness"}
    ],
    "sentences": [
      {
        "text": "予約を電話で確認する。",
        "reading": "よやくをでんわでかくにんする。",
        "meaning": "Confirm the reservation by phone."
      }
    ]
  },
  {
    "id": "G6-136",
    "kanji": "納",
    "strokeCount": 10,
    "meanings": ["settle", "obtain", "reap", "pay", "supply"],
    "onyomi": ["ノウ", "ナッ", "ナ", "ナン", "トウ"],
    "kunyomi": ["おさ(める)", "おさ(まる)"],
    "vocab": [
      {"word": "納豆", "reading": "なっとう", "meaning": "natto (fermented beans)"},
      {"word": "納得", "reading": "なっとく", "meaning": "consent/agreement"}
    ],
    "sentences": [
      {
        "text": "彼の説明に納得した。",
        "reading": "かれのせつめいになっとくした。",
        "meaning": "I was convinced by his explanation."
      }
    ]
  },
  {
    "id": "G6-137",
    "kanji": "脳",
    "strokeCount": 11,
    "meanings": ["brain", "memory", "intellect"],
    "onyomi": ["ノウ"],
    "kunyomi": ["なずき"],
    "vocab": [
      {"word": "脳波", "reading": "のうは", "meaning": "brain waves"},
      {"word": "首脳", "reading": "しゅのう", "meaning": "head/leader"}
    ],
    "sentences": [
      {
        "text": "首脳会談が行われる。",
        "reading": "しゅのうかいだんがおこなわれる。",
        "meaning": "A summit meeting will be held."
      }
    ]
  },
  {
    "id": "G6-138",
    "kanji": "派",
    "strokeCount": 9,
    "meanings": ["faction", "group", "party", "clique"],
    "onyomi": ["ハ"],
    "kunyomi": [],
    "vocab": [
      {"word": "派遣", "reading": "はけん", "meaning": "dispatch/deployment"},
      {"word": "立派", "reading": "りっぱ", "meaning": "splendid/fine"}
    ],
    "sentences": [
      {
        "text": "彼は立派な大人になった。",
        "reading": "かれはりっぱなおとなになった。",
        "meaning": "He became a splendid adult."
      }
    ]
  },
  {
    "id": "G6-139",
    "kanji": "拝",
    "strokeCount": 8,
    "meanings": ["worship", "adore", "pray to"],
    "onyomi": ["ハイ"],
    "kunyomi": ["おが(む)"],
    "vocab": [
      {"word": "礼拝", "reading": "れいはい", "meaning": "worship/service"},
      {"word": "拝見", "reading": "はいけん", "meaning": "seeing (humble)"}
    ],
    "sentences": [
      {
        "text": "お手紙を拝見しました。",
        "reading": "おてがみをはいけんしました。",
        "meaning": "I have read your letter (humble)."
      }
    ]
  },
  {
    "id": "G6-140",
    "kanji": "背",
    "strokeCount": 9,
    "meanings": ["stature", "height", "back", "behind"],
    "onyomi": ["ハイ"],
    "kunyomi": ["せ", "せい", "そむ(く)", "そむ(ける)"],
    "vocab": [
      {"word": "背景", "reading": "はいけい", "meaning": "background"},
      {"word": "背中", "reading": "せなか", "meaning": "back (body part)"}
    ],
    "sentences": [
      {
        "text": "背中が少しかゆい。",
        "reading": "せなかがすこしかゆい。",
        "meaning": "My back is a little itchy."
      }
    ]
  },
  {
    "id": "G6-141",
    "kanji": "肺",
    "strokeCount": 9,
    "meanings": ["lungs"],
    "onyomi": ["ハイ"],
    "kunyomi": [],
    "vocab": [
      {"word": "肺炎", "reading": "はいえん", "meaning": "pneumonia"},
      {"word": "肺活量", "reading": "はいかつりょう", "meaning": "lung capacity"}
    ],
    "sentences": [
      {
        "text": "深呼吸して肺に空気を入れる。",
        "reading": "しんこきゅうしてはいにくうきをいれる。",
        "meaning": "Take a deep breath to fill the lungs with air."
      }
    ]
  },
  {
    "id": "G6-142",
    "kanji": "俳",
    "strokeCount": 10,
    "meanings": ["haiku", "actor"],
    "onyomi": ["ハイ"],
    "kunyomi": [],
    "vocab": [
      {"word": "俳優", "reading": "はいゆう", "meaning": "actor/actress"},
      {"word": "俳句", "reading": "はいく", "meaning": "haiku (poem)"}
    ],
    "sentences": [
      {
        "text": "将来は有名な俳優になりたい。",
        "reading": "しょうらいはゆうめいなはいゆうになりたい。",
        "meaning": "I want to be a famous actor in the future."
      }
    ]
  },
  {
    "id": "G6-143",
    "kanji": "班",
    "strokeCount": 10,
    "meanings": ["squad", "corps", "group", "section"],
    "onyomi": ["ハン"],
    "kunyomi": [],
    "vocab": [
      {"word": "班長", "reading": "はんちょう", "meaning": "squad leader"},
      {"word": "救護班", "reading": "きゅうごはん", "meaning": "relief squad"}
    ],
    "sentences": [
      {
        "text": "班に分かれて行動する。",
        "reading": "はんにつきわかれてこうどうする。",
        "meaning": "Divide into squads and take action."
      }
    ]
  },
  {
    "id": "G6-144",
    "kanji": "晩",
    "strokeCount": 12,
    "meanings": ["nightfall", "evening"],
    "onyomi": ["バン"],
    "kunyomi": [],
    "vocab": [
      {"word": "今晩", "reading": "こんばん", "meaning": "tonight"},
      {"word": "晩ご飯", "reading": "ばんごはん", "meaning": "dinner/supper"}
    ],
    "sentences": [
      {
        "text": "今晩のメニューは何ですか。",
        "reading": "こんばんのめにゅーはなんですか。",
        "meaning": "What is on tonight's menu?"
      }
    ]
  },
  {
    "id": "G6-145",
    "kanji": "否",
    "strokeCount": 7,
    "meanings": ["negate", "no", "decline", "refuse"],
    "onyomi": ["ヒ"],
    "kunyomi": ["いな", "いや"],
    "vocab": [
      {"word": "否定", "reading": "ひてい", "meaning": "denial/negation"},
      {"word": "拒否", "reading": "きょひ", "meaning": "refusal/rejection"}
    ],
    "sentences": [
      {
        "text": "事実を否定することはできない。",
        "reading": "じじつをひていすることはできない。",
        "meaning": "You cannot deny the facts."
      }
    ]
  },
  {
    "id": "G6-146",
    "kanji": "批",
    "strokeCount": 7,
    "meanings": ["criticism", "strike"],
    "onyomi": ["ヒ"],
    "kunyomi": [],
    "vocab": [
      {"word": "批判", "reading": "ひはん", "meaning": "criticism"},
      {"word": "批准", "reading": "ひじゅん", "meaning": "ratification"}
    ],
    "sentences": [
      {
        "text": "政府の政策を批判する。",
        "reading": "せいふのせいさくをひはんする。",
        "meaning": "Criticise the government's policy."
      }
    ]
  },
  {
    "id": "G6-147",
    "kanji": "秘",
    "strokeCount": 10,
    "meanings": ["secret", "conceal"],
    "onyomi": ["ヒ"],
    "kunyomi": ["ひ(める)", "ひそ(か)"],
    "vocab": [
      {"word": "秘密", "reading": "ひみつ", "meaning": "secret"},
      {"word": "秘書", "reading": "ひしょ", "meaning": "secretary"}
    ],
    "sentences": [
      {
        "text": "彼には秘密を打ち明けた。",
        "reading": "かれにはひみつをうちあけた。",
        "meaning": "I revealed the secret to him."
      }
    ]
  },
  {
    "id": "G6-148",
    "kanji": "腹",
    "strokeCount": 13,
    "meanings": ["abdomen", "belly", "stomach"],
    "onyomi": ["フク"],
    "kunyomi": ["はら"],
    "vocab": [
      {"word": "空腹", "reading": "くうふく", "meaning": "hunger/empty stomach"},
      {"word": "腹痛", "reading": "ふくつう", "meaning": "stomach ache"}
    ],
    "sentences": [
      {
        "text": "お腹が空いて力が出ない。",
        "reading": "おなかがすいてちからがでない。",
        "meaning": "I am hungry and have no strength."
      }
    ]
  },
  {
    "id": "G6-149",
    "kanji": "奮",
    "strokeCount": 16,
    "meanings": ["stirred up", "be invigorated", "exertion"],
    "onyomi": ["フン"],
    "kunyomi": ["ふる(う)"],
    "vocab": [
      {"word": "興奮", "reading": "こうふん", "meaning": "excitement/stimulation"},
      {"word": "奮闘", "reading": "ふんとう", "meaning": "struggle/hard effort"}
    ],
    "sentences": [
      {
        "text": "試合の結果に興奮した。",
        "reading": "しあいのけっかにこうふんした。",
        "meaning": "I was excited by the result of the match."
      }
    ]
  },
  {
    "id": "G6-150",
    "kanji": "並",
    "strokeCount": 8,
    "meanings": ["row", "and", "besides", "line up"],
    "onyomi": ["ヘイ", "ホウ"],
    "kunyomi": ["な(み)", "なら(べる)", "なら(ぶ)", "なら(びに)"],
    "vocab": [
      {"word": "並列", "reading": "へいれつ", "meaning": "parallel"},
      {"word": "人並み", "reading": "ひとなみ", "meaning": "ordinary/average person"}
    ],
    "sentences": [
      {
        "text": "店の前に人が並んでいる。",
        "reading": "みせのまえにひとがならんでいる。",
        "meaning": "People are lining up in front of the shop."
      }
    ]
  },
  {
    "id": "G6-151",
    "kanji": "陛",
    "strokeCount": 10,
    "meanings": ["highness", "steps of the throne"],
    "onyomi": ["ヘイ"],
    "kunyomi": [],
    "vocab": [
      {"word": "陛下", "reading": "へいか", "meaning": "Your Majesty"},
      {"word": "皇后陛下", "reading": "こうごうへいか", "meaning": "Her Majesty the Empress"}
    ],
    "sentences": [
      {
        "text": "天皇陛下のお言葉を聞く。",
        "reading": "てんのうへいかのおことばをきく。",
        "meaning": "Listen to the words of His Majesty the Emperor."
      }
    ]
  },
  {
    "id": "G6-152",
    "kanji": "閉",
    "strokeCount": 11,
    "meanings": ["closed", "shut"],
    "onyomi": ["ヘイ"],
    "kunyomi": ["と(じる)", "と(ざす)", "し(める)", "し(まる)"],
    "vocab": [
      {"word": "閉店", "reading": "へいてん", "meaning": "closing a shop"},
      {"word": "閉会", "reading": "へいかい", "meaning": "closure of a meeting"}
    ],
    "sentences": [
      {
        "text": "静かにドアを閉めた。",
        "reading": "しずかにどあをしめた。",
        "meaning": "I shut the door quietly."
      }
    ]
  },
  {
    "id": "G6-153",
    "kanji": "片",
    "strokeCount": 4,
    "meanings": ["one-sided", "leaf", "fragment", "piece"],
    "onyomi": ["ヘン"],
    "kunyomi": ["かた", "ひら"],
    "vocab": [
      {"word": "片道", "reading": "かたみち", "meaning": "one way"},
      {"word": "破片", "reading": "はへん", "meaning": "fragment/splinter"}
    ],
    "sentences": [
      {
        "text": "グラスの破片で手を切った。",
        "reading": "ぐらすのはへんでてをきった。",
        "meaning": "I cut my hand on a fragment of glass."
      }
    ]
  },
  {
    "id": "G6-154",
    "kanji": "補",
    "strokeCount": 12,
    "meanings": ["supplement", "supply", "offset", "compensate"],
    "onyomi": ["ホ"],
    "kunyomi": ["おぎな(う)"],
    "vocab": [
      {"word": "補充", "reading": "ほじゅう", "meaning": "replenishment/refill"},
      {"word": "候補", "reading": "こうほ", "meaning": "candidate"}
    ],
    "sentences": [
      {
        "text": "欠員を補充しなければならない。",
        "reading": "けついんをほじゅうしなければならない。",
        "meaning": "We must replenish the vacancies."
      }
    ]
  },
  {
    "id": "G6-155",
    "kanji": "暮",
    "strokeCount": 14,
    "meanings": ["evening", "livelihood", "make a living", "spend time"],
    "onyomi": ["ボ"],
    "kunyomi": ["く(らす)", "く(れる)"],
    "vocab": [
      {"word": "一人暮らし", "reading": "ひとりぐらし", "meaning": "living alone"},
      {"word": "日暮れ", "reading": "ひぐれ", "meaning": "sunset/dusk"}
    ],
    "sentences": [
      {
        "text": "家族と一緒に楽しく暮らす。",
        "reading": "かぞくといっしょにたのしくくらす。",
        "meaning": "Live happily with one's family."
      }
    ]
  },
  {
    "id": "G6-156",
    "kanji": "宝",
    "strokeCount": 8,
    "meanings": ["treasure", "wealth", "valuables"],
    "onyomi": ["ホウ"],
    "kunyomi": ["たから"],
    "vocab": [
      {"word": "宝物", "reading": "たからもの", "meaning": "treasure"},
      {"word": "宝石", "reading": "ほうせき", "meaning": "gem/jewel"}
    ],
    "sentences": [
      {
        "text": "この時計は私の宝物です。",
        "reading": "このとけいはわたしのたからものです。",
        "meaning": "This watch is my treasure."
      }
    ]
  },
  {
    "id": "G6-157",
    "kanji": "訪",
    "strokeCount": 11,
    "meanings": ["call on", "visit", "look up", "offer sympathy"],
    "onyomi": ["ホウ"],
    "kunyomi": ["おとず(れる)", "たず(ねる)"],
    "vocab": [
      {"word": "訪問", "reading": "ほうもん", "meaning": "visit/call"},
      {"word": "来訪", "reading": "らいほう", "meaning": "arrival/visit"}
    ],
    "sentences": [
      {
        "text": "京都の古い寺を訪れた。",
        "reading": "きょうとのふるいてらをたずねた。",
        "meaning": "I visited an old temple in Kyoto."
      }
    ]
  },
  {
    "id": "G6-158",
    "kanji": "亡",
    "strokeCount": 3,
    "meanings": ["deceased", "dying", "perish"],
    "onyomi": ["ボウ", "モウ"],
    "kunyomi": ["な(い)", "な(き)", "ほろ(びる)", "ほろ(ぼす)"],
    "vocab": [
      {"word": "死亡", "reading": "しぼう", "meaning": "death/mortality"},
      {"word": "亡命", "reading": "ぼうめい", "meaning": "exile/seeking asylum"}
    ],
    "sentences": [
      {
        "text": "不慮の事故で亡くなった。",
        "reading": "ふりょのじこでなくなった。",
        "meaning": "He died in an unexpected accident."
      }
    ]
  },
  {
    "id": "G6-159",
    "kanji": "忘",
    "strokeCount": 7,
    "meanings": ["forget"],
    "onyomi": ["ボウ"],
    "kunyomi": ["わす(れる)"],
    "vocab": [
      {"word": "忘年会", "reading": "ぼうねんかい", "meaning": "year-end party"},
      {"word": "忘れ物", "reading": "わすれもの", "meaning": "lost property"}
    ],
    "sentences": [
      {
        "text": "宿題を家に忘れてきた。",
        "reading": "しゅくだいをいえにわすれてきた。",
        "meaning": "I forgot my homework at home."
      }
    ]
  },
  {
    "id": "G6-160",
    "kanji": "棒",
    "strokeCount": 12,
    "meanings": ["rod", "stick", "cane", "pole"],
    "onyomi": ["ボウ"],
    "kunyomi": [],
    "vocab": [
      {"word": "棒立ち", "reading": "ぼうだち", "meaning": "standing bolt upright"},
      {"word": "鉄棒", "reading": "てつぼう", "meaning": "iron bar/horizontal bar"}
    ],
    "sentences": [
      {
        "text": "公園の鉄棒で逆上がりをする。",
        "reading": "こうえんのてつぼうでさかあがりをする。",
        "meaning": "Do a back hip circle on the horizontal bar in the park."
      }
    ]
  },
  {
    "id": "G6-161",
    "kanji": "枚",
    "strokeCount": 8,
    "meanings": ["sheet", "counter for flat objects"],
    "onyomi": ["マイ", "バイ"],
    "kunyomi": [],
    "vocab": [
      {"word": "枚数", "reading": "まいすう", "meaning": "number of sheets"},
      {"word": "大枚", "reading": "たいまい", "meaning": "large sum of money"}
    ],
    "sentences": [
      {
        "text": "紙を五枚用意してください。",
        "reading": "かみをごまいよういしてください。",
        "meaning": "Please prepare five sheets of paper."
      }
    ]
  },
  {
    "id": "G6-162",
    "kanji": "幕",
    "strokeCount": 13,
    "meanings": ["curtain", "shogunate", "act of a play"],
    "onyomi": ["マク", "バク"],
    "kunyomi": [],
    "vocab": [
      {"word": "開幕", "reading": "かいまく", "meaning": "opening/raising the curtain"},
      {"word": "幕府", "reading": "ばくふ", "meaning": "shogunate"}
    ],
    "sentences": [
      {
        "text": "江戸幕府が二百年以上続いた。",
        "reading": "えどばくふがにひゃくねんいじょうつづいた。",
        "meaning": "The Edo Shogunate lasted for over two hundred years."
      }
    ]
  },
  {
    "id": "G6-163",
    "kanji": "密",
    "strokeCount": 11,
    "meanings": ["secrecy", "density", "closeness"],
    "onyomi": ["ミツ"],
    "kunyomi": ["ひそ(か)"],
    "vocab": [
      {"word": "密封", "reading": "みっぷう", "meaning": "hermetic seal"},
      {"word": "密度", "reading": "みつど", "meaning": "density"}
    ],
    "sentences": [
      {
        "text": "人口密度が高い都市だ。",
        "reading": "じんこうみつどがたかいとしだ。",
        "meaning": "It is a city with a high population density."
      }
    ]
  },
  {
    "id": "G6-164",
    "kanji": "盟",
    "strokeCount": 13,
    "meanings": ["alliance", "oath", "pledge"],
    "onyomi": ["メイ"],
    "kunyomi": [],
    "vocab": [
      {"word": "連盟", "reading": "れんめい", "meaning": "federation/league"},
      {"word": "同盟", "reading": "どうめい", "meaning": "alliance/union"}
    ],
    "sentences": [
      {
        "text": "二国間で同盟を結んだ。",
        "reading": "にこくかんでどうめいをむすんだ。",
        "meaning": "An alliance was formed between the two countries."
      }
    ]
  },
  {
    "id": "G6-165",
    "kanji": "模",
    "strokeCount": 14,
    "meanings": ["imitation", "copy", "mock"],
    "onyomi": ["モ", "ボ"],
    "kunyomi": [],
    "vocab": [
      {"word": "模様", "reading": "もよう", "meaning": "pattern/design"},
      {"word": "規模", "reading": "きぼ", "meaning": "scale/scope"}
    ],
    "sentences": [
      {
        "text": "大規模な工事が始まった。",
        "reading": "だいきぼなこうじがはじまった。",
        "meaning": "Large-scale construction work has begun."
      }
    ]
  },
  {
    "id": "G6-166",
    "kanji": "訳",
    "strokeCount": 11,
    "meanings": ["translation", "reason", "circumstances"],
    "onyomi": ["ヤク"],
    "kunyomi": ["わけ"],
    "vocab": [
      {"word": "翻訳", "reading": "ほんやく", "meaning": "translation"},
      {"word": "言い訳", "reading": "いいわけ", "meaning": "excuse"}
    ],
    "sentences": [
      {
        "text": "英語を日本語に翻訳する。",
        "reading": "えいごをにほんごにほんやくする。",
        "meaning": "Translate English into Japanese."
      }
    ]
  },
  {
    "id": "G6-167",
    "kanji": "郵",
    "strokeCount": 11,
    "meanings": ["mail", "post office"],
    "onyomi": ["ユウ"],
    "kunyomi": [],
    "vocab": [
      {"word": "郵便", "reading": "ゆうびん", "meaning": "mail/post"},
      {"word": "郵送", "reading": "ゆうそう", "meaning": "mailing/sending by post"}
    ],
    "sentences": [
      {
        "text": "書類を郵送で送りました。",
        "reading": "しょるいをゆうそうでおくりました。",
        "meaning": "I sent the documents by mail."
      }
    ]
  },
  {
    "id": "G6-168",
    "kanji": "優",
    "strokeCount": 17,
    "meanings": ["tenderness", "excel", "surpass", "actor", "gentle"],
    "onyomi": ["ユウ", "ウ"],
    "kunyomi": ["やさ(しい)", "すぐ(れる)", "まさ(る)"],
    "vocab": [
      {"word": "優秀", "reading": "ゆうしゅう", "meaning": "excellent/superior"},
      {"word": "優先", "reading": "ゆうせん", "meaning": "priority"}
    ],
    "sentences": [
      {
        "text": "彼はとても優しい人です。",
        "reading": "かれはとてもやさしいひとです。",
        "meaning": "He is a very gentle person."
      }
    ]
  },
  {
    "id": "G6-169",
    "kanji": "預",
    "strokeCount": 13,
    "meanings": ["deposit", "custody", "leave with", "entrust"],
    "onyomi": ["ヨ"],
    "kunyomi": ["あず(ける)", "あず(かる)"],
    "vocab": [
      {"word": "預金", "reading": "よきん", "meaning": "deposit/savings"},
      {"word": "預かり物", "reading": "あずかりもの", "meaning": "thing left in one's care"}
    ],
    "sentences": [
      {
        "text": "銀行にお金を預ける。",
        "reading": "ぎんこうにおかねをあずける。",
        "meaning": "Deposit money in the bank."
      }
    ]
  },
  {
    "id": "G6-170",
    "kanji": "幼",
    "strokeCount": 5,
    "meanings": ["infancy", "childhood"],
    "onyomi": ["ヨウ"],
    "kunyomi": ["おさない"],
    "vocab": [
      {"word": "幼稚園", "reading": "ようちえん", "meaning": "kindergarten"},
      {"word": "幼児", "reading": "ようじ", "meaning": "infant/toddler"}
    ],
    "sentences": [
      {
        "text": "幼児教育の重要性を学ぶ。",
        "reading": "ようじきょういくのじゅうようせいをもなぶ。",
        "meaning": "Learn the importance of early childhood education."
      }
    ]
  },
  {
    "id": "G6-171",
    "kanji": "欲",
    "strokeCount": 11,
    "meanings": ["longing", "greed", "passion", "desire", "want"],
    "onyomi": ["ヨク"],
    "kunyomi": ["ほっ(する)", "ほ(しい)"],
    "vocab": [
      {"word": "食欲", "reading": "しょくよく", "meaning": "appetite"},
      {"word": "欲望", "reading": "よくぼう", "meaning": "desire/lust"}
    ],
    "sentences": [
      {
        "text": "新しい靴が欲しいです。",
        "reading": "あたらしいくつがほしいです。",
        "meaning": "I want new shoes."
      }
    ]
  },
  {
    "id": "G6-172",
    "kanji": "翌",
    "strokeCount": 11,
    "meanings": ["the following", "next"],
    "onyomi": ["ヨク"],
    "kunyomi": [],
    "vocab": [
      {"word": "翌日", "reading": "よくじつ", "meaning": "the next day"},
      {"word": "翌年", "reading": "よくねん", "meaning": "the following year"}
    ],
    "sentences": [
      {
        "text": "翌日の朝、早く起きた。",
        "reading": "よくじつのあさ、はやくおきた。",
        "meaning": "I woke up early the following morning."
      }
    ]
  },
  {
    "id": "G6-173",
    "kanji": "乱",
    "strokeCount": 7,
    "meanings": ["riot", "disorder", "disturb", "war"],
    "onyomi": ["ラン", "ロン"],
    "kunyomi": ["みだ(れる)", "みだ(す)", "みだ(りに)"],
    "vocab": [
      {"word": "混乱", "reading": "こんらん", "meaning": "confusion/disorder"},
      {"word": "乱暴", "reading": "らんぼう", "meaning": "rough/violent"}
    ],
    "sentences": [
      {
        "text": "頭の中が混乱している。",
        "reading": "あたまのなかがこんらんしている。",
        "meaning": "My mind is in a state of confusion."
      }
    ]
  },
  {
    "id": "G6-174",
    "kanji": "卵",
    "strokeCount": 7,
    "meanings": ["egg", "ovum", "spawn"],
    "onyomi": ["ラン"],
    "kunyomi": ["たまご"],
    "vocab": [
      {"word": "卵白", "reading": "らんぱく", "meaning": "egg white"},
      {"word": "産卵", "reading": "さんらん", "meaning": "egg-laying/spawning"}
    ],
    "sentences": [
      {
        "text": "鳥が巣で卵を産んだ。",
        "reading": "とりがすでたまごをうんだ。",
        "meaning": "The bird laid an egg in the nest."
      }
    ]
  },
  {
    "id": "G6-175",
    "kanji": "覧",
    "strokeCount": 17,
    "meanings": ["perusal", "see", "look at"],
    "onyomi": ["ラン"],
    "kunyomi": ["み(る)"],
    "vocab": [
      {"word": "閲覧", "reading": "えつらん", "meaning": "inspection/reading"},
      {"word": "一覧", "reading": "いちらん", "meaning": "list/summary"}
    ],
    "sentences": [
      {
        "text": "資料を一覧にまとめる。",
        "reading": "しりょうをいちらんにまとめる。",
        "meaning": "Summarise the materials into a list."
      }
    ]
  },
  {
    "id": "G6-176",
    "kanji": "裏",
    "strokeCount": 13,
    "meanings": ["back", "amidst", "in", "reverse", "inside"],
    "onyomi": ["リ"],
    "kunyomi": ["うら"],
    "vocab": [
      {"word": "裏口", "reading": "うらぐち", "meaning": "back door/rear entrance"},
      {"word": "裏切り", "reading": "うらぎり", "meaning": "betrayal"}
    ],
    "sentences": [
      {
        "text": "紙の裏にメモを書く。",
        "reading": "かみのうらにめもをかく。",
        "meaning": "Write a note on the back of the paper."
      }
    ]
  },
  {
    "id": "G6-177",
    "kanji": "律",
    "strokeCount": 9,
    "meanings": ["rhythm", "law", "regulation", "gauge"],
    "onyomi": ["リツ", "リチ", "レツ"],
    "kunyomi": [],
    "vocab": [
      {"word": "法律", "reading": "ほうりつ", "meaning": "law"},
      {"word": "規律", "reading": "きりつ", "meaning": "discipline/order"}
    ],
    "sentences": [
      {
        "text": "法律を守ることが大切だ。",
        "reading": "ほうりつをまもることがたいせつだ。",
        "meaning": "It is important to obey the law."
      }
    ]
  },
  {
    "id": "G6-178",
    "kanji": "臨",
    "strokeCount": 18,
    "meanings": ["look out over", "confront", "attend", "face"],
    "onyomi": ["リン"],
    "kunyomi": ["のぞ(む)"],
    "vocab": [
      {"word": "臨時", "reading": "りんじ", "meaning": "temporary/extraordinary"},
      {"word": "臨床", "reading": "りんしょう", "meaning": "clinical"}
    ],
    "sentences": [
      {
        "text": "困難な状況に臨む。",
        "reading": "こんなんなじょうきょうにのぞむ。",
        "meaning": "Face a difficult situation."
      }
    ]
  },
  {
    "id": "G6-179",
    "kanji": "朗",
    "strokeCount": 10,
    "meanings": ["melodious", "clear", "bright", "cheerful"],
    "onyomi": ["ロウ"],
    "kunyomi": ["ほが(らか)"],
    "vocab": [
      {"word": "朗読", "reading": "ろうどく", "meaning": "reading aloud"},
      {"word": "明朗", "reading": "めいろう", "meaning": "bright/cheerful"}
    ],
    "sentences": [
      {
        "text": "詩をみんなの前で朗読する。",
        "reading": "しをみんなのまえでろうどくする。",
        "meaning": "Read the poem aloud in front of everyone."
      }
    ]
  },
  {
    "id": "G6-180",
    "kanji": "論",
    "strokeCount": 15,
    "meanings": ["argument", "discourse", "theory"],
    "onyomi": ["ロン"],
    "kunyomi": [],
    "vocab": [
      {"word": "論文", "reading": "ろんぶん", "meaning": "thesis/essay"},
      {"word": "議論", "reading": "ぎろん", "meaning": "argument/discussion"}
    ],
    "sentences": [
      {
        "text": "卒業論文を書き上げた。",
        "reading": "そつぎょうろんぶんをかきあげた。",
        "meaning": "I finished writing my graduation thesis."
      }
    ]
  },
  {
    "id": "G6-181",
    "kanji": "揮",
    "strokeCount": 12,
    "meanings": ["brandish", "shake", "wield"],
    "onyomi": ["キ"],
    "kunyomi": [],
    "vocab": [
      {"word": "指揮", "reading": "しき", "meaning": "command/direction"},
      {"word": "発揮", "reading": "はっき", "meaning": "exhibition/demonstration"}
    ],
    "sentences": [
      {
        "text": "持てる力を十分に発揮する。",
        "reading": "もてるちからをじゅうぶんにはっきする。",
        "meaning": "Exhibit one's full potential."
      }
    ]
  }
];
