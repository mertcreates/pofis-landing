import { content } from "@/content";

export type TourChapterId = "dayflow" | "plan" | "meals" | "leave" | "mini" | "alerts";

export interface TourChapter {
  id: TourChapterId;
  shortLabel: string;
  pofiNote: string;
  durationMs: number;
}

export interface PofiMood {
  id: "idle" | "working" | "break" | "completed" | "overworked";
  label: string;
  image: string;
  timeLabel: string;
  statusLabel: string;
  pofiMessage: string;
}

export interface ThemeModeTokens {
  sidebar: string;
  sidebarInk: string;
  sidebarActive: string;
  sidebarAccent: string;
  sidebarLine: string;
  surface: string;
  paper: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  ink: string;
  line: string;
  durationRecorded: string;
  durationEstimated: string;
}

export interface ThemePreviewSwatch {
  id: string;
  name: string;
  light?: ThemeModeTokens;
  dark?: ThemeModeTokens;
}

export interface PrivacyPillar {
  id: "network" | "vault" | "local" | "tray" | "telegram" | "oss";
  title: string;
  description: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const landingContent = {
  skipToContent: "İçeriğe atla",
  nav: [
    { href: "#tanis", label: "Özellikler" },
    { href: "#pofi", label: "Pofi" },
    { href: "#guven", label: "Gizlilik" },
    { href: "/changelog", label: "Sürüm geçmişi" },
  ],
  navCta: "Pofis’i kur",
  menuOpenLabel: "Menüyü aç",
  menuCloseLabel: "Menüyü kapat",
  heroCanvas: {
    alt: "Boğaz’a ve Kız Kulesi’ne bakan güneşli ofis masasında açık dizüstü, masa takvimi, ince belli çay ve ofis klasörlerinin yanında oturan Pofi; pencerenin dışında Boğaz’da süzülen vapur ve sabah gökyüzünde uçan martılar.",
    meetLabel: "Pofi’yle tanış",
    pauseLabel: "Hareketi duraklat",
    playLabel: "Hareketi oynat",
  },
  intro: {
    titlePrefix: "Mesaiye biraz",
    titleHighlight: "Pofi",
    lead: "Günlük mesaini takip et ve haftanı planla. Pofi de gününe eşlik etsin.",
    platforms: [
      { id: "macos", label: "macOS", tabIndex: 0 },
      { id: "windows", label: "Windows", tabIndex: 1 },
      { id: "ubuntu", label: "Ubuntu", tabIndex: 0 },
    ],
    primaryCta: "Pofis’i kur",
    secondaryCta: "Sürüm geçmişi",
  },
  tour: {
    ariaLabel: "Pofis özellikleri",
    pauseLabel: "Turu duraklat",
    resumeLabel: "Turu sürdür",
    chapters: [
      {
        id: "dayflow",
        shortLabel: "Günün akışı",
        pofiNote: "Hedefe 42 dakika kalmış. Ben biraz daha oturuyorum.",
        durationMs: 6500,
      },
      {
        id: "plan",
        shortLabel: "Mesai planı",
        pofiNote: "Cuma erken çıkmayı denedim. Hesap fena durmadı.",
        durationMs: 6500,
      },
      {
        id: "meals",
        shortLabel: "Yemek menüsü",
        pofiNote: "Pilavı görünce menünün gerisini pek okumadım.",
        durationMs: 6500,
      },
      {
        id: "leave",
        shortLabel: "Yıllık izin",
        pofiNote: "İki gün izinle beş gün tatil. Takvime bir daha baktım.",
        durationMs: 6500,
      },
      {
        id: "mini",
        shortLabel: "Pofi Mini",
        pofiNote: "Üst çubukta oturuyorum. Lazım olunca aşağı inerim.",
        durationMs: 6500,
      },
      {
        id: "alerts",
        shortLabel: "Hatırlatmalar",
        pofiNote: "Saat yaklaşınca haber veririm. Fincanı masada unutma.",
        durationMs: 6500,
      },
    ] satisfies TourChapter[],
  },
  pofiWorld: {
    titlePrefix: "Gün boyu",
    titleEmphasis: "yanında",
    lead: "Sistem gerçeği söyler. Pofi ona eşlik eder.",
    moodTabsLabel: "Pofi’nin gün içi hâlleri",
    moods: [
      {
        id: "idle",
        label: "Sabah",
        image: "/pofi/states/idle.webp",
        timeLabel: "08:45",
        statusLabel: "Henüz giriş kaydı yok",
        pofiMessage: "Herkes bilgisayarını açtı. Ben de biraz oturdum.",
      },
      {
        id: "working",
        label: "Çalışırken",
        image: "/pofi/states/working.webp",
        timeLabel: "4 sa 12 dk · Hedefe kalan 3 sa 48 dk",
        statusLabel: "Mesai devam ediyor",
        pofiMessage: "Masamdaki bitkinin yaprağı pencereye dönmüş. Bir süre aynı yere baktık.",
      },
      {
        id: "break",
        label: "Mola",
        image: "/pofi/states/break.webp",
        timeLabel: "12:34 · Öğle arası",
        statusLabel: "Mola zamanı",
        pofiMessage: "Çayım soğumadan mola vereyim dedim. Pencereden bakarken yine soğudu.",
      },
      {
        id: "completed",
        label: "Hedef tamam",
        image: "/pofi/states/completed.webp",
        timeLabel: "8 sa 4 dk · Hedefi aşan 4 dk",
        statusLabel: "Hedefe ulaşıldı",
        pofiMessage: "Bugünkü saat dolmuş. Sandalyem kapıya doğru biraz dönmüş bile.",
      },
      {
        id: "overworked",
        label: "Fazla mesai",
        image: "/pofi/states/overworked.webp",
        timeLabel: "9 sa 38 dk · Hedefi aşan 1 sa 38 dk",
        statusLabel: "Hedefin üzerinde",
        pofiMessage: "Mesai epey uzamış. Ben de buradayım ama birazdan ışığı kısarım.",
      },
    ] satisfies PofiMood[],
    themesTitle: "Görünüm",
    themesCaption: "14 tema. Açık ve koyu görünüm için ayrı ayrı seçebilirsin.",
    themeModeLabel: "Tema önizleme görünümü",
    themeModeLight: "Açık",
    themeModeDark: "Koyu",
    lightOnlyGroup: "Açık temaya özel",
    darkOnlyGroup: "Koyu temaya özel",
    roomPreviewNote: "Odamın rengi değişti. Fena durmadı.",
    themes: [
      {
        id: "admiral",
        name: "Amiral",
        light: {
          sidebar: "#142034",
          sidebarInk: "#f2f7fd",
          sidebarActive: "#223b5e",
          sidebarAccent: "#6cc5f0",
          sidebarLine: "#253652",
          surface: "#f2f5fa",
          paper: "#ffffff",
          accent: "#1b52c2",
          accentSoft: "#e3eefc",
          accentText: "#143f99",
          ink: "#121d2e",
          line: "#d5dfee",
          durationRecorded: "#1b52c2",
          durationEstimated: "#16829b",
        },
        dark: {
          sidebar: "#112442",
          sidebarInk: "#f0f7ff",
          sidebarActive: "#1d3d6e",
          sidebarAccent: "#7cd0fa",
          sidebarLine: "#213d69",
          surface: "#0c0f14",
          paper: "#141820",
          accent: "#6cc5f0",
          accentSoft: "#162d47",
          accentText: "#b3e3fc",
          ink: "#f2f5fa",
          line: "#2b3342",
          durationRecorded: "#6cc5f0",
          durationEstimated: "#5e92d9",
        },
      },
      {
        id: "lavender",
        name: "Lavanta",
        light: {
          sidebar: "#ffffff",
          sidebarInk: "#1b1726",
          sidebarActive: "#f3eefb",
          sidebarAccent: "#804ac2",
          sidebarLine: "#e5e1ec",
          surface: "#f8f7fa",
          paper: "#ffffff",
          accent: "#804ac2",
          accentSoft: "#f3eefb",
          accentText: "#5e349c",
          ink: "#1b1726",
          line: "#e5e1ec",
          durationRecorded: "#804ac2",
          durationEstimated: "#9677c2",
        },
        dark: {
          sidebar: "#1b1821",
          sidebarInk: "#f3f0f8",
          sidebarActive: "#312642",
          sidebarAccent: "#c7a0f5",
          sidebarLine: "#3e374d",
          surface: "#16141b",
          paper: "#211d29",
          accent: "#c7a0f5",
          accentSoft: "#312642",
          accentText: "#dec9fa",
          ink: "#f3f0f8",
          line: "#3e374d",
          durationRecorded: "#c7a0f5",
          durationEstimated: "#8f74b5",
        },
      },
      {
        id: "botanical",
        name: "Botanik",
        light: {
          sidebar: "#142820",
          sidebarInk: "#f0f8f3",
          sidebarActive: "#214435",
          sidebarAccent: "#66d4a2",
          sidebarLine: "#234034",
          surface: "#f1f6f1",
          paper: "#fcfdfb",
          accent: "#186e4b",
          accentSoft: "#dff1e5",
          accentText: "#105438",
          ink: "#142119",
          line: "#d2e0d4",
          durationRecorded: "#186e4b",
          durationEstimated: "#53854c",
        },
        dark: {
          sidebar: "#0f3327",
          sidebarInk: "#effaf5",
          sidebarActive: "#184f3d",
          sidebarAccent: "#6ee7b7",
          sidebarLine: "#1c5240",
          surface: "#0d0f0f",
          paper: "#151918",
          accent: "#66d4a2",
          accentSoft: "#163026",
          accentText: "#a2f0cb",
          ink: "#f2f6f4",
          line: "#2c3432",
          durationRecorded: "#66d4a2",
          durationEstimated: "#5ea36c",
        },
      },
      {
        id: "paper",
        name: "Kâğıt & Kahve",
        light: {
          sidebar: "#eae0d1",
          sidebarInk: "#291f17",
          sidebarActive: "#fbf4ea",
          sidebarAccent: "#9e4914",
          sidebarLine: "#d9cbb8",
          surface: "#f2eadf",
          paper: "#fbf8f2",
          accent: "#9e4914",
          accentSoft: "#f6e4d2",
          accentText: "#7d360a",
          ink: "#291f17",
          line: "#d9cbb8",
          durationRecorded: "#9e4914",
          durationEstimated: "#b06728",
        },
        dark: {
          sidebar: "#1f1712",
          sidebarInk: "#f6ece1",
          sidebarActive: "#3a2819",
          sidebarAccent: "#ebb060",
          sidebarLine: "#45362c",
          surface: "#18120e",
          paper: "#261d17",
          accent: "#ebb060",
          accentSoft: "#3a2819",
          accentText: "#f8cfa0",
          ink: "#f6ece1",
          line: "#45362c",
          durationRecorded: "#ebb060",
          durationEstimated: "#bd7d3e",
        },
      },
      {
        id: "nord",
        name: "Kutup",
        light: {
          sidebar: "#dde6f0",
          sidebarInk: "#16212c",
          sidebarActive: "#f0f6fc",
          sidebarAccent: "#1d567d",
          sidebarLine: "#cbd7e4",
          surface: "#e8eef4",
          paper: "#f8fafc",
          accent: "#1d567d",
          accentSoft: "#dcebf5",
          accentText: "#154363",
          ink: "#16212c",
          line: "#cbd7e4",
          durationRecorded: "#1d567d",
          durationEstimated: "#4c82a3",
        },
        dark: {
          sidebar: "#202936",
          sidebarInk: "#ecf2f8",
          sidebarActive: "#243a4a",
          sidebarAccent: "#84cde0",
          sidebarLine: "#3f5066",
          surface: "#1b222c",
          paper: "#273242",
          accent: "#84cde0",
          accentSoft: "#243a4a",
          accentText: "#b6e4f0",
          ink: "#ecf2f8",
          line: "#3f5066",
          durationRecorded: "#84cde0",
          durationEstimated: "#5d9bb5",
        },
      },
      {
        id: "coral",
        name: "Mercan",
        light: {
          sidebar: "#f7e8e2",
          sidebarInk: "#291815",
          sidebarActive: "#fff7f4",
          sidebarAccent: "#b53620",
          sidebarLine: "#e5cfc6",
          surface: "#faf1ed",
          paper: "#fffdfb",
          accent: "#b53620",
          accentSoft: "#fce6df",
          accentText: "#8f2716",
          ink: "#291815",
          line: "#e5cfc6",
          durationRecorded: "#b53620",
          durationEstimated: "#b86221",
        },
        dark: {
          sidebar: "#211514",
          sidebarInk: "#faf1ee",
          sidebarActive: "#3d211b",
          sidebarAccent: "#f78c6b",
          sidebarLine: "#473330",
          surface: "#170f0f",
          paper: "#261a19",
          accent: "#f78c6b",
          accentSoft: "#3d211b",
          accentText: "#ffc2ad",
          ink: "#faf1ee",
          line: "#473330",
          durationRecorded: "#f78c6b",
          durationEstimated: "#d9a259",
        },
      },
      {
        id: "library",
        name: "Kütüphane",
        light: {
          sidebar: "#241913",
          sidebarInk: "#faf3ea",
          sidebarActive: "#422e21",
          sidebarAccent: "#ebb060",
          sidebarLine: "#3b2c23",
          surface: "#f5efe6",
          paper: "#fffdf9",
          accent: "#9e4314",
          accentSoft: "#f7e6d6",
          accentText: "#7d320b",
          ink: "#261c15",
          line: "#ddd1c0",
          durationRecorded: "#9e4314",
          durationEstimated: "#b06d24",
        },
      },
      {
        id: "rose-silk",
        name: "Gül İpeği",
        light: {
          sidebar: "#f3e4e7",
          sidebarInk: "#241621",
          sidebarActive: "#fff5f7",
          sidebarAccent: "#b53363",
          sidebarLine: "#e3cfd4",
          surface: "#f9eff0",
          paper: "#fffafa",
          accent: "#b53363",
          accentSoft: "#f7e1e9",
          accentText: "#8f224b",
          ink: "#241621",
          line: "#e3cfd4",
          durationRecorded: "#b53363",
          durationEstimated: "#c26155",
        },
      },
      {
        id: "lagoon",
        name: "Lagün",
        light: {
          sidebar: "#d5eff2",
          sidebarInk: "#102326",
          sidebarActive: "#f2fcfd",
          sidebarAccent: "#0b6e75",
          sidebarLine: "#c4e0e3",
          surface: "#ecf7f8",
          paper: "#fbffff",
          accent: "#0b6e75",
          accentSoft: "#daf2f4",
          accentText: "#085459",
          ink: "#102326",
          line: "#c4e0e3",
          durationRecorded: "#0b6e75",
          durationEstimated: "#2a7da6",
        },
      },
      {
        id: "gallery",
        name: "Galeri",
        light: {
          sidebar: "#e7e7eb",
          sidebarInk: "#141417",
          sidebarActive: "#ffffff",
          sidebarAccent: "#18181b",
          sidebarLine: "#d4d4dc",
          surface: "#f0f0f2",
          paper: "#ffffff",
          accent: "#18181b",
          accentSoft: "#e8e8ec",
          accentText: "#18181b",
          ink: "#141417",
          line: "#d4d4dc",
          durationRecorded: "#18181b",
          durationEstimated: "#6c6c75",
        },
      },
      {
        id: "obsidian",
        name: "Obsidyen",
        dark: {
          sidebar: "#0a0a0d",
          sidebarInk: "#f5f5f7",
          sidebarActive: "#232329",
          sidebarAccent: "#f4f4f6",
          sidebarLine: "#2a2a33",
          surface: "#050507",
          paper: "#111115",
          accent: "#f4f4f6",
          accentSoft: "#232329",
          accentText: "#f5f5f7",
          ink: "#f5f5f7",
          line: "#2a2a33",
          durationRecorded: "#f4f4f6",
          durationEstimated: "#8a8a96",
        },
      },
      {
        id: "twilight",
        name: "Alacakaranlık",
        dark: {
          sidebar: "#1f1d2e",
          sidebarInk: "#f4effa",
          sidebarActive: "#39283e",
          sidebarAccent: "#eb94a8",
          sidebarLine: "#433e61",
          surface: "#191724",
          paper: "#26233a",
          accent: "#eb94a8",
          accentSoft: "#39283e",
          accentText: "#f7bcc9",
          ink: "#f4effa",
          line: "#433e61",
          durationRecorded: "#eb94a8",
          durationEstimated: "#c49768",
        },
      },
      {
        id: "aurora",
        name: "Aurora",
        dark: {
          sidebar: "#11161f",
          sidebarInk: "#eef4f8",
          sidebarActive: "#163338",
          sidebarAccent: "#5eead4",
          sidebarLine: "#2e3a4d",
          surface: "#0d1118",
          paper: "#161d28",
          accent: "#5eead4",
          accentSoft: "#163338",
          accentText: "#9ef7e8",
          ink: "#eef4f8",
          line: "#2e3a4d",
          durationRecorded: "#5eead4",
          durationEstimated: "#b794f6",
        },
      },
      {
        id: "bordeaux",
        name: "Gece Bordo",
        dark: {
          sidebar: "#3a1525",
          sidebarInk: "#fdf2f6",
          sidebarActive: "#59223a",
          sidebarAccent: "#f9a8c4",
          sidebarLine: "#5c253d",
          surface: "#0f0d0f",
          paper: "#181518",
          accent: "#f497b8",
          accentSoft: "#351c28",
          accentText: "#fcc6da",
          ink: "#f7f2f5",
          line: "#342d34",
          durationRecorded: "#f497b8",
          durationEstimated: "#d1976b",
        },
      },
    ] satisfies ThemePreviewSwatch[],
  },
  manifesto: {
    struckPhrases: ["Dakika hesabı,", "çıkış telaşı."] as const,
    statement: "Sayılar hep net, Pofi hep sakin. Bilgisayarında sessizce çalışır ve günün ritmini sana bırakır.",
  },
  privacy: {
    titlePrefix: "Verin",
    titleEmphasis: "bilgisayarında kalır",
    lead: "Pofis dış bir sunucuya parola ya da mesai kaydı göndermez.",
    pillars: [
      {
        id: "network",
        title: "Doğrudan PDKS’ye bağlanır",
        description: "İstekler aracı bir sunucuya uğramadan bilgisayarından kurum ağına gider.",
      },
      {
        id: "vault",
        title: "Parolan cihazda şifrelenir",
        description: "Beni hatırla’yı seçersen giriş bilgin işletim sisteminin kasasında saklanır ve bağlantıyı kestiğinde silinir.",
      },
      {
        id: "local",
        title: "Planların sende durur",
        description: "Çalışma düzenin ve haftalık planların kendi bilgisayarında saklanır.",
      },
      {
        id: "tray",
        title: "Tepside sessizce bekler",
        description: "Pencereyi kapatsan da arka planda çalışır ve çıkış saati gelince haber verir.",
      },
      {
        id: "telegram",
        title: "Kişisel Telegram botu",
        description: "Dilersen kendi botundan /durum, /hafta, /yemek ve /izin özetlerini alabilirsin.",
      },
      {
        id: "oss",
        title: "Kaynak kodu açık",
        description: "Pofis’in nereye bağlandığını ve ne sakladığını GitHub’da istediğin zaman inceleyebilirsin.",
      },
    ] satisfies PrivacyPillar[],
  },
  finale: {
    title: "Pofis’i kur",
    lead: "Tek komutla kurulur ve bitince kendiliğinden açılır.",
    alt: "Gün batımında Boğaz’a bakan ofis masasında yeşil yıldızlı Pofis ekranı açık dizüstünün yanında, içinde küçük bitki ve cep saati bulunan taşınma kutusunu açıp masaya yerleşen Pofi.",
    changelogLinkLabel: "Sürüm geçmişi",
  },
  faq: {
    title: "Merak edilenler",
    artAlt: "Dokuma lavanta minder üzerinde yuvarlak okuma gözlüğü, pastel ayraçlı rehber defteri ve lavanta kalemiyle oturan Pofi, yanında küçük toprak filiz saksısı.",
    items: [
      ...content.installHelp.items,
      {
        question: "Parolam bir sunucuya gönderiliyor mu?",
        answer: "Hayır. Parolan yalnızca kendi bilgisayarında tutulur. Beni hatırla’yı seçersen cihazında şifreli saklanır ve bağlantıyı kestiğinde silinir.",
      },
      {
        question: "Yıllık izin ve yemek menüsü nereden geliyor?",
        answer: "Yıllık izin özetin kurum hesabından gelir. Yemek menüsü ise seçtiğin şehre göre her gün güncellenir.",
      },
      {
        question: "Pofi Mini’yi nasıl açarım?",
        answer: "macOS’ta ⌘⌥P, Windows ve Ubuntu’da Ctrl+Alt+P kısayoluyla ya da üst çubuk veya sistem tepsisindeki Pofi simgesinden açabilirsin.",
      },
    ] satisfies FaqItem[],
  },
} as const;
