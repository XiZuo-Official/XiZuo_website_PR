const APP_VERSION = window.__APP_VERSION || "dev";
const withVersion = (path) => `${path}${path.includes("?") ? "&" : "?"}v=${encodeURIComponent(APP_VERSION)}`;

const [
  { LANGUAGE_OPTIONS, DEFAULT_LOCALE },
  { TEXTS },
  { SITE_DATA },
  { NOTES },
  { BLOG_POSTS },
  { FORTUNE_POOL, LUCKY_COLORS, LUCKY_TIMES },
  { markdownToHtml, stripMarkdown },
  { AUTH_CONFIG },
  { createAuthClient },
  { createFirestoreClient }
] = await Promise.all([
  import(withVersion("/config/languages.js")),
  import(withVersion("/config/i18n.js")),
  import(withVersion("/config/site-data.js")),
  import(withVersion("/data/notes.js")),
  import(withVersion("/data/blog-posts.js")),
  import(withVersion("/data/fortunes.js")),
  import(withVersion("/scripts/markdown.js")),
  import(withVersion("/config/auth.js")),
  import(withVersion("/scripts/auth-client.js")),
  import(withVersion("/scripts/firestore-client.js"))
]);

const state = {
  locale: DEFAULT_LOCALE,
  notes: [],
  blogs: [],
  activeNoteId: null,
  globalQuery: "",
  noteQuery: "",
  authUser: null,
  authMessage: "",
  fortuneResult: null,
  fortuneDrawnSession: false,
  fortuneHistory: [],
  profile: null,
  financePeriodsData: [],
  financePage: 1,
  financeTotalPages: 1,
  financePeriodsLabelKey: "financePeriodsByPeriod"
};

const enabledLanguages = LANGUAGE_OPTIONS.filter((item) => item.enabled);

const els = {
  languageSwitcher: document.querySelector("#language-switcher"),
  nav: document.querySelector("#main-nav"),
  pages: [...document.querySelectorAll(".page")],
  introText: document.querySelector("#intro-text"),
  avatar: document.querySelector("#avatar"),
  emailLink: document.querySelector("#email-link"),
  onlyfansLink: document.querySelector("#onlyfans-link"),
  alipayQr: document.querySelector("#alipay-qr"),
  wechatQr: document.querySelector("#wechat-qr"),
  zelleQr: document.querySelector("#zelle-qr"),
  globalSearchInput: document.querySelector("#global-search"),
  globalSearchButton: document.querySelector("#global-search-btn"),
  globalSearchResult: document.querySelector("#global-search-result"),
  notesList: document.querySelector("#notes-list"),
  noteTitle: document.querySelector("#note-title"),
  noteContent: document.querySelector("#note-content"),
  noteSearchWrap: document.querySelector("#note-search-wrap"),
  noteSearchInput: document.querySelector("#note-search"),
  noteSearchButton: document.querySelector("#note-search-btn"),
  noteSearchResult: document.querySelector("#note-search-result"),
  noteStructure: document.querySelector("#note-structure"),
  noteToc: document.querySelector("#note-toc"),
  blogList: document.querySelector("#blog-list"),
  authModal: document.querySelector("#auth-modal"),
  authOpenButton: document.querySelector("#auth-open-btn"),
  authCloseButton: document.querySelector("#auth-close-btn"),
  authLogoutButton: document.querySelector("#auth-logout-btn"),
  authUser: document.querySelector("#auth-user"),
  authEmail: document.querySelector("#auth-email"),
  authPassword: document.querySelector("#auth-password"),
  authConfirmPassword: document.querySelector("#auth-confirm-password"),
  authShowPassword: document.querySelector("#auth-show-password"),
  authLoginButton: document.querySelector("#auth-login-btn"),
  authRegisterButton: document.querySelector("#auth-register-btn"),
  authResetButton: document.querySelector("#auth-reset-btn"),
  authResendButton: document.querySelector("#auth-resend-btn"),
  authGoogleButton: document.querySelector("#auth-google-btn"),
  authGithubButton: document.querySelector("#auth-github-btn"),
  authAppleButton: document.querySelector("#auth-apple-btn"),
  authMessage: document.querySelector("#auth-message"),
  authLocaleSwitcher: document.querySelector("#auth-locale-switcher"),
  fortuneGuestGate: document.querySelector("#fortune-guest-gate"),
  fortuneMemberPanel: document.querySelector("#fortune-member-panel"),
  fortuneLoginButton: document.querySelector("#fortune-login-btn"),
  fortuneDrawButton: document.querySelector("#fortune-draw-btn"),
  fortuneDate: document.querySelector("#fortune-date"),
  fortuneDrawHint: document.querySelector("#fortune-draw-hint"),
  fortuneResultBody: document.querySelector("#fortune-result-body"),
  fortuneName: document.querySelector("#fortune-name"),
  fortuneOverall: document.querySelector("#fortune-overall"),
  fortuneLove: document.querySelector("#fortune-love"),
  fortuneCareer: document.querySelector("#fortune-career"),
  fortuneWealth: document.querySelector("#fortune-wealth"),
  fortuneHealth: document.querySelector("#fortune-health"),
  fortuneColor: document.querySelector("#fortune-color"),
  fortuneTime: document.querySelector("#fortune-time"),
  fortuneHistoryList: document.querySelector("#fortune-history-list"),
  financeGuestGate: document.querySelector("#finance-guest-gate"),
  financeNonVipGate: document.querySelector("#finance-nonvip-gate"),
  financeMemberPanel: document.querySelector("#finance-member-panel"),
  financeLoginButton: document.querySelector("#finance-login-btn"),
  financeGoShopButton: document.querySelector("#finance-go-shop-btn"),
  financeTypeSelect: document.querySelector("#finance-type-select"),
  financeCalcButton: document.querySelector("#finance-calc-btn"),
  financeInputs: document.querySelector("#finance-inputs"),
  financeAccessMessage: document.querySelector("#finance-access-message"),
  financeFormula: document.querySelector("#finance-formula"),
  financeResult: document.querySelector("#finance-result"),
  financePeriods: document.querySelector("#finance-periods"),
  shopGuestGate: document.querySelector("#shop-guest-gate"),
  shopMemberPanel: document.querySelector("#shop-member-panel"),
  shopLoginButton: document.querySelector("#shop-login-btn"),
  shopCoins: document.querySelector("#shop-coins"),
  shopRenameCards: document.querySelector("#shop-rename-cards"),
  shopBeautyCards: document.querySelector("#shop-beauty-cards"),
  shopBuyRenameButton: document.querySelector("#shop-buy-rename-btn"),
  shopBuyBeautyButton: document.querySelector("#shop-buy-beauty-btn"),
  shopBuyVipDayButton: document.querySelector("#shop-buy-vip-day-btn"),
  shopMessage: document.querySelector("#shop-message"),
  shopRedeemInput: document.querySelector("#shop-redeem-input"),
  shopRedeemButton: document.querySelector("#shop-redeem-btn"),
  shopRedeemMessage: document.querySelector("#shop-redeem-message"),
  profileGuestGate: document.querySelector("#profile-guest-gate"),
  profileMemberPanel: document.querySelector("#profile-member-panel"),
  profileLoginButton: document.querySelector("#profile-login-btn"),
  profileEmail: document.querySelector("#profile-email"),
  profileNickname: document.querySelector("#profile-nickname"),
  profileAvatar: document.querySelector("#profile-avatar"),
  profileUid: document.querySelector("#profile-uid"),
  profileCoins: document.querySelector("#profile-coins"),
  profileVipStatus: document.querySelector("#profile-vip-status"),
  profileVipExpire: document.querySelector("#profile-vip-expire"),
  profileRank: document.querySelector("#profile-rank"),
  profileExp: document.querySelector("#profile-exp"),
  profileExpFill: document.querySelector("#profile-exp-fill"),
  profileExpProgress: document.querySelector("#profile-exp-progress"),
  profileTitleList: document.querySelector("#profile-title-list"),
  profileCheckinStatus: document.querySelector("#profile-checkin-status"),
  profileCheckinButton: document.querySelector("#profile-checkin-btn"),
  profileCheckinFx: document.querySelector("#profile-checkin-fx"),
  profileRenameCards: document.querySelector("#profile-rename-cards"),
  profileBeautyCards: document.querySelector("#profile-beauty-cards"),
  profileNicknameInput: document.querySelector("#profile-nickname-input"),
  profileNicknameButton: document.querySelector("#profile-nickname-btn"),
  profileNicknameMessage: document.querySelector("#profile-nickname-message"),
  profileAvatarFile: document.querySelector("#profile-avatar-file"),
  profileAvatarFileButton: document.querySelector("#profile-avatar-file-btn"),
  profileAvatarMessage: document.querySelector("#profile-avatar-message")
};

const authRuntime = {
  enabled: false,
  client: null,
  busy: false,
  closeOnSuccess: false
};

const firestoreRuntime = {
  enabled: false,
  client: null
};

const FORTUNE_COST = 2;
const STARTER_COINS = 500;
const DAILY_SIGNIN_COINS = 5;
const RENAME_CARD_PRICE = 50;
const BEAUTY_CARD_PRICE = 100;
const VIP_DAY_PRICE = 50;
const VIP_DAY_MS = 24 * 60 * 60 * 1000;
const VIP_MONTH_DAYS = 30;
const VIP_YEAR_DAYS = 365;
const FINANCE_PAGE_SIZE = 20;
const FINANCE_MAX_PERIODS = 10000;
const TITLE_LEVELS = [
  { name: "小布丁", threshold: 50 },
  { name: "绿豆糕", threshold: 150 },
  { name: "美式派", threshold: 300 },
  { name: "泡芙", threshold: 500 },
  { name: "千层酥", threshold: 1000 },
  { name: "鲜果挞", threshold: 2000 },
  { name: "马卡龙", threshold: 5000 },
  { name: "提拉米苏", threshold: 10000 }
];

