import type { CodexProtocol, LanguageCode, ScanDiagnosis } from "../types/bee";

const NAFDAC_DEFAULT = {
  EN: "Use NAFDAC-registered products only. Confirm NAFDAC registration before buying.",
  YO: "Lo ọjà tí NAFDAC forúkọ sílẹ̀ nìkan. Confirm NAFDAC registration before buying.",
  IG: "Jiri naanị ngwaahịa NAFDAC debanyere aha. Confirm NAFDAC registration before buying.",
  HA: "Yi amfani da magungunan da ke da rajistar NAFDAC kawai. Confirm NAFDAC registration before buying.",
};

const WHERE_DEFAULT = {
  EN: "Where to get it: licensed agro-dealer or ADP extension office.",
  YO: "Where to get it: licensed agro-dealer or ADP extension office (Ọjà olùtajà oògùn agbẹ̀ tó ní ìwé àṣẹ tàbí ọ́fíìsì ADP).",
  IG: "Where to get it: licensed agro-dealer or ADP extension office (Ụlọ ahịa ọgwụ ugbo nwere ikike ma ọ bụ ọfịs ADP).",
  HA: "Where to get it: licensed agro-dealer or ADP extension office (Wajen dillalin magungunan gona mai lasisi ko ofishin ADP).",
};

