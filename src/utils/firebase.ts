import { initializeApp, getApp, getApps } from "firebase/app";
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
} from "firebase/auth";
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";
import defaultFirebaseConfig from "../../firebase-applet-config.json";
import type { LanguageCode } from "../types/bee";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || defaultFirebaseConfig.apiKey,
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || defaultFirebaseConfig.authDomain,
  projectId:
    import.meta.env.VITE_FIREBASE_PROJECT_ID || defaultFirebaseConfig.projectId,
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    defaultFirebaseConfig.storageBucket,
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ||
    defaultFirebaseConfig.messagingSenderId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || defaultFirebaseConfig.appId,
};

const databaseId =
  import.meta.env.VITE_FIREBASE_DATABASE_ID ||
  defaultFirebaseConfig.firestoreDatabaseId;

export const firebaseProjectId = firebaseConfig.projectId;
export const firebaseDatabaseId = databaseId;

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);

// Keep signed-in farmers logged in across visits, including offline.
void setPersistence(auth, browserLocalPersistence).catch(() => {
  // Ignore on restricted browser contexts
});

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

let firestoreInstance: Firestore;
try {
  firestoreInstance = initializeFirestore(
    app,
    {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    },
    databaseId
  );
} catch {
  firestoreInstance = getFirestore(app, databaseId);
}

export const db = firestoreInstance;

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function isOfflineFirestoreError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error);
  const code = (error as { code?: string } | null)?.code || "";
  return (
    code === "unavailable" ||
    msg.includes("the client is offline") ||
    msg.includes("Failed to get document because the client is offline") ||
    msg.includes("network-request-failed")
  );
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("the client is offline")
    ) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

void testConnection();

