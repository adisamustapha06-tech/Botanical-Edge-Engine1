import type { LanguageCode } from "../types/bee";

export type NavTileKey =
  | "scanner"
  | "sync"
  | "biolog"
  | "farmmap"
  | "sell"
  | "croprecord"
  | "records"
  | "askbee"
  | "codex"
  | "account"
  | "buyers"
  | "admin";

export interface NavTileText {
  title: string;
  desc: string;
}

export interface NavCopy {
  homeTitle: string;
  homeSubtitle: string;
  listenBtn: string;
  stopListenBtn: string;
  tourBtn: string;
  backBtn: string;
  homeBtn: string;
  moreTitle: string;
  closeBtn: string;
  bottomHome: string;
  bottomScan: string;
  bottomRecords: string;
  bottomSell: string;
  bottomMore: string;
  leftThisWeek: string;
  freeLeft: string;
  proBadge: string;
  worksOffline: string;
  unreadMatches: (n: number) => string;
  tiles: Record<NavTileKey, NavTileText>;
  tourTitle: string;
  tourStep1Title: string;
  tourStep1Desc: string;
  tourStep2Title: string;
  tourStep2Desc: string;
  tourGotIt: string;
  tourSkip: string;
}

export const NAV_COPY: Record<LanguageCode, NavCopy> = {
  EN: {
    homeTitle: "What do you want to do?",
    homeSubtitle: "Tap any large box below. Nothing is hidden.",
    listenBtn: "Listen to what each box does",
    stopListenBtn: "Stop reading",
    tourBtn: "Show guide",
    backBtn: "Back",
    homeBtn: "Home",
    moreTitle: "More tools",
    closeBtn: "Close",
    bottomHome: "Home",
    bottomScan: "Scan",
    bottomRecords: "Records",
    bottomSell: "Sell",
    bottomMore: "More",
    leftThisWeek: "left this week",
    freeLeft: "free left",
    proBadge: "PRO",
    worksOffline: "Works offline",
    unreadMatches: (n) => `${n} new ${n === 1 ? "match" : "matches"}`,
    tiles: {
      scanner: {
        title: "Scan my crop",
        desc: "Take a leaf photo to find disease, pests, or lack of food.",
      },
      sync: {
        title: "Mix and quantity",
        desc: "Find out how much medicine or fertilizer to mix safely.",
      },
      biolog: {
        title: "Scan history and Bio-Log",
        desc: "See past leaf checks, recovery notes, and farm history.",
      },
      farmmap: {
        title: "Farm map",
        desc: "See your farms, sectors, and workers in one simple view.",
      },
      sell: {
        title: "Sell my harvest",
        desc: "Post crops to sell and connect with matched buyers.",
      },
      croprecord: {
        title: "Crop record",
        desc: "Track each crop from planting day to harvest and treatments.",
      },
      records: {
        title: "Farm records",
        desc: "Keep money, inputs, soil tests, stock, and full farm records.",
      },
      askbee: {
        title: "Ask BEE by voice",
        desc: "Speak or type a farming question and listen to the answer.",
      },
      codex: {
        title: "Crop Problem Codex",
        desc: "Browse common crop problems and remedies. Works offline.",
      },
      account: {
        title: "My account and plan",
        desc: "Profile, cloud backup, exports, limits, and sign out.",
      },
      buyers: {
        title: "Buyer Hub",
        desc: "Post buy requests and see nearby matched farmer harvests.",
      },
      admin: {
        title: "Admin review",
        desc: "Check buyer accounts and give or remove the Verified badge.",
      },
    },
    tourTitle: "Welcome to BEE",
    tourStep1Title: "1. Everything is on Home",
    tourStep1Desc:
      "Scroll down to tap any of the large boxes. Each box shows what it does, and the Listen button reads them out loud.",
    tourStep2Title: "2. Quick bar at the bottom",
    tourStep2Desc:
      "Use Home, Scan, Records, Sell, or More anytime from the bottom bar. Every inner screen also has Back and Home at the top.",
    tourGotIt: "Got it",
    tourSkip: "Skip",
  },
  YO: {
    homeTitle: "Kí ni o fẹ́ ṣe?",
    homeSubtitle: "Tẹ àpótí ńlá èyíkéyìí ní ìsàlẹ̀. Kò sí ohun tí ó pamọ́.",
    listenBtn: "Gbọ́ ohun tí àpótí kọ̀ọ̀kan ń ṣe",
    stopListenBtn: "Dá kíkà dúró",
    tourBtn: "Fi ìtọ́sọ́nà hàn",
    backBtn: "Padà",
    homeBtn: "Ilé",
    moreTitle: "Àwọn irinṣẹ́ mìíràn",
    closeBtn: "Pa dé",
    bottomHome: "Ilé",
    bottomScan: "Ṣàyẹ̀wò",
    bottomRecords: "Àkọsílẹ̀",
    bottomSell: "Tà",
    bottomMore: "Mìíràn",
    leftThisWeek: "kù lọ́sọ̀ọ̀sẹ̀ yìí",
    freeLeft: "ọ̀fẹ́ kù",
    proBadge: "PRO",
    worksOffline: "Ṣiṣẹ́ láìsí íńtánẹ́ẹ̀tì",
    unreadMatches: (n) => `Ìbámu tuntun ${n}`,
    tiles: {
      scanner: {
        title: "Ṣàyẹ̀wò ewé irúgbìn",
        desc: "Ya fọ́tò ewé láti mọ àrùn, kòkòrò, tàbí àìní oúnjẹ.",
      },
      sync: {
        title: "Ìdàpọ̀ àti ìwọ̀n",
        desc: "Mọ ìwọ̀n oògùn tàbí ajílẹ̀ láti dàpọ̀ láìléwu.",
      },
      biolog: {
        title: "Ìtàn àyẹ̀wò àti Bio-Log",
        desc: "Wo àwọn àyẹ̀wò àtijọ́ àti ìròyìn ìwòsàn irúgbìn.",
      },
      farmmap: {
        title: "Máàpù oko",
        desc: "Wo àwọn oko rẹ, àgbègbè, àti òṣìṣẹ́ lójú kan.",
      },
      sell: {
        title: "Ta ìkórè mi",
        desc: "Fi ìkórè rẹ síta kí o sì bá àwọn olùrà pàdé.",
      },
      croprecord: {
        title: "Àkọsílẹ̀ irúgbìn",
        desc: "Tọ́pa irúgbìn kọ̀ọ̀kan láti ọjọ́ gbígbin dé ìkórè.",
      },
      records: {
        title: "Àkọsílẹ̀ oko",
        desc: "Tọ́jú owó, àwọn ohun èlò, ìdánwò ilẹ̀ àti ìtàn oko.",
      },
      askbee: {
        title: "Bi BEE nípa ohùn",
        desc: "Sọ tàbí kọ ìbéèrè oko kí o sì gbọ́ ìdáhùn.",
      },
      codex: {
        title: "Ìwé ìṣòro irúgbìn",
        desc: "Wo àwọn ìṣòro ewé àti ìtọ́jú. Ṣiṣẹ́ láìsí íńtánẹ́ẹ̀tì.",
      },
      account: {
        title: "Àkọọ́lẹ̀ àti ètò mi",
        desc: "Profaili, ìpamọ́ àwọsánmà, ìgbéjáde àti ìjáde.",
      },
      buyers: {
        title: "Ibùdó Olùrà",
        desc: "Fi ìbéèrè rírà síta kí o sì wo ìkórè tí ó bá a mu.",
      },
      admin: {
        title: "Àyẹ̀wò Olùṣàkóso",
        desc: "Ṣàyẹ̀wò àkọọ́lẹ̀ olùrà kí o sì fún wọn ní àmì Verified.",
      },
    },
    tourTitle: "Káàbọ̀ sí BEE",
    tourStep1Title: "1. Gbogbo nǹkan wà ní Ilé",
    tourStep1Desc:
      "Yí lọ sí ìsàlẹ̀ láti tẹ èyíkéyìí nínú àwọn àpótí ńlá náà. Tẹ Gbọ́ láti gbọ́ ohun tí wọ́n ń ṣe.",
    tourStep2Title: "2. Pẹpẹ ìsàlẹ̀ fún ìrìn kíákíá",
    tourStep2Desc:
      "Lo Ilé, Ṣàyẹ̀wò, Àkọsílẹ̀, Tà, tàbí Mìíràn nígbàkúgbà. Ojú ewé kọ̀ọ̀kan ní Padà àti Ilé lókè.",
    tourGotIt: "Ó yé mi",
    tourSkip: "Fò ó",
  },
  IG: {
    homeTitle: "Gịnị ka ị chọrọ ime?",
    homeSubtitle: "Pịa igbe ukwu ọ bụla n'okpuru. Enweghị ihe zoro ezo.",
    listenBtn: "Gee ntị ihe igbe ọ bụla na-eme",
    stopListenBtn: "Kwụsị ịgụ",
    tourBtn: "Gosi ntuziaka",
    backBtn: "Azụ",
    homeBtn: "Ụlọ",
    moreTitle: "Ngwaọrụ ndị ọzọ",
    closeBtn: "Mechie",
    bottomHome: "Ụlọ",
    bottomScan: "Nyochaa",
    bottomRecords: "Ndekọ",
    bottomSell: "Ree",
    bottomMore: "Ndị ọzọ",
    leftThisWeek: "fọdụrụ izu a",
    freeLeft: "efu fọdụrụ",
    proBadge: "PRO",
    worksOffline: "Na-arụ ọrụ na-enweghị intanetị",
    unreadMatches: (n) => `Nkwekọrịta ọhụrụ ${n}`,
    tiles: {
      scanner: {
        title: "Nyochaa ihe ọkụkụ m",
        desc: "See foto akwụkwọ osisi iji chọta ọrịa ma ọ bụ ahụhụ.",
      },
      sync: {
        title: "Ngwakọta na oke",
        desc: "Chọpụta ego ole ọgwụ ma ọ bụ fatịlaịza ị ga-agwakọta.",
      },
      biolog: {
        title: "Akụkọ nnyocha na Bio-Log",
        desc: "Hụ nnyocha ochie na ndekọ mgbake osisi.",
      },
      farmmap: {
        title: "Map ubi",
        desc: "Hụ ubi gị, mpaghara, na ndị ọrụ gị n'otu ebe.",
      },
      sell: {
        title: "Ree owuwe ihe ubi m",
        desc: "Tinye ihe ubi ịchọrọ ire ma zute ndị zụrụ ihe.",
      },
      croprecord: {
        title: "Ndekọ ihe ọkụkụ",
        desc: "Soro ihe ọkụkụ ọ bụla site n'ịkụ ruo owuwe ihe ubi.",
      },
      records: {
        title: "Ndekọ ubi",
        desc: "Debe ego, ngwaọrụ, nnyocha ala na akụkọ ubi.",
      },
      askbee: {
        title: "Jụọ BEE n'olu",
        desc: "Kwuo ma ọ bụ dee ajụjụ ubi ma gee ntị azịza.",
      },
      codex: {
        title: "Akwụkwọ nsogbu osisi",
        desc: "Lelee nsogbu osisi na ọgwụgwọ. Na-arụ ọrụ offline.",
      },
      account: {
        title: "Akaụntụ na atụmatụ m",
        desc: "Profaịlụ, nchekwa ígwé, mbupụ na ịpụ.",
      },
      buyers: {
        title: "Ebe Ndị Zụrụ",
        desc: "Tinye arịrịọ ịzụta ma hụ ihe ubi dị nso.",
      },
      admin: {
        title: "Nnyocha Admin",
        desc: "Nyochaa ndị zụrụ ihe ma nye akara Verified.",
      },
    },
    tourTitle: "Nnọọ na BEE",
    tourStep1Title: "1. Ihe niile dị na Ụlọ",
    tourStep1Desc:
      "Pịgharịa gbadaa iji pịa igbe ukwu ọ bụla. Pịa Gee ntị ka ị nụ ihe ha na-eme.",
    tourStep2Title: "2. Ogwe ngwa ngwa n'okpuru",
    tourStep2Desc:
      "Jiri Ụlọ, Nyochaa, Ndekọ, Ree, ma ọ bụ Ndị ọzọ mgbe ọ bụla. Ibe ọ bụla nwere Azụ na Ụlọ n'elu.",
    tourGotIt: "Aghọtara m",
    tourSkip: "Mafee",
  },
  HA: {
    homeTitle: "Me kake so ka yi?",
    homeSubtitle: "Danna kowane babban akwati a ƙasa. Babu abin da aka ɓoye.",
    listenBtn: "Saurari abin da kowane akwati ke yi",
    stopListenBtn: "Dakatar da karatu",
    tourBtn: "Nuna jagora",
    backBtn: "Koma",
    homeBtn: "Gida",
    moreTitle: "Sauran kayan aiki",
    closeBtn: "Rufe",
    bottomHome: "Gida",
    bottomScan: "Bincika",
    bottomRecords: "Rikodi",
    bottomSell: "Sayar",
    bottomMore: "Ƙari",
    leftThisWeek: "saura wannan mako",
    freeLeft: "kyauta saura",
    proBadge: "PRO",
    worksOffline: "Yana aiki babu intanet",
    unreadMatches: (n) => `Sabon dacewa ${n}`,
    tiles: {
      scanner: {
        title: "Bincika shukina",
        desc: "Ɗauki hoton ganye don gano cuta, kwari ko ƙarancin abinci.",
      },
      sync: {
        title: "Haɗawa da adadi",
        desc: "Gano yawan magani ko taki da za a haɗa lafiya.",
      },
      biolog: {
        title: "Tarihin bincike da Bio-Log",
        desc: "Duba binciken baya da bayanin warkewa.",
      },
      farmmap: {
        title: "Taswirar gona",
        desc: "Duba gonakinka, sassa, da ma'aikata a wuri ɗaya.",
      },
      sell: {
        title: "Sayar da amfanina",
        desc: "Saka amfanin gona don sayarwa kuma haɗu da masu saye.",
      },
      croprecord: {
        title: "Rikodin shuki",
        desc: "Bi diddigin kowane shuki daga ranar shuki zuwa girbi.",
      },
      records: {
        title: "Rikodin gona",
        desc: "Ajiye kuɗi, kayan aiki, gwajin ƙasa da tarihin gona.",
      },
      askbee: {
        title: "Tambayi BEE da murya",
        desc: "Yi magana ko rubuta tambayar noma ka saurari amsa.",
      },
      codex: {
        title: "Littafin matsalolin shuki",
        desc: "Duba matsalolin shuki da magani. Yana aiki babu intanet.",
      },
      account: {
        title: "Asusu da tsarina",
        desc: "Bayani, ajiyar girgije, fitar da bayanai da fita.",
      },
      buyers: {
        title: "Cibiyar Masu Saye",
        desc: "Saka buƙatar saye ka ga amfanin gonar da ke kusa.",
      },
      admin: {
        title: "Binciken Admin",
        desc: "Duba asusun masu saye ka ba su alamar Verified.",
      },
    },
    tourTitle: "Barka da zuwa BEE",
    tourStep1Title: "1. Komai yana kan Gida",
    tourStep1Desc:
      "Gungura ƙasa ka danna kowane babban akwati. Danna Saurari don jin abin da kowanne ke yi.",
    tourStep2Title: "2. Sandar ƙasa don sauri",
    tourStep2Desc:
      "Yi amfani da Gida, Bincika, Rikodi, Sayar, ko Ƙari a kowane lokaci. Kowane shafi yana da Koma da Gida a sama.",
    tourGotIt: "Na gane",
    tourSkip: "Tsallake",
  },
};
