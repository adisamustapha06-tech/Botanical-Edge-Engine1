import type { LanguageCode } from "../types/bee";

export interface AuthCopy {
  title: string;
  subtitle: string;
  phoneTab: string;
  emailTab: string;
  googleBtn: string;
  phoneLabel: string;
  phonePlaceholder: string;
  sendCodeBtn: string;
  sendingCode: string;
  codeLabel: string;
  codePlaceholder: string;
  verifyCodeBtn: string;
  resendCodeBtn: string;
  resendWait: (sec: number) => string;
  changeNumber: string;
  emailLabel: string;
  passwordLabel: string;
  nameLabel: string;
  signInMode: string;
  createAccountMode: string;
  signInBtn: string;
  createAccountBtn: string;
  forgotPassword: string;
  resetSentMsg: string;
  privacyAgreePrefix: string;
  privacyLink: string;
  privacyRequiredError: string;
  continueGuestBtn: string;
  guestNote: string;
  guestBadge: string;
  accountBtn: string;
  syncSaved: string;
  syncSaving: string;
  syncWaiting: string;
  syncLocalOnly: string;
  profileTitle: string;
  profileSubtitle: string;
  farmLocationLabel: string;
  farmSizeLabel: string;
  familyFarmLabel: string;
  familyFarmHint: string;
  wifiOnlyLabel: string;
  wifiOnlyHint: string;
  saveProfileBtn: string;
  profileSaved: string;
  planSectionTitle: string;
  planExpiryLabel: string;
  noExpiryLabel: string;
  weeklyScansLabel: string;
  cropRecordsLabel: string;
  farmRecordsLabel: string;
  privacySectionTitle: string;
  downloadPdfBtn: string;
  downloadCsvBtn: string;
  downloadJsonBtn: string;
  deleteAccountBtn: string;
  deleteConfirmTitle: string;
  deleteConfirmBody: string;
  deleteConfirmInput: string;
  deleteConfirmBtn: string;
  cancelBtn: string;
  signOutBtn: string;
  switchAccountBtn: string;
  migrateTitle: string;
  migrateBody: string;
  migrateMoveBtn: string;
  migrateSkipBtn: string;
  migratingMsg: string;
  privacyModalTitle: string;
  privacyPoints: string[];
  termsPoints: string[];
  closeBtn: string;
  fingerprintUnlockBtn: string;
  fingerprintSetupBtn: string;
  fingerprintReady: string;
  fingerprintFailed: string;
  offlineAuthHint: string;
}

