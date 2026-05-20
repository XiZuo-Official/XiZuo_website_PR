const FIREBASE_APP_URL = "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
const FIREBASE_FIRESTORE_URL = "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

function normalizeFirebaseConfig(config = {}) {
  return {
    apiKey: config.apiKey || "",
    authDomain: config.authDomain || "",
    projectId: config.projectId || "",
    appId: config.appId || ""
  };
}

function assertFirebaseConfig(firebaseConfig) {
  const required = ["apiKey", "authDomain", "projectId", "appId"];
  const missing = required.filter((key) => !firebaseConfig[key]);
  if (missing.length) {
    throw new Error(`Missing Firebase config fields: ${missing.join(", ")}`);
  }
}

export async function createFirestoreClient(authConfig = {}) {
  const firebaseConfig = normalizeFirebaseConfig(authConfig.firebase);
  assertFirebaseConfig(firebaseConfig);

  const [{ initializeApp, getApp, getApps }, firestoreModule] = await Promise.all([
    import(FIREBASE_APP_URL),
    import(FIREBASE_FIRESTORE_URL)
  ]);

  const { getFirestore, doc, getDoc, setDoc, serverTimestamp } = firestoreModule;
  const appName = "xizuo-website-app";
  const app = getApps().some((item) => item.name === appName)
    ? getApp(appName)
    : initializeApp(firebaseConfig, appName);
  const db = getFirestore(app);

  const getVipRef = (uid) => doc(db, "vip_profiles", uid);
  const getFinanceCheckRef = (uid, checkId) => doc(db, "finance_checks", uid, "logs", checkId);

  return {
    async getVipUntil(uid) {
      const safeUid = String(uid || "").trim();
      if (!safeUid) return null;
      const snap = await getDoc(getVipRef(safeUid));
      if (!snap.exists()) return null;
      const raw = Number(snap.data()?.vipUntil || 0);
      return Number.isFinite(raw) ? Math.max(0, raw) : 0;
    },

    async setVipUntil(uid, vipUntil) {
      const safeUid = String(uid || "").trim();
      if (!safeUid) return;
      const safeVip = Number.isFinite(vipUntil) ? Math.max(0, vipUntil) : 0;
      await setDoc(
        getVipRef(safeUid),
        {
          vipUntil: safeVip,
          updatedAt: serverTimestamp()
        },
        { merge: true }
      );
    },

    async createFinanceCheck(uid, payload = {}) {
      const safeUid = String(uid || "").trim();
      if (!safeUid) throw new Error("Missing uid for finance check");
      const checkId = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      await setDoc(getFinanceCheckRef(safeUid, checkId), {
        action: String(payload.action || "calc"),
        type: String(payload.type || "unknown"),
        createdAt: serverTimestamp()
      });
    }
  };
}