function getText(key, vars = {}) {
  const current = TEXTS[state.locale] || TEXTS[DEFAULT_LOCALE];
  const fallback = TEXTS[DEFAULT_LOCALE];
  let value = current[key] || fallback[key] || key;

  for (const [k, v] of Object.entries(vars)) {
    value = value.replace(`{${k}}`, String(v));
  }

  return value;
}

function getLocalizedValue(value) {
  if (value && typeof value === "object") {
    return value[state.locale] || value[DEFAULT_LOCALE] || Object.values(value)[0] || "";
  }
  return value || "";
}

function resolveLocalizedFile(filesLike) {
  if (!filesLike) return "";
  if (typeof filesLike === "string") return filesLike;

  const candidates = [state.locale, DEFAULT_LOCALE, "ja", "en", "zh-CN", ...Object.keys(filesLike)];
  for (const code of candidates) {
    if (filesLike[code]) return filesLike[code];
  }

  return "";
}

function versionedPath(path) {
  if (!path) return path;
  if (/^https?:\/\//i.test(path)) return path;
  return withVersion(path);
}

function getAuthEmail() {
  return state.authUser?.email || state.authUser?.providerData?.[0]?.email || "";
}

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getProfileStorageKey(uid) {
  return `profile-stats:${String(uid || "").trim()}`;
}

function createDefaultProfile() {
  return {
    coins: STARTER_COINS,
    exp: 0,
    lastCheckinDate: "",
    lastFortunePaidDate: "",
    vipUntil: 0,
    redeemedCodes: [],
    nickname: "",
    avatarUrl: "",
    renameCards: 0,
    beautyCards: 0
  };
}

function normalizeProfile(raw) {
  const base = createDefaultProfile();
  if (!raw || typeof raw !== "object") return base;
  return {
    coins: Number.isFinite(raw.coins) ? Math.max(0, Math.floor(raw.coins)) : base.coins,
    exp: Number.isFinite(raw.exp) ? Math.max(0, Math.floor(raw.exp)) : base.exp,
    lastCheckinDate: typeof raw.lastCheckinDate === "string" ? raw.lastCheckinDate : "",
    lastFortunePaidDate: typeof raw.lastFortunePaidDate === "string" ? raw.lastFortunePaidDate : "",
    vipUntil: Number.isFinite(raw.vipUntil) ? Math.max(0, raw.vipUntil) : 0,
    redeemedCodes: Array.isArray(raw.redeemedCodes)
      ? raw.redeemedCodes.map((item) => String(item || "").trim().toUpperCase()).filter(Boolean)
      : [],
    nickname: typeof raw.nickname === "string" ? raw.nickname.trim().slice(0, 32) : "",
    avatarUrl: typeof raw.avatarUrl === "string" ? raw.avatarUrl.trim().slice(0, 512) : "",
    renameCards: Number.isFinite(raw.renameCards) ? Math.max(0, Math.floor(raw.renameCards)) : 0,
    beautyCards: Number.isFinite(raw.beautyCards) ? Math.max(0, Math.floor(raw.beautyCards)) : 0
  };
}

function loadProfileByUid(uid) {
  if (!uid) return null;
  try {
    const raw = localStorage.getItem(getProfileStorageKey(uid));
    const parsed = raw ? JSON.parse(raw) : null;
    const profile = normalizeProfile(parsed);
    saveProfileByUid(uid, profile);
    return profile;
  } catch {
    const profile = createDefaultProfile();
    saveProfileByUid(uid, profile);
    return profile;
  }
}

async function syncVipToCloud(uid, vipUntil) {
  if (!uid || !firestoreRuntime.enabled || !firestoreRuntime.client) return;
  try {
    await firestoreRuntime.client.setVipUntil(uid, Number(vipUntil || 0));
  } catch (error) {
    console.warn("syncVipToCloud failed", error);
  }
}

async function pullVipFromCloud(uid) {
  if (!uid || !firestoreRuntime.enabled || !firestoreRuntime.client) return null;
  try {
    return await firestoreRuntime.client.getVipUntil(uid);
  } catch (error) {
    console.warn("pullVipFromCloud failed", error);
    return null;
  }
}

function saveProfileByUid(uid, profile) {
  if (!uid || !profile) return;
  const normalized = normalizeProfile(profile);
  localStorage.setItem(getProfileStorageKey(uid), JSON.stringify(normalized));
  syncVipToCloud(uid, normalized.vipUntil);
}

function setInlineMessage(element, message, isError = false) {
  if (!element) return;
  element.textContent = message || "";
  element.style.color = isError ? "#bb1654" : "";
}

function formatDateTime(timestamp) {
  if (!timestamp) return getText("profileVipNoExpire");
  const d = new Date(timestamp);
  if (Number.isNaN(d.getTime())) return getText("profileVipNoExpire");
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${y}-${m}-${day} ${hh}:${mm}`;
}

function getDisplayNickname() {
  const profileName = String(state.profile?.nickname || "").trim();
  if (profileName) return profileName;
  const authName = String(state.authUser?.displayName || "").trim();
  if (authName) return authName;
  const email = getAuthEmail();
  if (email.includes("@")) return email.split("@")[0];
  return "User";
}

function getDisplayAvatarUrl() {
  const profileAvatar = String(state.profile?.avatarUrl || "").trim();
  if (profileAvatar) return profileAvatar;
  const authAvatar = String(state.authUser?.photoURL || "").trim();
  if (authAvatar) return authAvatar;
  return versionedPath("/assets/avatar-placeholder.jpg");
}

function playCheckinEffect(expGain) {
  if (!els.profileCheckinFx) return;
  els.profileCheckinFx.textContent = getText("profileCheckinFx", { exp: expGain });
  els.profileCheckinFx.hidden = false;
  els.profileCheckinFx.classList.remove("show");
  void els.profileCheckinFx.offsetWidth;
  els.profileCheckinFx.classList.add("show");
  setTimeout(() => {
    if (!els.profileCheckinFx) return;
    els.profileCheckinFx.classList.remove("show");
    els.profileCheckinFx.hidden = true;
  }, 1800);
}

function renderTitleOverview() {
  if (!els.profileTitleList) return;
  els.profileTitleList.innerHTML = "";
  TITLE_LEVELS.forEach((level) => {
    const li = document.createElement("li");
    li.textContent = `${level.name} · ${level.threshold} EXP`;
    els.profileTitleList.appendChild(li);
  });
}

function getTitleProgress(exp) {
  const normalizedExp = Math.max(0, Math.floor(Number(exp) || 0));
  const firstThreshold = TITLE_LEVELS[0].threshold;
  if (normalizedExp < firstThreshold) {
    return {
      currentName: TITLE_LEVELS[0].name,
      ratio: normalizedExp / Math.max(1, firstThreshold),
      label: getText("profileExpProgress", {
        need: firstThreshold - normalizedExp,
        current: normalizedExp,
        next: firstThreshold
      })
    };
  }

  let currentIndex = 0;
  for (let i = 0; i < TITLE_LEVELS.length; i += 1) {
    if (normalizedExp >= TITLE_LEVELS[i].threshold) currentIndex = i;
  }
  const currentLevel = TITLE_LEVELS[currentIndex];
  const nextLevel = TITLE_LEVELS[currentIndex + 1] || null;

  if (!nextLevel) {
    return {
      currentName: currentLevel.name,
      ratio: 1,
      label: getText("profileExpProgressMax", { current: normalizedExp })
    };
  }

  const gap = Math.max(1, nextLevel.threshold - currentLevel.threshold);
  const got = Math.max(0, normalizedExp - currentLevel.threshold);
  const ratio = Math.min(1, got / gap);
  const need = Math.max(0, nextLevel.threshold - normalizedExp);
  return {
    currentName: currentLevel.name,
    ratio,
    label: getText("profileExpProgress", {
      need,
      current: normalizedExp,
      next: nextLevel.threshold
    })
  };
}

function spendCoins(cost) {
  if (!state.profile) return false;
  const safeCost = Math.max(0, Math.floor(Number(cost) || 0));
  if (state.profile.coins < safeCost) return false;
  state.profile.coins -= safeCost;
  saveProfileByUid(state.authUser?.uid, state.profile);
  return true;
}

function hashString(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function buildDailyFortune(email, dateKey) {
  const seed = `${email}|${dateKey}`;
  const base = hashString(seed);
  const iCard = base % FORTUNE_POOL.length;
  const iColor = hashString(`${seed}|color`) % LUCKY_COLORS.length;
  const iTime = hashString(`${seed}|time`) % LUCKY_TIMES.length;

  return {
    dateKey,
    cardIndex: iCard,
    colorIndex: iColor,
    timeIndex: iTime,
    card: FORTUNE_POOL[iCard],
    color: LUCKY_COLORS[iColor],
    time: LUCKY_TIMES[iTime]
  };
}

function getFortuneHistoryKey(uid) {
  return `fortune-history:${String(uid || "").trim()}`;
}

function loadFortuneHistory(uid) {
  if (!uid) return [];
  try {
    const raw = localStorage.getItem(getFortuneHistoryKey(uid));
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 7);
  } catch {
    return [];
  }
}

function saveFortuneHistory(uid, history) {
  if (!uid) return;
  localStorage.setItem(getFortuneHistoryKey(uid), JSON.stringify(history.slice(0, 7)));
}

function addFortuneHistory(uid, result) {
  if (!uid || !result) return;
  const history = loadFortuneHistory(uid).filter((item) => item.dateKey !== result.dateKey);
  history.unshift({
    dateKey: result.dateKey,
    cardIndex: result.cardIndex,
    colorIndex: result.colorIndex,
    timeIndex: result.timeIndex
  });
  saveFortuneHistory(uid, history);
}

function getFortuneFromRecord(record, email) {
  const card = FORTUNE_POOL[record.cardIndex] || FORTUNE_POOL[0];
  const color = LUCKY_COLORS[record.colorIndex] || LUCKY_COLORS[0];
  const time = LUCKY_TIMES[record.timeIndex] || LUCKY_TIMES[0];
  return {
    ...record,
    card,
    color,
    time,
    email
  };
}

function renderFortuneHistory(uid, email) {
  if (!els.fortuneHistoryList) return;
  const history = loadFortuneHistory(uid);
  els.fortuneHistoryList.innerHTML = "";

  if (!history.length) {
    const li = document.createElement("li");
    li.textContent = getText("fortuneHistoryEmpty");
    els.fortuneHistoryList.appendChild(li);
    return;
  }

  history.forEach((item) => {
    const resolved = getFortuneFromRecord(item, email);
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "tap-bounce fortune-history-btn";
    button.textContent = `${item.dateKey} - ${getLocalizedValue(resolved.card.name)}`;
    button.addEventListener("click", () => {
      state.fortuneResult = resolved;
      state.fortuneDrawnSession = true;
      renderFortunePanel();
      playFortuneReveal();
    });
    li.appendChild(button);
    els.fortuneHistoryList.appendChild(li);
  });
}

function setAuthMessage(message, isError = false) {
  state.authMessage = message || "";
  if (!els.authMessage) return;
  els.authMessage.textContent = state.authMessage;
  els.authMessage.style.color = isError ? "#bb1654" : "";
}

function openAuthModal() {
  if (!els.authModal) return;
  els.authModal.hidden = false;
}

function closeAuthModal() {
  if (!els.authModal) return;
  els.authModal.hidden = true;
  if (els.authPassword) els.authPassword.value = "";
  if (els.authConfirmPassword) els.authConfirmPassword.value = "";
  if (els.authShowPassword) els.authShowPassword.checked = false;
  if (els.authPassword) els.authPassword.type = "password";
  if (els.authConfirmPassword) els.authConfirmPassword.type = "password";
  setAuthMessage("");
  authRuntime.closeOnSuccess = false;
}

function setAuthBusy(busy) {
  authRuntime.busy = busy;
  const buttons = [
    els.authLoginButton,
    els.authRegisterButton,
    els.authResetButton,
    els.authResendButton,
    els.authGoogleButton,
    els.authGithubButton,
    els.authAppleButton
  ];
  buttons.forEach((button) => {
    if (!button) return;
    button.disabled = busy;
  });
}

function renderAuthState() {
  if (!els.authOpenButton || !els.authLogoutButton || !els.authUser) return;

  if (!authRuntime.enabled) {
    els.authOpenButton.textContent = getText("authOpen");
    els.authOpenButton.disabled = true;
    els.authLogoutButton.hidden = true;
    els.authUser.textContent = getText("authConfigMissing");
    return;
  }

  const signedIn = Boolean(state.authUser);
  const email = getAuthEmail();
  els.authOpenButton.disabled = false;
  els.authOpenButton.hidden = signedIn;
  els.authLogoutButton.hidden = !signedIn;
  els.authOpenButton.textContent = getText("authOpen");
  els.authLogoutButton.textContent = getText("authLogout");
  els.authUser.textContent = signedIn
    ? getText("authSignedInAs", { email: email || "user" })
    : getText("authSignedOut");
}

function applyAuthI18n() {
  if (els.authOpenButton) els.authOpenButton.textContent = getText("authOpen");
  if (els.authLogoutButton) els.authLogoutButton.textContent = getText("authLogout");
  if (els.authLoginButton) els.authLoginButton.textContent = getText("authLogin");
  if (els.authRegisterButton) els.authRegisterButton.textContent = getText("authRegister");
  if (els.authResetButton) els.authResetButton.textContent = getText("authResetPassword");
  if (els.authResendButton) els.authResendButton.textContent = getText("authResendVerify");
  if (els.authGoogleButton) {
    const label = getText("authGoogle");
    els.authGoogleButton.innerHTML = `<img class="google-logo" src="/assets/google-logo.svg" alt="" /><span>${label}</span>`;
    els.authGoogleButton.classList.add("auth-provider-with-icon");
  }
  if (els.authGithubButton) els.authGithubButton.textContent = getText("authGithub");
  if (els.authAppleButton) els.authAppleButton.textContent = getText("authApple");
  if (els.fortuneDrawButton) els.fortuneDrawButton.textContent = getText("fortuneDrawBtn");
  if (els.fortuneLoginButton) els.fortuneLoginButton.textContent = getText("fortuneLoginBtn");
  if (els.authEmail) els.authEmail.placeholder = getText("authEmailPlaceholder");
  if (els.authPassword) els.authPassword.placeholder = getText("authPasswordPlaceholder");
  if (els.authConfirmPassword) els.authConfirmPassword.placeholder = getText("authConfirmPasswordPlaceholder");
  if (els.authGoogleButton) els.authGoogleButton.hidden = !AUTH_CONFIG.providers?.google;
  if (els.authGithubButton) els.authGithubButton.hidden = !AUTH_CONFIG.providers?.github;
  if (els.authAppleButton) els.authAppleButton.hidden = !AUTH_CONFIG.providers?.apple;
}

function renderFortunePanel() {
  if (!els.fortuneGuestGate || !els.fortuneMemberPanel) return;
  const signedIn = Boolean(state.authUser);
  els.fortuneGuestGate.hidden = signedIn;
  els.fortuneMemberPanel.hidden = !signedIn;

  if (!signedIn) {
    state.fortuneResult = null;
    state.fortuneDrawnSession = false;
    return;
  }

  const uid = state.authUser.uid || "";
  const email = getAuthEmail();
  const today = getTodayKey();
  const paidToday = state.profile?.lastFortunePaidDate === today;
  const currentCoins = Number(state.profile?.coins || 0);
  const canAfford = currentCoins >= FORTUNE_COST;
  renderFortuneHistory(uid, email);
  els.fortuneDate.textContent = `${getText("fortuneToday")} · ${today}`;

  const hasResult =
    state.fortuneDrawnSession &&
    state.fortuneResult &&
    state.fortuneResult.email === email &&
    state.fortuneResult.dateKey === today;

  els.fortuneDrawButton.hidden = hasResult;
  els.fortuneDrawButton.disabled = !paidToday && !canAfford;
  els.fortuneDrawHint.hidden = hasResult;
  els.fortuneResultBody.hidden = !hasResult;
  els.fortuneDrawHint.textContent = paidToday
    ? getText("fortunePaidTodayHint")
    : canAfford
      ? `${getText("fortuneDrawHint")} ${getText("fortuneCostHint", { cost: FORTUNE_COST, coins: currentCoins })}`
      : getText("fortuneNeedCoins", { cost: FORTUNE_COST });
  if (!hasResult) return;

  const r = state.fortuneResult;
  const card = r.card;
  els.fortuneName.textContent = getLocalizedValue(card.name);
  els.fortuneOverall.textContent = getLocalizedValue(card.overall);
  els.fortuneLove.textContent = getLocalizedValue(card.love);
  els.fortuneCareer.textContent = getLocalizedValue(card.career);
  els.fortuneWealth.textContent = getLocalizedValue(card.wealth);
  els.fortuneHealth.textContent = getLocalizedValue(card.health);
  els.fortuneColor.textContent = getLocalizedValue(r.color);
  els.fortuneTime.textContent = getLocalizedValue(r.time);
}

function renderProfilePanel() {
  if (!els.profileGuestGate || !els.profileMemberPanel) return;

  const signedIn = Boolean(state.authUser);
  els.profileGuestGate.hidden = signedIn;
  els.profileMemberPanel.hidden = !signedIn;

  if (!signedIn || !state.profile) return;

  const profile = state.profile;
  const email = getAuthEmail() || "-";
  const uid = state.authUser?.uid || "-";
  const nickname = getDisplayNickname();
  const avatarUrl = getDisplayAvatarUrl();
  const vipActive = Number(profile.vipUntil || 0) > Date.now();
  const titleInfo = getTitleProgress(profile.exp);
  const checkedToday = profile.lastCheckinDate === getTodayKey();

  if (els.profileEmail) els.profileEmail.textContent = email;
  if (els.profileNickname) els.profileNickname.textContent = nickname;
  if (els.profileAvatar) {
    els.profileAvatar.src = avatarUrl;
    els.profileAvatar.onerror = () => {
      els.profileAvatar.src = versionedPath("/assets/avatar-placeholder.jpg");
    };
  }
  if (els.profileUid) els.profileUid.textContent = uid;
  if (els.profileCoins) els.profileCoins.textContent = String(profile.coins);
  if (els.profileRenameCards) els.profileRenameCards.textContent = String(profile.renameCards || 0);
  if (els.profileBeautyCards) els.profileBeautyCards.textContent = String(profile.beautyCards || 0);
  if (els.profileVipStatus) {
    els.profileVipStatus.textContent = vipActive ? getText("profileVipActive") : getText("profileVipInactive");
  }
  if (els.profileVipExpire) {
    els.profileVipExpire.textContent = vipActive
      ? formatDateTime(profile.vipUntil)
      : getText("profileVipNoExpire");
  }
  if (els.profileRank) els.profileRank.textContent = titleInfo.currentName;
  if (els.profileExp) els.profileExp.textContent = String(profile.exp);
  if (els.profileExpFill) els.profileExpFill.style.width = `${Math.round(titleInfo.ratio * 100)}%`;
  if (els.profileExpProgress) els.profileExpProgress.textContent = titleInfo.label;

  if (els.profileCheckinStatus) {
    els.profileCheckinStatus.textContent = checkedToday
      ? getText("profileCheckinAlready")
      : getText("profileCheckinReady");
  }
  if (els.profileCheckinButton) {
    els.profileCheckinButton.disabled = checkedToday;
    els.profileCheckinButton.classList.toggle("is-done", checkedToday);
  }
}

function renderShopPanel() {
  if (!els.shopGuestGate || !els.shopMemberPanel) return;
  const signedIn = Boolean(state.authUser);
  els.shopGuestGate.hidden = signedIn;
  els.shopMemberPanel.hidden = !signedIn;
  if (!signedIn || !state.profile) return;

  if (els.shopCoins) els.shopCoins.textContent = String(state.profile.coins || 0);
  if (els.shopRenameCards) els.shopRenameCards.textContent = String(state.profile.renameCards || 0);
  if (els.shopBeautyCards) els.shopBeautyCards.textContent = String(state.profile.beautyCards || 0);
}

function isVipActive() {
  return Number(state.profile?.vipUntil || 0) > Date.now();
}

function formatCurrency(value) {
  const n = Number(value || 0);
  return new Intl.NumberFormat(state.locale || "zh-CN", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2
  }).format(n);
}

function formatPercent(value) {
  return `${Number(value || 0).toFixed(2)}%`;
}

function getFinanceFieldDefs(type) {
  const defs = {
    compound: [
      { key: "pv", label: getText("financeInputPv"), value: 10000 },
      { key: "rate", label: getText("financeInputRatePerPeriod"), value: 0.6 },
      { key: "periods", label: getText("financeInputPeriods"), value: 360 }
    ],
    sip: [
      { key: "payment", label: getText("financeInputPaymentPerPeriod"), value: 500 },
      { key: "rate", label: getText("financeInputRatePerPeriod"), value: 0.65 },
      { key: "periods", label: getText("financeInputPeriods"), value: 240 }
    ],
    loan: [
      { key: "principal", label: getText("financeInputLoanPrincipal"), value: 300000 },
      { key: "rate", label: getText("financeInputRatePerPeriod"), value: 0.35 },
      { key: "periods", label: getText("financeInputPeriods"), value: 360 }
    ],
    fire: [
      { key: "expense", label: getText("financeInputExpense"), value: 2500 },
      {
        key: "expenseUnit",
        label: getText("financeInputExpenseUnit"),
        type: "select",
        value: "month",
        options: [
          { value: "day", label: getText("financeUnitDay") },
          { value: "week", label: getText("financeUnitWeek") },
          { value: "month", label: getText("financeUnitMonth") },
          { value: "year", label: getText("financeUnitYear") }
        ]
      },
      { key: "swr", label: getText("financeInputSwr"), value: 4 },
      { key: "current", label: getText("financeInputCurrentPortfolio"), value: 50000 },
      { key: "payment", label: getText("financeInputPaymentPerPeriod"), value: 800 },
      { key: "rate", label: getText("financeInputRatePerPeriod"), value: 0.6 }
    ]
  };
  return defs[type] || defs.compound;
}

function renderFinanceInputs() {
  if (!els.financeInputs || !els.financeTypeSelect) return;
  const type = els.financeTypeSelect.value || "compound";
  const fields = getFinanceFieldDefs(type);
  els.financeInputs.innerHTML = "";
  fields.forEach((f) => {
    const row = document.createElement("label");
    row.className = "finance-input-row";
    const span = document.createElement("span");
    span.textContent = f.label;
    if (f.type === "select") {
      const select = document.createElement("select");
      select.dataset.field = f.key;
      (f.options || []).forEach((option) => {
        const item = document.createElement("option");
        item.value = String(option.value);
        item.textContent = String(option.label);
        select.appendChild(item);
      });
      select.value = String(f.value);
      row.append(span, select);
    } else {
      const input = document.createElement("input");
      input.type = "number";
      input.step = "any";
      input.value = String(f.value);
      input.dataset.field = f.key;
      row.append(span, input);
    }
    els.financeInputs.appendChild(row);
  });
}

function readFinanceValues() {
  const values = {};
  if (!els.financeInputs) return values;
  els.financeInputs.querySelectorAll("[data-field]").forEach((fieldNode) => {
    const key = fieldNode.dataset.field;
    if (!key) return;
    if (fieldNode instanceof HTMLSelectElement) {
      values[key] = String(fieldNode.value || "");
    } else {
      values[key] = Number(fieldNode.value || 0);
    }
  });
  return values;
}

function setFinanceAccessMessage(message, isError = false) {
  if (!els.financeAccessMessage) return;
  els.financeAccessMessage.textContent = message || "";
  els.financeAccessMessage.style.color = isError ? "#bb1654" : "";
}

function clampPeriodCount(value) {
  const n = Math.max(1, Math.round(Number(value || 1)));
  return Math.min(FINANCE_MAX_PERIODS, n);
}

function renderFinanceSchedulePage() {
  if (!els.financePeriods) return;
  const rows = Array.isArray(state.financePeriodsData) ? state.financePeriodsData : [];
  if (!rows.length) {
    els.financePeriods.innerHTML = "";
    return;
  }
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / FINANCE_PAGE_SIZE));
  state.financeTotalPages = totalPages;
  state.financePage = Math.min(totalPages, Math.max(1, state.financePage || 1));
  const start = (state.financePage - 1) * FINANCE_PAGE_SIZE;
  const pageRows = rows.slice(start, start + FINANCE_PAGE_SIZE);
  const header = getText(state.financePeriodsLabelKey || "financePeriodsByPeriod");
  let html = `<h4>${header}</h4><table><thead><tr><th>${getText("financeColPeriod")}</th><th>${getText("financeColValue")}</th></tr></thead><tbody>`;
  pageRows.forEach((row) => {
    html += `<tr><td>${row.period}</td><td>${formatCurrency(row.value)}</td></tr>`;
  });
  html += `</tbody></table>
    <div class="finance-pagination">
      <button type="button" class="tap-bounce" data-fin-page-action="first">${getText("financePageFirst")}</button>
      <button type="button" class="tap-bounce" data-fin-page-action="prev">${getText("financePagePrev")}</button>
      <span>${getText("financePageInfo", { current: state.financePage, total: totalPages, count: total })}</span>
      <button type="button" class="tap-bounce" data-fin-page-action="next">${getText("financePageNext")}</button>
      <button type="button" class="tap-bounce" data-fin-page-action="last">${getText("financePageLast")}</button>
      <input id="finance-page-input" type="number" min="1" max="${totalPages}" value="${state.financePage}" />
      <button type="button" class="tap-bounce" data-fin-page-action="go">${getText("financePageGo")}</button>
    </div>`;
  els.financePeriods.innerHTML = html;
}

function renderFinanceSchedule(periods, labelKey = "financePeriodsByPeriod") {
  state.financePeriodsData = Array.isArray(periods) ? periods : [];
  state.financePeriodsLabelKey = labelKey;
  state.financePage = 1;
  renderFinanceSchedulePage();
}

async function verifyFinanceAccess(type) {
  if (!state.authUser) return false;
  if (!isVipActive()) return false;
  if (!firestoreRuntime.enabled || !firestoreRuntime.client) return true;
  try {
    await firestoreRuntime.client.createFinanceCheck(state.authUser.uid || "", { action: "calc", type });
    return true;
  } catch (error) {
    console.warn("finance access denied by backend rule", error);
    return false;
  }
}

async function runFinanceCalc() {
  if (!els.financeTypeSelect || !els.financeFormula || !els.financeResult) return;
  if (!state.authUser || !isVipActive()) {
    renderFinancePanel();
    setFinanceAccessMessage(getText("financeNeedVip"), true);
    return;
  }
  const type = els.financeTypeSelect.value || "compound";
  const accessGranted = await verifyFinanceAccess(type);
  if (!accessGranted) {
    renderFinancePanel();
    setFinanceAccessMessage(getText("financeBackendDenied"), true);
    return;
  }
  setFinanceAccessMessage("");
  const v = readFinanceValues();

  if (type === "compound") {
    const pv = Math.max(0, v.pv || 0);
    const i = (v.rate || 0) / 100;
    const periodsCount = clampPeriodCount(v.periods || 1);
    const fv = pv * (1 + i) ** periodsCount;
    const periods = [];
    for (let k = 1; k <= periodsCount; k += 1) {
      periods.push({ period: `${k}`, value: pv * (1 + i) ** k });
    }
    els.financeFormula.innerHTML = "$$FV = PV\\cdot(1+i)^N$$";
    els.financeResult.innerHTML = `
      <p><strong>${getText("financeResultFv")}</strong> ${formatCurrency(fv)}</p>
      <p class="small">\\(FV = ${pv.toFixed(2)}\\cdot(1+${i.toFixed(6)})^{${periodsCount}}\\)</p>
    `;
    await renderMath(els.financeFormula);
    await renderMath(els.financeResult);
    renderFinanceSchedule(periods, "financePeriodsByPeriod");
    return;
  }

  if (type === "sip") {
    const m = Math.max(0, v.payment || 0);
    const i = (v.rate || 0) / 100;
    const periodsCount = clampPeriodCount(v.periods || 1);
    const fv = i === 0 ? m * periodsCount : m * (((1 + i) ** periodsCount - 1) / i);
    const periods = [];
    for (let k = 1; k <= periodsCount; k += 1) {
      const val = i === 0 ? m * k : m * (((1 + i) ** k - 1) / i);
      periods.push({ period: `${k}`, value: val });
    }
    els.financeFormula.innerHTML = "$$FV = PMT\\cdot\\frac{(1+i)^N-1}{i}$$";
    const sipLatex = i === 0
      ? `\\(FV = ${m.toFixed(2)}\\cdot${periodsCount}\\)`
      : `\\(FV = ${m.toFixed(2)}\\cdot\\frac{(1+${i.toFixed(6)})^{${periodsCount}}-1}{${i.toFixed(6)}}\\)`;
    els.financeResult.innerHTML = `
      <p><strong>${getText("financeResultFv")}</strong> ${formatCurrency(fv)}</p>
      <p class="small">${sipLatex}</p>
    `;
    await renderMath(els.financeFormula);
    await renderMath(els.financeResult);
    renderFinanceSchedule(periods, "financePeriodsByPeriod");
    return;
  }

  if (type === "loan") {
    const p = Math.max(0, v.principal || 0);
    const periodsCount = clampPeriodCount(v.periods || 1);
    const i = (v.rate || 0) / 100;
    const payment = i === 0 ? p / periodsCount : (p * i * (1 + i) ** periodsCount) / ((1 + i) ** periodsCount - 1);
    let balance = p;
    const periods = [];
    for (let k = 1; k <= periodsCount; k += 1) {
      const interest = i === 0 ? 0 : balance * i;
      const principalPart = payment - interest;
      balance = Math.max(0, balance - principalPart);
      periods.push({ period: `${k}`, value: balance });
    }
    els.financeFormula.innerHTML = "$$PMT = P\\cdot\\frac{i(1+i)^N}{(1+i)^N-1}$$";
    const loanLatex = i === 0
      ? `\\(PMT = \\frac{${p.toFixed(2)}}{${periodsCount}}\\)`
      : `\\(PMT = ${p.toFixed(2)}\\cdot\\frac{${i.toFixed(6)}(1+${i.toFixed(6)})^{${periodsCount}}}{(1+${i.toFixed(6)})^{${periodsCount}}-1}\\)`;
    els.financeResult.innerHTML = `
      <p><strong>${getText("financeResultPaymentPerPeriod")}</strong> ${formatCurrency(payment)}</p>
      <p class="small">${loanLatex}</p>
    `;
    await renderMath(els.financeFormula);
    await renderMath(els.financeResult);
    renderFinanceSchedule(periods, "financePeriodsBalance");
    return;
  }

  const expense = Math.max(0, v.expense || 0);
  const expenseUnit = String(v.expenseUnit || "month");
  const unitMap = { day: 365, week: 52, month: 12, year: 1 };
  const annualExpense = expense * (unitMap[expenseUnit] || 12);
  const swr = Math.max(0.1, v.swr || 4) / 100;
  const current = Math.max(0, v.current || 0);
  const m = Math.max(0, v.payment || 0);
  const i = (v.rate || 0) / 100;
  const target = annualExpense / swr;
  let balance = current;
  let period = 0;
  const periods = [];
  while (balance < target && period < FINANCE_MAX_PERIODS) {
    period += 1;
    balance = balance * (1 + i) + m;
    periods.push({ period: `${period}`, value: balance });
  }
  if (period >= FINANCE_MAX_PERIODS) {
    setFinanceAccessMessage(getText("financePeriodCapHint", { max: FINANCE_MAX_PERIODS }), true);
  }
  els.financeFormula.innerHTML = "$$Target = \\frac{Expense_{annual}}{SWR}$$";
  els.financeResult.innerHTML = `
    <p><strong>${getText("financeResultTarget")}</strong> ${formatCurrency(target)}</p>
    <p><strong>${getText("financeResultTime")}</strong> ${period} ${getText("financePeriodUnit")}</p>
    <p><strong>${getText("financeResultReturn")}</strong> ${formatPercent((v.rate || 0))}</p>
    <p class="small">\\(Target = \\frac{${annualExpense.toFixed(2)}}{${swr.toFixed(6)}}\\)</p>
  `;
  await renderMath(els.financeFormula);
  await renderMath(els.financeResult);
  renderFinanceSchedule(periods, "financePeriodsByPeriod");
}

function renderFinancePanel() {
  if (!els.financeGuestGate || !els.financeNonVipGate || !els.financeMemberPanel) return;
  const signedIn = Boolean(state.authUser);
  const vip = isVipActive();
  els.financeGuestGate.hidden = signedIn;
  els.financeNonVipGate.hidden = !signedIn || vip;
  els.financeMemberPanel.hidden = !signedIn || !vip;

  if (!signedIn || !vip) {
    state.financePeriodsData = [];
    state.financePage = 1;
    state.financeTotalPages = 1;
    if (els.financePeriods) els.financePeriods.innerHTML = "";
    if (els.financeResult) els.financeResult.innerHTML = "";
    if (els.financeFormula) els.financeFormula.textContent = "";
    if (signedIn) {
      setFinanceAccessMessage(getText("financeNeedVip"), true);
    } else {
      setFinanceAccessMessage("");
    }
    return;
  }

  setFinanceAccessMessage("");
  if (signedIn && vip && els.financeInputs && !els.financeInputs.children.length) {
    renderFinanceInputs();
    void runFinanceCalc();
  }
}

function resolveGiftCodeReward(code) {
  const match = /^ILOVEZUOXI(\d{1,4})$/i.exec(String(code || "").trim());
  if (!match) return null;
  const serial = Number.parseInt(match[1], 10);
  if (!Number.isFinite(serial) || serial < 1 || serial > 2000) return null;
  if (serial <= 500) return { coins: 500, type: "coins500" };
  if (serial <= 1000) return { exp: 100, type: "exp100" };
  if (serial <= 1500) return { vipDays: VIP_MONTH_DAYS, type: "vipMonth" };
  return { vipDays: VIP_YEAR_DAYS, type: "vipYear" };
}

function applyRewardToProfile(profile, reward) {
  if (!profile || !reward) return;
  profile.coins += Number(reward.coins || 0);
  profile.exp += Number(reward.exp || 0);
  if (reward.vipDays) {
    const base = Math.max(Date.now(), Number(profile.vipUntil || 0));
    profile.vipUntil = base + Number(reward.vipDays) * VIP_DAY_MS;
  }
}

function playFortuneReveal() {
  if (!els.fortuneMemberPanel || els.fortuneMemberPanel.hidden) return;
  els.fortuneMemberPanel.classList.remove("reveal");
  // Force reflow to replay animation class.
  void els.fortuneMemberPanel.offsetWidth;
  els.fortuneMemberPanel.classList.add("reveal");
}

function translateAuthError(error, fallbackText) {
  const code = error?.code || "";
  const keyByCode = {
    "auth/invalid-email": "authErrInvalidEmail",
    "auth/invalid-login-credentials": "authErrWrongPassword",
    "auth/wrong-password": "authErrWrongPassword",
    "auth/invalid-credential": "authErrInvalidCredential",
    "auth/user-not-found": "authErrUserNotFound",
    "auth/too-many-requests": "authErrTooManyRequests",
    "auth/popup-blocked": "authErrPopupBlocked",
    "auth/popup-closed-by-user": "authErrPopupClosed",
    "auth/weak-password": "authErrWeakPassword",
    "auth/email-already-in-use": "authErrEmailInUse",
    "auth/network-request-failed": "authErrNetwork"
    ,
    "auth/email-not-verified": "authErrEmailNotVerified"
  };

  if (String(error?.message || "").includes("Provider is disabled")) {
    return getText("authErrProviderDisabled");
  }

  const key = keyByCode[code];
  if (key) return getText(key);
  return fallbackText || getText("authActionFailed");
}

async function runAuthAction(action, fallbackErrorText) {
  if (!authRuntime.client || authRuntime.busy) return;

  try {
    setAuthBusy(true);
    await action();
    setAuthMessage(getText("authActionSuccess"));
    return true;
  } catch (error) {
    console.error(error);
    authRuntime.closeOnSuccess = false;
    setAuthMessage(translateAuthError(error, fallbackErrorText), true);
    return false;
  } finally {
    setAuthBusy(false);
  }
}

async function initFirestore() {
  if (!AUTH_CONFIG.enabled) {
    firestoreRuntime.enabled = false;
    return;
  }
  try {
    firestoreRuntime.client = await createFirestoreClient(AUTH_CONFIG);
    firestoreRuntime.enabled = true;
  } catch (error) {
    console.warn("Firestore init failed, fallback to local checks.", error);
    firestoreRuntime.enabled = false;
  }
}

async function initAuth() {
  if (!AUTH_CONFIG.enabled) {
    authRuntime.enabled = false;
    renderAuthState();
    return;
  }

  try {
    authRuntime.client = await createAuthClient(AUTH_CONFIG);
    authRuntime.enabled = true;
    await authRuntime.client.completeProviderRedirect();

    authRuntime.client.onAuthStateChange(async (user) => {
      state.authUser = user || null;
      state.fortuneDrawnSession = false;
      state.fortuneResult = null;
      state.profile = state.authUser ? loadProfileByUid(state.authUser.uid || "") : null;
      if (state.authUser && state.profile) {
        const cloudVip = await pullVipFromCloud(state.authUser.uid || "");
        if (Number.isFinite(cloudVip)) {
          state.profile.vipUntil = Math.max(0, Number(cloudVip || 0));
          saveProfileByUid(state.authUser.uid || "", state.profile);
        } else {
          await syncVipToCloud(state.authUser.uid || "", state.profile.vipUntil);
        }
      }
      renderAuthState();
      renderFortunePanel();
      renderFinancePanel();
      renderShopPanel();
      renderProfilePanel();
      if (state.authUser && authRuntime.closeOnSuccess) {
        closeAuthModal();
      }
    });
  } catch (error) {
    console.error(error);
    authRuntime.enabled = false;
  }

  renderAuthState();
  renderFortunePanel();
  renderFinancePanel();
  renderShopPanel();
  renderProfilePanel();
}

function createSakuraPetal() {
  const layer = document.querySelector(".sakura-layer");
  if (!layer) return;

  const petal = document.createElement("span");
  petal.className = "petal";

  const startLeft = Math.random() * 100;
  const drift = `${(Math.random() * 40 - 20).toFixed(1)}vw`;
  const duration = 7 + Math.random() * 9;

  petal.style.left = `${startLeft}vw`;
  petal.style.setProperty("--drift", drift);
  petal.style.animationDuration = `${duration.toFixed(1)}s`;

  layer.appendChild(petal);
  setTimeout(() => petal.remove(), duration * 1000);
}

function startSakura() {
  for (let i = 0; i < 18; i += 1) {
    setTimeout(createSakuraPetal, i * 220);
  }
  setInterval(createSakuraPetal, 420);
}

function renderLanguageSwitcher() {
  els.languageSwitcher.innerHTML = "";

  enabledLanguages.forEach((lang) => {
    const button = document.createElement("button");
    button.className = `lang-btn tap-bounce${lang.code === state.locale ? " active" : ""}`;
    button.textContent = lang.label;
    button.type = "button";

    button.addEventListener("click", async () => {
      if (lang.code === state.locale) return;
      state.locale = lang.code;
      localStorage.setItem("preferred-locale", lang.code);
      await reloadLocalizedContent();
      refreshAllViews();
    });

    els.languageSwitcher.appendChild(button);
  });
}

function renderAuthLocaleSwitcher() {
  if (!els.authLocaleSwitcher) return;
  els.authLocaleSwitcher.innerHTML = "";

  enabledLanguages.forEach((lang) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `tap-bounce auth-locale-btn${lang.code === state.locale ? " active" : ""}`;
    button.textContent = lang.label;
    button.addEventListener("click", async () => {
      if (lang.code === state.locale) return;
      state.locale = lang.code;
      localStorage.setItem("preferred-locale", lang.code);
      await reloadLocalizedContent();
      await refreshAllViews();
      openAuthModal();
    });
    els.authLocaleSwitcher.appendChild(button);
  });
}

function applyI18n() {
  document.documentElement.lang = state.locale;

  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.getAttribute("data-i18n");
    node.textContent = getText(key);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    const key = node.getAttribute("data-i18n-placeholder");
    if (key && "placeholder" in node) {
      node.placeholder = getText(key);
    }
  });

  els.globalSearchInput.placeholder = getText("searchAllPlaceholder");
  els.noteSearchInput.placeholder = getText("searchInNotePlaceholder");
  els.introText.textContent = getLocalizedValue(SITE_DATA.profile.intro);
  applyAuthI18n();
  renderAuthState();
  renderFortunePanel();
  renderFinancePanel();
  renderShopPanel();
  renderTitleOverview();
  renderProfilePanel();

  if (!state.activeNoteId) {
    els.noteTitle.textContent = getText("noteEmpty");
  }
}

function setProfile() {
  els.avatar.src = versionedPath(SITE_DATA.profile.avatar);
  els.avatar.onerror = () => {
    els.avatar.src = versionedPath("/assets/avatar-placeholder.svg");
  };

  els.alipayQr.src = versionedPath(SITE_DATA.donate.alipayQr);
  els.alipayQr.onerror = () => {
    els.alipayQr.src = versionedPath("/assets/alipay-placeholder.svg");
  };
  els.wechatQr.src = versionedPath(SITE_DATA.donate.wechatQr);
  els.wechatQr.onerror = () => {
    els.wechatQr.src = versionedPath("/assets/wechat-placeholder.svg");
  };
  els.zelleQr.src = versionedPath(SITE_DATA.donate.zelleQr);
  els.zelleQr.onerror = () => {
    els.zelleQr.src = versionedPath("/assets/zelle-placeholder.svg");
  };

  els.emailLink.href = SITE_DATA.profile.email;
  els.onlyfansLink.href = SITE_DATA.profile.onlyfans.href;
}

async function fetchTextContent(filePath) {
  if (!filePath) return "";
  const response = await fetch(versionedPath(filePath), { cache: "no-store" });
  if (!response.ok) throw new Error(`Failed to load file: ${filePath}`);
  return response.text();
}

async function loadNotes() {
  const tasks = NOTES.map(async (note) => {
    const filePath = resolveLocalizedFile(note.files || note.file);
    let raw = "";

    try {
      raw = await fetchTextContent(filePath);
    } catch (error) {
      console.error(error);
    }

    return {
      ...note,
      filePath,
      raw,
      plain: stripMarkdown(raw)
    };
  });

  state.notes = await Promise.all(tasks);

  if (!state.activeNoteId || !state.notes.some((item) => item.id === state.activeNoteId)) {
    state.activeNoteId = state.notes[0]?.id || null;
  }
}

async function loadBlogs() {
  const tasks = BLOG_POSTS.map(async (post) => {
    let content = "";

    if (post.files) {
      const filePath = resolveLocalizedFile(post.files);
      try {
        content = await fetchTextContent(filePath);
      } catch (error) {
        console.error(error);
      }
    } else {
      content = getLocalizedValue(post.content);
    }

    return {
      ...post,
      localizedContent: content
    };
  });

  state.blogs = await Promise.all(tasks);
}

async function reloadLocalizedContent() {
  await Promise.all([loadNotes(), loadBlogs()]);
}

function getFilteredNotes() {
  const query = state.globalQuery.trim().toLowerCase();
  if (!query) return state.notes;
  return state.notes.filter((note) => note.plain.toLowerCase().includes(query));
}

function renderNotesList() {
  const notes = getFilteredNotes();
  els.notesList.innerHTML = "";

  notes.forEach((note) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `note-item tap-bounce${note.id === state.activeNoteId ? " active" : ""}`;
    button.textContent = getLocalizedValue(note.title);

    button.addEventListener("click", async () => {
      state.activeNoteId = note.id;
      state.noteQuery = "";
      els.noteSearchInput.value = "";
      renderNotesList();
      await renderActiveNote();
    });

    const li = document.createElement("li");
    li.appendChild(button);
    els.notesList.appendChild(li);
  });

  if (!notes.length) {
    els.globalSearchResult.textContent = getText("searchNone");
  } else if (state.globalQuery.trim()) {
    els.globalSearchResult.textContent = getText("searchAllResult", { count: notes.length });
  } else {
    els.globalSearchResult.textContent = "";
  }
}

function clearMarks(container) {
  const marks = container.querySelectorAll("mark");
  marks.forEach((mark) => {
    const parent = mark.parentNode;
    if (!parent) return;
    parent.replaceChild(document.createTextNode(mark.textContent || ""), mark);
    parent.normalize();
  });
}

function highlightInElement(container, query) {
  clearMarks(container);
  const keyword = query.trim();
  if (!keyword) return 0;

  const regex = new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const nodes = [];

  while (walker.nextNode()) {
    const textNode = walker.currentNode;
    if (textNode.nodeValue && regex.test(textNode.nodeValue)) {
      nodes.push(textNode);
    }
    regex.lastIndex = 0;
  }

  let count = 0;

  nodes.forEach((node) => {
    if (node.parentElement?.closest(".mjx-container")) return;

    const text = node.nodeValue || "";
    if (!text.trim()) return;

    const frag = document.createDocumentFragment();
    let last = 0;

    text.replace(regex, (match, offset) => {
      if (offset > last) {
        frag.appendChild(document.createTextNode(text.slice(last, offset)));
      }
      const mark = document.createElement("mark");
      mark.textContent = match;
      frag.appendChild(mark);
      last = offset + match.length;
      count += 1;
      return match;
    });

    if (last < text.length) {
      frag.appendChild(document.createTextNode(text.slice(last)));
    }

    if (node.parentNode) node.parentNode.replaceChild(frag, node);
  });

  return count;
}

function slugifyHeading(text, index, used) {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/[^\w\u3400-\u4dbf\u4e00-\u9fff\u3040-\u30ff\s-]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 80);

  let candidate = base || `section-${index + 1}`;
  let serial = 2;

  while (used.has(candidate)) {
    candidate = `${base || `section-${index + 1}`}-${serial}`;
    serial += 1;
  }

  used.add(candidate);
  return candidate;
}

function buildNoteToc() {
  els.noteToc.innerHTML = "";
  const targets = [...els.noteContent.querySelectorAll("h1, h3")];

  if (!targets.length) {
    els.noteStructure.hidden = true;
    return;
  }

  const usedIds = new Set();
  let tocCount = 0;

  targets.forEach((target) => {
    if (!target.id) {
      target.id = slugifyHeading(target.textContent || "", tocCount, usedIds);
    } else {
      usedIds.add(target.id);
    }

    const level = Number(target.tagName[1]);

    if (level === 1) {
      const li = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "toc-link tap-bounce toc-l1";
      button.textContent = target.textContent || "";
      button.addEventListener("click", () => {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      li.appendChild(button);
      els.noteToc.appendChild(li);
    } else if (level === 3) {
      const li = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "toc-link tap-bounce toc-l3";
      button.textContent = target.textContent || "";
      button.addEventListener("click", () => {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      li.appendChild(button);
      els.noteToc.appendChild(li);
    }

    tocCount += 1;
  });

  els.noteStructure.hidden = false;
}

async function renderMath(container) {
  if (!window.MathJax || typeof window.MathJax.typesetPromise !== "function") return;
  try {
    await window.MathJax.typesetPromise([container]);
  } catch (error) {
    console.error(error);
  }
}

function renderHighlight(container) {
  if (!window.hljs || typeof window.hljs.highlightElement !== "function") return;
  container.querySelectorAll("pre code").forEach((block) => {
    if (block.classList.contains("language-mysql")) {
      block.classList.remove("language-mysql");
      block.classList.add("language-sql");
    }
    window.hljs.highlightElement(block);
  });
}

async function renderActiveNote() {
  const note = state.notes.find((item) => item.id === state.activeNoteId);

  if (!note) {
    els.noteTitle.textContent = getText("noteEmpty");
    els.noteContent.innerHTML = "";
    els.noteSearchWrap.hidden = true;
    els.noteSearchResult.textContent = "";
    els.noteStructure.hidden = true;
    return;
  }

  els.noteTitle.textContent = getLocalizedValue(note.title);
  els.noteContent.innerHTML = markdownToHtml(note.raw);
  els.noteSearchWrap.hidden = false;

  buildNoteToc();
  renderHighlight(els.noteContent);
  await renderMath(els.noteContent);

  if (state.noteQuery.trim()) {
    const count = highlightInElement(els.noteContent, state.noteQuery);
    els.noteSearchResult.textContent = count
      ? getText("searchNoteResult", { count })
      : getText("searchNone");
  } else {
    els.noteSearchResult.textContent = "";
  }
}

function getPostExcerpt(content) {
  const normalized = content.replaceAll("\r\n", "\n").trim();
  const firstParagraph = normalized.split(/\n{2,}/)[0].replaceAll("\n", " ").trim();
  const plain = stripMarkdown(firstParagraph);
  const max = 54;
  if (plain.length > max) return `${plain.slice(0, max)}...`;
  return normalized.length > firstParagraph.length ? `${plain}...` : plain;
}

async function renderBlog() {
  els.blogList.innerHTML = "";

  state.blogs
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .forEach((post) => {
      const localizedTitle = getLocalizedValue(post.title) || getText("untitledPost");
      const content = post.localizedContent || "";

      const card = document.createElement("article");
      card.className = "card blog-card";

      const body = document.createElement("div");
      body.className = "blog-body";

      const h3 = document.createElement("h3");
      h3.textContent = localizedTitle;

      const date = document.createElement("p");
      date.className = "small";
      date.textContent = post.date;

      const summary = document.createElement("div");
      summary.className = "blog-summary";

      if (post.image) {
        const thumb = document.createElement("img");
        thumb.className = "blog-thumb";
        thumb.src = versionedPath(post.image);
        thumb.alt = localizedTitle;
        summary.appendChild(thumb);
      }

      const preview = document.createElement("p");
      preview.textContent = getPostExcerpt(content);
      preview.className = "blog-preview";
      summary.appendChild(preview);

      const toggle = document.createElement("button");
      toggle.className = "tap-bounce";
      toggle.textContent = getText("readMore");

      const detail = document.createElement("div");
      detail.className = "blog-content markdown";
      detail.innerHTML = markdownToHtml(content);

      if (post.image) {
        const detailImage = document.createElement("img");
        detailImage.className = "blog-detail-image";
        detailImage.src = versionedPath(post.image);
        detailImage.alt = localizedTitle;
        detail.prepend(detailImage);
      }

      toggle.addEventListener("click", async () => {
        const visible = detail.classList.toggle("show");
        card.classList.toggle("expanded", visible);
        toggle.textContent = visible ? getText("readLess") : getText("readMore");
        summary.hidden = visible;
        summary.classList.toggle("is-hidden", visible);
        summary.style.display = visible ? "none" : "";
        if (visible) {
          renderHighlight(detail);
          await renderMath(detail);
        }
      });

      body.append(h3, date, summary, toggle, detail);
      card.appendChild(body);
      els.blogList.appendChild(card);
    });
}

function switchPage(page) {
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-page") === page);
  });

  els.pages.forEach((section) => {
    section.classList.toggle("active", section.id === `${page}-page`);
  });

  if (page === "finance") {
    renderFinancePanel();
  }
}

function bindEvents() {
  els.nav.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement)) return;

    const page = target.getAttribute("data-page");
    if (!page) return;

    switchPage(page);
    if (page === "finance") {
      renderFinancePanel();
      if (!state.authUser) {
        openAuthModal();
      }
    }
  });

  els.globalSearchButton.addEventListener("click", () => {
    state.globalQuery = els.globalSearchInput.value;
    renderNotesList();
  });

  els.globalSearchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      state.globalQuery = els.globalSearchInput.value;
      renderNotesList();
    }
  });

  els.noteSearchButton.addEventListener("click", async () => {
    state.noteQuery = els.noteSearchInput.value;
    await renderActiveNote();
  });

  els.noteSearchInput.addEventListener("keydown", async (event) => {
    if (event.key === "Enter") {
      state.noteQuery = els.noteSearchInput.value;
      await renderActiveNote();
    }
  });

  els.authOpenButton.addEventListener("click", () => {
    if (!authRuntime.enabled) {
      setAuthMessage(getText("authConfigMissing"), true);
      return;
    }
    openAuthModal();
  });

  els.authCloseButton.addEventListener("click", closeAuthModal);

  // Keep the modal open unless user explicitly clicks close button or login succeeds.

  els.authLoginButton.addEventListener("click", async () => {
    const email = (els.authEmail.value || "").trim();
    const password = els.authPassword.value || "";
    if (!email || !password) {
      setAuthMessage(getText("authEmailRequired"), true);
      return;
    }

    authRuntime.closeOnSuccess = true;
    const ok = await runAuthAction(
      () => authRuntime.client.login(email, password),
      getText("authActionFailed")
    );
    if (!ok) authRuntime.closeOnSuccess = false;
  });

  els.authRegisterButton.addEventListener("click", async () => {
    const email = (els.authEmail.value || "").trim();
    const password = els.authPassword.value || "";
    const confirmPassword = els.authConfirmPassword.value || "";

    if (!email || !password) {
      setAuthMessage(getText("authEmailRequired"), true);
      return;
    }
    if (password !== confirmPassword) {
      authRuntime.closeOnSuccess = false;
      setAuthMessage(getText("authPasswordMismatch"), true);
      return;
    }

    authRuntime.closeOnSuccess = false;
    const ok = await runAuthAction(
      () => authRuntime.client.register(email, password),
      getText("authActionFailed")
    );
    if (ok) {
      setAuthMessage(getText("authVerifySent"));
    }
  });

  els.authResetButton.addEventListener("click", async () => {
    const email = (els.authEmail.value || "").trim();
    if (!email) {
      setAuthMessage(getText("authResetNeedEmail"), true);
      return;
    }

    const ok = await runAuthAction(
      () => authRuntime.client.sendResetPassword(email),
      getText("authActionFailed")
    );
    if (ok) {
      setAuthMessage(getText("authResetSent"));
    }
  });

  els.authResendButton.addEventListener("click", async () => {
    const email = (els.authEmail.value || "").trim();
    const password = els.authPassword.value || "";
    if (!email || !password) {
      setAuthMessage(getText("authResendNeedCredentials"), true);
      return;
    }

    const ok = await runAuthAction(
      () => authRuntime.client.resendVerification(email, password),
      getText("authActionFailed")
    );
    if (ok) {
      setAuthMessage(getText("authVerifySent"));
    }
  });

  els.authGoogleButton.addEventListener("click", async () => {
    authRuntime.closeOnSuccess = true;
    const ok = await runAuthAction(
      () => authRuntime.client.loginWithProvider("google"),
      getText("authActionFailed")
    );
    if (!ok) authRuntime.closeOnSuccess = false;
  });

  els.authGithubButton.addEventListener("click", async () => {
    const ok = await runAuthAction(
      () => authRuntime.client.loginWithProvider("github"),
      getText("authActionFailed")
    );
    if (ok) closeAuthModal();
  });

  els.authAppleButton.addEventListener("click", async () => {
    authRuntime.closeOnSuccess = true;
    const ok = await runAuthAction(
      () => authRuntime.client.loginWithProvider("apple"),
      getText("authActionFailed")
    );
    if (!ok) authRuntime.closeOnSuccess = false;
  });

  if (els.authShowPassword) {
    els.authShowPassword.addEventListener("change", () => {
      const show = Boolean(els.authShowPassword.checked);
      els.authPassword.type = show ? "text" : "password";
      els.authConfirmPassword.type = show ? "text" : "password";
    });
  }

  els.authLogoutButton.addEventListener("click", async () => {
    await runAuthAction(() => authRuntime.client.logout(), getText("authActionFailed"));
  });

  els.fortuneLoginButton.addEventListener("click", () => {
    openAuthModal();
  });

  if (els.financeLoginButton) {
    els.financeLoginButton.addEventListener("click", () => {
      openAuthModal();
    });
  }

  if (els.financeGoShopButton) {
    els.financeGoShopButton.addEventListener("click", () => {
      switchPage("shop");
    });
  }

  if (els.financeTypeSelect) {
    els.financeTypeSelect.addEventListener("change", () => {
      renderFinanceInputs();
      void runFinanceCalc();
    });
  }

  if (els.financeCalcButton) {
    els.financeCalcButton.addEventListener("click", () => {
      void runFinanceCalc();
    });
  }

  if (els.financePeriods) {
    els.financePeriods.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLButtonElement)) return;
      const action = String(target.dataset.finPageAction || "");
      if (!action || state.financeTotalPages < 1) return;
      if (action === "first") state.financePage = 1;
      if (action === "prev") state.financePage = Math.max(1, state.financePage - 1);
      if (action === "next") state.financePage = Math.min(state.financeTotalPages, state.financePage + 1);
      if (action === "last") state.financePage = state.financeTotalPages;
      if (action === "go") {
        const input = document.querySelector("#finance-page-input");
        const page = Number((input && "value" in input ? input.value : "") || 1);
        state.financePage = Math.min(state.financeTotalPages, Math.max(1, Math.round(page)));
      }
      renderFinanceSchedulePage();
    });
  }

  els.fortuneDrawButton.addEventListener("click", () => {
    if (!state.authUser) {
      openAuthModal();
      return;
    }
    const today = getTodayKey();
    const needsPay = state.profile.lastFortunePaidDate !== today;
    if (needsPay && !spendCoins(FORTUNE_COST)) {
      renderFortunePanel();
      renderFinancePanel();
      renderShopPanel();
      renderProfilePanel();
      return;
    }
    if (needsPay) {
      state.profile.lastFortunePaidDate = today;
      saveProfileByUid(state.authUser.uid, state.profile);
    }
    const uid = state.authUser.uid || "";
    const email = getAuthEmail();
    const result = {
      ...buildDailyFortune(email, today),
      email
    };
    state.fortuneResult = result;
    state.fortuneDrawnSession = true;
    addFortuneHistory(uid, result);
    renderFortunePanel();
    renderFinancePanel();
    renderShopPanel();
    renderProfilePanel();
    playFortuneReveal();
  });

  if (els.shopLoginButton) {
    els.shopLoginButton.addEventListener("click", () => {
      openAuthModal();
    });
  }

  if (els.shopBuyRenameButton) {
    els.shopBuyRenameButton.addEventListener("click", () => {
      if (!state.authUser || !state.profile) return;
      if (!spendCoins(RENAME_CARD_PRICE)) {
        setInlineMessage(els.shopMessage, getText("shopNeedCoins", { cost: RENAME_CARD_PRICE }), true);
        renderShopPanel();
        return;
      }
      state.profile.renameCards += 1;
      saveProfileByUid(state.authUser.uid, state.profile);
      setInlineMessage(els.shopMessage, getText("shopBuySuccessRename"));
      renderShopPanel();
      renderProfilePanel();
      renderFortunePanel();
      renderFinancePanel();
    });
  }

  if (els.shopBuyBeautyButton) {
    els.shopBuyBeautyButton.addEventListener("click", () => {
      if (!state.authUser || !state.profile) return;
      if (!spendCoins(BEAUTY_CARD_PRICE)) {
        setInlineMessage(els.shopMessage, getText("shopNeedCoins", { cost: BEAUTY_CARD_PRICE }), true);
        renderShopPanel();
        return;
      }
      state.profile.beautyCards += 1;
      saveProfileByUid(state.authUser.uid, state.profile);
      setInlineMessage(els.shopMessage, getText("shopBuySuccessBeauty"));
      renderShopPanel();
      renderProfilePanel();
      renderFortunePanel();
      renderFinancePanel();
    });
  }

  if (els.shopBuyVipDayButton) {
    els.shopBuyVipDayButton.addEventListener("click", () => {
      if (!state.authUser || !state.profile) return;
      if (!spendCoins(VIP_DAY_PRICE)) {
        setInlineMessage(els.shopMessage, getText("shopNeedCoins", { cost: VIP_DAY_PRICE }), true);
        renderShopPanel();
        return;
      }
      const base = Math.max(Date.now(), Number(state.profile.vipUntil || 0));
      state.profile.vipUntil = base + VIP_DAY_MS;
      saveProfileByUid(state.authUser.uid, state.profile);
      setInlineMessage(els.shopMessage, getText("shopBuySuccessVipDay"));
      renderShopPanel();
      renderProfilePanel();
      renderFortunePanel();
      renderFinancePanel();
    });
  }

  if (els.shopRedeemButton) {
    els.shopRedeemButton.addEventListener("click", () => {
      if (!state.authUser || !state.profile) return;
      const code = String(els.shopRedeemInput?.value || "").trim().toUpperCase();
      if (!code) {
        setInlineMessage(els.shopRedeemMessage, getText("shopGiftEmpty"), true);
        return;
      }
      if (state.profile.redeemedCodes.includes(code)) {
        setInlineMessage(els.shopRedeemMessage, getText("shopGiftUsed"), true);
        return;
      }
      const reward = resolveGiftCodeReward(code);
      if (!reward) {
        setInlineMessage(els.shopRedeemMessage, getText("shopGiftInvalid"), true);
        return;
      }
      applyRewardToProfile(state.profile, reward);
      state.profile.redeemedCodes.push(code);
      saveProfileByUid(state.authUser.uid, state.profile);
      if (els.shopRedeemInput) els.shopRedeemInput.value = "";
      const rewardTextKeyByType = {
        coins500: "shopGiftRewardCoins500",
        exp100: "shopGiftRewardExp100",
        vipMonth: "shopGiftRewardVipMonth",
        vipYear: "shopGiftRewardVipYear"
      };
      const rewardTextKey = rewardTextKeyByType[reward.type] || "shopGiftSuccess";
      setInlineMessage(els.shopRedeemMessage, getText("shopGiftSuccess", { reward: getText(rewardTextKey) }));
      renderShopPanel();
      renderProfilePanel();
      renderFortunePanel();
      renderFinancePanel();
    });
  }

  if (els.profileLoginButton) {
    els.profileLoginButton.addEventListener("click", () => {
      openAuthModal();
    });
  }

  if (els.profileCheckinButton) {
    els.profileCheckinButton.addEventListener("click", () => {
      if (!state.authUser || !state.profile) {
        openAuthModal();
        return;
      }

      const today = getTodayKey();
      if (state.profile.lastCheckinDate === today) {
        renderProfilePanel();
        return;
      }

      const crit = Math.random() < 0.01;
      const expGain = crit ? 666 : Math.floor(Math.random() * 41) + 10;
      state.profile.exp += expGain;
      state.profile.coins += DAILY_SIGNIN_COINS;
      state.profile.lastCheckinDate = today;
      saveProfileByUid(state.authUser.uid, state.profile);

      playCheckinEffect(expGain);
      renderProfilePanel();
      renderShopPanel();
      renderFortunePanel();
      renderFinancePanel();
    });
  }

  if (els.profileNicknameButton) {
    els.profileNicknameButton.addEventListener("click", () => {
      if (!state.authUser || !state.profile) {
        openAuthModal();
        return;
      }
      const value = String(els.profileNicknameInput?.value || "").trim();
      if (!value) {
        setInlineMessage(els.profileNicknameMessage, getText("profileNicknameEmpty"), true);
        return;
      }
      if ((state.profile.renameCards || 0) <= 0) {
        setInlineMessage(els.profileNicknameMessage, getText("profileNeedRenameCard"), true);
        return;
      }
      state.profile.renameCards -= 1;
      state.profile.nickname = value.slice(0, 32);
      saveProfileByUid(state.authUser.uid, state.profile);
      if (els.profileNicknameInput) els.profileNicknameInput.value = "";
      setInlineMessage(els.profileNicknameMessage, getText("profileRenameSuccess"));
      setInlineMessage(els.profileAvatarMessage, "");
      renderProfilePanel();
      renderShopPanel();
    });
  }

  if (els.profileAvatarFileButton) {
    els.profileAvatarFileButton.addEventListener("click", () => {
      if (!state.authUser || !state.profile) {
        openAuthModal();
        return;
      }
      if ((state.profile.beautyCards || 0) <= 0) {
        setInlineMessage(els.profileAvatarMessage, getText("profileNeedBeautyCard"), true);
        return;
      }
      const file = els.profileAvatarFile?.files?.[0];
      if (!file) {
        setInlineMessage(els.profileAvatarMessage, getText("profileAvatarFileEmpty"), true);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || "");
        if (!dataUrl.startsWith("data:image/")) {
          setInlineMessage(els.profileAvatarMessage, getText("profileAvatarFileInvalid"), true);
          return;
        }
        state.profile.beautyCards -= 1;
        state.profile.avatarUrl = dataUrl;
        saveProfileByUid(state.authUser.uid, state.profile);
        if (els.profileAvatarFile) els.profileAvatarFile.value = "";
        setInlineMessage(els.profileAvatarMessage, getText("profileAvatarSuccess"));
        setInlineMessage(els.profileNicknameMessage, "");
        renderProfilePanel();
        renderShopPanel();
      };
      reader.onerror = () => {
        setInlineMessage(els.profileAvatarMessage, getText("profileAvatarFileInvalid"), true);
      };
      reader.readAsDataURL(file);
    });
  }
}

function initializeLocale() {
  const preferred = localStorage.getItem("preferred-locale");
  const availableCodes = new Set(enabledLanguages.map((lang) => lang.code));

  if (preferred && availableCodes.has(preferred)) {
    state.locale = preferred;
    return;
  }

  if (!availableCodes.has(state.locale)) {
    state.locale = enabledLanguages[0]?.code || DEFAULT_LOCALE;
  }
}

async function refreshAllViews() {
  applyI18n();
  renderLanguageSwitcher();
  renderAuthLocaleSwitcher();
  renderNotesList();
  await renderActiveNote();
  await renderBlog();
}

async function init() {
  initializeLocale();
  setProfile();
  bindEvents();
  startSakura();
  await initFirestore();
  await initAuth();

  await reloadLocalizedContent();
  await refreshAllViews();
}

init().catch((error) => {
  console.error(error);
  els.noteTitle.textContent = "Failed to initialize site.";
});
