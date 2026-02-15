const FIREBASE_APP_URL = "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
const FIREBASE_AUTH_URL = "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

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
    throw new Error(`Firebase config is incomplete: ${missing.join(", ")}`);
  }
}

export async function createAuthClient(authConfig = {}) {
  const firebaseConfig = normalizeFirebaseConfig(authConfig.firebase);
  assertFirebaseConfig(firebaseConfig);

  const [{ initializeApp }, authModule] = await Promise.all([
    import(FIREBASE_APP_URL),
    import(FIREBASE_AUTH_URL)
  ]);

  const {
    getAuth,
    onAuthStateChanged,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    GoogleAuthProvider,
    GithubAuthProvider,
    OAuthProvider,
    signInWithPopup
  } = authModule;

  const app = initializeApp(firebaseConfig, "xizuo-website-auth");
  const auth = getAuth(app);

  const providers = {
    google: authConfig.providers?.google ? new GoogleAuthProvider() : null,
    github: authConfig.providers?.github ? new GithubAuthProvider() : null,
    apple: authConfig.providers?.apple ? new OAuthProvider("apple.com") : null
  };

  return {
    onAuthStateChange(callback) {
      return onAuthStateChanged(auth, callback);
    },
    async register(email, password) {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      return result.user;
    },
    async login(email, password) {
      const result = await signInWithEmailAndPassword(auth, email, password);
      return result.user;
    },
    async loginWithProvider(providerName) {
      const provider = providers[providerName];
      if (!provider) {
        throw new Error(`Provider is disabled: ${providerName}`);
      }
      const result = await signInWithPopup(auth, provider);
      return result.user;
    },
    async logout() {
      await signOut(auth);
    }
  };
}