export const PATHOGEN_CODEX: CodexProtocol[] = [
  // 1. MAIZE — PEST (Fall Armyworm)
  {
    id: "maize-faw",
    crop: "Maize",
    problem_type: "pest",
    application_mode: "spray",
    problem_name: {
      EN: "Fall Armyworm (Spodoptera frugiperda)",
      YO: "Kòkòrò Armyworm Àgbàdo",
      IG: "Ahụhụ Fall Armyworm n'Ọka",
      HA: "Tsutsar Masara (Fall Armyworm)",
    },
    growth_stage: {
      EN: "Vegetative (V4–V8 Whorl Stage)",
      YO: "Ìpele Èwe (V4–V8)",
      IG: "Ọkwa Akwụkwọ (V4–V8)",
      HA: "Matakin Girma (V4–V8)",
    },
    visible_symptoms: {
      EN: [
        "Ragged holes chewed inside the central maize funnel.",
        "Sawdust-like droppings packed inside the whorl.",
      ],
      YO: [
        "Ihò wà lórí ewé àárín àgbàdo.",
        "Ìdọ̀tí bí iyẹ̀fun igi wà nínú ihò àárín àgbàdo.",
      ],
      IG: [
        "Oghere dị n'akwụkwọ dị n'etiti ọka.",
        "Nsị ahụhụ dị ka ntụ osisi dị n'ime etiti ọka.",
      ],
      HA: [
        "Ramuka a tsakiyar ganyen masara.",
        "Dattin tsutsa kamar burbudin itace a tsakiyar shukar.",
      ],
    },
    likely_cause: {
      EN: "Fall Armyworm caterpillars feeding inside the young whorl.",
      YO: "Kòkòrò Armyworm ń jẹ ewé àárín àgbàdo.",
      IG: "Ahụhụ Fall Armyworm na-eri akwụkwọ dị n'etiti ọka.",
      HA: "Tsutsotsin Fall Armyworm suna cin ganyen tsakiyar masara.",
    },
    active_ingredient_and_brands: {
      EN: "Lambda-cyhalothrin 2.5% EC (e.g. Karate, Laraforce, Karto) or Emamectin benzoate 5% SG (e.g. Emacot, Proclaim).",
      YO: "Lambda-cyhalothrin 2.5% EC (e.g. Karate, Laraforce, Karto) tàbí Emamectin benzoate 5% SG (e.g. Emacot).",
      IG: "Lambda-cyhalothrin 2.5% EC (e.g. Karate, Laraforce, Karto) ma ọ bụ Emamectin benzoate 5% SG (e.g. Emacot).",
      HA: "Lambda-cyhalothrin 2.5% EC (e.g. Karate, Laraforce, Karto) ko Emamectin benzoate 5% SG (e.g. Emacot).",
    },
    nafdac_note: NAFDAC_DEFAULT,
    organic_or_cheaper_alternative: {
      EN: "Neem seed extract (50 g pounded neem in 1 L water) or one pinch dry sand mixed with wood ash inside the funnel.",
      YO: "Omi èso Dóngóyárò (50 g nínú 1 L omi). Tàbí fi yanrìn gbígbẹ àti eérú igi díẹ̀ sí ihò àárín àgbàdo.",
      IG: "Mmiri mkpụrụ Neem (50 g n'ime 1 L mmiri). Ma ọ bụ tinye aja kpọrọ nkụ na ntụ osisi n'etiti ọka.",
      HA: "Ruwan 'ya'yan dogon yaro (50 g a lita 1). Ko zuba busasshiyar yashi da toka a tsakiyar masara.",
    },
    treatment_steps: {
      EN: [
        "Aim the sprayer nozzle straight into the maize funnel.",
        "Spray early morning or late afternoon.",
        "Check neighbouring rows after 3 days.",
      ],
      YO: [
        "Darí àfọ́nkà tààrà sínú ihò àárín àgbàdo.",
        "Fọ́n oògùn ní àárọ̀ kùtù tàbí ìrọ̀lẹ́.",
        "Ṣàyẹ̀wò ìlà tó kù lẹ́yìn ọjọ́ mẹ́ta.",
      ],
      IG: [
        "Tinye ọnụ igwe ọgwụ n'ime etiti ọka.",
        "Gbaa ọgwụ n'ụtụtụ ma ọ bụ n'uhuruchi.",
        "Lelee ahịrị ndị ọzọ mgbe ụbọchị atọ gachara.",
      ],
      HA: [
        "Daidaita bakin famfo kai tsaye cikin tsakiyar masara.",
        "Yi feshi da safe ko yamma.",
        "Duba sauran layuka bayan kwana uku.",
      ],
    },
    product_and_dose_range: {
      EN: "Lambda-cyhalothrin 2.5% EC: 2.0–2.5 mL/L (30–40 mL per 15 L knapsack; 0.5–0.8 L/ha).",
      YO: "Lambda-cyhalothrin 2.5% EC: 2.0–2.5 mL/L (30–40 mL fún àpò 15 L; 0.5–0.8 L/ha).",
      IG: "Lambda-cyhalothrin 2.5% EC: 2.0–2.5 mL/L (30–40 mL maka tankị 15 L; 0.5–0.8 L/ha).",
      HA: "Lambda-cyhalothrin 2.5% EC: 2.0–2.5 mL/L (30–40 mL ga tankin lita 15; 0.5–0.8 L/ha).",
    },
    dose_per_plant: {
      EN: "15–20 mL spray solution into each maize whorl",
      YO: "15–20 mL omi oògùn sínú ihò àgbàdo kọ̀ọ̀kan",
      IG: "15–20 mL mmiri ọgwụ n'ime etiti ọka nke ọ bụla",
      HA: "15–20 mL ruwan magani cikin kowace masara",
    },
    dose_per_15l_knapsack: {
      EN: "30–40 mL Lambda-cyhalothrin 2.5% EC in a 15-litre knapsack",
      YO: "30–40 mL Lambda-cyhalothrin 2.5% EC nínú àpò 15-lítà",
      IG: "30–40 mL Lambda-cyhalothrin 2.5% EC n'ime tankị 15-lita",
      HA: "30–40 mL Lambda-cyhalothrin 2.5% EC a tankin lita 15",
    },
    dose_per_hectare: {
      EN: "0.5–0.8 L/ha in 250 L water (16–17 knapsacks of 15 L)",
      YO: "0.5–0.8 L/ha nínú 250 L omi (àpò 15 L mẹ́rìndínlógún sí mẹ́tàdínlógún)",
      IG: "0.5–0.8 L/ha n'ime 250 L mmiri (tankị 15 L dị 16–17)",
      HA: "0.5–0.8 L/ha a cikin lita 250 na ruwa (tankin lita 15 guda 16–17)",
    },
    farmer_measure_guide: {
      EN: "30–40 mL = 6 to 8 bottle caps per 15 L knapsack. Use a proper measure for chemicals.",
      YO: "30–40 mL = ìdérí ìgò 6 sí 8 fún àpò 15 L. Lo ìwọ̀n gidi fún kẹ́míkà.",
      IG: "30–40 mL = okpu karama 6 ruo 8 maka tankị 15 L. Jiri ngwa ntụle kwesịrị ekwesị.",
      HA: "30–40 mL = murfin kwalba 6 zuwa 8 ga tankin lita 15. Yi amfani da madaidaicin ma'auni.",
    },
    application_method: {
      EN: "Directed spray into whorl funnel",
      YO: "Fífọ́n tààrà sínú ihò àárín àgbàdo",
      IG: "Ịgba kpọmkwem n'ime etiti ọka",
      HA: "Feshi kai tsaye cikin tsakiyar ganye",
    },
    application_timing: {
      EN: "V4–V8 vegetative stage, 06:30–09:00 or 16:30–18:00.",
      YO: "Ìpele V4–V8 ní àárọ̀ tàbí ìrọ̀lẹ́.",
      IG: "Ọkwa V4–V8 n'ụtụtụ ma ọ bụ n'uhuruchi.",
      HA: "Matakin V4–V8 da safe ko yamma.",
    },
    pre_harvest_interval: {
      EN: "14–21 days before harvest.",
      YO: "Ọjọ́ 14–21 kí o tó kórè.",
      IG: "Ụbọchị 14–21 tupu iwe ihe ubi.",
      HA: "Kwana 14–21 kafin girbi.",
    },
    protective_gear: {
      EN: "Gloves, nose mask, goggles, long sleeves, and boots.",
      YO: "Ìbọ̀wọ́, ìbòjú imú, dígí ojú, aṣọ apá gígùn, àti bàtà oko.",
      IG: "Uwe aka, mkpuchi imi, ugegbe anya, uwe ogologo aka, na akpụkpọ ụkwụ.",
      HA: "Safar hannu, abin rufe hanci, tabarau, doguwar riga, da takalmin gona.",
    },
    safety_warnings: {
      EN: [
        "Keep children and animals away from sprayed plots and chemical containers.",
        "Never use kitchen cups or spoons to measure agro-chemicals.",
      ],
      YO: [
        "Pa ọmọdé àti ẹranko mọ́ jìnnà sí oko tá a fọ́n oògùn sí.",
        "Má lo ago tàbí ṣíbí ilé ìdáná fún wíwọ̀n kẹ́míkà.",
      ],
      IG: [
        "Debe ụmụaka na anụmanụ n'ebe dị anya n'ubi a gbara ọgwụ.",
        "Ejila iko kichin atụ ọgwụ ubi.",
      ],
      HA: [
        "Nisanta yara da dabbobi daga gonar da aka fesa.",
        "Kada a yi amfani da kofin girki wajen auna magani.",
      ],
    },
    estimated_cost_ngn: {
      EN: "₦4,500 – ₦8,000 per hectare (estimate, prices vary by market)",
      YO: "₦4,500 – ₦8,000 fún hẹ́kítà kan (estimate, prices vary by market)",
      IG: "₦4,500 – ₦8,000 maka otu hecta (estimate, prices vary by market)",
      HA: "₦4,500 – ₦8,000 ga kowane hectare (estimate, prices vary by market)",
    },
    where_to_buy: WHERE_DEFAULT,
    prevention_tips: {
      EN: [
        "Plant early with the first steady rains.",
        "Inspect maize whorls once every week.",
      ],
      YO: [
        "Gbin ní ìbẹ̀rẹ̀ òjò.",
        "Máa ṣàyẹ̀wò ihò àgbàdo lọ́sọ̀ọ̀sẹ̀.",
      ],
      IG: [
        "Kụọ n'oge mmalite mmiri ozuzo.",
        "Na-enyocha ọka kwa izu.",
      ],
      HA: [
        "Shuka da wuri da farkon damina.",
        "Rika duba masara duk mako.",
      ],
    },
    recommended_rate_value: 2.5,
    recommended_rate_unit: "mL/L",
    recommended_grams_per_plant: 0,
    recommended_kg_per_ha: 0.75,
    recommended_spray_volume_l_per_ha: 250,
    recommended_dial_setting: 2,
  },

  // 2. MAIZE — NITROGEN DEFICIENCY (Soil Fertilizer)
  {
    id: "maize-nitrogen",
    crop: "Maize",
    problem_type: "nutrient deficiency",
    application_mode: "fertilizer",
    problem_name: {
      EN: "Nitrogen (N) Deficiency",
      YO: "Àìtó Èròjà Nitrogen (N) nínú Àgbàdo",
      IG: "Ụkọ Nitrogen (N) n'Ọka",
      HA: "Karancin Sinadarin Nitrogen (N) a Masara",
    },
    growth_stage: {
      EN: "Vegetative (V5–V10)",
      YO: "Ìpele Èwe (V5–V10)",
      IG: "Ọkwa Uto (V5–V10)",
      HA: "Matakin Girma (V5–V10)",
    },
    visible_symptoms: {
      EN: [
        "V-shaped yellowing starting from the tip of older lower leaves.",
        "Pale leaves and thin stalks.",
      ],
      YO: [
        "Ewé ìsàlẹ̀ ń pọ́n bí àmì V láti orí ewé wá sí àárín.",
        "Igi àgbàdo rọ̀ ó sì kéré.",
      ],
      IG: [
        "Akwụkwọ dị n'okpuru na-acha odo odo n'ụdị V.",
        "Osisi dị gịrịgịrị ma na-akwụsị ito.",
      ],
      HA: [
        "Yelowa mai siffar V a tsofaffin ganyen ƙasa.",
        "Suman shukar ya yi siriri.",
      ],
    },
    likely_cause: {
      EN: "Low soil nitrogen or rain washing nitrogen away.",
      YO: "Àìtó Nitrogen nínú ilẹ̀ tàbí òjò tó fọ̀ ọ́ lọ.",
      IG: "Enweghị Nitrogen zuru ezu n'ala.",
      HA: "Rashin sinadarin Nitrogen a ƙasa ko ruwa ya wanke shi.",
    },
    active_ingredient_and_brands: {
      EN: "Urea (46% N) (e.g. Indorama Urea, Dangote Urea, Notore Urea), or CAN (27% N), or NPK 20-10-10 (e.g. Golden Fertilizer, OCP).",
      YO: "Urea (46% N) (e.g. Indorama Urea, Dangote Urea, Notore Urea), CAN, tàbí NPK 20-10-10.",
      IG: "Urea (46% N) (e.g. Indorama Urea, Dangote Urea, Notore Urea), CAN, ma ọ bụ NPK 20-10-10.",
      HA: "Urea (46% N) (e.g. Indorama Urea, Dangote Urea, Notore Urea), CAN, ko NPK 20-10-10.",
    },
    nafdac_note: NAFDAC_DEFAULT,
    organic_or_cheaper_alternative: {
      EN: "Well-cured poultry manure (1 to 2 handfuls per plant worked into soil) or compost.",
      YO: "Ìgbẹ́ adìyẹ tó ti jẹrà (ọwọ́ 1 sí 2 fún igi kan) tàbí compost.",
      IG: "Nsị ọkụkọ rere ere (aka 1 ruo 2 maka otu osisi) ma ọ bụ compost.",
      HA: "Takin kaji da ya ruɓe (hannu 1 zuwa 2 ga kowane tsiro) ko takin gargajiya.",
    },
    treatment_steps: {
      EN: [
        "Weed the plot first.",
        "Side-dress 8–10 g Urea (or 15 g NPK 20-10-10) 5–8 cm away from each stem.",
        "Cover fertilizer lightly with moist soil.",
      ],
      YO: [
        "Roko kúrò lórí ebè kọ́kọ́.",
        "Fi 8–10 g Urea sí ẹ̀gbẹ́ igi ní 5–8 cm.",
        "Bo ajílẹ̀ mọ́lẹ̀ pẹ̀lú ilẹ̀ tútù.",
      ],
      IG: [
        "Kọchaa ahịhịa mbụ.",
        "Tinye 8–10 g Urea n'ala dị 5–8 cm site n'osisi.",
        "Jiri ala mmiri kpuchie ya.",
      ],
      HA: [
        "Yi noman ciyawa da farko.",
        "Sanya 8–10 g Urea nisan cm 5–8 daga tushen shuka.",
        "Rufe da ƙasa mai danshi.",
      ],
    },
    product_and_dose_range: {
      EN: "Urea (46% N): 8–10 g/plant (100–120 kg/ha) or NPK 20-10-10: 15 g/plant (200 kg/ha).",
      YO: "Urea (46% N): 8–10 g/igi (100–120 kg/ha) tàbí NPK 20-10-10: 15 g/igi.",
      IG: "Urea (46% N): 8–10 g/osisi (100–120 kg/ha) ma ọ bụ NPK 20-10-10: 15 g/osisi.",
      HA: "Urea (46% N): 8–10 g/tsiro (100–120 kg/ha) ko NPK 20-10-10: 15 g/tsiro.",
    },
    dose_per_plant: {
      EN: "8–10 g Urea (1.5–2 bottle caps) or 15 g NPK 20-10-10 per stand",
      YO: "8–10 g Urea (ìdérí ìgò 1.5–2) fún igi kan",
      IG: "8–10 g Urea (okpu karama 1.5–2) maka otu osisi",
      HA: "8–10 g Urea (murfin kwalba 1.5–2) ga kowane tsiro",
    },
    dose_per_15l_knapsack: {
      EN: "Soil-applied granular fertilizer (150 g Urea in 15 L only for urgent foliar rescue)",
      YO: "Ajílẹ̀ ilẹ̀ ni (150 g Urea nínú 15 L fún ìrànlọ́wọ́ kíákíá nìkan)",
      IG: "Nri ala ka ọ bụ (150 g Urea n'ime 15 L naanị maka enyemaka ngwa ngwa)",
      HA: "Takin ƙasa ne (150 g Urea a lita 15 don agajin gaggawa kawai)",
    },
    dose_per_hectare: {
      EN: "100–120 kg/ha Urea (2–2.5 bags of 50 kg)",
      YO: "100–120 kg/ha Urea (àpò 50 kg méjì sí méjì ààbọ̀)",
      IG: "100–120 kg/ha Urea (akpa 50 kg abụọ)",
      HA: "100–120 kg/ha Urea (buhu 2 zuwa 2.5 na kilo 50)",
    },
    farmer_measure_guide: {
      EN: "2 level bottle caps Urea per plant. 1 milk tin (155 g) covers about 16 plants.",
      YO: "Ìdérí ìgò méjì Urea fún igi kan. Agolo mílìkì kan tó fún igi 16.",
      IG: "Okpu karama abụọ Urea maka otu osisi. Otu mkpọ mmiri ara ehi maka osisi 16.",
      HA: "Murfin kwalba biyu na Urea ga kowane tsiro. Gwangwanin madara ɗaya na tsirrai 16.",
    },
    application_method: {
      EN: "Side-dress 5–8 cm from stem into moist soil",
      YO: "Side-dress ní 5–8 cm láti ìdí igi sínú ilẹ̀ tútù",
      IG: "Side-dress dị 5–8 cm site n'osisi n'ala mmiri",
      HA: "Side-dress nisan cm 5–8 daga tushe cikin ƙasa mai danshi",
    },
    application_timing: {
      EN: "2–3 weeks and 5–6 weeks after planting (before tasseling).",
      YO: "Ọ̀sẹ̀ 2–3 àti ọ̀sẹ̀ 5–6 lẹ́yìn ìgbìn.",
      IG: "Izu 2–3 na izu 5–6 mgbe akụchara ọka.",
      HA: "Mako 2–3 da mako 5–6 bayan shuka.",
    },
    pre_harvest_interval: {
      EN: "N/A for soil fertilizer (apply before tasseling).",
      YO: "Kò sí fún ajílẹ̀ ilẹ̀.",
      IG: "Ọ dịghị maka nri ala.",
      HA: "Babu ga takin ƙasa.",
    },
    protective_gear: {
      EN: "Work gloves and dust mask when applying Urea.",
      YO: "Ìbọ̀wọ́ àti ìbòjú eruku.",
      IG: "Uwe aka na mkpuchi imi.",
      HA: "Safar hannu da abin rufe hanci.",
    },
    safety_warnings: {
      EN: [
        "Do NOT let Urea or NPK touch maize stems or leaves so it does not burn the plant.",
        "Keep children and animals away from fertilizer bags.",
      ],
      YO: [
        "Má jẹ́ kí Urea tàbí NPK kan igi tàbí ewé àgbàdo kí ó má baà jó o.",
        "Pa ọmọdé àti ẹranko mọ́ jìnnà sí àpò ajílẹ̀.",
      ],
      IG: [
        "Ekwela ka Urea ma ọ bụ NPK metụ ogwe ma ọ bụ akwụkwọ ọka ka ọ ghara ịkpọ ya ọkụ.",
        "Debe ụmụaka na anụmanụ n'ebe dị anya.",
      ],
      HA: [
        "Kada a bari Urea ko NPK ya taɓa kara ko ganyen masara don guje wa ƙuna.",
        "Nisanta yara da dabbobi daga buhunan taki.",
      ],
    },
    estimated_cost_ngn: {
      EN: "₦75,000 – ₦110,000 per hectare for 2–2.5 bags (estimate, prices vary by market)",
      YO: "₦75,000 – ₦110,000 fún hẹ́kítà kan (estimate, prices vary by market)",
      IG: "₦75,000 – ₦110,000 maka otu hecta (estimate, prices vary by market)",
      HA: "₦75,000 – ₦110,000 ga kowane hectare (estimate, prices vary by market)",
    },
    where_to_buy: WHERE_DEFAULT,
    prevention_tips: {
      EN: [
        "Split Urea into 2 applications.",
        "Mix compost into ridges before planting.",
      ],
      YO: [
        "Pín lílo Urea sí ìgbà méjì.",
        "Fi compost sínú ebè kí o tó gbìn.",
      ],
      IG: [
        "Kewaa ntinye Urea ugboro abụọ.",
        "Tinye compost tupu ịkụ ọka.",
      ],
      HA: [
        "Raba sanya Urea sau biyu.",
        "Haɗa da takin gargajiya kafin shuka.",
      ],
    },
    recommended_rate_value: 10,
    recommended_rate_unit: "g/L",
    recommended_grams_per_plant: 9,
    recommended_kg_per_ha: 110,
    recommended_spray_volume_l_per_ha: 200,
    recommended_dial_setting: 4,
  },

  // 3. CASSAVA — POTASSIUM DEFICIENCY (Soil Fertilizer)
  {
    id: "cassava-potassium",
    crop: "Cassava",
    problem_type: "nutrient deficiency",
    application_mode: "fertilizer",
    problem_name: {
      EN: "Potassium (K) Deficiency",
      YO: "Àìtó Èròjà Potassium (K) nínú Gbágùúdá",
      IG: "Ụkọ Potassium (K) n'Akpụ",
      HA: "Karancin Sinadarin Potassium (K) a Rogo",
    },
    growth_stage: {
      EN: "Root Bulking (2–5 Months After Planting)",
      YO: "Ìgbà Tí Gbágùúdá Ń Tóbi (Oṣù 2–5)",
      IG: "Ọkwa Mgbọrọgwụ Na-ebu (Ọnwa 2–5)",
      HA: "Matakin Girman Tushen Rogo (Wata 2–5)",
    },
    visible_symptoms: {
      EN: [
        "Yellow and brown scorching along edges of older lower leaves.",
        "Lower leaves drop off early.",
      ],
      YO: [
        "Etí ewé ìsàlẹ̀ ń pọ́n tí ó sì ń gbẹ.",
        "Ewé ìsàlẹ̀ ń bọ́ ní kùtùkùtù.",
      ],
      IG: [
        "Ọnụ akwụkwọ dị n'okpuru na-acha odo odo ma na-akpọ nkụ.",
        "Akwụkwọ na-ada n'oge.",
      ],
      HA: [
        "Gefen tsofaffin ganyen ƙasa suna yin rawaya da bushewa.",
        "Ganye yana faɗuwa da wuri.",
      ],
    },
    likely_cause: {
      EN: "Low soil potassium after repeated cassava harvests.",
      YO: "Àìtó Potassium nínú ilẹ̀ látàrí gbígbin gbágùúdá léraléra.",
      IG: "Ụkọ Potassium n'ala maka ịkụ akpụ ugboro ugboro.",
      HA: "Ƙarewar sinadarin Potassium a ƙasa saboda yawan shukan rogo.",
    },
    active_ingredient_and_brands: {
      EN: "MOP (Muriate of Potash, 60% K2O) or Sulphate of Potash (SOP) or NPK 15-15-15 (e.g. Golden Fertilizer, Indorama NPK, Notore NPK).",
      YO: "MOP (Muriate of Potash) tàbí Sulphate of Potash tàbí NPK 15-15-15 (e.g. Golden Fertilizer, Indorama NPK).",
      IG: "MOP (Muriate of Potash) ma ọ bụ Sulphate of Potash ma ọ bụ NPK 15-15-15 (e.g. Golden Fertilizer, Indorama NPK).",
      HA: "MOP (Muriate of Potash) ko Sulphate of Potash ko NPK 15-15-15 (e.g. Golden Fertilizer, Indorama NPK).",
    },
    nafdac_note: NAFDAC_DEFAULT,
    organic_or_cheaper_alternative: {
      EN: "Wood ash (1 to 2 milk tins per cassava mound worked into soil).",
      YO: "Eérú igi (agolo mílìkì 1 sí 2 fún ebè kan).",
      IG: "Ntụ osisi (mkpọ mmiri ara ehi 1 ruo 2 maka otu okwute akpụ).",
      HA: "Tokar itace (gwangwanin madara 1 zuwa 2 ga kowane tushe).",
    },
    treatment_steps: {
      EN: [
        "Weed around the cassava mounds.",
        "Apply 10–12 g MOP (or 25 g NPK 15-15-15) in a ring 10–15 cm around the stem base.",
        "Cover fertilizer with moist soil.",
      ],
      YO: [
        "Roko yí ìdí gbágùúdá ká.",
        "Fi 10–12 g MOP yí ìdí igi ká ní 10–15 cm (ring application).",
        "Bo ó mọ́lẹ̀ pẹ̀lú ilẹ̀ tútù.",
      ],
      IG: [
        "Kọchaa ahịhịa gburugburu akpụ.",
        "Tinye 10–12 g MOP gburugburu osisi dị 10–15 cm (ring application).",
        "Jiri ala kpuchie ya.",
      ],
      HA: [
        "Yi noman ciyawa kewaye da rogo.",
        "Sanya 10–12 g MOP a zagaye nisan cm 10–15 daga tushe (ring application).",
        "Rufe da ƙasa mai danshi.",
      ],
    },
    product_and_dose_range: {
      EN: "MOP: 10–12 g/plant (100–120 kg/ha) or NPK 15-15-15: 25 g/plant (250 kg/ha).",
      YO: "MOP: 10–12 g/igi (100–120 kg/ha) tàbí NPK 15-15-15: 25 g/igi.",
      IG: "MOP: 10–12 g/osisi (100–120 kg/ha) ma ọ bụ NPK 15-15-15: 25 g/osisi.",
      HA: "MOP: 10–12 g/tsiro (100–120 kg/ha) ko NPK 15-15-15: 25 g/tsiro.",
    },
    dose_per_plant: {
      EN: "10–12 g MOP (2 bottle caps) or 25 g NPK 15-15-15 (5 bottle caps) per stand",
      YO: "10–12 g MOP (ìdérí ìgò 2) fún igi gbágùúdá kan",
      IG: "10–12 g MOP (okpu karama 2) maka otu osisi akpụ",
      HA: "10–12 g MOP (murfin kwalba 2) ga kowane tushen rogo",
    },
    dose_per_15l_knapsack: {
      EN: "Soil-applied granular fertilizer (no knapsack spray needed)",
      YO: "Ajílẹ̀ ilẹ̀ ni (kò nílò àpò ìfọ́nká)",
      IG: "Nri ala ka ọ bụ (ọ dịghị mkpa tankị ịgba ọgwụ)",
      HA: "Takin ƙasa ne (ba a buƙatar famfon feshi)",
    },
    dose_per_hectare: {
      EN: "100–120 kg/ha MOP (2–2.5 bags of 50 kg)",
      YO: "100–120 kg/ha MOP (àpò 50 kg méjì sí méjì ààbọ̀)",
      IG: "100–120 kg/ha MOP (akpa 50 kg abụọ)",
      HA: "100–120 kg/ha MOP (buhu 2 zuwa 2.5 na kilo 50)",
    },
    farmer_measure_guide: {
      EN: "2 bottle caps MOP per plant. 1 milk tin (155 g) covers about 14 stands.",
      YO: "Ìdérí ìgò 2 MOP fún igi kan. Agolo mílìkì 1 tó fún igi 14.",
      IG: "Okpu karama 2 MOP maka otu osisi. Otu mkpọ mmiri ara ehi maka osisi 14.",
      HA: "Murfin kwalba 2 MOP ga kowane tsiro. Gwangwanin madara 1 na tsirrai 14.",
    },
    application_method: {
      EN: "Ring application 10–15 cm around stem base",
      YO: "Ring application ní 10–15 cm yí ìdí igi ká",
      IG: "Ring application 10–15 cm gburugburu osisi",
      HA: "Ring application nisan cm 10–15 kewaye da tushe",
    },
    application_timing: {
      EN: "8–12 weeks after planting during root bulking.",
      YO: "Ọ̀sẹ̀ 8–12 lẹ́yìn ìgbìn.",
      IG: "Izu 8–12 mgbe akụchara akpụ.",
      HA: "Mako 8–12 bayan shuka.",
    },
    pre_harvest_interval: {
      EN: "N/A for soil fertilizer.",
      YO: "Kò sí fún ajílẹ̀ ilẹ̀.",
      IG: "Ọ dịghị maka nri ala.",
      HA: "Babu ga takin ƙasa.",
    },
    protective_gear: {
      EN: "Work gloves and farm boots.",
      YO: "Ìbọ̀wọ́ àti bàtà oko.",
      IG: "Uwe aka na akpụkpọ ụkwụ ubi.",
      HA: "Safar hannu da takalmin gona.",
    },
    safety_warnings: {
      EN: [
        "Do NOT let MOP or NPK touch cassava stems or leaves.",
        "Keep children and animals away from fertilizer bags.",
      ],
      YO: [
        "Má jẹ́ kí MOP tàbí NPK kan igi tàbí ewé gbágùúdá.",
        "Pa ọmọdé àti ẹranko mọ́ jìnnà.",
      ],
      IG: [
        "Ekwela ka MOP ma ọ bụ NPK metụ ogwe ma ọ bụ akwụkwọ akpụ.",
        "Debe ụmụaka na anụmanụ n'ebe dị anya.",
      ],
      HA: [
        "Kada a bari MOP ko NPK ya taɓa kara ko ganyen rogo.",
        "Nisanta yara da dabbobi.",
      ],
    },
    estimated_cost_ngn: {
      EN: "₦80,000 – ₦120,000 per hectare (estimate, prices vary by market)",
      YO: "₦80,000 – ₦120,000 fún hẹ́kítà kan (estimate, prices vary by market)",
      IG: "₦80,000 – ₦120,000 maka otu hecta (estimate, prices vary by market)",
      HA: "₦80,000 – ₦120,000 ga kowane hectare (estimate, prices vary by market)",
    },
    where_to_buy: WHERE_DEFAULT,
    prevention_tips: {
      EN: [
        "Rotate cassava with cowpea or groundnut.",
        "Mix wood ash into soil at planting.",
      ],
      YO: [
        "Yí ilẹ̀ padà pẹ̀lú ẹ̀wà.",
        "Da eérú igi mọ́ ilẹ̀ nígbà ìgbìn.",
      ],
      IG: [
        "Gbanwee akpụ na agwa.",
        "Tinye ntụ osisi mgbe ị na-akụ akpụ.",
      ],
      HA: [
        "Sauya shukar rogo da wake.",
        "Sanya toka a ƙasa yayin shuka.",
      ],
    },
    recommended_rate_value: 0,
    recommended_rate_unit: "kg/ha",
    recommended_grams_per_plant: 11,
    recommended_kg_per_ha: 110,
    recommended_spray_volume_l_per_ha: 200,
    recommended_dial_setting: 1,
  },

  // 4. TOMATO — CALCIUM DEFICIENCY (Blossom End Rot)
  {
    id: "tomato-calcium",
    crop: "Tomato",
    problem_type: "nutrient deficiency",
    application_mode: "fertilizer",
    problem_name: {
      EN: "Calcium (Ca) Deficiency (Blossom End Rot)",
      YO: "Àìtó Èròjà Calcium (Ca) nínú Tòmátì",
      IG: "Ụkọ Calcium (Ca) na Tomato",
      HA: "Karancin Sinadarin Calcium (Ca) a Tumatir",
    },
    growth_stage: {
      EN: "Flowering & Green Fruit Set",
      YO: "Ìgbà Ìtànná àti Èso Tútù",
      IG: "Ọkwa Ifuru na Mkpụrụ Ndụ",
      HA: "Matakin Fure da Ɗanyen Tumatir",
    },
    visible_symptoms: {
      EN: [
        "Dark sunken leathery rot at the bottom blossom end of green tomatoes.",
        "Curling tips on young upper leaves.",
      ],
      YO: [
        "Ìsàlẹ̀ èso tòmátì ń dúdú tí ó sì ń rẹ̀.",
        "Orí ewé tuntun ń ká.",
      ],
      IG: [
        "Ọnụ ala nke mkpụrụ tomato na-acha ojii ma na-ere.",
        "Ọnụ akwụkwọ ọhụrụ na-apịachi.",
      ],
      HA: [
        "Ƙasan ɗanyen tumatir yana yin baƙi yana ruɓewa.",
        "Sabbin ganyen sama suna lanƙwashewa.",
      ],
    },
    likely_cause: {
      EN: "Low soil calcium or uneven watering stopping calcium uptake.",
      YO: "Àìtó Calcium nínú ilẹ̀ tàbí omi tí kò déédéé.",
      IG: "Ụkọ Calcium n'ala ma ọ bụ ịgba mmiri na-adịghị mma.",
      HA: "Karancin Calcium a ƙasa ko rashin daidaiton ban ruwa.",
    },
    active_ingredient_and_brands: {
      EN: "Agricultural Lime (Calcium carbonate) or Gypsum (Calcium sulphate) or Calcium Nitrate foliar feed (e.g. YaraLiva Nitrabor, Calcium Gold).",
      YO: "Agricultural Lime (Calcium carbonate) tàbí Gypsum tàbí Calcium Nitrate (e.g. YaraLiva Nitrabor).",
      IG: "Agricultural Lime ma ọ bụ Gypsum ma ọ bụ Calcium Nitrate (e.g. YaraLiva Nitrabor).",
      HA: "Agricultural Lime ko Gypsum ko Calcium Nitrate (e.g. YaraLiva Nitrabor).",
    },
    nafdac_note: NAFDAC_DEFAULT,
    organic_or_cheaper_alternative: {
      EN: "Crushed eggshells or wood ash + mulch beds with dry grass to keep soil moisture steady.",
      YO: "Èèpo ẹyin tí a lọ̀ tàbí eérú igi + fi koríko gbígbẹ bo ilẹ̀.",
      IG: "Mkpokoro akwa egweri egwe ma ọ bụ ntụ osisi + kpuchie ala ka mmiri kwụsie ike.",
      HA: "Nikaƙƙen bawon ƙwai ko toka + rufe ƙasa da busasshiyar ciyawa don riƙe danshi.",
    },
    treatment_steps: {
      EN: [
        "Pick off rotted bottom fruits.",
        "Side-dress 15–20 g Gypsum or agricultural lime 10 cm around each plant.",
        "Water evenly every 2–3 days and mulch beds.",
      ],
      YO: [
        "Ká àwọn tòmátì tó ti dúdú nísàlẹ̀ kúrò.",
        "Fi 15–20 g Gypsum tàbí Lime sí ẹ̀gbẹ́ igi ní 10 cm.",
        "Ma bu omi déédéé kí o sì bo ilẹ̀ pẹ̀lú koríko.",
      ],
      IG: [
        "Gbutuo tomato rere ere n'okpuru.",
        "Tinye 15–20 g Gypsum ma ọ bụ Lime gburugburu osisi dị 10 cm.",
        "Na-agba mmiri nke ọma ma kpuchie ala.",
      ],
      HA: [
        "Cire tumatir da suka ruɓe a ƙasa.",
        "Sanya 15–20 g Gypsum ko Lime nisan cm 10 daga tushe.",
        "Yi ban ruwa akai-akai sannan a rufe ƙasa.",
      ],
    },
    product_and_dose_range: {
      EN: "Gypsum / Agricultural Lime: 15–20 g/plant (250–300 kg/ha) or Calcium Nitrate foliar 5 g/L.",
      YO: "Gypsum / Lime: 15–20 g/igi (250–300 kg/ha).",
      IG: "Gypsum / Lime: 15–20 g/osisi (250–300 kg/ha).",
      HA: "Gypsum / Lime: 15–20 g/tsiro (250–300 kg/ha).",
    },
    dose_per_plant: {
      EN: "15–20 g Gypsum or Lime (3–4 bottle caps) around each tomato stand",
      YO: "15–20 g Gypsum tàbí Lime (ìdérí ìgò 3–4) fún igi kan",
      IG: "15–20 g Gypsum ma ọ bụ Lime (okpu karama 3–4) maka otu osisi",
      HA: "15–20 g Gypsum ko Lime (murfin kwalba 3–4) ga kowane tsiro",
    },
    dose_per_15l_knapsack: {
      EN: "Soil-applied (or 75 g Calcium Nitrate in 15 L knapsack for fast foliar support)",
      YO: "Ajílẹ̀ ilẹ̀ ni (tàbí 75 g Calcium Nitrate nínú àpò 15 L)",
      IG: "Nri ala (ma ọ bụ 75 g Calcium Nitrate n'ime tankị 15 L)",
      HA: "Na ƙasa ne (ko 75 g Calcium Nitrate a tankin lita 15)",
    },
    dose_per_hectare: {
      EN: "250–300 kg/ha Gypsum or Agricultural Lime (5–6 bags of 50 kg)",
      YO: "250–300 kg/ha Gypsum tàbí Lime (àpò 50 kg márùn-ún sí mẹ́fà)",
      IG: "250–300 kg/ha Gypsum ma ọ bụ Lime (akpa 50 kg ise ruo isii)",
      HA: "250–300 kg/ha Gypsum ko Lime (buhu 5–6 na kilo 50)",
    },
    farmer_measure_guide: {
      EN: "3–4 bottle caps per plant. 1 milk tin (155 g) covers 8 to 10 tomato stands.",
      YO: "Ìdérí ìgò 3–4 fún igi kan. Agolo mílìkì kan tó fún igi 8–10.",
      IG: "Okpu karama 3–4 maka otu osisi. Otu mkpọ mmiri ara ehi maka osisi 8–10.",
      HA: "Murfin kwalba 3–4 ga kowane tsiro. Gwangwanin madara 1 na tsirrai 8–10.",
    },
    application_method: {
      EN: "Ring or side-dress 10 cm from stem + water in",
      YO: "Ring tàbí side-dress ní 10 cm láti ìdí igi",
      IG: "Ring ma ọ bụ side-dress dị 10 cm site n'osisi",
      HA: "Ring ko side-dress nisan cm 10 daga tushe",
    },
    application_timing: {
      EN: "At flowering and first green fruit set.",
      YO: "Nígbà ìtànná àti èso àkọ́kọ́.",
      IG: "Mgbe ifuru na mkpụrụ mbụ na-apụta.",
      HA: "Lokacin fure da fitowar ɗanyen tumatir.",
    },
    pre_harvest_interval: {
      EN: "N/A for soil gypsum or lime.",
      YO: "Kò sí fún Gypsum tàbí Lime.",
      IG: "Ọ dịghị maka Gypsum ma ọ bụ Lime.",
      HA: "Babu ga Gypsum ko Lime.",
    },
    protective_gear: {
      EN: "Gloves and dust mask.",
      YO: "Ìbọ̀wọ́ àti ìbòjú eruku.",
      IG: "Uwe aka na mkpuchi imi.",
      HA: "Safar hannu da abin rufe hanci.",
    },
    safety_warnings: {
      EN: [
        "Do NOT let dry calcium fertilizer sit on stems or wet tomato leaves.",
        "Keep children and animals away from stored agro-inputs.",
      ],
      YO: [
        "Má jẹ́ kí ajílẹ̀ kan igi tàbí ewé tòmátì.",
        "Pa ọmọdé àti ẹranko mọ́ jìnnà.",
      ],
      IG: [
        "Ekwela ka nri ala metụ ogwe ma ọ bụ akwụkwọ tomato.",
        "Debe ụmụaka na anụmanụ n'ebe dị anya.",
      ],
      HA: [
        "Kada a bari taki ya taɓa kara ko ganyen tumatir.",
        "Nisanta yara da dabbobi.",
      ],
    },
    estimated_cost_ngn: {
      EN: "₦18,000 – ₦35,000 per hectare (estimate, prices vary by market)",
      YO: "₦18,000 – ₦35,000 fún hẹ́kítà kan (estimate, prices vary by market)",
      IG: "₦18,000 – ₦35,000 maka otu hecta (estimate, prices vary by market)",
      HA: "₦18,000 – ₦35,000 ga kowane hectare (estimate, prices vary by market)",
    },
    where_to_buy: WHERE_DEFAULT,
    prevention_tips: {
      EN: [
        "Keep soil moisture steady with dry mulch.",
        "Mix agricultural lime into nursery and transplant beds.",
      ],
      YO: [
        "Jẹ́ kí ilẹ̀ tutù déédéé pẹ̀lú koríko.",
        "Lo Lime kí o tó gbin tòmátì.",
      ],
      IG: [
        "Debe ala ka mmiri kwụsie ike.",
        "Tinye Lime tupu ịkụ tomato.",
      ],
      HA: [
        "Kula da daidaiton danshin ƙasa.",
        "Sanya Lime kafin dashen tumatir.",
      ],
    },
    recommended_rate_value: 5,
    recommended_rate_unit: "g/L",
    recommended_grams_per_plant: 18,
    recommended_kg_per_ha: 250,
    recommended_spray_volume_l_per_ha: 200,
    recommended_dial_setting: 3,
  },

  // 5. TOMATO — DISEASE (Early Blight)
  {
    id: "tomato-blight",
    crop: "Tomato",
    problem_type: "disease",
    application_mode: "spray",
    problem_name: {
      EN: "Early Blight (Alternaria solani)",
      YO: "Àrùn Early Blight Tòmátì",
      IG: "Ọrịa Early Blight na Tomato",
      HA: "Cutar Early Blight ta Tumatir",
    },
    growth_stage: {
      EN: "Flowering & Fruiting",
      YO: "Ìgbà Ìtànná àti Èso",
      IG: "Ọkwa Ifuru na Mkpụrụ",
      HA: "Matakin Fure da Yaya",
    },
    visible_symptoms: {
      EN: [
        "Dark brown target-ring spots on older lower leaves.",
        "Yellowing around spots before leaves drop.",
      ],
      YO: [
        "Àbàwọ́n dúdú olóòbìrì lórí ewé ìsàlẹ̀.",
        "Ewé ń pọ́n yí àbàwọ́n ká kí ó tó bọ́.",
      ],
      IG: [
        "Ntụpọ ojii gbara gburugburu n'akwụkwọ dị n'okpuru.",
        "Akwụkwọ na-acha odo odo gburugburu ntụpọ ahụ.",
      ],
      HA: [
        "Baƙaƙen tabo masu zobe a tsofaffin ganyen ƙasa.",
        "Gefen tabon yana yin rawaya kafin ganye ya faɗi.",
      ],
    },
    likely_cause: {
      EN: "Fungus splashing onto lower leaves from wet soil.",
      YO: "Fọ́ngọ̀sì tó ń tàn láti ilẹ̀ tútù lásìkò òjò.",
      IG: "Nje fungus na-efesa site n'ala mmiri.",
      HA: "Kwayar fungus da ke tashi daga danshin ƙasa.",
    },
    active_ingredient_and_brands: {
      EN: "Mancozeb 80% WP (e.g. Dithane M-45, Z-Force, Mancozeb Gold) or Metalaxyl-M + Mancozeb (e.g. Ridomil Gold, Tandem).",
      YO: "Mancozeb 80% WP (e.g. Dithane M-45, Z-Force) tàbí Metalaxyl-M + Mancozeb (e.g. Ridomil Gold).",
      IG: "Mancozeb 80% WP (e.g. Dithane M-45, Z-Force) ma ọ bụ Metalaxyl-M + Mancozeb (e.g. Ridomil Gold).",
      HA: "Mancozeb 80% WP (e.g. Dithane M-45, Z-Force) ko Metalaxyl-M + Mancozeb (e.g. Ridomil Gold).",
    },
    nafdac_note: NAFDAC_DEFAULT,
    organic_or_cheaper_alternative: {
      EN: "Prune infected lower leaves early and spray wood-ash + neem leaf extract.",
      YO: "Ge ewé ìsàlẹ̀ tó bàjẹ́ kúrò kí o sì fọ́n omi eérú + Dóngóyárò.",
      IG: "Bepụ akwụkwọ mebiri n'okpuru ma fesa mmiri ntụ + Neem.",
      HA: "Yanke ganyen ƙasa da suka lalace sannan a fesa ruwan toka + dogon yaro.",
    },
    treatment_steps: {
      EN: [
        "Remove heavily spotted lower leaves and burn or bury them away from the plot.",
        "Mix 35–40 g Mancozeb 80% WP in a 15 L knapsack.",
        "Spray both top and bottom leaf surfaces.",
      ],
      YO: [
        "Ge ewé ìsàlẹ̀ tó ti bàjẹ́ jù kúrò.",
        "Dà 35–40 g Mancozeb sínú àpò 15 L.",
        "Fọ́n sórí ewé òkè àti abẹ́ ewé.",
      ],
      IG: [
        "Bepụ akwụkwọ dị n'okpuru mebiri nke ukwuu.",
        "Gwakọta 35–40 g Mancozeb n'ime tankị 15 L.",
        "Fesa n'elu na n'okpuru akwụkwọ.",
      ],
      HA: [
        "Yanke ganyayen ƙasa da suka lalace.",
        "Haɗa 35–40 g Mancozeb a tankin lita 15.",
        "Fesa a saman da ƙarƙashin ganye.",
      ],
    },
    product_and_dose_range: {
      EN: "Mancozeb 80% WP: 2.5 g/L (35–40 g per 15 L knapsack; 1.5–2.0 kg/ha).",
      YO: "Mancozeb 80% WP: 2.5 g/L (35–40 g fún àpò 15 L; 1.5–2.0 kg/ha).",
      IG: "Mancozeb 80% WP: 2.5 g/L (35–40 g maka tankị 15 L; 1.5–2.0 kg/ha).",
      HA: "Mancozeb 80% WP: 2.5 g/L (35–40 g ga tankin lita 15; 1.5–2.0 kg/ha).",
    },
    dose_per_plant: {
      EN: "20–30 mL spray mist per staked tomato plant",
      YO: "20–30 mL omi oògùn fún igi tòmátì kan",
      IG: "20–30 mL mmiri ọgwụ maka otu osisi tomato",
      HA: "20–30 mL ga kowane tsiron tumatir",
    },
    dose_per_15l_knapsack: {
      EN: "35–40 g Mancozeb 80% WP in a 15-litre knapsack",
      YO: "35–40 g Mancozeb 80% WP nínú àpò 15-lítà",
      IG: "35–40 g Mancozeb 80% WP n'ime tankị 15-lita",
      HA: "35–40 g Mancozeb 80% WP a tankin lita 15",
    },
    dose_per_hectare: {
      EN: "1.5–2.0 kg/ha Mancozeb in 250 L water",
      YO: "1.5–2.0 kg/ha Mancozeb nínú 250 L omi",
      IG: "1.5–2.0 kg/ha Mancozeb n'ime 250 L mmiri",
      HA: "1.5–2.0 kg/ha Mancozeb a lita 250 na ruwa",
    },
    farmer_measure_guide: {
      EN: "35–40 g = 7 to 8 level bottle caps per 15 L knapsack. Use a proper measure for chemicals.",
      YO: "35–40 g = ìdérí ìgò 7 sí 8 fún àpò 15 L. Lo ìwọ̀n gidi fún kẹ́míkà.",
      IG: "35–40 g = okpu karama 7 ruo 8 maka tankị 15 L. Jiri ngwa ntụle kwesịrị ekwesị.",
      HA: "35–40 g = murfin kwalba 7 zuwa 8 ga tankin lita 15. Yi amfani da madaidaicin ma'auni.",
    },
    application_method: {
      EN: "Foliar spray on upper and lower leaves",
      YO: "Fífọ́n sórí ewé òkè àti abẹ́ ewé",
      IG: "Ịfesa n'elu na n'okpuru akwụkwọ",
      HA: "Feshi a saman da ƙarƙashin ganye",
    },
    application_timing: {
      EN: "Every 7–10 days during wet weather, early morning.",
      YO: "Ní ọjọ́ 7–10 lásìkò òjò ní àárọ̀.",
      IG: "Kwa ụbọchị 7–10 n'oge mmiri n'ụtụtụ.",
      HA: "Duk kwana 7–10 lokacin damina da safe.",
    },
    pre_harvest_interval: {
      EN: "7–14 days before picking tomatoes.",
      YO: "Ọjọ́ 7–14 kí o tó ká tòmátì.",
      IG: "Ụbọchị 7–14 tupu iwe tomato.",
      HA: "Kwana 7–14 kafin tsinkar tumatir.",
    },
    protective_gear: {
      EN: "Gloves, nose mask, goggles, long sleeves, and boots.",
      YO: "Ìbọ̀wọ́, ìbòjú imú, dígí ojú, aṣọ apá gígùn, àti bàtà oko.",
      IG: "Uwe aka, mkpuchi imi, ugegbe anya, na akpụkpọ ụkwụ.",
      HA: "Safar hannu, abin rufe hanci, tabarau, doguwar riga, da takalmin gona.",
    },
    safety_warnings: {
      EN: [
        "Keep children and animals away from sprayed beds.",
        "Wait 7–14 days after spraying before harvesting.",
      ],
      YO: [
        "Pa ọmọdé àti ẹranko mọ́ jìnnà sí oko tòmátì.",
        "Dúró ọjọ́ 7–14 kí o tó ká tòmátì.",
      ],
      IG: [
        "Debe ụmụaka na anụmanụ n'ebe dị anya.",
        "Chere ụbọchị 7–14 tupu iwe tomato.",
      ],
      HA: [
        "Nisanta yara da dabbobi daga gonar da aka fesa.",
        "Jira kwana 7–14 kafin tsinkar tumatir.",
      ],
    },
    estimated_cost_ngn: {
      EN: "₦9,000 – ₦16,000 per hectare (estimate, prices vary by market)",
      YO: "₦9,000 – ₦16,000 fún hẹ́kítà kan (estimate, prices vary by market)",
      IG: "₦9,000 – ₦16,000 maka otu hecta (estimate, prices vary by market)",
      HA: "₦9,000 – ₦16,000 ga kowane hectare (estimate, prices vary by market)",
    },
    where_to_buy: WHERE_DEFAULT,
    prevention_tips: {
      EN: [
        "Mulch beds to prevent soil splash.",
        "Stake tomatoes for good air flow.",
      ],
      YO: [
        "Bo ilẹ̀ pẹ̀lú koríko.",
        "So tòmátì ró kí afẹ́fẹ́ lè wọ̀.",
      ],
      IG: [
        "Kpuchie ala ka mmiri ghara ịfesa.",
        "Kwado tomato elu ka ikuku na-efe.",
      ],
      HA: [
        "Rufe ƙasa da ciyawa.",
        "Daure tumatir don iska ta shiga.",
      ],
    },
    recommended_rate_value: 2.5,
    recommended_rate_unit: "g/L",
    recommended_grams_per_plant: 0,
    recommended_kg_per_ha: 1.75,
    recommended_spray_volume_l_per_ha: 250,
    recommended_dial_setting: 5,
  },

  // 6. PEPPER — MAGNESIUM DEFICIENCY (Foliar Spray)
  {
    id: "pepper-magnesium",
    crop: "Pepper",
    problem_type: "nutrient deficiency",
    application_mode: "spray",
    problem_name: {
      EN: "Magnesium (Mg) Deficiency",
      YO: "Àìtó Èròjà Magnesium (Mg) nínú Ata",
      IG: "Ụkọ Magnesium (Mg) n'Ose",
      HA: "Karancin Sinadarin Magnesium (Mg) a Barkono",
    },
    growth_stage: {
      EN: "Flowering & Fruit Set",
      YO: "Ìgbà Ìtànná àti Èso",
      IG: "Ọkwa Ifuru na Mkpụrụ",
      HA: "Matakin Fure da Yaya",
    },
    visible_symptoms: {
      EN: [
        "Yellowing between veins on older lower leaves while veins stay green.",
        "Edges of older leaves curl upward.",
      ],
      YO: [
        "Ewé ìsàlẹ̀ ń pọ́n láàárín iṣan ewé nígbà tí iṣan ṣì jẹ́ ewéko.",
        "Etí ewé ń ká sókè.",
      ],
      IG: [
        "Akwụkwọ dị n'okpuru na-acha odo odo n'etiti akwara mgbe akwara ka dị ndụ.",
        "Ọnụ akwụkwọ na-apịachi elu.",
      ],
      HA: [
        "Yelowa tsakanin jijiyoyin tsofaffin ganye yayin da jijiyoyin ke zama kore.",
        "Gefen ganye yana lanƙwashewa sama.",
      ],
    },
    likely_cause: {
      EN: "Low soil magnesium in sandy or acidic plots.",
      YO: "Àìtó Magnesium nínú ilẹ̀ oníyanrìn.",
      IG: "Enweghị Magnesium n'ala aja.",
      HA: "Karancin Magnesium a ƙasar yashi.",
    },
    active_ingredient_and_brands: {
      EN: "Epsom salt (Magnesium sulphate) (e.g. agro-grade MgSO4, YaraVita Magphos) or Dolomite lime.",
      YO: "Epsom salt (Magnesium sulphate) (e.g. agro-grade MgSO4, YaraVita Magphos) tàbí Dolomite.",
      IG: "Epsom salt (Magnesium sulphate) (e.g. agro-grade MgSO4, YaraVita Magphos) ma ọ bụ Dolomite.",
      HA: "Epsom salt (Magnesium sulphate) (e.g. agro-grade MgSO4, YaraVita Magphos) ko Dolomite.",
    },
    nafdac_note: NAFDAC_DEFAULT,
    organic_or_cheaper_alternative: {
      EN: "Composted poultry manure mixed with hardwood ash around the base.",
      YO: "Ìgbẹ́ adìyẹ tó ti jẹrà pẹ̀lú eérú igi yí ìdí ata ká.",
      IG: "Nsị ọkụkọ rere ere na ntụ osisi gburugburu osisi ose.",
      HA: "Takin kaji da ya ruɓe haɗe da toka a gindin barkono.",
    },
    treatment_steps: {
      EN: [
        "Dissolve 150 g Epsom salt in a 15 L knapsack.",
        "Spray the underside and top of leaves early morning.",
        "Repeat once after 10 days.",
      ],
      YO: [
        "Da 150 g Epsom salt sínú àpò 15 L.",
        "Fọ́n abẹ́ àti òkè ewé ní àárọ̀.",
        "Tún ṣe lẹ́yìn ọjọ́ mẹ́wàá.",
      ],
      IG: [
        "Gbaze 150 g Epsom salt n'ime tankị 15 L.",
        "Fesa n'okpuru na n'elu akwụkwọ n'ụtụtụ.",
        "Kwugharia mgbe ụbọchị iri gachara.",
      ],
      HA: [
        "Narke 150 g Epsom salt a tankin lita 15.",
        "Fesa a ƙarƙashin da saman ganye da safe.",
        "Maimaita bayan kwana goma.",
      ],
    },
    product_and_dose_range: {
      EN: "Epsom salt: 10 g/L foliar (150 g per 15 L knapsack; 2.0 kg/ha).",
      YO: "Epsom salt: 10 g/L (150 g fún àpò 15 L; 2.0 kg/ha).",
      IG: "Epsom salt: 10 g/L (150 g maka tankị 15 L; 2.0 kg/ha).",
      HA: "Epsom salt: 10 g/L (150 g ga tankin lita 15; 2.0 kg/ha).",
    },
    dose_per_plant: {
      EN: "25 mL foliar spray per pepper plant (or 15 g soil drench)",
      YO: "25 mL fífọ́n ewé fún igi ata kan (tàbí 15 g sínú ilẹ̀)",
      IG: "25 mL ịfesa maka otu osisi ose (ma ọ bụ 15 g n'ala)",
      HA: "25 mL feshi ga kowane tsiron barkono (ko 15 g a ƙasa)",
    },
    dose_per_15l_knapsack: {
      EN: "150 g Epsom salt in a 15-litre knapsack",
      YO: "150 g Epsom salt nínú àpò 15-lítà",
      IG: "150 g Epsom salt n'ime tankị 15-lita",
      HA: "150 g Epsom salt a tankin lita 15",
    },
    dose_per_hectare: {
      EN: "2.0 kg/ha foliar Epsom salt in 200 L water",
      YO: "2.0 kg/ha nínú 200 L omi",
      IG: "2.0 kg/ha n'ime 200 L mmiri",
      HA: "2.0 kg/ha a lita 200 na ruwa",
    },
    farmer_measure_guide: {
      EN: "150 g = 1 level milk tin per 15 L knapsack. Use a proper measure for chemicals.",
      YO: "150 g = agolo mílìkì kan fún àpò 15 L. Lo ìwọ̀n gidi fún kẹ́míkà.",
      IG: "150 g = otu mkpọ mmiri ara ehi maka tankị 15 L. Jiri ngwa ntụle kwesịrị ekwesị.",
      HA: "150 g = gwangwanin madara 1 ga tankin lita 15. Yi amfani da madaidaicin ma'auni.",
    },
    application_method: {
      EN: "Foliar spray (or 15 g/plant root drench)",
      YO: "Fífọ́n sórí ewé",
      IG: "Ịfesa n'akwụkwọ",
      HA: "Feshi akan ganye",
    },
    application_timing: {
      EN: "Flowering and early fruit set, early morning.",
      YO: "Ìgbà ìtànná àti èso ní àárọ̀.",
      IG: "Mgbe ifuru na mkpụrụ n'ụtụtụ.",
      HA: "Lokacin fure da yaya da safe.",
    },
    pre_harvest_interval: {
      EN: "1–3 days (wash peppers before eating).",
      YO: "Ọjọ́ 1–3 (fọ ata kí o tó jẹ ẹ́).",
      IG: "Ụbọchị 1–3 (saa ose tupu eri ya).",
      HA: "Kwana 1–3 (wanke barkono kafin ci).",
    },
    protective_gear: {
      EN: "Gloves, nose mask, goggles, and long sleeves.",
      YO: "Ìbọ̀wọ́, ìbòjú imú, dígí ojú, àti aṣọ apá gígùn.",
      IG: "Uwe aka, mkpuchi imi, ugegbe anya, na uwe ogologo aka.",
      HA: "Safar hannu, abin rufe hanci, tabarau, da doguwar riga.",
    },
    safety_warnings: {
      EN: [
        "Do NOT let dry fertilizer touch pepper stems or wet leaves.",
        "Keep children and animals away.",
      ],
      YO: [
        "Má jẹ́ kí ajílẹ̀ kan igi tàbí ewé ata.",
        "Pa ọmọdé àti ẹranko mọ́ jìnnà.",
      ],
      IG: [
        "Ekwela ka nri ala metụ ogwe ma ọ bụ akwụkwọ ose.",
        "Debe ụmụaka na anụmanụ n'ebe dị anya.",
      ],
      HA: [
        "Kada a bari taki ya taɓa kara ko ganyen barkono.",
        "Nisanta yara da dabbobi.",
      ],
    },
    estimated_cost_ngn: {
      EN: "₦4,000 – ₦9,000 per hectare (estimate, prices vary by market)",
      YO: "₦4,000 – ₦9,000 fún hẹ́kítà kan (estimate, prices vary by market)",
      IG: "₦4,000 – ₦9,000 maka otu hecta (estimate, prices vary by market)",
      HA: "₦4,000 – ₦9,000 ga kowane hectare (estimate, prices vary by market)",
    },
    where_to_buy: WHERE_DEFAULT,
    prevention_tips: {
      EN: [
        "Apply dolomite lime on acidic soil before transplanting.",
      ],
      YO: [
        "Lo Dolomite kí o tó gbin ata.",
      ],
      IG: [
        "Tinye Dolomite tupu ịkụghachi ose.",
      ],
      HA: [
        "Sanya Dolomite kafin dashen barkono.",
      ],
    },
    recommended_rate_value: 10,
    recommended_rate_unit: "g/L",
    recommended_grams_per_plant: 15,
    recommended_kg_per_ha: 2,
    recommended_spray_volume_l_per_ha: 200,
    recommended_dial_setting: 5,
  },

  // 7. YAM — PHOSPHORUS DEFICIENCY (Soil Fertilizer)
  {
    id: "yam-phosphorus",
    crop: "Yam",
    problem_type: "nutrient deficiency",
    application_mode: "fertilizer",
    problem_name: {
      EN: "Phosphorus (P) Deficiency",
      YO: "Àìtó Èròjà Phosphorus (P) nínú Iṣu",
      IG: "Ụkọ Phosphorus (P) na Ji",
      HA: "Karancin Sinadarin Phosphorus (P) a Doya",
    },
    growth_stage: {
      EN: "Early Vine & Root Establishment (4–8 Weeks)",
      YO: "Ìgbà Ìtàkùn Tuntun (Ọ̀sẹ̀ 4–8)",
      IG: "Ọkwa Utọ Udo Mbụ (Izu 4–8)",
      HA: "Matakin Fara Yadi da Saiwa (Mako 4–8)",
    },
    visible_symptoms: {
      EN: [
        "Purplish or reddish tint on older leaf edges and stems.",
        "Slow vine growth and weak roots.",
      ],
      YO: [
        "Àwọ̀ àlùkò tàbí pupa lórí ewé ìsàlẹ̀ àti ìtàkùn.",
        "Ìtàkùn iṣu kò dàgbà kíákíá.",
      ],
      IG: [
        "Agba uhie-odo n'akwụkwọ dị n'okpuru na n'udo ji.",
        "Udo ji na-eto nwayọ.",
      ],
      HA: [
        "Kalar shunayya ko ja a gefen tsofaffin ganye da yadi.",
        "Yadin doya yana girma a hankali.",
      ],
    },
    likely_cause: {
      EN: "Low soil phosphorus or phosphorus locked in acidic soil.",
      YO: "Àìtó Phosphorus nínú ilẹ̀.",
      IG: "Enweghị Phosphorus zuru ezu n'ala.",
      HA: "Karancin Phosphorus a ƙasa.",
    },
    active_ingredient_and_brands: {
      EN: "SSP (Single Super Phosphate, 18% P2O5) or NPK 15-15-15 (e.g. Golden Fertilizer, Indorama NPK, OCP NPK).",
      YO: "SSP (Single Super Phosphate) tàbí NPK 15-15-15 (e.g. Golden Fertilizer, Indorama NPK).",
      IG: "SSP (Single Super Phosphate) ma ọ bụ NPK 15-15-15 (e.g. Golden Fertilizer, Indorama NPK).",
      HA: "SSP (Single Super Phosphate) ko NPK 15-15-15 (e.g. Golden Fertilizer, Indorama NPK).",
    },
    nafdac_note: NAFDAC_DEFAULT,
    organic_or_cheaper_alternative: {
      EN: "Composted poultry manure or bone-meal / wood ash worked into yam mounds.",
      YO: "Ìgbẹ́ adìyẹ tó ti jẹrà tàbí eérú igi sínú ebè iṣu.",
      IG: "Nsị ọkụkọ rere ere ma ọ bụ ntụ osisi n'ime okwute ji.",
      HA: "Takin kaji da ya ruɓe ko toka a cikin kunyar doya.",
    },
    treatment_steps: {
      EN: [
        "Make a shallow ring 10 cm from the yam vine on the mound.",
        "Place 15–20 g SSP (or 25 g NPK 15-15-15) into the ring.",
        "Cover with moist soil immediately.",
      ],
      YO: [
        "Walẹ̀ díẹ̀ yí ìdí ìtàkùn iṣu ká ní 10 cm.",
        "Fi 15–20 g SSP tàbí 25 g NPK 15-15-15 sí i.",
        "Bo ó mọ́lẹ̀ pẹ̀lú ilẹ̀ tútù.",
      ],
      IG: [
        "Gwuo obere olulu gburugburu udo ji dị 10 cm.",
        "Tinye 15–20 g SSP ma ọ bụ 25 g NPK 15-15-15.",
        "Jiri ala mmiri kpuchie ya ozugbo.",
      ],
      HA: [
        "Haƙa ƙaramin rami kewaye da yadin doya nisan cm 10.",
        "Sanya 15–20 g SSP ko 25 g NPK 15-15-15.",
        "Rufe da ƙasa mai danshi nan take.",
      ],
    },
    product_and_dose_range: {
      EN: "SSP: 15–20 g/mound (150–200 kg/ha) or NPK 15-15-15: 25 g/mound (250 kg/ha).",
      YO: "SSP: 15–20 g/ebè (150–200 kg/ha) tàbí NPK 15-15-15: 25 g/ebè.",
      IG: "SSP: 15–20 g/okwute (150–200 kg/ha) ma ọ bụ NPK 15-15-15: 25 g/okwute.",
      HA: "SSP: 15–20 g/kunya (150–200 kg/ha) ko NPK 15-15-15: 25 g/kunya.",
    },
    dose_per_plant: {
      EN: "15–20 g SSP (3–4 bottle caps) or 25 g NPK 15-15-15 per yam mound",
      YO: "15–20 g SSP (ìdérí ìgò 3–4) fún ebè iṣu kan",
      IG: "15–20 g SSP (okpu karama 3–4) maka otu okwute ji",
      HA: "15–20 g SSP (murfin kwalba 3–4) ga kowane tushen doya",
    },
    dose_per_15l_knapsack: {
      EN: "Soil-applied granular fertilizer (no knapsack spray)",
      YO: "Ajílẹ̀ ilẹ̀ ni",
      IG: "Nri ala ka ọ bụ",
      HA: "Takin ƙasa ne",
    },
    dose_per_hectare: {
      EN: "150–200 kg/ha SSP (3–4 bags of 50 kg) or 250 kg/ha NPK 15-15-15",
      YO: "150–200 kg/ha SSP (àpò 50 kg mẹ́ta sí mẹ́rin)",
      IG: "150–200 kg/ha SSP (akpa 50 kg atọ ruo anọ)",
      HA: "150–200 kg/ha SSP (buhu 3–4 na kilo 50)",
    },
    farmer_measure_guide: {
      EN: "3–4 bottle caps SSP per yam mound. 1 milk tin (155 g) treats about 8 mounds.",
      YO: "Ìdérí ìgò 3–4 SSP fún ebè kan. Agolo mílìkì kan tó fún ebè 8.",
      IG: "Okpu karama 3–4 SSP maka otu okwute. Otu mkpọ mmiri ara ehi maka okwute 8.",
      HA: "Murfin kwalba 3–4 SSP ga kowace kunya. Gwangwanin madara 1 na kunya 8.",
    },
    application_method: {
      EN: "Ring application 10 cm around vine base",
      YO: "Ring application ní 10 cm yí ìdí ìtàkùn ká",
      IG: "Ring application dị 10 cm gburugburu udo ji",
      HA: "Ring application nisan cm 10 kewaye da tushe",
    },
    application_timing: {
      EN: "4–8 weeks after yam emergence.",
      YO: "Ọ̀sẹ̀ 4–8 lẹ́yìn tí iṣu hù.",
      IG: "Izu 4–8 mgbe ji pụtachara.",
      HA: "Mako 4–8 bayan tsirar doya.",
    },
    pre_harvest_interval: {
      EN: "N/A for soil fertilizer.",
      YO: "Kò sí fún ajílẹ̀ ilẹ̀.",
      IG: "Ọ dịghị maka nri ala.",
      HA: "Babu ga takin ƙasa.",
    },
    protective_gear: {
      EN: "Work gloves and farm boots.",
      YO: "Ìbọ̀wọ́ àti bàtà oko.",
      IG: "Uwe aka na akpụkpọ ụkwụ.",
      HA: "Safar hannu da takalmin gona.",
    },
    safety_warnings: {
      EN: [
        "Do NOT let SSP or NPK touch yam vines or leaves.",
        "Keep children and animals away from fertilizer bags.",
      ],
      YO: [
        "Má jẹ́ kí SSP tàbí NPK kan ìtàkùn tàbí ewé iṣu.",
        "Pa ọmọdé àti ẹranko mọ́ jìnnà.",
      ],
      IG: [
        "Ekwela ka SSP ma ọ bụ NPK metụ udo ma ọ bụ akwụkwọ ji.",
        "Debe ụmụaka na anụmanụ n'ebe dị anya.",
      ],
      HA: [
        "Kada a bari SSP ko NPK ya taɓa yadi ko ganyen doya.",
        "Nisanta yara da dabbobi.",
      ],
    },
    estimated_cost_ngn: {
      EN: "₦95,000 – ₦145,000 per hectare (estimate, prices vary by market)",
      YO: "₦95,000 – ₦145,000 fún hẹ́kítà kan (estimate, prices vary by market)",
      IG: "₦95,000 – ₦145,000 maka otu hecta (estimate, prices vary by market)",
      HA: "₦95,000 – ₦145,000 ga kowane hectare (estimate, prices vary by market)",
    },
    where_to_buy: WHERE_DEFAULT,
    prevention_tips: {
      EN: [
        "Incorporate organic compost when making yam mounds.",
      ],
      YO: [
        "Fi compost sínú ebè nígbà tí o bá ń kọ ebè iṣu.",
      ],
      IG: [
        "Tinye compost mgbe ị na-akpụ okwute ji.",
      ],
      HA: [
        "Sanya takin gargajiya yayin yin kunyar doya.",
      ],
    },
    recommended_rate_value: 0,
    recommended_rate_unit: "kg/ha",
    recommended_grams_per_plant: 18,
    recommended_kg_per_ha: 180,
    recommended_spray_volume_l_per_ha: 200,
    recommended_dial_setting: 1,
  },

  // 8. YAM — DISEASE (Anthracnose)
  {
    id: "yam-anthracnose",
    crop: "Yam",
    problem_type: "disease",
    application_mode: "spray",
    problem_name: {
      EN: "Yam Anthracnose (Colletotrichum)",
      YO: "Àrùn Anthracnose Iṣu",
      IG: "Ọrịa Anthracnose nke Ji",
      HA: "Cutar Anthracnose ta Doya",
    },
    growth_stage: {
      EN: "Vine Elongation & Tuber Bulking",
      YO: "Ìgbà Ìtàkùn àti Ìṣu",
      IG: "Ọkwa Udo na Mkpọrọgwụ Ji",
      HA: "Matakin Yadi da Girman Doya",
    },
    visible_symptoms: {
      EN: [
        "Black blotches along leaf veins and yam stems.",
        "Vines look scorched after heavy rain.",
      ],
      YO: [
        "Àbàwọ́n dúdú lórí iṣan ewé àti ìtàkùn iṣu.",
        "Ewé iṣu dà bí èyí tí iná jó.",
      ],
      IG: [
        "Ntụpọ ojii n'akwara akwụkwọ na n'udo ji.",
        "Akwụkwọ ji dị ka ihe ọkụ gbara.",
      ],
      HA: [
        "Baƙaƙen tabo akan jijiyoyin ganye da rassa.",
        "Ganyen suna kama da wuta ta ƙone su.",
      ],
    },
    likely_cause: {
      EN: "Fungal spores spread by rain splash.",
      YO: "Fọ́ngọ̀sì tó ń tàn pẹ̀lú òjò.",
      IG: "Nje fungus nke mmiri ozuzo na-ebufe.",
      HA: "Kwayar fungus da ke yaɗuwa ta ruwan sama.",
    },
    active_ingredient_and_brands: {
      EN: "Mancozeb 80% WP (e.g. Dithane M-45, Z-Force) or Copper Hydroxide (e.g. Kocide, Champ DP).",
      YO: "Mancozeb 80% WP (e.g. Dithane M-45, Z-Force) tàbí Copper Hydroxide (e.g. Kocide).",
      IG: "Mancozeb 80% WP (e.g. Dithane M-45, Z-Force) ma ọ bụ Copper Hydroxide (e.g. Kocide).",
      HA: "Mancozeb 80% WP (e.g. Dithane M-45, Z-Force) ko Copper Hydroxide (e.g. Kocide).",
    },
    nafdac_note: NAFDAC_DEFAULT,
    organic_or_cheaper_alternative: {
      EN: "Cut dead vine tips and dust mounds with wood ash and neem extract.",
      YO: "Ge orí ìtàkùn tó gbẹ kúrò kí o sì fọ́n eérú + omi Dóngóyárò.",
      IG: "Bepụ isi udo kpọrọ nkụ ma tinye ntụ osisi + Neem.",
      HA: "Yanke busassun rassan doya sannan a sanya toka + dogon yaro.",
    },
    treatment_steps: {
      EN: [
        "Cut off dead blackened vine tips.",
        "Mix 35–40 g Mancozeb 80% WP in a 15 L knapsack.",
        "Spray yam leaves evenly.",
      ],
      YO: [
        "Ge àwọn orí ìtàkùn tó dúdú kúrò.",
        "Dà 35–40 g Mancozeb sínú àpò 15 L.",
        "Fọ́n sórí ewé iṣu déédéé.",
      ],
      IG: [
        "Bepụ isi udo ji ojii nwụrụ anwụ.",
        "Gwakọta 35–40 g Mancozeb n'ime tankị 15 L.",
        "Fesa n'akwụkwọ ji.",
      ],
      HA: [
        "Yanke matattun rassan doya.",
        "Haɗa 35–40 g Mancozeb a tankin lita 15.",
        "Fesa akan ganyen doya.",
      ],
    },
    product_and_dose_range: {
      EN: "Mancozeb 80% WP: 2.5 g/L (35–40 g per 15 L knapsack; 1.5–2.0 kg/ha).",
      YO: "Mancozeb 80% WP: 2.5 g/L (35–40 g fún àpò 15 L; 1.5–2.0 kg/ha).",
      IG: "Mancozeb 80% WP: 2.5 g/L (35–40 g maka tankị 15 L; 1.5–2.0 kg/ha).",
      HA: "Mancozeb 80% WP: 2.5 g/L (35–40 g ga tankin lita 15; 1.5–2.0 kg/ha).",
    },
    dose_per_plant: {
      EN: "30–40 mL spray solution per yam mound",
      YO: "30–40 mL omi oògùn fún ebè iṣu kan",
      IG: "30–40 mL mmiri ọgwụ maka otu okwute ji",
      HA: "30–40 mL ga kowane tushen doya",
    },
    dose_per_15l_knapsack: {
      EN: "35–40 g Mancozeb 80% WP in a 15-litre knapsack",
      YO: "35–40 g Mancozeb 80% WP nínú àpò 15-lítà",
      IG: "35–40 g Mancozeb 80% WP n'ime tankị 15-lita",
      HA: "35–40 g Mancozeb 80% WP a tankin lita 15",
    },
    dose_per_hectare: {
      EN: "1.5–2.0 kg/ha Mancozeb in 250 L water",
      YO: "1.5–2.0 kg/ha Mancozeb nínú 250 L omi",
      IG: "1.5–2.0 kg/ha Mancozeb n'ime 250 L mmiri",
      HA: "1.5–2.0 kg/ha Mancozeb a lita 250 na ruwa",
    },
    farmer_measure_guide: {
      EN: "35–40 g = 7 to 8 level bottle caps per 15 L knapsack. Use a proper measure for chemicals.",
      YO: "35–40 g = ìdérí ìgò 7 sí 8 fún àpò 15 L. Lo ìwọ̀n gidi fún kẹ́míkà.",
      IG: "35–40 g = okpu karama 7 ruo 8 maka tankị 15 L.",
      HA: "35–40 g = murfin kwalba 7 zuwa 8 ga tankin lita 15.",
    },
    application_method: {
      EN: "Foliar vine spray",
      YO: "Fífọ́n sórí ìtàkùn iṣu",
      IG: "Ịfesa n'udo ji",
      HA: "Feshi akan yadin doya",
    },
    application_timing: {
      EN: "Every 10–14 days during heavy rains.",
      YO: "Ní ọjọ́ 10–14 lásìkò òjò.",
      IG: "Kwa ụbọchị 10–14 n'oge udu mmiri.",
      HA: "Duk kwana 10–14 lokacin damina.",
    },
    pre_harvest_interval: {
      EN: "14–21 days before tuber harvest.",
      YO: "Ọjọ́ 14–21 kí o tó wà iṣu.",
      IG: "Ụbọchị 14–21 tupu egwuo ji.",
      HA: "Kwana 14–21 kafin haƙo doya.",
    },
    protective_gear: {
      EN: "Gloves, nose mask, goggles, long sleeves, and boots.",
      YO: "Ìbọ̀wọ́, ìbòjú imú, dígí ojú, aṣọ apá gígùn, àti bàtà oko.",
      IG: "Uwe aka, mkpuchi imi, ugegbe anya, na akpụkpọ ụkwụ.",
      HA: "Safar hannu, abin rufe hanci, tabarau, doguwar riga, da takalmin gona.",
    },
    safety_warnings: {
      EN: [
        "Keep children and animals away from sprayed yam plots.",
      ],
      YO: [
        "Pa ọmọdé àti ẹranko mọ́ jìnnà sí oko iṣu.",
      ],
      IG: [
        "Debe ụmụaka na anụmanụ n'ebe dị anya n'ubi ji.",
      ],
      HA: [
        "Nisanta yara da dabbobi daga gonar doya.",
      ],
    },
    estimated_cost_ngn: {
      EN: "₦9,000 – ₦16,000 per hectare (estimate, prices vary by market)",
      YO: "₦9,000 – ₦16,000 fún hẹ́kítà kan (estimate, prices vary by market)",
      IG: "₦9,000 – ₦16,000 maka otu hecta (estimate, prices vary by market)",
      HA: "₦9,000 – ₦16,000 ga kowane hectare (estimate, prices vary by market)",
    },
    where_to_buy: WHERE_DEFAULT,
    prevention_tips: {
      EN: [
        "Stake vines high off wet soil.",
        "Rotate yam plots every 2 to 3 years.",
      ],
      YO: [
        "So ìtàkùn ró dáadáa.",
        "Yí ilẹ̀ padà lẹ́yìn ọdún méjì.",
      ],
      IG: [
        "Kwado udo ji elu.",
        "Gbanwee ala mgbe afọ abụọ gachara.",
      ],
      HA: [
        "Daure yadi da itace.",
        "Sauya gona bayan shekara biyu.",
      ],
    },
    recommended_rate_value: 2.5,
    recommended_rate_unit: "g/L",
    recommended_grams_per_plant: 0,
    recommended_kg_per_ha: 1.75,
    recommended_spray_volume_l_per_ha: 250,
    recommended_dial_setting: 4,
  },

  // 9. RICE — ZINC DEFICIENCY (Foliar Spray)
  {
    id: "rice-zinc",
    crop: "Rice",
    problem_type: "nutrient deficiency",
    application_mode: "spray",
    problem_name: {
      EN: "Zinc (Zn) Deficiency (Khaira Disease)",
      YO: "Àìtó Èròjà Zinc (Zn) nínú Ìrẹsì",
      IG: "Ụkọ Zinc (Zn) n'Osikapa",
      HA: "Karancin Sinadarin Zinc (Zn) a Shinkafa",
    },
    growth_stage: {
      EN: "Tillering (2–4 Weeks After Transplanting)",
      YO: "Ìgbà Ìrúwe (Ọ̀sẹ̀ 2–4)",
      IG: "Ọkwa Mgbasa (Izu 2–4)",
      HA: "Matakin Rarraba Tushe (Mako 2–4)",
    },
    visible_symptoms: {
      EN: [
        "Rusty brown spots on lower leaves.",
        "White or pale base on midribs and stunted tillers.",
      ],
      YO: [
        "Àbàwọ́n pupa bí ìpẹtà lórí ewé ìsàlẹ̀.",
        "Ìrẹsì kò rún dáadáa.",
      ],
      IG: [
        "Ntụpọ nchara n'akwụkwọ dị n'okpuru.",
        "Osikapa anaghị eto nke ọma.",
      ],
      HA: [
        "Tabo masu kalar tsatsa a ganyen ƙasa.",
        "Shinkafar ba ta girma sosai ba.",
      ],
    },
    likely_cause: {
      EN: "Standing paddy water locking up soil zinc.",
      YO: "Omi pípẹ́ lórí ilẹ̀ tí kò jẹ́ kí ìrẹsì rí Zinc.",
      IG: "Mmiri kwụrụ otu ebe na-egbochi osikapa inweta Zinc.",
      HA: "Kwanciyar ruwa da ke hana shinkafa shan Zinc.",
    },
    active_ingredient_and_brands: {
      EN: "Zinc sulphate heptahydrate (ZnSO4) or Chelated Zinc (e.g. Agro-Zinc, YaraVita Zintrac).",
      YO: "Zinc sulphate (ZnSO4) tàbí Chelated Zinc (e.g. Agro-Zinc, YaraVita Zintrac).",
      IG: "Zinc sulphate (ZnSO4) ma ọ bụ Chelated Zinc (e.g. Agro-Zinc, YaraVita Zintrac).",
      HA: "Zinc sulphate (ZnSO4) ko Chelated Zinc (e.g. Agro-Zinc, YaraVita Zintrac).",
    },
    nafdac_note: NAFDAC_DEFAULT,
    organic_or_cheaper_alternative: {
      EN: "Drain stagnant water for 2–3 days and apply poultry manure or rice-straw ash.",
      YO: "Fa omi dúdú kúrò fún ọjọ́ 2–3 kí o sì fi ìgbẹ́ adìyẹ sí i.",
      IG: "Kwapụ mmiri kwụrụ otu ebe ụbọchị 2–3 ma tinye nri ọkụkọ.",
      HA: "Zubar da ruwa na kwana 2–3 sannan a sanya takin kaji.",
    },
    treatment_steps: {
      EN: [
        "Drain standing water for 2–3 days if possible.",
        "Mix 75 g Zinc sulphate in a 15 L knapsack.",
        "Spray evenly across rice foliage.",
      ],
      YO: [
        "Fa omi pípẹ́ kúrò fún ọjọ́ 2–3 tí ó bá ṣeéṣe.",
        "Dà 75 g Zinc sulphate sínú àpò 15 L.",
        "Fọ́n sórí ewé ìrẹsì déédéé.",
      ],
      IG: [
        "Kwapụ mmiri kwụrụ otu ebe ụbọchị 2–3.",
        "Gwakọta 75 g Zinc sulphate n'ime tankị 15 L.",
        "Fesa n'akwụkwọ osikapa.",
      ],
      HA: [
        "Zubar da ruwa na kwana 2–3 idan zai yiwu.",
        "Haɗa 75 g Zinc sulphate a tankin lita 15.",
        "Fesa akan ganyen shinkafa.",
      ],
    },
    product_and_dose_range: {
      EN: "Zinc sulphate: 5 g/L foliar (75 g per 15 L knapsack; 1.0 kg/ha).",
      YO: "Zinc sulphate: 5 g/L (75 g fún àpò 15 L; 1.0 kg/ha).",
      IG: "Zinc sulphate: 5 g/L (75 g maka tankị 15 L; 1.0 kg/ha).",
      HA: "Zinc sulphate: 5 g/L (75 g ga tankin lita 15; 1.0 kg/ha).",
    },
    dose_per_plant: {
      EN: "10 mL foliar mist per rice hill (or 1–2 g pinch soil-applied)",
      YO: "10 mL fífọ́n fún ìdì ìrẹsì kan",
      IG: "10 mL ịfesa maka otu ụyọkọ osikapa",
      HA: "10 mL feshi ga kowane tudun shinkafa",
    },
    dose_per_15l_knapsack: {
      EN: "75 g Zinc sulphate in a 15-litre knapsack",
      YO: "75 g Zinc sulphate nínú àpò 15-lítà",
      IG: "75 g Zinc sulphate n'ime tankị 15-lita",
      HA: "75 g Zinc sulphate a tankin lita 15",
    },
    dose_per_hectare: {
      EN: "1.0 kg/ha foliar ZnSO4 in 200 L water",
      YO: "1.0 kg/ha nínú 200 L omi",
      IG: "1.0 kg/ha n'ime 200 L mmiri",
      HA: "1.0 kg/ha a lita 200 na ruwa",
    },
    farmer_measure_guide: {
      EN: "75 g = ½ milk tin per 15 L knapsack. Use a proper measure for chemicals.",
      YO: "75 g = ìdajì agolo mílìkì fún àpò 15 L. Lo ìwọ̀n gidi fún kẹ́míkà.",
      IG: "75 g = ọkara mkpọ mmiri ara ehi maka tankị 15 L.",
      HA: "75 g = rabin gwangwanin madara ga tankin lita 15.",
    },
    application_method: {
      EN: "Foliar spray (or broadcast on drained paddy)",
      YO: "Fífọ́n sórí ewé ìrẹsì",
      IG: "Ịfesa n'akwụkwọ osikapa",
      HA: "Feshi akan ganyen shinkafa",
    },
    application_timing: {
      EN: "2–4 weeks after transplanting, early morning.",
      YO: "Ọ̀sẹ̀ 2–4 lẹ́yìn ìtún-gbìn ní àárọ̀.",
      IG: "Izu 2–4 mgbe akụgharịrị osikapa n'ụtụtụ.",
      HA: "Mako 2–4 bayan dashe da safe.",
    },
    pre_harvest_interval: {
      EN: "21 days before rice harvest.",
      YO: "Ọjọ́ 21 kí o tó kórè ìrẹsì.",
      IG: "Ụbọchị 21 tupu iwe osikapa.",
      HA: "Kwana 21 kafin girbin shinkafa.",
    },
    protective_gear: {
      EN: "Gloves, nose mask, goggles, long sleeves, and boots.",
      YO: "Ìbọ̀wọ́, ìbòjú imú, dígí ojú, aṣọ apá gígùn, àti bàtà oko.",
      IG: "Uwe aka, mkpuchi imi, ugegbe anya, na akpụkpọ ụkwụ.",
      HA: "Safar hannu, abin rufe hanci, tabarau, doguwar riga, da takalmin gona.",
    },
    safety_warnings: {
      EN: [
        "Do not leave dry fertilizer sitting on wet rice leaves.",
        "Keep children and animals away.",
      ],
      YO: [
        "Má jẹ́ kí ajílẹ̀ jó ewé ìrẹsì.",
        "Pa ọmọdé àti ẹranko mọ́ jìnnà.",
      ],
      IG: [
        "Ekwela ka nri ala kpọọ akwụkwọ osikapa ọkụ.",
        "Debe ụmụaka na anụmanụ n'ebe dị anya.",
      ],
      HA: [
        "Kada a bari taki ya ƙona ganyen shinkafa.",
        "Nisanta yara da dabbobi.",
      ],
    },
    estimated_cost_ngn: {
      EN: "₦5,500 – ₦11,000 per hectare (estimate, prices vary by market)",
      YO: "₦5,500 – ₦11,000 fún hẹ́kítà kan (estimate, prices vary by market)",
      IG: "₦5,500 – ₦11,000 maka otu hecta (estimate, prices vary by market)",
      HA: "₦5,500 – ₦11,000 ga kowane hectare (estimate, prices vary by market)",
    },
    where_to_buy: WHERE_DEFAULT,
    prevention_tips: {
      EN: [
        "Dip seedling roots in 2% Zinc Oxide before transplanting.",
      ],
      YO: [
        "Rẹ gbòǹgbò ìrẹsì sínú Zinc Oxide 2% kí o tó gbìn.",
      ],
      IG: [
        "Tinye mgbọrọgwụ osikapa n'ime Zinc Oxide 2% tupu ịkụghachi.",
      ],
      HA: [
        "Tsoma tushen shinkafa cikin Zinc Oxide 2% kafin dasawa.",
      ],
    },
    recommended_rate_value: 5,
    recommended_rate_unit: "g/L",
    recommended_grams_per_plant: 2,
    recommended_kg_per_ha: 1,
    recommended_spray_volume_l_per_ha: 200,
    recommended_dial_setting: 5,
  },

  // 10. COCOA — IRON & PHOSPHORUS DEFICIENCY (Foliar Spray)
  {
    id: "cocoa-iron-phosphorus",
    crop: "Cocoa",
    problem_type: "nutrient deficiency",
    application_mode: "spray",
    problem_name: {
      EN: "Iron (Fe) & Phosphorus (P) Deficiency",
      YO: "Àìtó Èròjà Iron (Fe) àti Phosphorus (P) nínú Kòkó",
      IG: "Ụkọ Iron (Fe) na Phosphorus (P) na Koko",
      HA: "Karancin Sinadarin Iron (Fe) da Phosphorus (P) a Koko",
    },
    growth_stage: {
      EN: "Flushing & Young Pod Formation",
      YO: "Ìgbà Ewé Tuntun àti Èso Kékeré",
      IG: "Ọkwa Akwụkwọ Ọhụrụ na Mkpụrụ Koko",
      HA: "Matakin Sabon Ganye da Yayan Koko",
    },
    visible_symptoms: {
      EN: [
        "Pale yellow young flush leaves with fine green veins (Iron).",
        "Dull older leaves with weak flowering and pod drop (Phosphorus).",
      ],
      YO: [
        "Ewé tuntun lókè ń pọ́n ṣùgbọ́n iṣan rẹ̀ ṣì jẹ́ ewéko (Iron).",
        "Ìtànná kò pọ̀, èso kékeré sì ń rẹ̀ sílẹ̀ (Phosphorus).",
      ],
      IG: [
        "Akwụkwọ ọhụrụ na-acha odo odo ma akwara ya ka dị akwụkwọ ndụ (Iron).",
        "Ifuru dị obere, mkpụrụ na-ada (Phosphorus).",
      ],
      HA: [
        "Sabbin ganye suna yin rawaya yayin da jijiyoyi ke kore (Iron).",
        "Fure ya ragu kuma ƙananan yaya suna faɗuwa (Phosphorus).",
      ],
    },
    likely_cause: {
      EN: "Low iron and phosphorus in weathered orchard soils.",
      YO: "Àìtó Iron àti Phosphorus nínú ilẹ̀ oko kòkó.",
      IG: "Enweghị Iron na Phosphorus zuru ezu n'ala koko.",
      HA: "Karancin Iron da Phosphorus a ƙasar gonar koko.",
    },
    active_ingredient_and_brands: {
      EN: "Chelated Iron (Fe-EDTA) + Foliar Micronutrient Feed (e.g. YaraVita Bortrac / Polyfeed, SuperGro) plus SSP / NPK 15-15-15 soil boost.",
      YO: "Chelated Iron (Fe-EDTA) + Oògùn Èròjà Ewé (e.g. YaraVita, Polyfeed) pẹ̀lú SSP / NPK 15-15-15.",
      IG: "Chelated Iron (Fe-EDTA) + Nri Akwụkwọ (e.g. YaraVita, Polyfeed) na SSP / NPK 15-15-15.",
      HA: "Chelated Iron (Fe-EDTA) + Takin Ganye (e.g. YaraVita, Polyfeed) tare da SSP / NPK 15-15-15.",
    },
    nafdac_note: NAFDAC_DEFAULT,
    organic_or_cheaper_alternative: {
      EN: "Composted cocoa-pod husk + poultry manure mulched around the tree drip line.",
      YO: "Èèpo kòkó tó ti jẹrà pẹ̀lú ìgbẹ́ adìyẹ yí ìdí igi kòkó ká.",
      IG: "Nkpochi koko rere ere na nsị ọkụkọ gburugburu osisi koko.",
      HA: "Ruɓaɓɓen bawon koko da takin kaji a kewaye da bishiyar koko.",
    },
    treatment_steps: {
      EN: [
        "Mix 30 g Chelated Iron / micronutrient powder in a 15 L knapsack.",
        "Spray young flush canopy early morning.",
        "Ring-apply 150 g SSP around mature tree drip line when soil is moist.",
      ],
      YO: [
        "Dà 30 g Chelated Iron sínú àpò 15 L.",
        "Fọ́n sórí ewé tuntun ní àárọ̀.",
        "Fi 150 g SSP yí ìdí igi kòkó ká nígbà tí ilẹ̀ bá tutù.",
      ],
      IG: [
        "Gwakọta 30 g Chelated Iron n'ime tankị 15 L.",
        "Fesa n'akwụkwọ ọhụrụ n'ụtụtụ.",
        "Tinye 150 g SSP gburugburu osisi koko mgbe ala dị mmiri.",
      ],
      HA: [
        "Haɗa 30 g Chelated Iron a tankin lita 15.",
        "Fesa akan sabbin ganye da safe.",
        "Sanya 150 g SSP zagaye da bishiyar koko a ƙasa mai danshi.",
      ],
    },
    product_and_dose_range: {
      EN: "Chelated Iron foliar: 2 g/L (30 g per 15 L knapsack; 0.6 kg/ha) + SSP 150 g/tree.",
      YO: "Chelated Iron: 2 g/L (30 g fún àpò 15 L) + SSP 150 g/igi.",
      IG: "Chelated Iron: 2 g/L (30 g maka tankị 15 L) + SSP 150 g/osisi.",
      HA: "Chelated Iron: 2 g/L (30 g ga tankin lita 15) + SSP 150 g/bishiya.",
    },
    dose_per_plant: {
      EN: "150–200 mL foliar mist + 150 g SSP (1 milk tin) around mature tree drip line",
      YO: "150–200 mL fífọ́n + 150 g SSP (agolo mílìkì 1) yí igi kòkó kan ká",
      IG: "150–200 mL ịfesa + 150 g SSP (otu mkpọ mmiri ara ehi) gburugburu otu osisi",
      HA: "150–200 mL feshi + 150 g SSP (gwangwanin madara 1) kewaye da bishiya",
    },
    dose_per_15l_knapsack: {
      EN: "30 g Chelated Iron / micronutrient blend in a 15-litre knapsack",
      YO: "30 g Chelated Iron nínú àpò 15-lítà",
      IG: "30 g Chelated Iron n'ime tankị 15-lita",
      HA: "30 g Chelated Iron a tankin lita 15",
    },
    dose_per_hectare: {
      EN: "0.6 kg/ha Chelated Iron foliar (in 300 L water) + 150 kg/ha SSP",
      YO: "0.6 kg/ha Chelated Iron (nínú 300 L omi) + 150 kg/ha SSP",
      IG: "0.6 kg/ha Chelated Iron (n'ime 300 L mmiri) + 150 kg/ha SSP",
      HA: "0.6 kg/ha Chelated Iron (a lita 300) + 150 kg/ha SSP",
    },
    farmer_measure_guide: {
      EN: "30 g = 6 bottle caps per 15 L knapsack; 150 g SSP = 1 milk tin per mature tree. Use a proper measure for chemicals.",
      YO: "30 g = ìdérí ìgò 6 fún àpò 15 L; 150 g SSP = agolo mílìkì 1 fún igi kan.",
      IG: "30 g = okpu karama 6 maka tankị 15 L; 150 g SSP = otu mkpọ mmiri ara ehi maka otu osisi.",
      HA: "30 g = murfin kwalba 6 ga tankin lita 15; 150 g SSP = gwangwanin madara 1 ga bishiya.",
    },
    application_method: {
      EN: "Foliar spray on flush leaves + ring SSP on drip line",
      YO: "Fífọ́n sórí ewé + ring application fún SSP",
      IG: "Ịfesa n'akwụkwọ + ring application maka SSP",
      HA: "Feshi akan ganye + ring application don SSP",
    },
    application_timing: {
      EN: "At start of rains when new leaves flush.",
      YO: "Ní ìbẹ̀rẹ̀ òjò nígbà tí ewé tuntun ń jáde.",
      IG: "Na mmalite mmiri ozuzo mgbe akwụkwọ ọhụrụ na-apụta.",
      HA: "Da farkon damina lokacin fitowar sabon ganye.",
    },
    pre_harvest_interval: {
      EN: "14 days before harvesting ripe pods.",
      YO: "Ọjọ́ 14 kí o tó ká kòkó.",
      IG: "Ụbọchị 14 tupu iwe koko.",
      HA: "Kwana 14 kafin tsinkar koko.",
    },
    protective_gear: {
      EN: "Gloves, nose mask, goggles, long sleeves, and boots.",
      YO: "Ìbọ̀wọ́, ìbòjú imú, dígí ojú, aṣọ apá gígùn, àti bàtà oko.",
      IG: "Uwe aka, mkpuchi imi, ugegbe anya, na akpụkpọ ụkwụ.",
      HA: "Safar hannu, abin rufe hanci, tabarau, doguwar riga, da takalmin gona.",
    },
    safety_warnings: {
      EN: [
        "Do NOT let SSP granules touch cocoa trunks or young shoots.",
        "Keep children and animals away.",
      ],
      YO: [
        "Má jẹ́ kí SSP kan igi kòkó.",
        "Pa ọmọdé àti ẹranko mọ́ jìnnà.",
      ],
      IG: [
        "Ekwela ka SSP metụ ogwe osisi koko.",
        "Debe ụmụaka na anụmanụ n'ebe dị anya.",
      ],
      HA: [
        "Kada a bari SSP ya taɓa jikin bishiyar koko.",
        "Nisanta yara da dabbobi.",
      ],
    },
    estimated_cost_ngn: {
      EN: "₦45,000 – ₦85,000 per hectare (estimate, prices vary by market)",
      YO: "₦45,000 – ₦85,000 fún hẹ́kítà kan (estimate, prices vary by market)",
      IG: "₦45,000 – ₦85,000 maka otu hecta (estimate, prices vary by market)",
      HA: "₦45,000 – ₦85,000 ga kowane hectare (estimate, prices vary by market)",
    },
    where_to_buy: WHERE_DEFAULT,
    prevention_tips: {
      EN: [
        "Recycle composted cocoa pod husks back into the orchard.",
      ],
      YO: [
        "Máa da èèpo kòkó tó jẹrà padà sínú oko.",
      ],
      IG: [
        "Weghachi nkpochi koko rere ere n'ubi.",
      ],
      HA: [
        "A mayar da ruɓaɓɓen bawon koko cikin gona.",
      ],
    },
    recommended_rate_value: 2,
    recommended_rate_unit: "g/L",
    recommended_grams_per_plant: 150,
    recommended_kg_per_ha: 150,
    recommended_spray_volume_l_per_ha: 300,
    recommended_dial_setting: 4,
  },

  // 11. COCOA — DISEASE (Black Pod)
  {
    id: "cocoa-blackpod",
    crop: "Cocoa",
    problem_type: "disease",
    application_mode: "spray",
    problem_name: {
      EN: "Cocoa Black Pod Disease (Phytophthora)",
      YO: "Àrùn Pod Dúdú Kòkó (Black Pod)",
      IG: "Ọrịa Black Pod nke Koko",
      HA: "Cutar Baƙin Kwanson Koko (Black Pod)",
    },
    growth_stage: {
      EN: "Pod Development & Ripening",
      YO: "Ìgbà Èso Kòkó",
      IG: "Ọkwa Mkpụrụ Koko",
      HA: "Matakin Girman Yayan Koko",
    },
    visible_symptoms: {
      EN: [
        "Dark brown-to-black spreading spot on cocoa pods.",
        "White fungal bloom on blackened pods in humid mornings.",
      ],
      YO: [
        "Àbàwọ́n dúdú tó ń tàn kíákíá lórí èso kòkó.",
        "Ìrísí funfun lórí kòkó dúdú ní àárọ̀.",
      ],
      IG: [
        "Ntụpọ ojii na-agbasa ngwa ngwa n'akpụrụ koko.",
        "Ntụ ọcha n'elu mkpụrụ ojii n'ụtụtụ.",
      ],
      HA: [
        "Baƙin tabo mai saurin yaɗuwa a kwanson koko.",
        "Farin foda da safiya mai danshi.",
      ],
    },
    likely_cause: {
      EN: "Phytophthora water-mold thriving in heavy rain and dense shade.",
      YO: "Kòkòrò Phytophthora tó ń gbilẹ̀ nínú òjò àti ibòji tó ṣú.",
      IG: "Nje Phytophthora na-eto n'ebe ndò na mmiri ozuzo.",
      HA: "Kwayar Phytophthora da ke bunƙasa a inuwa mai yawa da damina.",
    },
    active_ingredient_and_brands: {
      EN: "Metalaxyl-M + Cuprous Oxide (e.g. Ridomil Gold, Ultimax Plus, Funguran-OH) or Copper Hydroxide (e.g. Kocide).",
      YO: "Metalaxyl-M + Cuprous Oxide (e.g. Ridomil Gold, Ultimax Plus) tàbí Copper Hydroxide (e.g. Kocide).",
      IG: "Metalaxyl-M + Cuprous Oxide (e.g. Ridomil Gold, Ultimax Plus) ma ọ bụ Copper Hydroxide (e.g. Kocide).",
      HA: "Metalaxyl-M + Cuprous Oxide (e.g. Ridomil Gold, Ultimax Plus) ko Copper Hydroxide (e.g. Kocide).",
    },
    nafdac_note: NAFDAC_DEFAULT,
    organic_or_cheaper_alternative: {
      EN: "Harvest and bury all black pods every 7 days and prune heavy shade branches.",
      YO: "Ká gbogbo kòkó dúdú kúrò lọ́sọ̀ọ̀sẹ̀ kí o sì rì wọ́n mọ́lẹ̀.",
      IG: "Gbutuo ma lie mkpụrụ koko ojii niile kwa izu ma bepụ alaka ndò.",
      HA: "Cire a binne baƙaƙen yayan koko duk mako sannan a rage inuwa.",
    },
    treatment_steps: {
      EN: [
        "Remove and bury infected black pods far from healthy trees.",
        "Mix 50–60 g Metalaxyl-M + Copper in a 15 L knapsack.",
        "Spray directly onto healthy pods and lower trunks.",
      ],
      YO: [
        "Ká gbogbo èso kòkó dúdú kúrò kí o sì rì wọ́n mọ́lẹ̀.",
        "Dà 50–60 g sínú àpò 15 L.",
        "Fọ́n sórí èso tó dára àti ìdí igi.",
      ],
      IG: [
        "Gbutuo mkpụrụ ojii ma lie ha ebe dị anya.",
        "Gwakọta 50–60 g n'ime tankị 15 L.",
        "Fesa na mkpụrụ ndị dị mma na ogwe osisi.",
      ],
      HA: [
        "Cire a binne baƙaƙen yayan koko nesa da gona.",
        "Haɗa 50–60 g a tankin lita 15.",
        "Fesa akan lafiyayyun yayan koko da jikin bishiya.",
      ],
    },
    product_and_dose_range: {
      EN: "Metalaxyl-M + Cuprous Oxide: 3.3–4.0 g/L (50–60 g sachet per 15 L knapsack; 1.0–1.5 kg/ha).",
      YO: "Metalaxyl-M + Cuprous Oxide: 3.3–4.0 g/L (50–60 g fún àpò 15 L; 1.0–1.5 kg/ha).",
      IG: "Metalaxyl-M + Cuprous Oxide: 3.3–4.0 g/L (50–60 g maka tankị 15 L; 1.0–1.5 kg/ha).",
      HA: "Metalaxyl-M + Cuprous Oxide: 3.3–4.0 g/L (50–60 g ga tankin lita 15; 1.0–1.5 kg/ha).",
    },
    dose_per_plant: {
      EN: "150–250 mL spray per mature cocoa tree",
      YO: "150–250 mL fún igi kòkó kan",
      IG: "150–250 mL maka otu osisi koko",
      HA: "150–250 mL ga kowace bishiyar koko",
    },
    dose_per_15l_knapsack: {
      EN: "50–60 g (1 standard sachet) in a 15-litre knapsack",
      YO: "50–60 g (sachet kan) nínú àpò 15-lítà",
      IG: "50–60 g (otu obere akpa) n'ime tankị 15-lita",
      HA: "50–60 g (sachet 1) a tankin lita 15",
    },
    dose_per_hectare: {
      EN: "1.0–1.5 kg/ha in 300 L water (20 knapsacks of 15 L)",
      YO: "1.0–1.5 kg/ha nínú 300 L omi",
      IG: "1.0–1.5 kg/ha n'ime 300 L mmiri",
      HA: "1.0–1.5 kg/ha a lita 300 na ruwa",
    },
    farmer_measure_guide: {
      EN: "50–60 g = 1 standard agro-sachet (or ⅓ milk tin) per 15 L knapsack. Use a proper measure for chemicals.",
      YO: "50–60 g = sachet kan fún àpò 15 L. Lo ìwọ̀n gidi fún kẹ́míkà.",
      IG: "50–60 g = otu obere akpa maka tankị 15 L.",
      HA: "50–60 g = sachet 1 ga tankin lita 15.",
    },
    application_method: {
      EN: "Pod and lower-trunk spray",
      YO: "Fífọ́n sórí èso àti ìdí igi kòkó",
      IG: "Ịfesa na mkpụrụ na ogwe osisi",
      HA: "Feshi akan yayan da jikin bishiyar koko",
    },
    application_timing: {
      EN: "Every 3 weeks during rainy season.",
      YO: "Ní ọ̀sẹ̀ 3-3 lásìkò òjò.",
      IG: "Kwa izu 3 n'oge udu mmiri.",
      HA: "Duk mako 3 a lokacin damina.",
    },
    pre_harvest_interval: {
      EN: "14 days before harvesting pods.",
      YO: "Ọjọ́ 14 kí o tó ká kòkó.",
      IG: "Ụbọchị 14 tupu iwe koko.",
      HA: "Kwana 14 kafin tsinkar koko.",
    },
    protective_gear: {
      EN: "Gloves, nose mask, goggles, overalls, and boots.",
      YO: "Ìbọ̀wọ́, ìbòjú imú, dígí ojú, aṣọ apá gígùn, àti bàtà oko.",
      IG: "Uwe aka, mkpuchi imi, ugegbe anya, na akpụkpọ ụkwụ.",
      HA: "Safar hannu, abin rufe hanci, tabarau, doguwar riga, da takalmin gona.",
    },
    safety_warnings: {
      EN: [
        "Keep children and animals away from treated cocoa plots.",
        "Do not wash sprayers in streams or rivers.",
      ],
      YO: [
        "Pa ọmọdé àti ẹranko mọ́ jìnnà sí oko kòkó.",
        "Má fọ àpò oògùn sínú odò.",
      ],
      IG: [
        "Debe ụmụaka na anụmanụ n'ebe dị anya.",
        "Asachala igwe ọgwụ n'ime iyi.",
      ],
      HA: [
        "Nisanta yara da dabbobi daga gonar koko.",
        "Kada a wanke famfo a cikin rafi.",
      ],
    },
    estimated_cost_ngn: {
      EN: "₦24,000 – ₦42,000 per hectare per round (estimate, prices vary by market)",
      YO: "₦24,000 – ₦42,000 fún hẹ́kítà kan (estimate, prices vary by market)",
      IG: "₦24,000 – ₦42,000 maka otu hecta (estimate, prices vary by market)",
      HA: "₦24,000 – ₦42,000 ga kowane hectare (estimate, prices vary by market)",
    },
    where_to_buy: WHERE_DEFAULT,
    prevention_tips: {
      EN: [
        "Prune heavy shade branches for airflow.",
        "Harvest ripe pods every 2 weeks.",
      ],
      YO: [
        "Ré ẹ̀ka tó ṣú kí afẹ́fẹ́ lè wọ̀.",
        "Máa ká kòkó tó pọ́n ní ọ̀sẹ̀ méjì-méjì.",
      ],
      IG: [
        "Bepụ alaka ndò ka ikuku bata.",
        "Gbutuo koko chara acha kwa izu abụọ.",
      ],
      HA: [
        "Rage rassan inuwa don iska ta shiga.",
        "Tsinki nunannun yaya duk mako biyu.",
      ],
    },
    recommended_rate_value: 4,
    recommended_rate_unit: "g/L",
    recommended_grams_per_plant: 0,
    recommended_kg_per_ha: 1.2,
    recommended_spray_volume_l_per_ha: 300,
    recommended_dial_setting: 3,
  },

  // 12. PLANTAIN — POTASSIUM DEFICIENCY (Soil Fertilizer)
  {
    id: "plantain-potassium",
    crop: "Plantain",
    problem_type: "nutrient deficiency",
    application_mode: "fertilizer",
    problem_name: {
      EN: "Potassium (K) Deficiency",
      YO: "Àìtó Èròjà Potassium (K) nínú Ọ̀gẹ̀dẹ̀",
      IG: "Ụkọ Potassium (K) n'Ogede",
      HA: "Karancin Sinadarin Potassium (K) a Ayaba",
    },
    growth_stage: {
      EN: "Shooting & Bunch Filling",
      YO: "Ìgbà Tí Ìdì Ọ̀gẹ̀dẹ̀ Ń Tóbi",
      IG: "Ọkwa Ogede Na-aba",
      HA: "Matakin Girman Yayan Ayaba",
    },
    visible_symptoms: {
      EN: [
        "Rapid orange-yellowing and drying at the tip of older plantain leaves.",
        "Small thin bunches and weak pseudostems.",
      ],
      YO: [
        "Orí ewé ìsàlẹ̀ ń pọ́n kíákíá tí ó sì ń gbẹ.",
        "Ìdì ọ̀gẹ̀dẹ̀ kéré.",
      ],
      IG: [
        "Ọnụ akwụkwọ dị n'okpuru na-acha odo odo ma na-akpọ nkụ.",
        "Ọgba ogede dị obere.",
      ],
      HA: [
        "Tsinin tsofaffin ganyen ayaba yana yin rawaya da bushewa da sauri.",
        "Ƙananan gungun ayaba.",
      ],
    },
    likely_cause: {
      EN: "High potassium demand for bunch filling depleting soil potash.",
      YO: "Ọ̀gẹ̀dẹ̀ nílò Potassium púpọ̀ fún ìdì rẹ̀.",
      IG: "Ogede chọrọ Potassium dị ukwuu maka mkpụrụ ya.",
      HA: "Ayaba tana buƙatar Potassium mai yawa don girman yaya.",
    },
    active_ingredient_and_brands: {
      EN: "MOP (Muriate of Potash, 60% K2O) or Sulphate of Potash or NPK 15-15-15 (e.g. Golden Fertilizer, Indorama NPK, Notore NPK).",
      YO: "MOP (Muriate of Potash) tàbí NPK 15-15-15 (e.g. Golden Fertilizer, Indorama NPK).",
      IG: "MOP (Muriate of Potash) ma ọ bụ NPK 15-15-15 (e.g. Golden Fertilizer, Indorama NPK).",
      HA: "MOP (Muriate of Potash) ko NPK 15-15-15 (e.g. Golden Fertilizer, Indorama NPK).",
    },
    nafdac_note: NAFDAC_DEFAULT,
    organic_or_cheaper_alternative: {
      EN: "Wood ash (2 to 3 milk tins per plantain mat) + chopped banana pseudostem and mulch.",
      YO: "Eérú igi (agolo mílìkì 2 sí 3 fún ìdí ọ̀gẹ̀dẹ̀ kan) + mulch.",
      IG: "Ntụ osisi (mkpọ mmiri ara ehi 2 ruo 3 maka otu osisi ogede).",
      HA: "Tokar itace (gwangwanin madara 2–3 ga kowane tushen ayaba).",
    },
    treatment_steps: {
      EN: [
        "Clear weeds in a 60 cm circle around the plantain mat.",
        "Spread 150 g MOP (or 250 g NPK 15-15-15) in a ring 30–50 cm from the stem.",
        "Cover with mulch or moist soil.",
      ],
      YO: [
        "Roko yí ìdí ọ̀gẹ̀dẹ̀ ká ní 60 cm.",
        "Fọ́n 150 g MOP (tàbí 250 g NPK 15-15-15) yí i ká ní 30–50 cm.",
        "Bo ó pẹ̀lú koríko tàbí ilẹ̀ tútù.",
      ],
      IG: [
        "Kọchaa ahịhịa gburugburu ogede.",
        "Tinye 150 g MOP (ma ọ bụ 250 g NPK 15-15-15) dị 30–50 cm site n'osisi.",
        "Kpuchie ya na ala mmiri.",
      ],
      HA: [
        "Share ciyawa kewaye da tushen ayaba.",
        "Zuba 150 g MOP (ko 250 g NPK 15-15-15) a zagaye nisan cm 30–50 daga tushe.",
        "Rufe da ciyawa ko ƙasa mai danshi.",
      ],
    },
    product_and_dose_range: {
      EN: "MOP: 150 g/mat (250 kg/ha) or NPK 15-15-15: 250 g/mat (400 kg/ha).",
      YO: "MOP: 150 g/ìdí (250 kg/ha) tàbí NPK 15-15-15: 250 g/ìdí.",
      IG: "MOP: 150 g/osisi (250 kg/ha) ma ọ bụ NPK 15-15-15: 250 g/osisi.",
      HA: "MOP: 150 g/tushe (250 kg/ha) ko NPK 15-15-15: 250 g/tushe.",
    },
    dose_per_plant: {
      EN: "150 g MOP (1 level milk tin) or 250 g NPK 15-15-15 per plantain mat",
      YO: "150 g MOP (agolo mílìkì 1) fún ìdí ọ̀gẹ̀dẹ̀ kan",
      IG: "150 g MOP (otu mkpọ mmiri ara ehi) maka otu osisi ogede",
      HA: "150 g MOP (gwangwanin madara 1) ga kowane tushen ayaba",
    },
    dose_per_15l_knapsack: {
      EN: "Soil-applied granular fertilizer (no knapsack spray)",
      YO: "Ajílẹ̀ ilẹ̀ ni",
      IG: "Nri ala ka ọ bụ",
      HA: "Takin ƙasa ne",
    },
    dose_per_hectare: {
      EN: "250 kg/ha MOP (5 bags of 50 kg at 1,666 mats/ha)",
      YO: "250 kg/ha MOP (àpò 50 kg márùn-ún)",
      IG: "250 kg/ha MOP (akpa 50 kg ise)",
      HA: "250 kg/ha MOP (buhu 5 na kilo 50)",
    },
    farmer_measure_guide: {
      EN: "1 level milk tin (155 g) MOP in a ring around each plantain mat.",
      YO: "Agolo mílìkì kan MOP yí ìdí ọ̀gẹ̀dẹ̀ kọ̀ọ̀kan ká.",
      IG: "Otu mkpọ mmiri ara ehi MOP gburugburu osisi ogede nke ọ bụla.",
      HA: "Gwangwanin madara 1 na MOP zagaye da kowane tushen ayaba.",
    },
    application_method: {
      EN: "Ring application 30–50 cm from pseudostem",
      YO: "Ring application ní 30–50 cm láti ìdí ọ̀gẹ̀dẹ̀",
      IG: "Ring application dị 30–50 cm site n'osisi",
      HA: "Ring application nisan cm 30–50 daga tushen ayaba",
    },
    application_timing: {
      EN: "Every 3 months during the rainy season.",
      YO: "Ní oṣù mẹ́ta-mẹ́ta lásìkò òjò.",
      IG: "Kwa ọnwa atọ n'oge udu mmiri.",
      HA: "Duk wata uku a lokacin damina.",
    },
    pre_harvest_interval: {
      EN: "N/A for soil fertilizer.",
      YO: "Kò sí fún ajílẹ̀ ilẹ̀.",
      IG: "Ọ dịghị maka nri ala.",
      HA: "Babu ga takin ƙasa.",
    },
    protective_gear: {
      EN: "Work gloves and farm boots.",
      YO: "Ìbọ̀wọ́ àti bàtà oko.",
      IG: "Uwe aka na akpụkpọ ụkwụ.",
      HA: "Safar hannu da takalmin gona.",
    },
    safety_warnings: {
      EN: [
        "Do NOT let MOP or NPK touch the plantain trunk or young suckers.",
        "Keep children and animals away from fertilizer bags.",
      ],
      YO: [
        "Má jẹ́ kí MOP tàbí NPK kan igi tàbí ọmọ ọ̀gẹ̀dẹ̀.",
        "Pa ọmọdé àti ẹranko mọ́ jìnnà.",
      ],
      IG: [
        "Ekwela ka MOP ma ọ bụ NPK metụ ogwe ma ọ bụ nwa ogede.",
        "Debe ụmụaka na anụmanụ n'ebe dị anya.",
      ],
      HA: [
        "Kada a bari MOP ko NPK ya taɓa jikin ayaba.",
        "Nisanta yara da dabbobi.",
      ],
    },
    estimated_cost_ngn: {
      EN: "₦180,000 – ₦250,000 per hectare (estimate, prices vary by market)",
      YO: "₦180,000 – ₦250,000 fún hẹ́kítà kan (estimate, prices vary by market)",
      IG: "₦180,000 – ₦250,000 maka otu hecta (estimate, prices vary by market)",
      HA: "₦180,000 – ₦250,000 ga kowane hectare (estimate, prices vary by market)",
    },
    where_to_buy: WHERE_DEFAULT,
    prevention_tips: {
      EN: [
        "Mulch mats heavily with dry grass and wood ash.",
      ],
      YO: [
        "Bo ìdí ọ̀gẹ̀dẹ̀ pẹ̀lú koríko gbígbẹ àti eérú igi.",
      ],
      IG: [
        "Kpuchie ụkwụ ogede na ahịhịa kpọrọ nkụ na ntụ osisi.",
      ],
      HA: [
        "Rufe gindin ayaba da busasshiyar ciyawa da toka.",
      ],
    },
    recommended_rate_value: 0,
    recommended_rate_unit: "kg/ha",
    recommended_grams_per_plant: 150,
    recommended_kg_per_ha: 250,
    recommended_spray_volume_l_per_ha: 250,
    recommended_dial_setting: 1,
  },

  // 13. PLANTAIN — DISEASE (Black Sigatoka)
  {
    id: "plantain-sigatoka",
    crop: "Plantain",
    problem_type: "disease",
    application_mode: "spray",
    problem_name: {
      EN: "Black Sigatoka (Mycosphaerella fijiensis)",
      YO: "Àrùn Black Sigatoka Ọ̀gẹ̀dẹ̀",
      IG: "Ọrịa Black Sigatoka nke Ogede",
      HA: "Cutar Black Sigatoka ta Ayaba",
    },
    growth_stage: {
      EN: "Pre-Flowering & Bunch Filling",
      YO: "Ìpele Kí Ìdì Tó Jáde & Ìgbà Èso",
      IG: "Tupu Ifuru & Mgbe Ogede Na-aba",
      HA: "Kafin Fure & Lokacin Girman Yaya",
    },
    visible_symptoms: {
      EN: [
        "Reddish-brown streaks along leaf veins turning black.",
        "Large leaf edges drying early.",
      ],
      YO: [
        "Ìlà pupa dúdú lẹ́gbẹ̀ẹ́ iṣan ewé ọ̀gẹ̀dẹ̀.",
        "Etí ewé gbẹ ní kùtùkùtù.",
      ],
      IG: [
        "Ahịrị uhie-ojii n'akụkụ akwara akwụkwọ ogede.",
        "Ọnụ akwụkwọ na-akpọ nkụ ngwa ngwa.",
      ],
      HA: [
        "Layuka masu ja-baƙi gefen jijiyoyin ganyen ayaba.",
        "Gefen ganye yana bushewa da wuri.",
      ],
    },
    likely_cause: {
      EN: "Airborne fungus thriving in warm humid rains.",
      YO: "Fọ́ngọ̀sì tó ń tàn nínú afẹ́fẹ́ lásìkò òjò.",
      IG: "Nje fungus na-efe n'ikuku n'oge mmiri.",
      HA: "Kwayar fungus da ke yaɗuwa ta iska a lokacin damina.",
    },
    active_ingredient_and_brands: {
      EN: "Mancozeb 80% WP (e.g. Dithane M-45, Z-Force) or Copper Hydroxide (e.g. Kocide).",
      YO: "Mancozeb 80% WP (e.g. Dithane M-45, Z-Force) tàbí Copper Hydroxide (e.g. Kocide).",
      IG: "Mancozeb 80% WP (e.g. Dithane M-45, Z-Force) ma ọ bụ Copper Hydroxide (e.g. Kocide).",
      HA: "Mancozeb 80% WP (e.g. Dithane M-45, Z-Force) ko Copper Hydroxide (e.g. Kocide).",
    },
    nafdac_note: NAFDAC_DEFAULT,
    organic_or_cheaper_alternative: {
      EN: "Cut and remove blackened leaves + add wood ash around mat base.",
      YO: "Gé àwọn ewé tó ti dúdú kúrò + da eérú igi sí ìdí ọ̀gẹ̀dẹ̀.",
      IG: "Bepụ akwụkwọ ojii + tinye ntụ osisi n'ụkwụ ogede.",
      HA: "Yanke baƙaƙen ganye + sanya toka a gindin ayaba.",
    },
    treatment_steps: {
      EN: [
        "Cut off heavily blackened hanging leaves.",
        "Mix 35–40 g Mancozeb 80% WP in a 15 L knapsack.",
        "Spray upper young leaves evenly.",
      ],
      YO: [
        "Gé àwọn ewé tó ti dúdú pátápátá kúrò.",
        "Dà 35–40 g Mancozeb sínú àpò 15 L.",
        "Fọ́n sórí ewé òkè.",
      ],
      IG: [
        "Bepụ akwụkwọ ojii nwụrụ anwụ.",
        "Gwakọta 35–40 g Mancozeb n'ime tankị 15 L.",
        "Fesa n'akwụkwọ elu.",
      ],
      HA: [
        "Yanke matattun baƙaƙen ganye.",
        "Haɗa 35–40 g Mancozeb a tankin lita 15.",
        "Fesa zuwa ganyen sama.",
      ],
    },
    product_and_dose_range: {
      EN: "Mancozeb 80% WP: 2.5 g/L (35–40 g per 15 L knapsack; 1.5–2.0 kg/ha).",
      YO: "Mancozeb 80% WP: 2.5 g/L (35–40 g fún àpò 15 L; 1.5–2.0 kg/ha).",
      IG: "Mancozeb 80% WP: 2.5 g/L (35–40 g maka tankị 15 L; 1.5–2.0 kg/ha).",
      HA: "Mancozeb 80% WP: 2.5 g/L (35–40 g ga tankin lita 15; 1.5–2.0 kg/ha).",
    },
    dose_per_plant: {
      EN: "150–200 mL fine spray on young leaves per plantain mat",
      YO: "150–200 mL fífọ́n sórí ewé òkè ọ̀gẹ̀dẹ̀ kan",
      IG: "150–200 mL mmiri ọgwụ n'akwụkwọ elu nke otu osisi",
      HA: "150–200 mL ga kowane tushen ayaba",
    },
    dose_per_15l_knapsack: {
      EN: "35–40 g Mancozeb 80% WP in a 15-litre knapsack",
      YO: "35–40 g Mancozeb 80% WP nínú àpò 15-lítà",
      IG: "35–40 g Mancozeb 80% WP n'ime tankị 15-lita",
      HA: "35–40 g Mancozeb 80% WP a tankin lita 15",
    },
    dose_per_hectare: {
      EN: "1.5–2.0 kg/ha Mancozeb in 250 L water",
      YO: "1.5–2.0 kg/ha Mancozeb nínú 250 L omi",
      IG: "1.5–2.0 kg/ha Mancozeb n'ime 250 L mmiri",
      HA: "1.5–2.0 kg/ha Mancozeb a lita 250 na ruwa",
    },
    farmer_measure_guide: {
      EN: "35–40 g = 7 to 8 level bottle caps per 15 L knapsack. Use a proper measure for chemicals.",
      YO: "35–40 g = ìdérí ìgò 7 sí 8 fún àpò 15 L. Lo ìwọ̀n gidi fún kẹ́míkà.",
      IG: "35–40 g = okpu karama 7 ruo 8 maka tankị 15 L.",
      HA: "35–40 g = murfin kwalba 7 zuwa 8 ga tankin lita 15.",
    },
    application_method: {
      EN: "Upward misting on young leaves",
      YO: "Fífọ́n sókè sórí ewé òkè",
      IG: "Ịfesa n'akwụkwọ elu",
      HA: "Feshi zuwa ganyayen sama",
    },
    application_timing: {
      EN: "Every 14–21 days during rainy months.",
      YO: "Ní ọjọ́ 14–21 lásìkò òjò.",
      IG: "Kwa ụbọchị 14–21 n'oge mmiri.",
      HA: "Duk kwana 14–21 a lokacin damina.",
    },
    pre_harvest_interval: {
      EN: "14 days before cutting bunches.",
      YO: "Ọjọ́ 14 kí o tó gé ìdì ọ̀gẹ̀dẹ̀.",
      IG: "Ụbọchị 14 tupu egbutuo ogede.",
      HA: "Kwana 14 kafin yankan ayaba.",
    },
    protective_gear: {
      EN: "Gloves, nose mask, goggles, long sleeves, and boots.",
      YO: "Ìbọ̀wọ́, ìbòjú imú, dígí ojú, aṣọ apá gígùn, àti bàtà oko.",
      IG: "Uwe aka, mkpuchi imi, ugegbe anya, na akpụkpọ ụkwụ.",
      HA: "Safar hannu, abin rufe hanci, tabarau, doguwar riga, da takalmin gona.",
    },
    safety_warnings: {
      EN: [
        "Keep children and animals away from sprayed plantain plots.",
      ],
      YO: [
        "Pa ọmọdé àti ẹranko mọ́ jìnnà sí oko ọ̀gẹ̀dẹ̀.",
      ],
      IG: [
        "Debe ụmụaka na anụmanụ n'ebe dị anya n'ubi ogede.",
      ],
      HA: [
        "Nisanta yara da dabbobi daga gonar ayaba.",
      ],
    },
    estimated_cost_ngn: {
      EN: "₦9,000 – ₦16,000 per hectare (estimate, prices vary by market)",
      YO: "₦9,000 – ₦16,000 fún hẹ́kítà kan (estimate, prices vary by market)",
      IG: "₦9,000 – ₦16,000 maka otu hecta (estimate, prices vary by market)",
      HA: "₦9,000 – ₦16,000 ga kowane hectare (estimate, prices vary by market)",
    },
    where_to_buy: WHERE_DEFAULT,
    prevention_tips: {
      EN: [
        "Space plantain 3m x 2m and prune dead leaves regularly.",
      ],
      YO: [
        "Fún ọ̀gẹ̀dẹ̀ ní ààyè 3m x 2m kí o sì gé ewé gbígbẹ.",
      ],
      IG: [
        "Debe ohere 3m x 2m ma bepụ akwụkwọ ochie.",
      ],
      HA: [
        "Bada tazarar shuka 3m x 2m sannan a yanke tsofaffin ganye.",
      ],
    },
    recommended_rate_value: 2.5,
    recommended_rate_unit: "g/L",
    recommended_grams_per_plant: 0,
    recommended_kg_per_ha: 1.75,
    recommended_spray_volume_l_per_ha: 250,
    recommended_dial_setting: 5,
  },
];

