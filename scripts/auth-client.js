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

  const [{ initializeApp, getApp, getApps }, authModule] = await Promise.all([
    import(FIREBASE_APP_URL),
    import(FIREBASE_AUTH_URL)
  ]);

  const {
    getAuth,
    onAuthStateChanged,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendEmailVerification,
    sendPasswordResetEmail,
    signOut,
    GoogleAuthProvider,
    GithubAuthProvider,
    OAuthProvider,
    signInWithPopup,
    signInWithRedirect,
    getRedirectResult
  } = authModule;

  const appName = "xizuo-website-app";
  const app = getApps().some((item) => item.name === appName)
    ? getApp(appName)
    : initializeApp(firebaseConfig, appName);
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
      await sendEmailVerification(result.user);
      await signOut(auth);
      return result.user;
    },
    async login(email, password) {
      const result = await signInWithEmailAndPassword(auth, email, password);
      if (!result.user.emailVerified) {
        await signOut(auth);
        const error = new Error("Email not verified");
        error.code = "auth/email-not-verified";
        throw error;
      }
      return result.user;
    },
    async resendVerification(email, password) {
      const result = await signInWithEmailAndPassword(auth, email, password);
      await sendEmailVerification(result.user);
      await signOut(auth);
      return true;
    },
    async sendResetPassword(email) {
      await sendPasswordResetEmail(auth, email);
      return true;
    },
    async loginWithProvider(providerName) {
      const provider = providers[providerName];
      if (!provider) {
        throw new Error(`Provider is disabled: ${providerName}`);
      }
      try {
        const result = await signInWithPopup(auth, provider);
        return result.user;
      } catch (error) {
        const code = error?.code || "";
        if (code === "auth/popup-blocked" || code === "auth/cancelled-popup-request") {
          await signInWithRedirect(auth, provider);
          return null;
        }
        throw error;
      }
    },
    async completeProviderRedirect() {
      const result = await getRedirectResult(auth);
      return result?.user || null;
    },
    async getIdToken(forceRefresh = false) {
      const user = auth.currentUser;
      if (!user) {
        throw new Error("Not signed in");
      }
      return user.getIdToken(forceRefresh);
    },
    async logout() {
      await signOut(auth);
    }
  };
}