export const AUTH_COPY: Record<LanguageCode, AuthCopy> = {
  EN: {
    title: "Keep your farm records safe",
    subtitle: "Sign in or create a free BEE account so your crop records work on any phone.",
    phoneTab: "Phone (SMS)",
    emailTab: "Email",
    googleBtn: "Continue with Google",
    phoneLabel: "Phone number",
    phonePlaceholder: "+234 801 234 5678",
    sendCodeBtn: "Send SMS code",
    sendingCode: "Sending code...",
    codeLabel: "6-digit SMS code",
    codePlaceholder: "123456",
    verifyCodeBtn: "Verify & sign in",
    resendCodeBtn: "Resend code",
    resendWait: (s) => `Resend in ${s}s`,
    changeNumber: "Change phone number",
    emailLabel: "Email address",
    passwordLabel: "Password",
    nameLabel: "Your name",
    signInMode: "Sign in",
    createAccountMode: "Create account",
    signInBtn: "Sign in",
    createAccountBtn: "Create account",
    forgotPassword: "Forgot password?",
    resetSentMsg: "Password reset link sent to your email. Check your inbox or spam folder.",
    privacyAgreePrefix: "I agree to the",
    privacyLink: "Privacy notice & Terms",
    privacyRequiredError: "Please tick the privacy notice box to create your account.",
    continueGuestBtn: "Continue without an account",
    guestNote:
      "Your records are saved on this phone only. Create an account to keep them safe if you lose your phone.",
    guestBadge: "Phone only",
    accountBtn: "Account",
    syncSaved: "Saved",
    syncSaving: "Saving",
    syncWaiting: "Waiting for network",
    syncLocalOnly: "On phone only",
    profileTitle: "My Account & Farm Profile",
    profileSubtitle: "Manage your profile, cloud sync, privacy, and data exports.",
    farmLocationLabel: "Farm location (State, LGA, community)",
    farmSizeLabel: "Farm size (hectares or plots)",
    familyFarmLabel: "I farm for my family",
    familyFarmHint: "Smallholder support: grants +50 extra free crop and farm records.",
    wifiOnlyLabel: "Sync on Wi-Fi only",
    wifiOnlyHint: "Pause cloud photo sync on mobile data to save your data bundle.",
    saveProfileBtn: "Save profile",
    profileSaved: "Profile saved.",
    planSectionTitle: "Plan & Account Limits",
    planExpiryLabel: "Expiry date",
    noExpiryLabel: "Free plan (no expiry)",
    weeklyScansLabel: "Weekly scans used",
    cropRecordsLabel: "Free crop records used",
    farmRecordsLabel: "Free farm records used",
    privacySectionTitle: "Privacy & Your Data",
    downloadPdfBtn: "Download PDF",
    downloadCsvBtn: "Download spreadsheet",
    downloadJsonBtn: "Download backup",
    deleteAccountBtn: "Delete my account and data",
    deleteConfirmTitle: "Delete account and all records?",
    deleteConfirmBody:
      "This permanently removes your cloud records, phone records, and login account. Type DELETE to confirm.",
    deleteConfirmInput: "Type DELETE here",
    deleteConfirmBtn: "Delete everything",
    cancelBtn: "Cancel",
    signOutBtn: "Sign out",
    switchAccountBtn: "Sign in / Create account",
    migrateTitle: "Move your phone records to your account?",
    migrateBody:
      "We found saved farm records on this phone. Would you like to copy them into your new account so nothing is lost?",
    migrateMoveBtn: "Move my records",
    migrateSkipBtn: "Keep separate",
    migratingMsg: "Moving your records safely...",
    privacyModalTitle: "Privacy Notice & Terms (Plain Language)",
    privacyPoints: [
      "Your crop records, scans, farm details, and money entries belong only to you.",
      "No other farmer or buyer can open your private records or see your phone number without your clear permission.",
      "Photos are compressed before cloud saving to protect your mobile data.",
      "You can download all your data or delete your account and data at any time.",
      "Plan, expiry date, and free usage counts are protected by server rules so nobody can tamper with your account.",
    ],
    termsPoints: [
      "BEE gives practical crop guidance and reminders. Always confirm chemical labels and NAFDAC approval before buying.",
      "Keep pesticides and fertilizers away from children, food, and animals.",
      "Never lose access to saved records on your phone even when network is down.",
    ],
    closeBtn: "Close",
    fingerprintUnlockBtn: "Unlock with fingerprint / device lock",
    fingerprintSetupBtn: "Turn on fingerprint lock",
    fingerprintReady: "Fingerprint unlock enabled on this phone.",
    fingerprintFailed: "Could not verify fingerprint. Enter your PIN instead.",
    offlineAuthHint:
      "No internet right now? Your saved records on this phone are still open. Tap Continue without an account or reconnect to sign in.",
  },
  YO: {
    title: "Pa àkọsílẹ̀ oko rẹ mọ́ dáadáa",
    subtitle: "Wọlé tàbí ṣí àkọọ́lẹ̀ BEE ọ̀fẹ́ kí àkọsílẹ̀ rẹ lè ṣiṣẹ́ lórí fóònù èyíkéyìí.",
    phoneTab: "Fóònù (SMS)",
    emailTab: "Ímeèlì",
    googleBtn: "Tẹ̀síwájú pẹ̀lú Google",
    phoneLabel: "Nọ́mbà fóònù",
    phonePlaceholder: "+234 801 234 5678",
    sendCodeBtn: "Fi kóòdù SMS ránṣẹ́",
    sendingCode: "Ń fi kóòdù ránṣẹ́...",
    codeLabel: "Kóòdù SMS oní-nọ́mbà 6",
    codePlaceholder: "123456",
    verifyCodeBtn: "Ṣàyẹ̀wò & wọlé",
    resendCodeBtn: "Fi kóòdù ránṣẹ́ lẹ́ẹ̀kan sí i",
    resendWait: (s) => `Tún ránṣẹ́ ní ${s}s`,
    changeNumber: "Yí nọ́mbà fóònù padà",
    emailLabel: "Àdírẹ́sì ímeèlì",
    passwordLabel: "Ọ̀rọ̀ aṣínà",
    nameLabel: "Orúkọ rẹ",
    signInMode: "Wọlé",
    createAccountMode: "Ṣí àkọọ́lẹ̀",
    signInBtn: "Wọlé",
    createAccountBtn: "Ṣí àkọọ́lẹ̀",
    forgotPassword: "Gbàgbé ọ̀rọ̀ aṣínà?",
    resetSentMsg: "A ti fi ọ̀nà àtúnṣe ọ̀rọ̀ aṣínà ránṣẹ́ sí ímeèlì rẹ.",
    privacyAgreePrefix: "Mo faramọ́",
    privacyLink: "Ìfitónilétí àṣírí & Òfin",
    privacyRequiredError: "Jọ̀wọ́ fọwọ́ sí àpótí ìfitónilétí àṣírí kí o tó ṣí àkọọ́lẹ̀.",
    continueGuestBtn: "Tẹ̀síwájú láìní àkọọ́lẹ̀",
    guestNote:
      "Àwọn àkọsílẹ̀ rẹ wà lórí fóònù yìí nìkan. Ṣí àkọọ́lẹ̀ láti pa wọ́n mọ́ bí fóònù rẹ bá sọnù.",
    guestBadge: "Fóònù nìkan",
    accountBtn: "Àkọọ́lẹ̀",
    syncSaved: "Ti fipamọ́",
    syncSaving: "Ń fipamọ́",
    syncWaiting: "Ń dúró de nẹ́tíwọ́ọ̀kì",
    syncLocalOnly: "Fóònù nìkan",
    profileTitle: "Àkọọ́lẹ̀ Mi & Ètò Oko",
    profileSubtitle: "Ṣàkóso àkọọ́lẹ̀, àṣírí, àti bí o ṣe ń ṣe àkọsílẹ̀ sí orí afẹ́fẹ́.",
    farmLocationLabel: "Ibùdó oko (Ìpínlẹ̀, LGA, àdúgbò)",
    farmSizeLabel: "Ìwọ̀n oko (hẹ́ktà tàbí pílọ́ọ̀tì)",
    familyFarmLabel: "Mo ń ṣe àgbẹ̀ fún ìdílé mi",
    familyFarmHint: "Ìrànlọ́wọ́ àgbẹ̀ kékeré: +50 àkọsílẹ̀ ọ̀fẹ́.",
    wifiOnlyLabel: "Fi pamọ́ lórí Wi-Fi nìkan",
    wifiOnlyHint: "Dá fífipamọ́ àwòrán dúró lórí dátà fóònù láti pa dátà rẹ mọ́.",
    saveProfileBtn: "Fi pamọ́",
    profileSaved: "A ti fi ètò rẹ pamọ́.",
    planSectionTitle: "Ètò & Ààlà Àkọọ́lẹ̀",
    planExpiryLabel: "Ọjọ́ ìparí",
    noExpiryLabel: "Ètò ọ̀fẹ́ (kò ní ìparí)",
    weeklyScansLabel: "Ìwádìí ọ̀sẹ̀ tó ti lò",
    cropRecordsLabel: "Àkọsílẹ̀ irúgbìn ọ̀fẹ́",
    farmRecordsLabel: "Àkọsílẹ̀ oko ọ̀fẹ́",
    privacySectionTitle: "Àṣírí & Dátà Rẹ",
    downloadPdfBtn: "Gba PDF",
    downloadCsvBtn: "Gba tábìlì (CSV)",
    downloadJsonBtn: "Gba backup",
    deleteAccountBtn: "Pa àkọọ́lẹ̀ àti dátà mi rẹ́",
    deleteConfirmTitle: "Pa àkọọ́lẹ̀ àti gbogbo àkọsílẹ̀ rẹ́?",
    deleteConfirmBody:
      "Èyí yóò pa gbogbo àkọsílẹ̀ orí afẹ́fẹ́ àti lórí fóònù rẹ́. Tẹ DELETE láti fi ìdí rẹ̀ múlẹ̀.",
    deleteConfirmInput: "Tẹ DELETE níbí",
    deleteConfirmBtn: "Pa gbogbo rẹ̀ rẹ́",
    cancelBtn: "Fagilé",
    signOutBtn: "Jáde",
    switchAccountBtn: "Wọlé / Ṣí àkọọ́lẹ̀",
    migrateTitle: "Ṣé kí a kó àkọsílẹ̀ fóònù yìí sínú àkọọ́lẹ̀ rẹ?",
    migrateBody:
      "A rí àwọn àkọsílẹ̀ oko lórí fóònù yìí. Ṣé kí a kó wọn sínú àkọọ́lẹ̀ tuntun rẹ?",
    migrateMoveBtn: "Kó àkọsílẹ̀ mi",
    migrateSkipBtn: "Fi sílẹ̀ lọ́tọ̀ọ̀tọ̀",
    migratingMsg: "Ń kó àkọsílẹ̀ rẹ ní ààbò...",
    privacyModalTitle: "Ìfitónilétí Àṣírí & Òfin",
    privacyPoints: [
      "Gbogbo àkọsílẹ̀ irúgbìn, ìwádìí ewé, àti owó oko rẹ jẹ́ ti ìwọ nìkan.",
      "Ẹlòmíràn kò lè ṣí àkọsílẹ̀ rẹ tàbí rí nọ́mbà fóònù rẹ láìní ìyọ̀ǹda rẹ.",
      "A ń dín ìwọ̀n àwòrán kù kí ó má baà lo dátà rẹ púpọ̀.",
      "O lè gba gbogbo dátà rẹ tàbí pa àkọọ́lẹ̀ rẹ rẹ́ nígbàkugbà.",
      "Ètò, ọjọ́ ìparí, àti ìwọ̀n lílò wà ní ààbò lórí sáfà.",
    ],
    termsPoints: [
      "BEE ń fún ọ ní ìmọ̀ràn irúgbìn. Rí i dájú pé o ṣàyẹ̀wò àmì NAFDAC kí o tó ra kẹ́míkà.",
      "Pa kẹ́míkà mọ́ jìnnà sí ọmọdé, oúnjẹ àti ẹranko.",
      "O lè rí àkọsílẹ̀ lórí fóònù rẹ kódà nígbà tí nẹ́tíwọ́ọ̀kì kò sí.",
    ],
    closeBtn: "Padé",
    fingerprintUnlockBtn: "Ṣí pẹ̀lú ìka (fingerprint)",
    fingerprintSetupBtn: "Tan ìdáàbòbò ìka",
    fingerprintReady: "A ti tan ìṣí ìka lórí fóònù yìí.",
    fingerprintFailed: "Ìka kò ṣiṣẹ́. Tẹ PIN rẹ dípò rẹ̀.",
    offlineAuthHint:
      "Kò sí íńtánẹ́ẹ̀tì? Àkọsílẹ̀ fóònù rẹ ṣì wà ní ṣíṣí. Tẹ Tẹ̀síwájú láìní àkọọ́lẹ̀.",
  },
  IG: {
    title: "Chekwaa ndekọ ubi gị nke ọma",
    subtitle: "Banye ma ọ bụ mepee akaụntụ BEE n'efu ka ndekọ gị rụọ ọrụ n'ekwentị ọ bụla.",
    phoneTab: "Ekwentị (SMS)",
    emailTab: "Email",
    googleBtn: "Gaa n'ihu na Google",
    phoneLabel: "Nọmba ekwentị",
    phonePlaceholder: "+234 801 234 5678",
    sendCodeBtn: "Zipu koodu SMS",
    sendingCode: "Na-ezipu koodu...",
    codeLabel: "Koodu SMS nọmba 6",
    codePlaceholder: "123456",
    verifyCodeBtn: "Nyochaa & banye",
    resendCodeBtn: "Zighachi koodu",
    resendWait: (s) => `Zighachi na ${s}s`,
    changeNumber: "Gbanwee nọmba ekwentị",
    emailLabel: "Adreesị email",
    passwordLabel: "Paswọọdụ",
    nameLabel: "Aha gị",
    signInMode: "Banye",
    createAccountMode: "Mepee akaụntụ",
    signInBtn: "Banye",
    createAccountBtn: "Mepee akaụntụ",
    forgotPassword: "Echefuola paswọọdụ?",
    resetSentMsg: "Ezipụla njikọ ịtọgharịa paswọọdụ na email gị.",
    privacyAgreePrefix: "Ekwere m na",
    privacyLink: "Ọkwa nzuzo & Usoro",
    privacyRequiredError: "Biko kaa akara n'igbe ọkwa nzuzo tupu imepụta akaụntụ.",
    continueGuestBtn: "Gaa n'ihu n'enweghị akaụntụ",
    guestNote:
      "Echekwara ndekọ gị na ekwentị a naanị. Mepee akaụntụ iji chekwaa ha ma ọ bụrụ na ekwentị gị efuo.",
    guestBadge: "Ekwentị naanị",
    accountBtn: "Akaụntụ",
    syncSaved: "Echekwara",
    syncSaving: "Na-echekwa",
    syncWaiting: "Na-eche netwọkụ",
    syncLocalOnly: "Ekwentị naanị",
    profileTitle: "Akaụntụ M & Nkọwa Ubi",
    profileSubtitle: "Jikwaa profaịlụ gị, nchekwa ígwé ojii, nzuzo, na mbupụ data.",
    farmLocationLabel: "Ebe ubi dị (Steeti, LGA, obodo)",
    farmSizeLabel: "Ogo ubi (hekta ma ọ bụ plot)",
    familyFarmLabel: "Ana m akọ ubi maka ezinụlọ m",
    familyFarmHint: "Enyemaka obere ọrụ ugbo: +50 ndekọ efu.",
    wifiOnlyLabel: "Mekọrịta na Wi-Fi naanị",
    wifiOnlyHint: "Kwụsị ibulite foto na data ekwentị iji chekwaa data gị.",
    saveProfileBtn: "Chekwaa profaịlụ",
    profileSaved: "Echekwara profaịlụ.",
    planSectionTitle: "Atụmatụ & Oke Akaụntụ",
    planExpiryLabel: "Ụbọchị njedebe",
    noExpiryLabel: "Atụmatụ efu (enweghị njedebe)",
    weeklyScansLabel: "Nyocha izu ụka ejirila",
    cropRecordsLabel: "Ndekọ ihe ọkụkụ efu",
    farmRecordsLabel: "Ndekọ ubi efu",
    privacySectionTitle: "Nzuzo & Data Gị",
    downloadPdfBtn: "Budata PDF",
    downloadCsvBtn: "Budata tebụl (CSV)",
    downloadJsonBtn: "Budata backup",
    deleteAccountBtn: "Hichapụ akaụntụ na data m",
    deleteConfirmTitle: "Hichapụ akaụntụ na ndekọ niile?",
    deleteConfirmBody:
      "Nke a ga-ehichapụ ndekọ gị niile n'ígwé ojii na ekwentị. Pịa DELETE iji kwado.",
    deleteConfirmInput: "Dee DELETE ebe a",
    deleteConfirmBtn: "Hichapụ ihe niile",
    cancelBtn: "Kagbuo",
    signOutBtn: "Pụọ",
    switchAccountBtn: "Banye / Mepee akaụntụ",
    migrateTitle: "Bugharịa ndekọ ekwentị gị na akaụntụ gị?",
    migrateBody:
      "Anyị hụrụ ndekọ ubi echekwara na ekwentị a. Ị chọrọ ibufe ha na akaụntụ ọhụrụ gị?",
    migrateMoveBtn: "Bugharịa ndekọ m",
    migrateSkipBtn: "Debe iche",
    migratingMsg: "Na-ebugharị ndekọ gị nke ọma...",
    privacyModalTitle: "Ọkwa Nzuzo & Usoro",
    privacyPoints: [
      "Ndekọ ubi, nyocha akwụkwọ, na ego gị bụ naanị nke gị.",
      "Onye ọzọ enweghị ike imepe ndekọ gị ma ọ bụ hụ nọmba ekwentị gị na-enweghị ikike gị.",
      "A na-ebelata nha foto tupu ebulite ya iji chekwaa data ekwentị gị.",
      "Ị nwere ike ibudata data gị niile ma ọ bụ hichapụ akaụntụ gị mgbe ọ bụla.",
      "Atụmatụ, ụbọchị njedebe, na ọnụ ọgụgụ nyocha ka nchekwa sava na-echebe.",
    ],
    termsPoints: [
      "BEE na-enye ndụmọdụ ọrụ ugbo. Lelee akara NAFDAC mgbe niile tupu ịzụta ọgwụ.",
      "Debe ọgwụ ubi ebe ụmụaka, nri na anụmanụ agaghị eru.",
      "Ndekọ ekwentị gị ka dịịrị gị mgbe enweghị intanetị.",
    ],
    closeBtn: "Mechie",
    fingerprintUnlockBtn: "Mepee site na mkpịsị aka",
    fingerprintSetupBtn: "Gbanye mkpọchi mkpịsị aka",
    fingerprintReady: "Agbanyela mkpọchi mkpịsị aka n'ekwentị a.",
    fingerprintFailed: "Enweghị ike ịchọpụta mkpịsị aka. Tinye PIN gị.",
    offlineAuthHint:
      "Enweghị intanetị? Ndekọ gị dị na ekwentị ka na-arụ ọrụ.",
  },
  HA: {
    title: "Kiyaye bayanan gonarka lafiya",
    subtitle: "Shiga ko buɗe asusun BEE kyauta domin bayananka su yi aiki a kowace waya.",
    phoneTab: "Waya (SMS)",
    emailTab: "Imel",
    googleBtn: "Ci gaba da Google",
    phoneLabel: "Lambar waya",
    phonePlaceholder: "+234 801 234 5678",
    sendCodeBtn: "Tura lambar SMS",
    sendingCode: "Ana tura lamba...",
    codeLabel: "Lambar SMS ta lambobi 6",
    codePlaceholder: "123456",
    verifyCodeBtn: "Tabbatar & shiga",
    resendCodeBtn: "Sake tura lamba",
    resendWait: (s) => `Sake turawa a ${s}s`,
    changeNumber: "Canza lambar waya",
    emailLabel: "Adireshin imel",
    passwordLabel: "Kalmar sirri",
    nameLabel: "Sunanka",
    signInMode: "Shiga",
    createAccountMode: "Buɗe asusu",
    signInBtn: "Shiga",
    createAccountBtn: "Buɗe asusu",
    forgotPassword: "Ka manta kalmar sirri?",
    resetSentMsg: "An tura hanyar sake saita kalmar sirri zuwa imel ɗinka.",
    privacyAgreePrefix: "Na amince da",
    privacyLink: "Sanarwar Sirri & Sharudda",
    privacyRequiredError: "Da fatan ka danna akwatin sanarwar sirri kafin buɗe asusu.",
    continueGuestBtn: "Ci gaba ba tare da asusu ba",
    guestNote:
      "Ana adana bayananka a wannan waya kawai. Buɗe asusu don kiyaye su idan wayarka ta ɓace.",
    guestBadge: "Waya kawai",
    accountBtn: "Asusu",
    syncSaved: "An adana",
    syncSaving: "Ana adanawa",
    syncWaiting: "Ana jiran hanyar sadarwa",
    syncLocalOnly: "A waya kawai",
    profileTitle: "Asusuna & Bayanin Gona",
    profileSubtitle: "Sarrafa bayananka, ajiyar girgije, sirri, da fitar da bayanai.",
    farmLocationLabel: "Wurin gona (Jiha, LGA, gari)",
    farmSizeLabel: "Girman gona (hekta ko fili)",
    familyFarmLabel: "Ina noma don iyalina",
    familyFarmHint: "Tallafin ƙananan manoma: ƙarin rikodi 50 kyauta.",
    wifiOnlyLabel: "Ajiye a kan Wi-Fi kawai",
    wifiOnlyHint: "Dakatar da tura hotuna akan data waya don adana datarka.",
    saveProfileBtn: "Ajiye bayani",
    profileSaved: "An adana bayaninka.",
    planSectionTitle: "Tsari & Iyakokin Asusu",
    planExpiryLabel: "Ranar ƙarewa",
    noExpiryLabel: "Tsarin kyauta (ba ya ƙarewa)",
    weeklyScansLabel: "Binciken mako da aka yi",
    cropRecordsLabel: "Rikodin shuki kyauta",
    farmRecordsLabel: "Rikodin gona kyauta",
    privacySectionTitle: "Sirri & Bayananka",
    downloadPdfBtn: "Sauke PDF",
    downloadCsvBtn: "Sauke tebur (CSV)",
    downloadJsonBtn: "Sauke backup",
    deleteAccountBtn: "Goge asusuna da bayanai",
    deleteConfirmTitle: "Goge asusu da dukkan bayanai?",
    deleteConfirmBody:
      "Wannan zai goge dukkan bayananka na girgije da na waya har abada. Rubuta DELETE don tabbatarwa.",
    deleteConfirmInput: "Rubuta DELETE a nan",
    deleteConfirmBtn: "Goge komai",
    cancelBtn: "Soke",
    signOutBtn: "Fita",
    switchAccountBtn: "Shiga / Buɗe asusu",
    migrateTitle: "A tura bayanan wayarka zuwa asusunka?",
    migrateBody:
      "Mun sami bayanan gona a wannan waya. Kana son a kwashe su zuwa sabon asusunka?",
    migrateMoveBtn: "Tura bayanaina",
    migrateSkipBtn: "A bar su daban",
    migratingMsg: "Ana tura bayananka lafiya...",
    privacyModalTitle: "Sanarwar Sirri & Sharudda",
    privacyPoints: [
      "Bayananka na gona, binciken ganye, da kuɗi naka ne kai kaɗai.",
      "Babu wani manomi ko mai saye da zai ga bayananka ko lambar wayarka ba tare da izininka ba.",
      "Ana rage girman hotuna kafin a tura su don adana data wayarka.",
      "Kana iya sauke dukkan bayananka ko goge asusunka a kowane lokaci.",
      "Uwar garke ce ke kare tsari, ranar ƙarewa, da adadin bincike.",
    ],
    termsPoints: [
      "BEE tana ba da shawarar noma. Koyaushe duba alamar NAFDAC kafin siyan magani.",
      "Ajiye magungunan gona nesa da yara, abinci da dabbobi.",
      "Bayananka na waya suna buɗe ko da babu intanet.",
    ],
    closeBtn: "Rufe",
    fingerprintUnlockBtn: "Buɗe da yatsa (fingerprint)",
    fingerprintSetupBtn: "Kunna kullewar yatsa",
    fingerprintReady: "An kunna buɗewa da yatsa a wannan waya.",
    fingerprintFailed: "Ba a iya tabbatar da yatsa ba. Shigar da PIN ɗinka.",
    offlineAuthHint:
      "Babu intanet? Bayananka da aka adana a waya suna nan a buɗe.",
  },
};