export async function getAuthBearerHeader(): Promise<Record<string, string>> {
  try {
    const user = auth.currentUser;
    if (!user) return {};
    const token = await user.getIdToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

export function mapAuthError(error: unknown, language: LanguageCode): string {
  const code = (error as { code?: string } | null)?.code || "";
  const raw = error instanceof Error ? error.message : String(error);

  const pick = (en: string, yo: string, ig: string, ha: string) =>
    language === "YO" ? yo : language === "IG" ? ig : language === "HA" ? ha : en;

  if (code === "auth/invalid-verification-code") {
    return pick(
      "Wrong SMS code. Check the 6 digits and try again.",
      "Kóòdù SMS kò tọ́. Ṣàyẹ̀wò nọ́mbà 6 náà kí o tún gbìyànjú.",
      "Koodu SMS ezighị ezi. Lelee nọmba isii ahụ ma nwaa ọzọ.",
      "Lambar SMS ba daidai ba. Duba lambobi 6 ka sake gwadawa."
    );
  }
  if (code === "auth/code-expired" || code === "auth/session-expired") {
    return pick(
      "This SMS code expired. Tap Resend code to get a new one.",
      "Kóòdù SMS yìí ti parí. Tẹ Fi kóòdù ránṣẹ́ lẹ́ẹ̀kan sí i.",
      "Koodu SMS a agwụla. Pịa Zighachi koodu maka nke ọhụrụ.",
      "Wannan lambar SMS ta ƙare. Danna Sake tura lamba don sabuwa."
    );
  }
  if (code === "auth/network-request-failed") {
    return pick(
      "No network connection. Check your data or continue offline to view saved records.",
      "Kò sí nẹ́tíwọ́ọ̀kì. Ṣàyẹ̀wò dátà rẹ tàbí tẹ̀síwájú láìní íńtánẹ́ẹ̀tì.",
      "Enweghị netwọkụ. Lelee data gị ma ọ bụ gaa n'ihu n'enweghị intanetị.",
      "Babu hanyar sadarwa. Duba bayanan wayarka ko ci gaba ba tare da intanet ba."
    );
  }
  if (code === "auth/email-already-in-use") {
    return pick(
      "This account already exists. Tap Sign in instead.",
      "Àkọọ́lẹ̀ yìí ti wà tẹ́lẹ̀. Tẹ Wọlé dípò rẹ̀.",
      "Akaụntụ a dịlarị. Pịa Banye kama.",
      "Wannan asusu ya riga yana nan. Danna Shiga a maimakon haka."
    );
  }
  if (code === "auth/too-many-requests") {
    return pick(
      "Too many tries. Please wait a few minutes and try again.",
      "Ìgbìyànjú ti pọ̀ jù. Jọ̀wọ́ dúró fún ìṣẹ́jú díẹ̀ kí o tún gbìyànjú.",
      "Nnwale akarịala. Chere nkeji ole na ole ma nwaa ọzọ.",
      "An yi ƙoƙari da yawa. Da fatan a jira 'yan mintuna a sake gwadawa."
    );
  }
  if (
    code === "auth/invalid-credential" ||
    code === "auth/wrong-password" ||
    code === "auth/user-not-found"
  ) {
    return pick(
      "Wrong email or password. Check your details or tap Forgot password.",
      "Ímeèlì tàbí ọ̀rọ̀ aṣínà kò tọ́. Ṣàyẹ̀wò tàbí tẹ Gbàgbé ọ̀rọ̀ aṣínà.",
      "Email ma ọ bụ paswọọdụ ezighị ezi. Lelee ma ọ bụ pịa Echefuola paswọọdụ.",
      "Imel ko kalmar sirri ba daidai ba. Duba ko danna Na manta kalmar sirri."
    );
  }
  if (code === "auth/invalid-email") {
    return pick(
      "Please enter a valid email address.",
      "Jọ̀wọ́ tẹ àdírẹ́sì ímeèlì tó tọ́.",
      "Biko tinye adreesị email ziri ezi.",
      "Da fatan ka shigar da adireshin imel mai inganci."
    );
  }
  if (code === "auth/invalid-phone-number") {
    return pick(
      "Check your phone number. Use format like +2348012345678.",
      "Ṣàyẹ̀wò nọ́mbà fóònù rẹ. Lo àpẹẹrẹ bíi +2348012345678.",
      "Lelee nọmba ekwentị gị. Jiri usoro dịka +2348012345678.",
      "Duba lambar wayarka. Yi amfani da tsari kamar +2348012345678."
    );
  }
  if (code === "auth/weak-password") {
    return pick(
      "Choose a stronger password (at least 6 characters).",
      "Yan ọ̀rọ̀ aṣínà tó lágbára (ó kéré tán lẹ́tà 6).",
      "Họrọ paswọọdụ siri ike (opekata mpe mkpụrụedemede 6).",
      "Zaɓi kalmar sirri mai ƙarfi (akalla haruffa 6)."
    );
  }
  if (code === "auth/popup-blocked" || code === "auth/popup-closed-by-user") {
    return pick(
      "Sign-in window was closed or blocked. Allow popups and try again.",
      "Fèrèsé ìwọlé ti pa tàbí dí. Jẹ́ kí popup ṣiṣẹ́ kí o tún gbìyànjú.",
      "Emechiri windo nbanye ahụ. Kwe ka popups mee ma nwaa ọzọ.",
      "An rufe ko toshe tagar shiga. Bada izinin popup ka sake gwadawa."
    );
  }
  if (code === "auth/operation-not-allowed") {
    return pick(
      "This sign-in method is not enabled yet. Try Google sign-in or ask your app admin to enable Phone/Email sign-in in Firebase Console.",
      "Ọ̀nà ìwọlé yìí kò tíì ṣiṣẹ́. Lo Google sign-in tàbí béèrè lọ́wọ́ admin.",
      "Ụzọ nbanye a adịbeghị. Jiri Google sign-in ma ọ bụ gwa admin.",
      "Ba a kunna wannan hanyar shiga ba tukuna. Yi amfani da Google sign-in."
    );
  }
  if (code === "auth/requires-recent-login") {
    return pick(
      "For your safety, please sign out and sign back in before deleting your account.",
      "Fún ààbò rẹ, jáde kí o sì tún wọlé kí o tó pa àkọọ́lẹ̀ rẹ rẹ́.",
      "Maka nchekwa gị, pụọ ma banye ọzọ tupu ihichapụ akaụntụ gị.",
      "Don tsaronka, fita ka sake shiga kafin goge asusunka."
    );
  }
  if (raw.toLowerCase().includes("captcha")) {
    return pick(
      "Verification check failed. Refresh and try again.",
      "Àyẹ̀wò kò ṣiṣẹ́. Tún un gbé wọlé kí o gbìyànjú.",
      "Nyocha ahụ adaghị. Megharịa ma nwaa ọzọ.",
      "Tabbatarwa ta gaza. Sabunta shafin ka sake gwadawa."
    );
  }
  return pick(
    "Could not complete sign-in. Your saved records are still safe on this phone.",
    "Ìwọlé kò ṣeé ṣe. Gbogbo àkọsílẹ̀ rẹ ṣì wà ní ààbò lórí fóònù yìí.",
    "Enweghị ike ịbanye. Ndekọ gị echekwara ka dị na ekwentị a.",
    "Ba a iya kammala shiga ba. Bayananka suna nan lafiya a wannan waya."
  );
}