export const CROP_PROBLEM_CODEX = PATHOGEN_CODEX;

export function codexToDiagnosis(
  protocol: CodexProtocol,
  language: LanguageCode
): ScanDiagnosis {
  return {
    crop_identified: protocol.crop,
    growth_stage: protocol.growth_stage[language],
    problem_name: protocol.problem_name[language],
    problem_type: protocol.problem_type,
    confidence: "high",
    confidence_reason:
      language === "EN"
        ? "Offline Nigerian Crop Problem Codex guide."
        : language === "YO"
          ? "Ìtọ́ni láti inú Crop Problem Codex Nàìjíríà láìsí íńtánẹ́ẹ̀tì."
          : language === "IG"
            ? "Nduzi sitere na Crop Problem Codex Naịjirịa n'enweghị ịntanetị."
            : "Jagora daga Crop Problem Codex na Najeriya ba tare da intanet ba.",
    visible_symptoms: protocol.visible_symptoms[language],
    likely_cause: protocol.likely_cause[language],
    possible_causes: [],
    treatment_steps: protocol.treatment_steps[language],
    active_ingredient_and_brands: protocol.active_ingredient_and_brands[language],
    nafdac_note: protocol.nafdac_note[language],
    organic_or_cheaper_alternative: protocol.organic_or_cheaper_alternative[language],
    product_and_dose_range: protocol.product_and_dose_range[language],
    dose_per_plant: protocol.dose_per_plant[language],
    dose_per_15l_knapsack: protocol.dose_per_15l_knapsack[language],
    dose_per_hectare: protocol.dose_per_hectare[language],
    farmer_measure_guide: protocol.farmer_measure_guide[language],
    application_mode: protocol.application_mode,
    application_method: protocol.application_method[language],
    application_timing: protocol.application_timing[language],
    pre_harvest_interval: protocol.pre_harvest_interval[language],
    protective_gear: protocol.protective_gear[language],
    safety_warnings: protocol.safety_warnings[language],
    estimated_cost_ngn: protocol.estimated_cost_ngn[language],
    where_to_buy: protocol.where_to_buy[language],
    prevention_tips: protocol.prevention_tips[language],
    is_unclear: false,
    recommended_rate_value: protocol.recommended_rate_value,
    recommended_rate_unit: protocol.recommended_rate_unit,
    recommended_grams_per_plant: protocol.recommended_grams_per_plant,
    recommended_kg_per_ha: protocol.recommended_kg_per_ha,
    recommended_spray_volume_l_per_ha: protocol.recommended_spray_volume_l_per_ha,
    recommended_dial_setting: protocol.recommended_dial_setting,
  };
}
