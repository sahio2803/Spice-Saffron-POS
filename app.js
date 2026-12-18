const STORAGE_KEY = 'spice_saffron_pos_v1';
const FIREBASE_CFG_KEY = 'spice_saffron_firebase_cfg_v1';
const CUSTOMER_SESSION_KEY = 'spice_saffron_cust_session_v1';
const HEAD_CHEF_SESSION_KEY = 'spice_saffron_chef_session_v1';
const COMPLETED_RECALL_MS = 10000;

function readPersistentItem(key) {
  try {
    const lsVal = localStorage.getItem(key);
    if (lsVal !== null && lsVal !== undefined) return lsVal;
  } catch (e) {}
  try {
    if (window.name && window.name.startsWith('SPICE_SAFFRON_STORE:')) {
      const bag = JSON.parse(window.name.slice('SPICE_SAFFRON_STORE:'.length));
      if (bag && Object.prototype.hasOwnProperty.call(bag, key)) {
        return bag[key];
      }
    }
  } catch (e) {}
  return null;
}

function writePersistentItem(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {}
  try {
    let bag = {};
    if (window.name && window.name.startsWith('SPICE_SAFFRON_STORE:')) {
      bag = JSON.parse(window.name.slice('SPICE_SAFFRON_STORE:'.length)) || {};
    }
    bag[key] = value;
    window.name = 'SPICE_SAFFRON_STORE:' + JSON.stringify(bag);
  } catch (e) {}
}

const DEFAULT_MENU = [
  { id: 'item-1', name: 'Paneer Tikka Burger', category: 'Burgers & Sandwiches', diet: 'veg', desc: 'Chargrilled tandoori paneer patty, mint mayo & pickled onions', price: 240, prepTime: 12 },
  { id: 'item-2', name: 'Truffle Masala Fries', category: 'Sides & Starters', diet: 'veg', desc: 'Crispy skin-on fries tossed in aromatic truffle spice dust', price: 180, prepTime: 8 },
  { id: 'item-3', name: 'Butter Chicken Bowl', category: 'Main Course', diet: 'non-veg', desc: 'Velvety makhani gravy served over fragrant jeera basmati rice', price: 380, prepTime: 18 },
  { id: 'item-4', name: 'Peri-Peri Grilled Sandwich', category: 'Burgers & Sandwiches', diet: 'veg', desc: 'Triple-layered sourdough with spiced veggies & melted cheddar', price: 210, prepTime: 10 },
  { id: 'item-5', name: 'Cold Coffee Frappe', category: 'Beverages', diet: 'veg', desc: 'Single-origin espresso blended with creamy vanilla ice cream', price: 160, prepTime: 5 },
  { id: 'item-6', name: 'Chocolate Lava Brownie', category: 'Desserts', diet: 'egg', desc: 'Warm dark chocolate fondant with molten fudge center', price: 190, prepTime: 7 },
];

function getSeedCustomers() {
  const now = Date.now();
  return [
    { id: 'cust-1', name: 'Aarav Sharma', phone: '9876543210', points: 2.45, totalOrders: 3, totalSpent: 2450, source: 'Auto (Order)', lastOrderAt: now - 3600 * 1000 * 5 },
    { id: 'cust-2', name: 'Priya Nair', phone: '9123456789', points: 1.12, totalOrders: 2, totalSpent: 1120, source: 'Auto (Order)', lastOrderAt: now - 3600 * 1000 * 24 }
  ];
}

function getSeedOrders() {
  const now = Date.now();
  return [
    {
      id: 'ORD-1041',
      customerName: 'Aarav Sharma',
      customerPhone: '9876543210',
      items: [
        { id: 'item-3', name: 'Butter Chicken Bowl', price: 380, prepTime: 18, qty: 1 },
        { id: 'item-5', name: 'Cold Coffee Frappe', price: 160, prepTime: 5, qty: 1 }
      ],
      notes: 'Less spicy please',
      orderType: 'Dine-In',
      tableNo: '2',
      paymentMethod: 'Online',
      subtotal: 540,
      redeemedPoints: 0,
      discountAmount: 0,
      payableTotal: 540,
      earnedPoints: 0.54,
      newPointsBalance: 2.45,
      status: 'preparing',
      isDelayed: false,
      createdAt: now - 3 * 60 * 1000,
      waitingAt: now - 2.9 * 60 * 1000,
      preparingAt: now - 85 * 1000,
      completedAt: null,
      archivedAt: null
    },
    {
      id: 'ORD-1042',
      customerName: 'Priya Nair',
      customerPhone: '9123456789',
      items: [
        { id: 'item-1', name: 'Paneer Tikka Burger', price: 240, prepTime: 12, qty: 2 },
        { id: 'item-2', name: 'Truffle Masala Fries', price: 180, prepTime: 8, qty: 1 }
      ],
      notes: '',
      orderType: 'Parcel',
      tableNo: null,
      paymentMethod: 'Pay at Counter',
      subtotal: 660,
      redeemedPoints: 0,
      discountAmount: 0,
      payableTotal: 660,
      earnedPoints: 0.66,
      newPointsBalance: 1.12,
      status: 'waiting',
      isDelayed: false,
      createdAt: now - 40 * 1000,
      waitingAt: now - 36 * 1000,
      preparingAt: null,
      completedAt: null,
      archivedAt: null
    }
  ];
}

let appState = {
  menu: [],
  orders: [],
  tables: [1, 2, 3, 4],
  headChefs: [],
  customers: [],
  pointsRedemptionRate: 100,
  lastSavedAt: Date.now()
};

let customerSession = {
  hasEntered: false,
  orderType: 'Dine-In',
  fetchedTableNo: null,
  qrVerified: false,
  cart: [],
  specialNotes: '',
  customerName: '',
  customerPhone: '',
  useAvailablePoints: false,
  myOrderIds: []
};

let persistenceEngine = {
  localDirty: false,
  localRetryCount: 0,
  localLastSavedAt: Date.now(),
  localLastError: null,
  simulateNextLocalError: false,

  fbConfig: {
    apiKey: '',
    authDomain: 'saffron-slate.firebaseapp.com',
    projectId: 'saffron-slate',
    storageBucket: 'saffron-slate.firebasestorage.app',
    messagingSenderId: '454918533350',
    appId: '1:454918533350:web:dc64ee383b09c3c165cb27'
  },
  fbDocPath: 'restaurant_pos/main_state',
  fbAutoSync: true,
  fbUseAnonAuth: true,
  fbStatus: 'not_configured',
  fbDirty: false,
  fbRetryCount: 0,
  fbInFlight: false,
  fbLastSyncAt: null,
  fbLastError: null,
  fbApplyingRemoteSnapshot: false
};

let firebaseRuntime = {
  app: null,
  db: null,
  auth: null,
  unsubscribeSnapshot: null
};

let loggedInHeadChef = null;
let currentView = 'customer';
let selectedCategory = 'All';
let vegOnlyFilter = false;
let guestRoleLocked = false;
let mobileKitchenTab = 'waiting';
let kitchenSoundEnabled = true;
let cameraStream = null;
let adjustingCustomerId = null;
const intakeTimers = {};

function roundPoints(val) {
  return Math.round((Number(val) + Number.EPSILON) * 1000) / 1000;
}

function formatPoints(val) {
  const rounded = roundPoints(val || 0);
  return Number(rounded.toFixed(3)).toString();
}

function formatCurrency(val) {
  const num = Math.round((Number(val) + Number.EPSILON) * 100) / 100;
  return Number.isInteger(num) ? `₹${num}` : `₹${num.toFixed(2)}`;
}

function getDietBadgeHtml(diet = 'veg') {
  const normalized = (diet || 'veg').toLowerCase();
  if (normalized === 'non-veg') {
    return `<span title="Non-Veg" class="inline-flex items-center justify-center w-4 h-4 rounded-sm border border-rose-600 bg-white shrink-0"><span class="w-2 h-2 rounded-full bg-rose-600"></span></span>`;
  }
  if (normalized === 'egg') {
    return `<span title="Contains Egg" class="inline-flex items-center justify-center w-4 h-4 rounded-sm border border-amber-500 bg-white shrink-0"><span class="w-2 h-2 rounded-full bg-amber-500"></span></span>`;
  }
  return `<span title="Pure Veg" class="inline-flex items-center justify-center w-4 h-4 rounded-sm border border-emerald-600 bg-white shrink-0"><span class="w-2 h-2 rounded-full bg-emerald-600"></span></span>`;
}

function toggleVegOnlyFilter() {
  vegOnlyFilter = !vegOnlyFilter;
  const btn = document.getElementById('veg-only-filter-btn');
  if (btn) {
    btn.className = vegOnlyFilter
      ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-500 bg-emerald-50 text-emerald-900 text-xs font-extrabold transition-all shrink-0 shadow-sm'
      : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-emerald-50 text-slate-700 text-xs font-extrabold transition-all shrink-0';
  }
  renderCustomerMenu();
}

function toggleCartNotesDrawer() {
  const drawer = document.getElementById('cart-notes-drawer');
  if (!drawer) return;
  drawer.classList.toggle('hidden');
  if (!drawer.classList.contains('hidden')) {
    document.getElementById('cart-special-notes')?.focus();
  }
}

function updateGuestRoleLockUi() {
  const nav = document.getElementById('main-role-nav');
  const unlockBtn = document.getElementById('guest-staff-unlock-btn');
  if (!nav || !unlockBtn) return;
  if (guestRoleLocked) {
    nav.classList.add('hidden');
    unlockBtn.classList.remove('hidden');
  } else {
    nav.classList.remove('hidden');
    unlockBtn.classList.add('hidden');
  }
}

function toggleGuestRoleLock() {
  guestRoleLocked = !guestRoleLocked;
  updateGuestRoleLockUi();
  if (!guestRoleLocked) showToast('Staff & Admin navigation unlocked.', 'info');
  lucide.createIcons();
}

function loadFirebaseConfigFromStorage() {
  const scriptCfg = window.FirebaseSDK?.firebaseConfig || {};
  persistenceEngine.fbConfig = { ...persistenceEngine.fbConfig, ...scriptCfg, apiKey: '' };

  try {
    const raw = readPersistentItem(FIREBASE_CFG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.fbConfig) {
        persistenceEngine.fbConfig = { ...persistenceEngine.fbConfig, ...parsed.fbConfig, apiKey: '' };
      }
      if (parsed.fbDocPath) persistenceEngine.fbDocPath = parsed.fbDocPath;
      if (typeof parsed.fbAutoSync === 'boolean') persistenceEngine.fbAutoSync = parsed.fbAutoSync;
      if (typeof parsed.fbUseAnonAuth === 'boolean') persistenceEngine.fbUseAnonAuth = parsed.fbUseAnonAuth;
      if (parsed.fbLastSyncAt) persistenceEngine.fbLastSyncAt = parsed.fbLastSyncAt;
    }
  } catch (e) {}
  saveFirebaseConfigToStorage();
}

function saveFirebaseConfigToStorage() {
  try {
    const sanitizedConfig = { ...persistenceEngine.fbConfig, apiKey: '' };
    writePersistentItem(FIREBASE_CFG_KEY, JSON.stringify({
      fbConfig: sanitizedConfig,
      fbDocPath: persistenceEngine.fbDocPath,
      fbAutoSync: persistenceEngine.fbAutoSync,
      fbUseAnonAuth: persistenceEngine.fbUseAnonAuth,
      fbLastSyncAt: persistenceEngine.fbLastSyncAt
    }));
  } catch (e) {}
}

function clearEphemeralApiKeyOnReload() {
  persistenceEngine.fbConfig.apiKey = '';
  persistenceEngine.fbStatus = 'not_configured';
  persistenceEngine.fbDirty = false;
  persistenceEngine.fbInFlight = false;
  const apiInput = document.getElementById('fb-apikey');
  if (apiInput) apiInput.value = '';
  const pasteInput = document.getElementById('fb-config-paste');
  if (pasteInput) pasteInput.value = '';
  saveFirebaseConfigToStorage();
}

window.addEventListener('beforeunload', () => {
  if (persistenceEngine.localDirty) flushLocalStorageQueue(true);
  clearEphemeralApiKeyOnReload();
});

window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    clearEphemeralApiKeyOnReload();
    teardownFirebaseApps();
    if (currentView === 'admin') renderAdminSaveAndFirebaseStatus();
  }
});

function syncFirebaseConfigInputsInMemory() {
  const apiKey = (document.getElementById('fb-apikey')?.value || '').trim();
  const projectId = (document.getElementById('fb-projectid')?.value || '').trim();
  const authDomain = (document.getElementById('fb-authdomain')?.value || '').trim();
  const appId = (document.getElementById('fb-appid')?.value || '').trim();
  const docPath = (document.getElementById('fb-docpath')?.value || '').trim() || 'restaurant_pos/main_state';

  persistenceEngine.fbConfig.apiKey = apiKey;
  if (projectId) persistenceEngine.fbConfig.projectId = projectId;
  if (authDomain) persistenceEngine.fbConfig.authDomain = authDomain;
  if (appId) persistenceEngine.fbConfig.appId = appId;
  persistenceEngine.fbDocPath = docPath;
  saveFirebaseConfigToStorage();
}

function hasValidFirebaseConfig() {
  return !!(persistenceEngine.fbConfig.apiKey && persistenceEngine.fbConfig.projectId);
}

function enqueueBackgroundSave(options = { triggerCloud: true }) {
  if (persistenceEngine.fbApplyingRemoteSnapshot) return;
  appState.lastSavedAt = Date.now();
  persistenceEngine.localDirty = true;
  if (options.triggerCloud && hasValidFirebaseConfig() && persistenceEngine.fbAutoSync) {
    persistenceEngine.fbDirty = true;
  }
  setTimeout(() => {
    flushLocalStorageQueue(true);
    if (persistenceEngine.fbDirty && hasValidFirebaseConfig() && persistenceEngine.fbAutoSync) {
      flushFirebaseCloudQueue(true);
    }
  }, 0);
}

function flushLocalStorageQueue(silent = true) {
  if (!persistenceEngine.localDirty) return true;
  try {
    if (persistenceEngine.simulateNextLocalError) {
      persistenceEngine.simulateNextLocalError = false;
      throw new Error('Simulated storage write lock (testing silent retry)');
    }
    writePersistentItem(STORAGE_KEY, JSON.stringify(appState));
    persistenceEngine.localDirty = false;
    persistenceEngine.localRetryCount = 0;
    persistenceEngine.localLastSavedAt = Date.now();
    persistenceEngine.localLastError = null;
    if (currentView === 'admin') renderAdminSaveAndFirebaseStatus();
    return true;
  } catch (err) {
    persistenceEngine.localDirty = true;
    persistenceEngine.localRetryCount += 1;
    persistenceEngine.localLastError = err?.message || 'Local storage retry pending';
    if (currentView === 'admin') renderAdminSaveAndFirebaseStatus();
    return false;
  }
}

function simulateTransientSaveFailure() {
  persistenceEngine.simulateNextLocalError = true;
  persistenceEngine.localDirty = true;
  flushLocalStorageQueue(true);
  showToast('Simulated transient save error. Silent background retry will recover within 2.5s.', 'info');
}

function forceRetryBackgroundSaves() {
  persistenceEngine.localDirty = true;
  const localOk = flushLocalStorageQueue(true);
  if (hasValidFirebaseConfig()) {
    persistenceEngine.fbDirty = true;
    flushFirebaseCloudQueue(false);
  } else {
    renderAdminSaveAndFirebaseStatus();
    if (localOk) showToast('All local datasets flushed & verified.', 'success');
  }
}

setInterval(() => {
  if (persistenceEngine.localDirty) flushLocalStorageQueue(true);
  if (persistenceEngine.fbDirty && hasValidFirebaseConfig() && persistenceEngine.fbAutoSync && !persistenceEngine.fbInFlight) {
    flushFirebaseCloudQueue(true);
  }
}, 2500);

window.addEventListener('online', () => {
  if (persistenceEngine.localDirty) flushLocalStorageQueue(true);
  if (persistenceEngine.fbDirty && hasValidFirebaseConfig() && persistenceEngine.fbAutoSync) flushFirebaseCloudQueue(true);
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    if (persistenceEngine.localDirty) flushLocalStorageQueue(true);
    if (persistenceEngine.fbDirty && hasValidFirebaseConfig() && persistenceEngine.fbAutoSync) flushFirebaseCloudQueue(true);
  }
});

function loadStateFromStorage() {
  try {
    const raw = readPersistentItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      appState.menu = Array.isArray(parsed.menu) ? parsed.menu : [...DEFAULT_MENU];
      appState.orders = Array.isArray(parsed.orders) ? parsed.orders : getSeedOrders();
      appState.tables = Array.isArray(parsed.tables) ? parsed.tables : [1, 2, 3, 4];
      appState.headChefs = Array.isArray(parsed.headChefs) ? parsed.headChefs : [];
      appState.customers = Array.isArray(parsed.customers) ? parsed.customers : getSeedCustomers();
      appState.pointsRedemptionRate = typeof parsed.pointsRedemptionRate === 'number' && parsed.pointsRedemptionRate > 0 ? parsed.pointsRedemptionRate : 100;
      appState.lastSavedAt = parsed.lastSavedAt || Date.now();
      persistenceEngine.localLastSavedAt = appState.lastSavedAt;
    } else {
      appState = {
        menu: [...DEFAULT_MENU],
        orders: getSeedOrders(),
        tables: [1, 2, 3, 4],
        headChefs: [],
        customers: getSeedCustomers(),
        pointsRedemptionRate: 100,
        lastSavedAt: Date.now()
      };
      enqueueBackgroundSave({ triggerCloud: false });
    }
  } catch (err) {
    console.error('Error loading storage:', err);
  }
}

function loadCustomerSession() {
  try {
    const raw = sessionStorage.getItem(CUSTOMER_SESSION_KEY);
    if (raw) customerSession = { ...customerSession, ...JSON.parse(raw) };
    const chefRaw = sessionStorage.getItem(HEAD_CHEF_SESSION_KEY);
    if (chefRaw) loggedInHeadChef = JSON.parse(chefRaw);
  } catch (e) {}
}

function saveCustomerSession() {
  try { sessionStorage.setItem(CUSTOMER_SESSION_KEY, JSON.stringify(customerSession)); } catch (e) {}
}

function saveHeadChefSession() {
  try {
    if (loggedInHeadChef) sessionStorage.setItem(HEAD_CHEF_SESSION_KEY, JSON.stringify(loggedInHeadChef));
    else sessionStorage.removeItem(HEAD_CHEF_SESSION_KEY);
  } catch (e) {}
}

window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY && event.newValue) {
    const prevWaitingCount = appState.orders.filter(o => o.status === 'waiting').length;
    appState = JSON.parse(event.newValue);
    persistenceEngine.localLastSavedAt = appState.lastSavedAt || Date.now();
    const newWaitingCount = appState.orders.filter(o => o.status === 'waiting').length;
    if (newWaitingCount > prevWaitingCount && kitchenSoundEnabled) playNotificationChime();
    renderAllViews();
  }
});

function parseFirestoreDocPath(rawPath) {
  const clean = (rawPath || 'restaurant_pos/main_state').trim().replace(/^\/+|\/+$/g, '');
  const parts = clean.split('/').filter(Boolean);
  return parts.length < 2 ? ['restaurant_pos', 'main_state'] : parts;
}

function withTimeout(promise, ms = 8000, label = 'Firebase operation') {
  let timerId = null;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timerId) clearTimeout(timerId);
  });
}

function buildCleanFirebaseConfig(cfg) {
  const cleanConfig = {
    apiKey: cfg.apiKey,
    authDomain: cfg.authDomain || `${cfg.projectId}.firebaseapp.com`,
    projectId: cfg.projectId
  };
  if (cfg.storageBucket) cleanConfig.storageBucket = cfg.storageBucket;
  if (cfg.messagingSenderId) cleanConfig.messagingSenderId = cfg.messagingSenderId;
  if (cfg.appId) cleanConfig.appId = cfg.appId;
  return cleanConfig;
}

async function teardownFirebaseApps() {
  if (firebaseRuntime.unsubscribeSnapshot) {
    try { firebaseRuntime.unsubscribeSnapshot(); } catch (e) {}
    firebaseRuntime.unsubscribeSnapshot = null;
  }
  try {
    const existingApps = window.FirebaseSDK?.getApps?.() || [];
    for (const existingApp of existingApps) {
      await withTimeout(window.FirebaseSDK.deleteApp(existingApp), 4000, 'Firebase app cleanup');
    }
  } catch (e) {}
  firebaseRuntime.app = null;
  firebaseRuntime.db = null;
  firebaseRuntime.auth = null;
}

async function tryConnectFirestore(cfg, forceLongPolling = true) {
  await teardownFirebaseApps();
  const appInstance = window.FirebaseSDK.initializeApp(buildCleanFirebaseConfig(cfg));
  let dbInstance = null;

  if (forceLongPolling && typeof window.FirebaseSDK.initializeFirestore === 'function') {
    const settings = { experimentalForceLongPolling: true };
    if (typeof window.FirebaseSDK.memoryLocalCache === 'function') {
      settings.localCache = window.FirebaseSDK.memoryLocalCache();
    }
    dbInstance = window.FirebaseSDK.initializeFirestore(appInstance, settings);
  } else {
    dbInstance = window.FirebaseSDK.getFirestore(appInstance);
  }

  let authInstance = null;
  if (persistenceEngine.fbUseAnonAuth && typeof window.FirebaseSDK.signInAnonymously === 'function') {
    authInstance = window.FirebaseSDK.getAuth(appInstance);
    await withTimeout(window.FirebaseSDK.signInAnonymously(authInstance), 8000, 'Anonymous Auth');
  }

  const pathSegments = parseFirestoreDocPath(persistenceEngine.fbDocPath);
  const docRef = window.FirebaseSDK.doc(dbInstance, ...pathSegments);
  const initialSnap = await withTimeout(
    window.FirebaseSDK.getDoc(docRef),
    8000,
    forceLongPolling ? 'Firestore long-poll probe' : 'Firestore standard probe'
  );

  return { app: appInstance, db: dbInstance, auth: authInstance, docRef, initialSnap };
}

function attachFirestoreSnapshotListener(docRef) {
  if (firebaseRuntime.unsubscribeSnapshot) {
    try { firebaseRuntime.unsubscribeSnapshot(); } catch (e) {}
    firebaseRuntime.unsubscribeSnapshot = null;
  }

  firebaseRuntime.unsubscribeSnapshot = window.FirebaseSDK.onSnapshot(
    docRef,
    (snapshot) => {
      persistenceEngine.fbStatus = 'connected';
      persistenceEngine.fbLastError = null;
      persistenceEngine.fbLastSyncAt = Date.now();
      saveFirebaseConfigToStorage();

      if (snapshot.exists()) {
        const remote = snapshot.data();
        const remoteLastSaved = Number(remote.lastSavedAt || 0);
        const localLastSaved = Number(appState.lastSavedAt || 0);

        if (remoteLastSaved > localLastSaved && !persistenceEngine.fbDirty) {
          const prevWaiting = appState.orders.filter(o => o.status === 'waiting').length;
          persistenceEngine.fbApplyingRemoteSnapshot = true;
          if (Array.isArray(remote.menu)) appState.menu = remote.menu;
          if (Array.isArray(remote.orders)) appState.orders = remote.orders;
          if (Array.isArray(remote.tables)) appState.tables = remote.tables;
          if (Array.isArray(remote.headChefs)) appState.headChefs = remote.headChefs;
          if (Array.isArray(remote.customers)) appState.customers = remote.customers;
          if (typeof remote.pointsRedemptionRate === 'number' && remote.pointsRedemptionRate > 0) {
            appState.pointsRedemptionRate = remote.pointsRedemptionRate;
          }
          appState.lastSavedAt = remoteLastSaved;

          try {
            writePersistentItem(STORAGE_KEY, JSON.stringify(appState));
            persistenceEngine.localDirty = false;
            persistenceEngine.localLastSavedAt = Date.now();
          } catch (e) {}

          persistenceEngine.fbApplyingRemoteSnapshot = false;
          const newWaiting = appState.orders.filter(o => o.status === 'waiting').length;
          if (newWaiting > prevWaiting && kitchenSoundEnabled) playNotificationChime();
          resumeReceivedOrderTimers();
          renderAllViews();
        }
      }
      if (currentView === 'admin') renderAdminSaveAndFirebaseStatus();
    },
    (err) => {
      persistenceEngine.fbStatus = 'retrying';
      persistenceEngine.fbLastError = err?.message || 'Firestore snapshot listener retrying';
      if (currentView === 'admin') renderAdminSaveAndFirebaseStatus();
    }
  );
}

function parsePastedFirebaseConfig(silent = false) {
  const raw = document.getElementById('fb-config-paste')?.value || '';
  if (!raw.trim()) return;

  const extractField = (key) => {
    const regex = new RegExp(`["']?${key}["']?\\s*:\\s*["']([^"']+)["']`);
    const match = raw.match(regex);
    return match ? match[1].trim() : '';
  };

  const apiKey = extractField('apiKey');
  const authDomain = extractField('authDomain');
  const projectId = extractField('projectId');
  const storageBucket = extractField('storageBucket');
  const messagingSenderId = extractField('messagingSenderId');
  const appId = extractField('appId');

  if (apiKey) document.getElementById('fb-apikey').value = apiKey;
  if (authDomain) document.getElementById('fb-authdomain').value = authDomain;
  if (projectId) document.getElementById('fb-projectid').value = projectId;
  if (appId) document.getElementById('fb-appid').value = appId;
  if (storageBucket) persistenceEngine.fbConfig.storageBucket = storageBucket;
  if (messagingSenderId) persistenceEngine.fbConfig.messagingSenderId = messagingSenderId;

  syncFirebaseConfigInputsInMemory();

  if (!silent) {
    if (apiKey && projectId) showToast('Firebase config fields auto-filled! Click "Connect & Sync Firebase".', 'success');
    else showToast('Could not detect apiKey and projectId in pasted snippet.', 'error');
  }
}

function readFirebaseFormInputs() {
  const apiKey = (document.getElementById('fb-apikey')?.value || '').trim();
  const projectId = (document.getElementById('fb-projectid')?.value || '').trim();
  const authDomain = (document.getElementById('fb-authdomain')?.value || '').trim() || (projectId ? `${projectId}.firebaseapp.com` : '');
  const appId = (document.getElementById('fb-appid')?.value || '').trim();
  const docPath = (document.getElementById('fb-docpath')?.value || '').trim() || 'restaurant_pos/main_state';

  persistenceEngine.fbConfig = {
    ...persistenceEngine.fbConfig,
    apiKey,
    authDomain,
    projectId,
    appId
  };
  persistenceEngine.fbDocPath = docPath;
  saveFirebaseConfigToStorage();
}

function toggleFirebaseAutoSync(enabled) {
  persistenceEngine.fbAutoSync = enabled;
  if (enabled && hasValidFirebaseConfig()) persistenceEngine.fbDirty = true;
  saveFirebaseConfigToStorage();
  renderAdminSaveAndFirebaseStatus();
  if (enabled && hasValidFirebaseConfig()) flushFirebaseCloudQueue(true);
}

function toggleFirebaseAnonAuth(enabled) {
  persistenceEngine.fbUseAnonAuth = enabled;
  saveFirebaseConfigToStorage();
  if (hasValidFirebaseConfig()) initFirebaseClientAndListener(true);
}

async function initFirebaseClientAndListener(silent = true) {
  if (!hasValidFirebaseConfig()) {
    persistenceEngine.fbStatus = 'not_configured';
    if (currentView === 'admin') renderAdminSaveAndFirebaseStatus();
    return false;
  }

  if (!window.FirebaseSDK) {
    persistenceEngine.fbStatus = 'connecting';
    persistenceEngine.fbLastError = 'Firebase SDK modules loading...';
    if (currentView === 'admin') renderAdminSaveAndFirebaseStatus();
    return false;
  }

  persistenceEngine.fbStatus = 'connecting';
  persistenceEngine.fbLastError = null;
  if (currentView === 'admin') renderAdminSaveAndFirebaseStatus();

  let connectedSession = null;
  let lastTierError = null;

  try {
    connectedSession = await tryConnectFirestore(persistenceEngine.fbConfig, true);
  } catch (longPollErr) {
    lastTierError = longPollErr;
    try {
      connectedSession = await tryConnectFirestore(persistenceEngine.fbConfig, false);
      lastTierError = null;
    } catch (standardErr) {
      lastTierError = standardErr;
    }
  }

  if (!connectedSession) {
    await teardownFirebaseApps();
    persistenceEngine.fbStatus = 'retrying';
    persistenceEngine.fbLastError = lastTierError?.message || 'Failed to establish reliable Firebase connection';
    if (currentView === 'admin') renderAdminSaveAndFirebaseStatus();
    if (!silent) showToast(`Firebase connection error: ${persistenceEngine.fbLastError}`, 'error');
    return false;
  }

  try {
    firebaseRuntime.app = connectedSession.app;
    firebaseRuntime.db = connectedSession.db;
    firebaseRuntime.auth = connectedSession.auth;

    const { docRef, initialSnap } = connectedSession;

    if (initialSnap.exists()) {
      const remote = initialSnap.data();
      const remoteLastSaved = Number(remote.lastSavedAt || 0);
      const localLastSaved = Number(appState.lastSavedAt || 0);

      if (remoteLastSaved > localLastSaved && !persistenceEngine.fbDirty) {
        persistenceEngine.fbApplyingRemoteSnapshot = true;
        if (Array.isArray(remote.menu)) appState.menu = remote.menu;
        if (Array.isArray(remote.orders)) appState.orders = remote.orders;
        if (Array.isArray(remote.tables)) appState.tables = remote.tables;
        if (Array.isArray(remote.headChefs)) appState.headChefs = remote.headChefs;
        if (Array.isArray(remote.customers)) appState.customers = remote.customers;
        if (typeof remote.pointsRedemptionRate === 'number' && remote.pointsRedemptionRate > 0) {
          appState.pointsRedemptionRate = remote.pointsRedemptionRate;
        }
        appState.lastSavedAt = remoteLastSaved;
        try {
          writePersistentItem(STORAGE_KEY, JSON.stringify(appState));
          persistenceEngine.localDirty = false;
          persistenceEngine.localLastSavedAt = Date.now();
        } catch (e) {}
        persistenceEngine.fbApplyingRemoteSnapshot = false;
        resumeReceivedOrderTimers();
        renderAllViews();
      } else if (localLastSaved > remoteLastSaved && persistenceEngine.fbAutoSync) {
        persistenceEngine.fbDirty = true;
      }
    } else if (persistenceEngine.fbAutoSync) {
      persistenceEngine.fbDirty = true;
    }

    attachFirestoreSnapshotListener(docRef);
    persistenceEngine.fbStatus = 'connected';
    persistenceEngine.fbLastError = null;
    if (currentView === 'admin') renderAdminSaveAndFirebaseStatus();

    if (persistenceEngine.fbDirty && persistenceEngine.fbAutoSync) {
      flushFirebaseCloudQueue(true);
    }
    return true;
  } catch (err) {
    persistenceEngine.fbStatus = 'retrying';
    persistenceEngine.fbLastError = err?.message || 'Failed to attach Firestore listener';
    if (currentView === 'admin') renderAdminSaveAndFirebaseStatus();
    if (!silent) showToast(`Firebase connection error: ${persistenceEngine.fbLastError}`, 'error');
    return false;
  }
}

async function flushFirebaseCloudQueue(silent = true) {
  if (!persistenceEngine.fbDirty || persistenceEngine.fbInFlight) return false;
  if (!hasValidFirebaseConfig()) return false;

  if (!firebaseRuntime.db) {
    const ready = await initFirebaseClientAndListener(silent);
    if (!ready || !firebaseRuntime.db) {
      persistenceEngine.fbRetryCount += 1;
      if (currentView === 'admin') renderAdminSaveAndFirebaseStatus();
      return false;
    }
  }

  persistenceEngine.fbInFlight = true;
  if (currentView === 'admin') renderAdminSaveAndFirebaseStatus();

  try {
    const pathSegments = parseFirestoreDocPath(persistenceEngine.fbDocPath);
    const docRef = window.FirebaseSDK.doc(firebaseRuntime.db, ...pathSegments);

    const payload = {
      app: 'Spice & Saffron POS',
      menu: appState.menu,
      orders: appState.orders,
      tables: appState.tables,
      headChefs: appState.headChefs,
      customers: appState.customers,
      pointsRedemptionRate: appState.pointsRedemptionRate,
      lastSavedAt: appState.lastSavedAt || Date.now(),
      updatedAtIso: new Date().toISOString(),
      serverUpdatedAt: window.FirebaseSDK.serverTimestamp()
    };

    await withTimeout(window.FirebaseSDK.setDoc(docRef, payload, { merge: true }), 8000, 'Firestore cloud write');

    persistenceEngine.fbDirty = false;
    persistenceEngine.fbRetryCount = 0;
    persistenceEngine.fbStatus = 'connected';
    persistenceEngine.fbLastSyncAt = Date.now();
    persistenceEngine.fbLastError = null;
    saveFirebaseConfigToStorage();

    if (!silent) showToast(`All POS data synced to Firebase Firestore (${persistenceEngine.fbDocPath})!`, 'success');
    return true;
  } catch (err) {
    persistenceEngine.fbDirty = true;
    persistenceEngine.fbRetryCount += 1;
    persistenceEngine.fbStatus = 'retrying';
    persistenceEngine.fbLastError = err?.message || 'Firestore write retry queued';
    if (!silent) showToast(`Firebase sync queued for retry: ${persistenceEngine.fbLastError}`, 'error');
    return false;
  } finally {
    persistenceEngine.fbInFlight = false;
    if (currentView === 'admin') renderAdminSaveAndFirebaseStatus();
  }
}

async function connectAndSyncFirebase() {
  readFirebaseFormInputs();
  if (!hasValidFirebaseConfig()) {
    showToast('Please enter your Firebase API Key and Project ID.', 'error');
    return;
  }
  const ok = await initFirebaseClientAndListener(false);
  if (ok) {
    persistenceEngine.fbDirty = true;
    await flushFirebaseCloudQueue(false);
  }
}

async function pushLocalDataToFirebase(silent = false) {
  readFirebaseFormInputs();
  if (!hasValidFirebaseConfig()) {
    switchAdminTab('backup');
    showToast('Enter your Firebase API Key first.', 'error');
    return;
  }
  persistenceEngine.fbDirty = true;
  await flushFirebaseCloudQueue(silent);
}

async function pullDataFromFirebase(silent = false) {
  readFirebaseFormInputs();
  if (!hasValidFirebaseConfig()) {
    switchAdminTab('backup');
    showToast('Enter your Firebase API Key first.', 'error');
    return;
  }
  if (!firebaseRuntime.db) {
    const ready = await initFirebaseClientAndListener(silent);
    if (!ready) return;
  }

  try {
    const pathSegments = parseFirestoreDocPath(persistenceEngine.fbDocPath);
    const docRef = window.FirebaseSDK.doc(firebaseRuntime.db, ...pathSegments);
    const snap = await withTimeout(window.FirebaseSDK.getDoc(docRef), 8000, 'Firestore cloud pull');

    if (!snap.exists()) {
      if (!silent) showToast('No cloud document found at this Firestore path yet. Click "Push Cloud" first.', 'info');
      return;
    }

    const remote = snap.data();
    persistenceEngine.fbApplyingRemoteSnapshot = true;
    if (Array.isArray(remote.menu)) appState.menu = remote.menu;
    if (Array.isArray(remote.orders)) appState.orders = remote.orders;
    if (Array.isArray(remote.tables)) appState.tables = remote.tables;
    if (Array.isArray(remote.headChefs)) appState.headChefs = remote.headChefs;
    if (Array.isArray(remote.customers)) appState.customers = remote.customers;
    if (typeof remote.pointsRedemptionRate === 'number' && remote.pointsRedemptionRate > 0) {
      appState.pointsRedemptionRate = remote.pointsRedemptionRate;
    }
    appState.lastSavedAt = Number(remote.lastSavedAt || Date.now());
    persistenceEngine.fbApplyingRemoteSnapshot = false;

    persistenceEngine.localDirty = true;
    flushLocalStorageQueue(true);
    persistenceEngine.fbLastSyncAt = Date.now();
    persistenceEngine.fbStatus = 'connected';
    persistenceEngine.fbLastError = null;
    saveFirebaseConfigToStorage();

    resumeReceivedOrderTimers();
    renderAllViews();
    if (!silent) showToast('Pulled latest Customers, Menu, Chef Logins & Orders from Firebase Firestore!', 'success');
  } catch (err) {
    persistenceEngine.fbLastError = err?.message || 'Failed to pull from Firestore';
    renderAdminSaveAndFirebaseStatus();
    if (!silent) showToast(`Pull error: ${persistenceEngine.fbLastError}`, 'error');
  }
}

async function testFirebaseConnection() {
  readFirebaseFormInputs();
  if (!hasValidFirebaseConfig()) {
    showToast('Enter your Firebase API Key and Project ID first.', 'error');
    return;
  }
  const ok = await initFirebaseClientAndListener(false);
  if (ok) {
    try {
      const pathSegments = parseFirestoreDocPath(persistenceEngine.fbDocPath);
      const docRef = window.FirebaseSDK.doc(firebaseRuntime.db, ...pathSegments);
      await withTimeout(window.FirebaseSDK.getDoc(docRef), 8000, 'Firestore connection test');
      persistenceEngine.fbStatus = 'connected';
      persistenceEngine.fbLastError = null;
      renderAdminSaveAndFirebaseStatus();
      showToast('Firebase Firestore connection & read permissions verified!', 'success');
    } catch (err) {
      persistenceEngine.fbStatus = 'retrying';
      persistenceEngine.fbLastError = err?.message || 'Permission denied by Firestore rules';
      renderAdminSaveAndFirebaseStatus();
      showToast(`Firestore read test failed: ${persistenceEngine.fbLastError}`, 'error');
    }
  }
}

async function disconnectFirebase() {
  await teardownFirebaseApps();
  clearEphemeralApiKeyOnReload();
  persistenceEngine.fbRetryCount = 0;
  persistenceEngine.fbLastError = null;
  renderAdminSaveAndFirebaseStatus();
  showToast('Disconnected Firebase Firestore and cleared API key.', 'info');
}

function quickPushFirebaseOrOpenConfig() {
  if (hasValidFirebaseConfig()) pushLocalDataToFirebase(false);
  else {
    switchAdminTab('backup');
    document.getElementById('fb-apikey')?.focus();
    showToast('Enter your Firebase API key to connect cloud sync.', 'info');
  }
}

function copyFirestoreRules() {
  const rulesText = document.getElementById('firestore-rules-snippet')?.textContent || `rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    function hasAuthenticatedSession() {\n      return request.auth != null\n        && request.auth.token.firebase.sign_in_provider != null;\n    }\n\n    match /restaurant_pos/{docId} {\n      allow read, write: if hasAuthenticatedSession();\n    }\n\n    match /{document=**} {\n      allow read, write: if false;\n    }\n  }\n}`;
  const ta = document.createElement('textarea');
  ta.value = rulesText;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  showToast('Firestore security rules copied to clipboard!', 'success');
}

function renderAdminSaveAndFirebaseStatus() {
  const statusPill = document.getElementById('admin-storage-status-pill');
  const statusDot = document.getElementById('admin-storage-dot');
  const statusText = document.getElementById('admin-storage-status-text');
  const metaText = document.getElementById('admin-storage-meta-text');
  const fbMiniPill = document.getElementById('admin-firebase-mini-pill');
  const fbMiniText = document.getElementById('admin-firebase-mini-text');
  const retryEngineBadge = document.getElementById('retry-engine-badge');
  const tsBackup = document.getElementById('backup-last-saved-timestamp');

  const savedTimeStr = new Date(persistenceEngine.localLastSavedAt || Date.now()).toLocaleTimeString([], {
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });

  if (persistenceEngine.localDirty) {
    statusPill.className = 'inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-amber-50 text-amber-900 border border-amber-300';
    statusDot.className = 'w-2 h-2 rounded-full bg-amber-500 animate-ping';
    statusText.textContent = `Local Storage: Retrying (#${persistenceEngine.localRetryCount})`;
    metaText.textContent = persistenceEngine.localLastError ? `Retrying silently: ${persistenceEngine.localLastError}` : 'Flushing queued updates in background...';
  } else {
    statusPill.className = 'inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200';
    statusDot.className = 'w-2 h-2 rounded-full bg-emerald-500';
    statusText.textContent = 'Local Storage: All Data Saved';
    metaText.textContent = `Last saved: ${savedTimeStr} · Cloud Retries: ${persistenceEngine.fbRetryCount}`;
  }

  const totalPendingRetries = persistenceEngine.localRetryCount + persistenceEngine.fbRetryCount;
  if (retryEngineBadge) {
    if (persistenceEngine.localDirty || persistenceEngine.fbDirty) {
      retryEngineBadge.className = 'px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300';
      retryEngineBadge.textContent = `Background Retry Active (${totalPendingRetries})`;
    } else {
      retryEngineBadge.className = 'px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200';
      retryEngineBadge.textContent = 'Healthy · 0 Pending';
    }
  }

  if (tsBackup) tsBackup.textContent = `Last persisted: ${savedTimeStr}`;

  const lastCloudStr = persistenceEngine.fbLastSyncAt
    ? new Date(persistenceEngine.fbLastSyncAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : 'Never';

  if (!hasValidFirebaseConfig()) {
    fbMiniPill.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200';
    fbMiniText.textContent = 'Firebase Firestore: Enter API Key';
  } else if (persistenceEngine.fbDirty || persistenceEngine.fbStatus === 'retrying') {
    fbMiniPill.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-amber-50 text-amber-900 border border-amber-300';
    fbMiniText.textContent = `Firebase: Retrying Sync (#${persistenceEngine.fbRetryCount})`;
  } else if (persistenceEngine.fbStatus === 'connected') {
    fbMiniPill.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-orange-50 text-orange-900 border border-orange-200';
    fbMiniText.textContent = `Firebase Firestore: Live Synced (${lastCloudStr})`;
  } else {
    fbMiniPill.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200';
    fbMiniText.textContent = 'Firebase Firestore: Connecting...';
  }

  const populateIfIdle = (id, val) => {
    const el = document.getElementById(id);
    if (el && document.activeElement !== el && el.value !== (val || '')) el.value = val || '';
  };

  populateIfIdle('fb-apikey', persistenceEngine.fbConfig.apiKey);
  populateIfIdle('fb-projectid', persistenceEngine.fbConfig.projectId);
  populateIfIdle('fb-authdomain', persistenceEngine.fbConfig.authDomain);
  populateIfIdle('fb-appid', persistenceEngine.fbConfig.appId);
  populateIfIdle('fb-docpath', persistenceEngine.fbDocPath);

  const autoSyncCb = document.getElementById('fb-autosync-checkbox');
  if (autoSyncCb) autoSyncCb.checked = !!persistenceEngine.fbAutoSync;
  const anonCb = document.getElementById('fb-anon-auth-checkbox');
  if (anonCb) anonCb.checked = !!persistenceEngine.fbUseAnonAuth;

  const connBadge = document.getElementById('fb-connection-badge');
  const lastSyncEl = document.getElementById('fb-last-sync-text');
  const queueTextEl = document.getElementById('fb-retry-queue-text');
  const errTextEl = document.getElementById('fb-error-text');

  if (connBadge && lastSyncEl && queueTextEl && errTextEl) {
    if (!hasValidFirebaseConfig()) {
      connBadge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-slate-100 text-slate-600 border border-slate-200';
      connBadge.textContent = 'API Key Required';
    } else if (persistenceEngine.fbStatus === 'connected' && !persistenceEngine.fbDirty) {
      connBadge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200';
      connBadge.textContent = `Connected (${persistenceEngine.fbConfig.projectId})`;
    } else if (persistenceEngine.fbDirty || persistenceEngine.fbStatus === 'retrying') {
      connBadge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300';
      connBadge.textContent = 'Retrying in Background';
    } else {
      connBadge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-orange-100 text-orange-800 border border-orange-200';
      connBadge.textContent = 'Connecting...';
    }

    lastSyncEl.textContent = `Last Cloud Sync: ${lastCloudStr}`;
    if (persistenceEngine.fbInFlight) {
      queueTextEl.textContent = 'Cloud Queue: Syncing...';
      queueTextEl.className = 'text-orange-600 font-bold';
    } else if (persistenceEngine.fbDirty) {
      queueTextEl.textContent = `Cloud Queue: Pending Retry (#${persistenceEngine.fbRetryCount})`;
      queueTextEl.className = 'text-amber-700 font-bold';
    } else {
      queueTextEl.textContent = 'Cloud Queue: Idle';
      queueTextEl.className = 'text-slate-600 font-bold';
    }

    if (persistenceEngine.fbLastError) {
      errTextEl.textContent = persistenceEngine.fbLastError;
      errTextEl.classList.remove('hidden');
    } else {
      errTextEl.classList.add('hidden');
    }
  }
}

function parseTableFromUrl() {
  const searchParams = new URLSearchParams(window.location.search);
  let tableParam = searchParams.get('table');
  if (!tableParam && window.location.hash.includes('table=')) {
    const hashQuery = window.location.hash.split('?')[1] || window.location.hash.replace('#', '');
    tableParam = new URLSearchParams(hashQuery).get('table');
  }
  if (tableParam && !isNaN(parseInt(tableParam, 10))) return String(parseInt(tableParam, 10));
  return null;
}

function updateSimulatorBarDisplay() {
  const tableParam = parseTableFromUrl() || (customerSession.orderType === 'Dine-In' ? customerSession.fetchedTableNo : null);
  const urlDisplay = document.getElementById('sim-url-display');
  const liveSiteBase = 'https://sahio2803.github.io/Spice-Saffron-POS/';
  if (urlDisplay) urlDisplay.textContent = tableParam ? `${liveSiteBase}?table=${tableParam}` : liveSiteBase;
}

function resumeReceivedOrderTimers() {
  appState.orders.forEach(order => {
    if (order.status === 'received') {
      const elapsed = Date.now() - order.createdAt;
      scheduleOrderToKitchenWaiting(order.id, Math.max(800, 3200 - elapsed));
    }
  });
}

function scheduleOrderToKitchenWaiting(orderId, delayMs = 3200) {
  if (intakeTimers[orderId]) clearTimeout(intakeTimers[orderId]);
  intakeTimers[orderId] = setTimeout(() => {
    const idx = appState.orders.findIndex(o => o.id === orderId);
    if (idx !== -1 && appState.orders[idx].status === 'received') {
      appState.orders[idx].status = 'waiting';
      appState.orders[idx].waitingAt = Date.now();
      enqueueBackgroundSave({ triggerCloud: true });
      if (kitchenSoundEnabled) playNotificationChime();
      renderAllViews();
    }
    delete intakeTimers[orderId];
  }, delayMs);
}

function checkCompletedTenSecondExpiry() {
  const now = Date.now();
  let changed = false;
  appState.orders.forEach(order => {
    if (order.status === 'completed' && order.completedAt && now - order.completedAt >= COMPLETED_RECALL_MS) {
      order.status = 'archived';
      order.archivedAt = now;
      changed = true;
    }
  });
  if (changed) {
    enqueueBackgroundSave({ triggerCloud: true });
    renderAllViews();
  } else if (currentView === 'kitchen') {
    renderKitchenPage();
  }
}

function switchView(viewName) {
  currentView = viewName;
  ['customer', 'kitchen', 'admin'].forEach(v => {
    const el = document.getElementById(`view-${v}`);
    const btn = document.getElementById(`nav-${v}`);
    if (v === viewName) {
      el.classList.remove('hidden');
      btn.classList.add('bg-amber-500', 'text-slate-950', 'shadow-sm');
      btn.classList.remove('text-slate-300', 'hover:text-white');
    } else {
      el.classList.add('hidden');
      btn.classList.remove('bg-amber-500', 'text-slate-950', 'shadow-sm');
      btn.classList.add('text-slate-300', 'hover:text-white');
    }
  });
  renderAllViews();
  lucide.createIcons();
}

function applyScannedTable(tableNo, switchToCustomer = true) {
  const cleanTable = String(tableNo);
  if (!appState.tables.includes(Number(cleanTable))) {
    appState.tables.push(Number(cleanTable));
    appState.tables.sort((a, b) => a - b);
    enqueueBackgroundSave({ triggerCloud: false });
  }
  customerSession.hasEntered = true;
  customerSession.orderType = 'Dine-In';
  customerSession.fetchedTableNo = cleanTable;
  customerSession.qrVerified = true;
  saveCustomerSession();

  try {
    const url = new URL(window.location.href);
    url.searchParams.set('table', cleanTable);
    window.history.replaceState({}, '', url.toString());
  } catch (e) {}

  updateSimulatorBarDisplay();
  closeQrScannerModal();
  if (switchToCustomer) switchView('customer');
  else renderCustomerPage();
  showToast(`Table ${cleanTable} QR scanned! Dine-In mode active.`, 'success');
}

function enterAsParcel() {
  customerSession.hasEntered = true;
  customerSession.orderType = 'Parcel';
  saveCustomerSession();
  renderCustomerPage();
  showToast('Parcel mode selected. Browse menu to order.', 'info');
}

function setCustomerOrderType(newType) {
  if (newType === 'Dine-In') {
    if (customerSession.fetchedTableNo) {
      customerSession.orderType = 'Dine-In';
      saveCustomerSession();
      updateSimulatorBarDisplay();
      renderCustomerPage();
      showToast(`Switched back to Dine-In · Table ${customerSession.fetchedTableNo}`, 'info');
    } else {
      document.getElementById('manual-table-input').value = '';
      document.getElementById('table-prompt-modal').classList.remove('hidden');
    }
  } else {
    customerSession.orderType = 'Parcel';
    saveCustomerSession();
    updateSimulatorBarDisplay();
    renderCustomerPage();
    showToast('Switched to Parcel order.', 'info');
  }
}

function closeTablePromptModal() {
  document.getElementById('table-prompt-modal').classList.add('hidden');
}

function confirmManualTable(e) {
  e.preventDefault();
  const val = document.getElementById('manual-table-input').value.trim();
  if (!val) return;
  customerSession.fetchedTableNo = String(parseInt(val, 10));
  customerSession.orderType = 'Dine-In';
  saveCustomerSession();
  closeTablePromptModal();
  updateSimulatorBarDisplay();
  renderCustomerPage();
  showToast(`Table ${customerSession.fetchedTableNo} set for Dine-In.`, 'success');
}

function updateCustomerNotes(val) {
  customerSession.specialNotes = val;
  saveCustomerSession();
}

function findCustomerByPhone(phone) {
  const clean = String(phone || '').replace(/\D/g, '');
  if (clean.length !== 10) return null;
  return appState.customers.find(c => c.phone === clean) || null;
}

function handleCheckoutPhoneInput(rawVal) {
  const digits = rawVal.replace(/\D/g, '').slice(0, 10);
  const phoneInput = document.getElementById('checkout-phone');
  if (phoneInput && phoneInput.value !== digits) phoneInput.value = digits;
  customerSession.customerPhone = digits;
  document.getElementById('checkout-phone-error').classList.add('hidden');

  if (digits.length === 10) {
    const existingCustomer = findCustomerByPhone(digits);
    if (existingCustomer) {
      const nameInput = document.getElementById('checkout-name');
      if (!customerSession.customerName.trim()) {
        customerSession.customerName = existingCustomer.name;
        if (nameInput) nameInput.value = existingCustomer.name;
      }
      showToast(`Welcome back, ${existingCustomer.name}! ${formatPoints(existingCustomer.points)} pts available.`, 'success');
    }
  } else {
    customerSession.useAvailablePoints = false;
  }

  saveCustomerSession();
  renderCustomerCart();
  updateHeaderPointsPill();
}

function handleCheckoutNameInput(val) {
  customerSession.customerName = val;
  saveCustomerSession();
}

function toggleUseAvailablePoints(checked) {
  customerSession.useAvailablePoints = checked;
  saveCustomerSession();
  renderCustomerCart();
}

function updateHeaderPointsPill() {
  const pillText = document.getElementById('header-points-pill-text');
  if (!pillText) return;
  const existing = findCustomerByPhone(customerSession.customerPhone);
  if (existing) pillText.textContent = `${existing.name.split(' ')[0]}: ${formatPoints(existing.points)} pts`;
  else pillText.textContent = 'Check My Points';
}

function openPointsLookupModal() {
  const modal = document.getElementById('points-lookup-modal');
  const input = document.getElementById('lookup-phone-input');
  input.value = customerSession.customerPhone || '';
  modal.classList.remove('hidden');
  runQuickPointsLookup(input.value);
  lucide.createIcons();
}

function closePointsLookupModal() {
  document.getElementById('points-lookup-modal').classList.add('hidden');
}

function runQuickPointsLookup(rawVal) {
  const digits = rawVal.replace(/\D/g, '').slice(0, 10);
  const input = document.getElementById('lookup-phone-input');
  if (input.value !== digits) input.value = digits;

  const resultBox = document.getElementById('lookup-result-box');
  if (digits.length < 10) {
    resultBox.innerHTML = `<p class="text-xs text-slate-400">Enter all 10 digits (${digits.length}/10)</p>`;
    return;
  }

  const found = findCustomerByPhone(digits);
  if (found) {
    const worthInr = roundPoints(found.points * appState.pointsRedemptionRate);
    resultBox.innerHTML = `
      <div class="space-y-2">
        <div class="text-xs font-bold text-emerald-700">Member Found!</div>
        <div class="font-extrabold text-base text-slate-900">${escapeHtml(found.name)}</div>
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-100 text-amber-950 font-mono font-extrabold text-sm">
          <i data-lucide="award" class="w-4 h-4 text-amber-600"></i>
          ${formatPoints(found.points)} pts (Worth ${formatCurrency(worthInr)})
        </div>
        <div class="pt-2">
          <button onclick="applyLookedUpCustomerToCart('${found.phone}')" class="w-full py-2 rounded-xl bg-slate-950 text-amber-400 text-xs font-extrabold hover:bg-slate-800 transition-colors">
            Link to My Cart &amp; Redeem
          </button>
        </div>
      </div>
    `;
  } else {
    resultBox.innerHTML = `
      <div class="space-y-2">
        <div class="font-bold text-xs text-slate-700">New Number (${digits})</div>
        <p class="text-[11px] text-slate-500">0 points currently. Place your first order to automatically register and earn <strong>Order Value / 1000</strong> points!</p>
        <button onclick="applyNewPhoneToCart('${digits}')" class="w-full py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold hover:bg-amber-600 transition-colors">
          Use This Number in Cart
        </button>
      </div>
    `;
  }
  lucide.createIcons();
}

function applyLookedUpCustomerToCart(phone) {
  const found = findCustomerByPhone(phone);
  if (!found) return;
  customerSession.customerPhone = found.phone;
  customerSession.customerName = found.name;
  if (found.points > 0) customerSession.useAvailablePoints = true;
  saveCustomerSession();
  closePointsLookupModal();
  renderCustomerPage();
  showToast(`Linked ${found.name} (${formatPoints(found.points)} pts) to checkout!`, 'success');
}

function applyNewPhoneToCart(phone) {
  customerSession.customerPhone = phone;
  saveCustomerSession();
  closePointsLookupModal();
  renderCustomerPage();
}

function renderCustomerPage() {
  const entryGate = document.getElementById('customer-entry-gate');
  const workspace = document.getElementById('customer-workspace');

  if (!customerSession.hasEntered) {
    entryGate.classList.remove('hidden');
    workspace.classList.add('hidden');
    document.getElementById('mobile-cart-fab').classList.add('hidden');

    const quickContainer = document.getElementById('entry-quick-tables');
    quickContainer.innerHTML = appState.tables.map(t => `
      <button onclick="applyScannedTable('${t}', true)" class="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-400 text-xs font-bold text-slate-700 hover:text-amber-800 transition-colors">
        Table ${t}
      </button>
    `).join('');
    lucide.createIcons();
    return;
  }

  entryGate.classList.add('hidden');
  workspace.classList.remove('hidden');

  const isDineIn = customerSession.orderType === 'Dine-In';
  const badge = document.getElementById('cust-status-badge');
  const modeIcon = document.getElementById('cust-mode-icon');
  const qrTag = document.getElementById('cust-qr-verified-tag');
  const toggleDineIn = document.getElementById('toggle-dinein-btn');
  const toggleParcel = document.getElementById('toggle-parcel-btn');
  const toggleDineInLabel = document.getElementById('toggle-dinein-label');

  if (isDineIn) {
    badge.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200';
    badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-500"></span> Dine-In · Table ${customerSession.fetchedTableNo}`;
    modeIcon.className = 'w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0';
    modeIcon.innerHTML = `<i data-lucide="utensils-crossed" class="w-5 h-5"></i>`;
    toggleDineIn.className = 'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 bg-white text-emerald-700 shadow-sm';
    toggleParcel.className = 'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 text-slate-600 hover:text-slate-900';
  } else {
    badge.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-900 border border-amber-200';
    badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-amber-500"></span> Parcel Order`;
    modeIcon.className = 'w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0';
    modeIcon.innerHTML = `<i data-lucide="shopping-bag" class="w-5 h-5"></i>`;
    toggleParcel.className = 'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 bg-white text-amber-700 shadow-sm';
    toggleDineIn.className = 'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 text-slate-600 hover:text-slate-900';
  }

  toggleDineInLabel.textContent = customerSession.fetchedTableNo ? `Dine-In (T-${customerSession.fetchedTableNo})` : 'Dine-In';
  if (customerSession.qrVerified && customerSession.fetchedTableNo) qrTag.classList.remove('hidden');
  else qrTag.classList.add('hidden');

  const notesInput = document.getElementById('cart-special-notes');
  if (notesInput && notesInput.value !== (customerSession.specialNotes || '')) {
    notesInput.value = customerSession.specialNotes || '';
  }
  const notesDrawer = document.getElementById('cart-notes-drawer');
  const notesToggleLabel = document.getElementById('cart-notes-toggle-label');
  if (notesDrawer && notesToggleLabel) {
    if ((customerSession.specialNotes || '').trim()) {
      notesDrawer.classList.remove('hidden');
      notesToggleLabel.textContent = 'Edit Note';
    } else {
      notesToggleLabel.textContent = '+ Note';
    }
  }

  const phoneInput = document.getElementById('checkout-phone');
  const nameInput = document.getElementById('checkout-name');
  if (phoneInput && phoneInput.value !== (customerSession.customerPhone || '')) phoneInput.value = customerSession.customerPhone || '';
  if (nameInput && nameInput.value !== (customerSession.customerName || '')) nameInput.value = customerSession.customerName || '';

  updateHeaderPointsPill();
  renderCategoryPills();
  renderCustomerMenu();
  renderCustomerCart();
  renderCustomerLiveTracker();
  lucide.createIcons();
}

function renderCategoryPills() {
  const categories = ['All', ...new Set(appState.menu.map(item => item.category))];
  if (!categories.includes(selectedCategory)) selectedCategory = 'All';

  const container = document.getElementById('menu-category-pills');
  container.innerHTML = categories.map(cat => {
    const active = cat === selectedCategory;
    return `
      <button onclick="selectMenuCategory('${cat}')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
        active ? 'bg-slate-950 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
      }">
        ${escapeHtml(cat)}
      </button>
    `;
  }).join('');
}

function selectMenuCategory(cat) {
  selectedCategory = cat;
  renderCategoryPills();
  renderCustomerMenu();
}

function renderCustomerMenu() {
  const query = (document.getElementById('menu-search-input')?.value || '').toLowerCase().trim();
  const grid = document.getElementById('customer-menu-grid');

  const filtered = appState.menu.filter(item => {
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesDiet = !vegOnlyFilter || (item.diet || 'veg') === 'veg';
    const matchesQuery = !query ||
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      (item.desc && item.desc.toLowerCase().includes(query));
    return matchesCat && matchesDiet && matchesQuery;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
        <i data-lucide="search-x" class="w-8 h-8 text-slate-400 mx-auto"></i>
        <p class="font-bold text-slate-700">No dishes found</p>
        <p class="text-xs text-slate-500">Try clearing your search or switching categories.</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  grid.innerHTML = filtered.map(item => {
    const cartEntry = customerSession.cart.find(c => c.id === item.id);
    const qty = cartEntry ? cartEntry.qty : 0;

    return `
      <div class="bg-white rounded-2xl border ${qty > 0 ? 'border-amber-400 ring-1 ring-amber-400/40' : 'border-slate-200'} p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-3.5">
        <div class="space-y-1.5">
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-1.5">
              ${getDietBadgeHtml(item.diet)}
              <span class="inline-block px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-bold">
                ${escapeHtml(item.category)}
              </span>
            </div>
            <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200/80 text-[11px] font-bold">
              <i data-lucide="clock" class="w-3 h-3 text-amber-600"></i>
              ${item.prepTime} mins
            </span>
          </div>
          <h3 class="font-extrabold text-base text-slate-900 leading-snug">${escapeHtml(item.name)}</h3>
          ${item.desc ? `<p class="text-xs text-slate-500 line-clamp-2 leading-relaxed">${escapeHtml(item.desc)}</p>` : ''}
        </div>

        <div class="flex items-center justify-between pt-3 border-t border-slate-100">
          <div>
            <span class="text-[11px] text-slate-400 block leading-none">Price</span>
            <span class="text-lg font-extrabold text-slate-900">₹${item.price}</span>
          </div>

          ${qty === 0 ? `
            <button onclick="addToCart('${item.id}')" class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 font-extrabold text-xs shadow-sm transition-all flex items-center gap-1.5">
              <i data-lucide="plus" class="w-3.5 h-3.5"></i>
              <span>Add</span>
            </button>
          ` : `
            <div class="inline-flex items-center bg-slate-950 text-white rounded-xl p-1 shadow-sm">
              <button onclick="updateCartQty('${item.id}', -1)" class="w-7 h-7 rounded-lg hover:bg-slate-800 flex items-center justify-center font-bold transition-colors">
                <i data-lucide="minus" class="w-3.5 h-3.5"></i>
              </button>
              <span class="px-3 text-xs font-extrabold">${qty}</span>
              <button onclick="updateCartQty('${item.id}', 1)" class="w-7 h-7 rounded-lg hover:bg-slate-800 flex items-center justify-center font-bold transition-colors">
                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          `}
        </div>
      </div>
    `;
  }).join('');

  lucide.createIcons();
}

function addToCart(itemId) {
  const menuItem = appState.menu.find(m => m.id === itemId);
  if (!menuItem) return;
  const existing = customerSession.cart.find(c => c.id === itemId);
  if (existing) existing.qty += 1;
  else customerSession.cart.push({ id: menuItem.id, name: menuItem.name, price: menuItem.price, prepTime: menuItem.prepTime, qty: 1 });
  saveCustomerSession();
  renderCustomerMenu();
  renderCustomerCart();
}

function updateCartQty(itemId, delta) {
  const idx = customerSession.cart.findIndex(c => c.id === itemId);
  if (idx === -1) return;
  customerSession.cart[idx].qty += delta;
  if (customerSession.cart[idx].qty <= 0) customerSession.cart.splice(idx, 1);
  saveCustomerSession();
  renderCustomerMenu();
  renderCustomerCart();
}

function removeFromCart(itemId) {
  customerSession.cart = customerSession.cart.filter(c => c.id !== itemId);
  saveCustomerSession();
  renderCustomerMenu();
  renderCustomerCart();
}

function calculateCartTotalsAndPoints() {
  const subtotal = customerSession.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const existingCustomer = findCustomerByPhone(customerSession.customerPhone);
  const availablePoints = existingCustomer ? existingCustomer.points : 0;
  const rate = appState.pointsRedemptionRate || 100;

  let redeemedPoints = 0;
  let discountAmount = 0;

  if (customerSession.useAvailablePoints && availablePoints > 0 && subtotal > 0) {
    const maxPointsNeeded = subtotal / rate;
    redeemedPoints = roundPoints(Math.min(availablePoints, maxPointsNeeded));
    discountAmount = Math.min(subtotal, Math.round((redeemedPoints * rate + Number.EPSILON) * 100) / 100);
  }

  const payableTotal = Math.max(0, Math.round((subtotal - discountAmount + Number.EPSILON) * 100) / 100);
  const earnedPoints = roundPoints(payableTotal / 1000);

  return { subtotal, existingCustomer, availablePoints, rate, redeemedPoints, discountAmount, payableTotal, earnedPoints };
}

function renderCustomerCart() {
  const container = document.getElementById('cart-items-container');
  const countBadge = document.getElementById('cart-item-count-badge');
  const subtotalEl = document.getElementById('cart-subtotal-price');
  const discountRow = document.getElementById('cart-discount-row');
  const discountLabel = document.getElementById('cart-discount-label');
  const discountAmountEl = document.getElementById('cart-discount-amount');
  const totalPriceEl = document.getElementById('cart-total-price');
  const estTimeEl = document.getElementById('cart-est-time');
  const pointsEarnedEl = document.getElementById('cart-points-earned');
  const placeBtn = document.getElementById('place-order-btn');
  const fab = document.getElementById('mobile-cart-fab');

  customerSession.cart = customerSession.cart
    .filter(c => appState.menu.some(m => m.id === c.id))
    .map(c => {
      const latest = appState.menu.find(m => m.id === c.id);
      return { ...c, name: latest.name, price: latest.price, prepTime: latest.prepTime };
    });

  const totalQty = customerSession.cart.reduce((sum, item) => sum + item.qty, 0);
  const maxPrepTime = customerSession.cart.length > 0 ? Math.max(...customerSession.cart.map(i => i.prepTime)) : 0;
  const calc = calculateCartTotalsAndPoints();

  countBadge.textContent = `${totalQty} ${totalQty === 1 ? 'item' : 'items'}`;
  subtotalEl.textContent = formatCurrency(calc.subtotal);
  totalPriceEl.textContent = formatCurrency(calc.payableTotal);
  estTimeEl.textContent = maxPrepTime > 0 ? `~${maxPrepTime} mins` : '0 mins';
  pointsEarnedEl.textContent = `+${formatPoints(calc.earnedPoints)} pts`;
  placeBtn.disabled = totalQty === 0;

  document.getElementById('cart-point-rate-label').textContent = calc.rate;

  const memberStatusEl = document.getElementById('loyalty-member-status');
  const availBadgeEl = document.getElementById('loyalty-available-badge');
  const toggleRow = document.getElementById('use-points-toggle-row');
  const useCheckbox = document.getElementById('use-points-checkbox');
  const discountPreviewEl = document.getElementById('loyalty-discount-preview');

  if (calc.existingCustomer) {
    memberStatusEl.textContent = `${calc.existingCustomer.name} · Available Balance`;
    availBadgeEl.textContent = `${formatPoints(calc.availablePoints)} pts`;
    if (calc.availablePoints > 0) {
      toggleRow.classList.remove('hidden');
      useCheckbox.checked = !!customerSession.useAvailablePoints;
      const potentialDiscount = Math.min(calc.subtotal, roundPoints(calc.availablePoints * calc.rate));
      discountPreviewEl.textContent = `-${formatCurrency(potentialDiscount)}`;
    } else {
      toggleRow.classList.add('hidden');
    }
  } else if ((customerSession.customerPhone || '').length === 10) {
    memberStatusEl.textContent = 'New Member · Auto-registers on order';
    availBadgeEl.textContent = '0 pts';
    toggleRow.classList.add('hidden');
  } else {
    memberStatusEl.textContent = 'Enter 10-digit phone for points';
    availBadgeEl.textContent = '0 pts';
    toggleRow.classList.add('hidden');
  }

  if (calc.discountAmount > 0) {
    discountRow.classList.remove('hidden');
    discountLabel.textContent = `Points Redeemed (${formatPoints(calc.redeemedPoints)} pts)`;
    discountAmountEl.textContent = `-${formatCurrency(calc.discountAmount)}`;
  } else {
    discountRow.classList.add('hidden');
  }

  if (totalQty > 0 && currentView === 'customer' && customerSession.hasEntered) {
    fab.classList.remove('hidden');
    document.getElementById('fab-count').textContent = totalQty;
    document.getElementById('fab-total').textContent = formatCurrency(calc.payableTotal);
  } else {
    fab.classList.add('hidden');
  }

  const isDineIn = customerSession.orderType === 'Dine-In';
  const cartDineBtn = document.getElementById('cart-type-dinein');
  const cartParcelBtn = document.getElementById('cart-type-parcel');
  const cartDineText = document.getElementById('cart-dinein-text');
  const cartTableIndicator = document.getElementById('cart-table-indicator');

  cartDineText.textContent = customerSession.fetchedTableNo ? `Dine-In · T-${customerSession.fetchedTableNo}` : 'Dine-In';
  if (cartTableIndicator) cartTableIndicator.textContent = isDineIn ? `Table #${customerSession.fetchedTableNo}` : 'Takeaway';

  if (isDineIn) {
    cartDineBtn.className = 'flex-1 py-1.5 px-2.5 rounded-lg bg-white text-emerald-800 shadow-sm text-xs font-extrabold flex items-center justify-center gap-1 transition-all';
    cartParcelBtn.className = 'flex-1 py-1.5 px-2.5 rounded-lg text-slate-600 hover:text-slate-900 text-xs font-bold flex items-center justify-center gap-1 transition-all';
  } else {
    cartParcelBtn.className = 'flex-1 py-1.5 px-2.5 rounded-lg bg-white text-amber-900 shadow-sm text-xs font-extrabold flex items-center justify-center gap-1 transition-all';
    cartDineBtn.className = 'flex-1 py-1.5 px-2.5 rounded-lg text-slate-600 hover:text-slate-900 text-xs font-bold flex items-center justify-center gap-1 transition-all';
  }

  updatePaymentCardStyles();

  if (customerSession.cart.length === 0) {
    container.innerHTML = `
      <div class="py-6 text-center space-y-1.5 border-2 border-dashed border-slate-200 rounded-2xl">
        <i data-lucide="utensils" class="w-6 h-6 text-slate-300 mx-auto"></i>
        <p class="text-xs font-bold text-slate-500">Your cart is empty</p>
        <p class="text-[11px] text-slate-400">Add dishes from the menu to start your order</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  container.innerHTML = customerSession.cart.map(item => `
    <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
      <div class="min-w-0 flex-1">
        <div class="font-bold text-xs text-slate-900 truncate">${escapeHtml(item.name)}</div>
        <div class="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
          <span>₹${item.price} × ${item.qty} = <strong class="text-slate-800">₹${item.price * item.qty}</strong></span>
          <span>· ${item.prepTime}m</span>
        </div>
      </div>

      <div class="flex items-center gap-1.5 shrink-0">
        <div class="inline-flex items-center bg-white border border-slate-200 rounded-lg">
          <button onclick="updateCartQty('${item.id}', -1)" class="w-6 h-6 flex items-center justify-center text-slate-600 hover:text-slate-950 font-bold">-</button>
          <span class="px-2 text-xs font-extrabold text-slate-900">${item.qty}</span>
          <button onclick="updateCartQty('${item.id}', 1)" class="w-6 h-6 flex items-center justify-center text-slate-600 hover:text-slate-950 font-bold">+</button>
        </div>
        <button onclick="removeFromCart('${item.id}')" title="Remove item" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors">
          <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
        </button>
      </div>
    </div>
  `).join('');

  lucide.createIcons();
}

function updatePaymentCardStyles() {
  const cards = document.querySelectorAll('.payment-radio-card');
  cards.forEach(card => {
    const radio = card.querySelector('input[type="radio"]');
    if (radio && radio.checked) {
      card.classList.add('border-amber-500', 'bg-amber-50/70', 'ring-1', 'ring-amber-500/40');
      card.classList.remove('border-slate-200');
    } else {
      card.classList.remove('border-amber-500', 'bg-amber-50/70', 'ring-1', 'ring-amber-500/40');
      card.classList.add('border-slate-200');
    }
  });
}

function scrollToCart() {
  document.getElementById('customer-cart-panel')?.scrollIntoView({ behavior: 'smooth' });
}

function placeFinalOrder() {
  if (customerSession.cart.length === 0) return;

  if (customerSession.orderType === 'Dine-In' && !customerSession.fetchedTableNo) {
    document.getElementById('table-prompt-modal').classList.remove('hidden');
    return;
  }

  const phone = (customerSession.customerPhone || '').replace(/\D/g, '');
  const name = (customerSession.customerName || '').trim();
  const errorEl = document.getElementById('checkout-phone-error');

  if (phone.length !== 10) {
    errorEl.textContent = 'Please enter a valid 10-digit mobile number to earn & use loyalty points.';
    errorEl.classList.remove('hidden');
    document.getElementById('checkout-phone')?.focus();
    showToast('Enter a valid 10-digit phone number.', 'error');
    return;
  }
  if (!name) {
    errorEl.textContent = 'Please enter your name so we can record your loyalty points.';
    errorEl.classList.remove('hidden');
    document.getElementById('checkout-name')?.focus();
    showToast('Please enter your name.', 'error');
    return;
  }
  errorEl.classList.add('hidden');

  const calc = calculateCartTotalsAndPoints();
  const selectedPayment = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'Online';
  const orderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
  const now = Date.now();

  let custIdx = appState.customers.findIndex(c => c.phone === phone);
  let newPointsBalance = 0;
  let isNewlyRegistered = false;

  if (custIdx !== -1) {
    const prevPoints = appState.customers[custIdx].points || 0;
    newPointsBalance = roundPoints(Math.max(0, prevPoints - calc.redeemedPoints) + calc.earnedPoints);
    appState.customers[custIdx].name = name;
    appState.customers[custIdx].points = newPointsBalance;
    appState.customers[custIdx].totalOrders = (appState.customers[custIdx].totalOrders || 0) + 1;
    appState.customers[custIdx].totalSpent = Math.round(((appState.customers[custIdx].totalSpent || 0) + calc.payableTotal) * 100) / 100;
    appState.customers[custIdx].lastOrderAt = now;
  } else {
    isNewlyRegistered = true;
    newPointsBalance = calc.earnedPoints;
    appState.customers.unshift({
      id: 'cust-' + now,
      name,
      phone,
      points: newPointsBalance,
      totalOrders: 1,
      totalSpent: calc.payableTotal,
      source: 'Auto (Order)',
      lastOrderAt: now
    });
  }

  const newOrder = {
    id: orderId,
    customerName: name,
    customerPhone: phone,
    items: customerSession.cart.map(c => ({ ...c })),
    notes: (customerSession.specialNotes || '').trim(),
    orderType: customerSession.orderType,
    tableNo: customerSession.orderType === 'Dine-In' ? customerSession.fetchedTableNo : null,
    paymentMethod: selectedPayment,
    subtotal: calc.subtotal,
    redeemedPoints: calc.redeemedPoints,
    discountAmount: calc.discountAmount,
    payableTotal: calc.payableTotal,
    earnedPoints: calc.earnedPoints,
    newPointsBalance,
    status: 'received',
    isDelayed: false,
    createdAt: now,
    waitingAt: null,
    preparingAt: null,
    completedAt: null,
    archivedAt: null
  };

  appState.orders.unshift(newOrder);
  enqueueBackgroundSave({ triggerCloud: true });

  customerSession.myOrderIds.unshift(orderId);
  customerSession.cart = [];
  customerSession.specialNotes = '';
  customerSession.useAvailablePoints = false;
  const notesInput = document.getElementById('cart-special-notes');
  if (notesInput) notesInput.value = '';
  saveCustomerSession();

  scheduleOrderToKitchenWaiting(orderId, 3200);

  renderAllViews();
  showToast(
    isNewlyRegistered
      ? `Order ${orderId} placed! Registered "${name}" with +${formatPoints(calc.earnedPoints)} pts.`
      : `Order ${orderId} placed! Earned +${formatPoints(calc.earnedPoints)} pts (Balance: ${formatPoints(newPointsBalance)} pts).`,
    'success'
  );
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderCustomerLiveTracker() {
  const wrapper = document.getElementById('customer-live-tracker-wrapper');
  const list = document.getElementById('customer-orders-list');

  let trackedOrders = appState.orders.filter(o => customerSession.myOrderIds.includes(o.id));
  if (trackedOrders.length === 0 && customerSession.fetchedTableNo) {
    trackedOrders = appState.orders.filter(o => o.orderType === 'Dine-In' && o.tableNo === customerSession.fetchedTableNo);
  }

  if (trackedOrders.length === 0) {
    wrapper.classList.add('hidden');
    return;
  }

  wrapper.classList.remove('hidden');

  list.innerHTML = trackedOrders.map(order => {
    const isInKitchenWaiting = order.status === 'waiting';
    const isInKitchenPreparing = order.status === 'preparing';
    const isInKitchenCompleted = order.status === 'completed' || order.status === 'archived';
    const isReceivedOnly = !isInKitchenWaiting && !isInKitchenPreparing && !isInKitchenCompleted;

    let activeStep = 1;
    if (isInKitchenCompleted) activeStep = 4;
    else if (isInKitchenPreparing) activeStep = 3;
    else if (isInKitchenWaiting) activeStep = 2;
    else if (isReceivedOnly) activeStep = 1;

    const steps = [
      { num: 1, title: 'Received order', desc: 'Order confirmed & routing to kitchen queue', icon: 'check-circle' },
      { num: 2, title: 'Waiting', desc: 'Listed in Kitchen Waiting section', icon: 'clock' },
      { num: 3, title: 'Preparing', desc: order.isDelayed ? 'Kitchen flagged a slight delay — finishing with care' : 'Chef is actively cooking your dishes', icon: 'flame' },
      { num: 4, title: order.orderType === 'Dine-In' ? 'Completed / Getting it on to your table' : 'Ready for Parcel Pickup', desc: order.orderType === 'Dine-In' ? `Ready & heading to Table ${order.tableNo}` : 'Packed & ready at pickup counter', icon: 'sparkles' }
    ];

    const payable = typeof order.payableTotal === 'number' ? order.payableTotal : order.items.reduce((s, i) => s + i.price * i.qty, 0);
    const earned = typeof order.earnedPoints === 'number' ? order.earnedPoints : roundPoints(payable / 1000);
    const redeemed = order.redeemedPoints || 0;
    const latestCust = findCustomerByPhone(order.customerPhone);
    const displayBalance = latestCust ? latestCust.points : (order.newPointsBalance ?? earned);

    return `
      <div class="bg-white rounded-2xl border-2 ${activeStep === 4 ? 'border-emerald-400' : (order.isDelayed ? 'border-rose-400' : 'border-amber-400/80')} p-4 sm:p-5 shadow-md space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-mono font-extrabold text-sm text-slate-900">${order.id}</span>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
              order.orderType === 'Dine-In' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
            }">
              ${order.orderType === 'Dine-In' ? `Dine-In · Table ${order.tableNo}` : 'Parcel'}
            </span>
            ${order.customerName ? `<span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">${escapeHtml(order.customerName)} (${order.customerPhone})</span>` : ''}
            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">${order.paymentMethod}</span>
            ${order.isDelayed ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-rose-600 text-white shadow-sm animate-pulse"><i data-lucide="alert-circle" class="w-3.5 h-3.5"></i>DELAYED</span>` : ''}
          </div>
          <div class="text-xs font-extrabold text-slate-900">Paid: <span class="text-amber-600">${formatCurrency(payable)}</span></div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200/80 text-xs">
          <span class="font-extrabold text-amber-950 flex items-center gap-1.5"><i data-lucide="award" class="w-4 h-4 text-amber-600"></i>Loyalty Points</span>
          <span class="font-mono font-bold text-slate-800">
            Redeemed: <strong class="text-rose-700">${formatPoints(redeemed)} pts</strong>
            <span class="mx-1.5 text-slate-300">|</span>
            Earned: <strong class="text-emerald-700">+${formatPoints(earned)} pts</strong>
            <span class="mx-1.5 text-slate-300">|</span>
            Balance: <strong class="text-amber-900">${formatPoints(displayBalance)} pts</strong>
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          ${steps.map(step => {
            const isDone = step.num < activeStep;
            const isCurrent = step.num === activeStep;
            let cardStyle = 'bg-slate-50 border-slate-200 text-slate-400';
            let iconStyle = 'bg-slate-200 text-slate-500';
            if (isDone) {
              cardStyle = 'bg-emerald-50/70 border-emerald-200 text-emerald-900';
              iconStyle = 'bg-emerald-600 text-white';
            } else if (isCurrent) {
              if (step.num === 4) {
                cardStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-500/20';
                iconStyle = 'bg-emerald-600 text-white animate-bounce';
              } else if (step.num === 3 && order.isDelayed) {
                cardStyle = 'bg-rose-50 border-rose-500 text-rose-950 ring-2 ring-rose-500/25';
                iconStyle = 'bg-rose-600 text-white animate-pulse';
              } else {
                cardStyle = 'bg-amber-50 border-amber-500 text-slate-950 ring-2 ring-amber-500/25';
                iconStyle = 'bg-amber-500 text-slate-950 animate-pulse';
              }
            }
            return `
              <div class="p-3 rounded-xl border transition-all ${cardStyle} flex sm:flex-col items-start gap-2.5">
                <div class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${iconStyle}">
                  <i data-lucide="${isDone ? 'check' : step.icon}" class="w-4 h-4"></i>
                </div>
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="text-[10px] font-mono font-bold uppercase opacity-75">Step ${step.num}</span>
                    ${isCurrent ? `<span class="px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase bg-slate-950 text-white">Now</span>` : ''}
                    ${step.num === 3 && order.isDelayed && isCurrent ? `<span class="px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase bg-rose-600 text-white">Delayed</span>` : ''}
                  </div>
                  <div class="font-extrabold text-xs leading-snug mt-0.5">${step.title}</div>
                  <div class="text-[11px] opacity-80 leading-tight mt-0.5">${step.desc}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-[11px] font-bold text-slate-400 mr-1">Items:</span>
            ${order.items.map(i => `<span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-bold">${i.qty}× ${escapeHtml(i.name)}</span>`).join('')}
          </div>
          <div class="flex items-center gap-2">
            ${order.notes ? `<span class="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">Note: "${escapeHtml(order.notes)}"</span>` : ''}
            ${activeStep === 4 ? `<button type="button" onclick="reorderPreviousOrder('${order.id}')" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-amber-400 text-xs font-extrabold shadow-sm transition-colors"><i data-lucide="rotate-cw" class="w-3.5 h-3.5"></i><span>Reorder</span></button>` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');

  lucide.createIcons();
}

function reorderPreviousOrder(orderId) {
  const order = appState.orders.find(o => o.id === orderId);
  if (!order) return;
  let addedCount = 0;
  order.items.forEach(prevItem => {
    const liveMenu = appState.menu.find(m => m.id === prevItem.id || m.name.toLowerCase() === prevItem.name.toLowerCase());
    if (liveMenu) {
      const existing = customerSession.cart.find(c => c.id === liveMenu.id);
      if (existing) existing.qty += prevItem.qty;
      else customerSession.cart.push({ id: liveMenu.id, name: liveMenu.name, price: liveMenu.price, prepTime: liveMenu.prepTime, qty: prevItem.qty });
      addedCount += prevItem.qty;
    }
  });
  saveCustomerSession();
  renderCustomerMenu();
  renderCustomerCart();
  if (addedCount > 0) {
    showToast(`Added ${addedCount} item(s) from ${orderId} to your cart!`, 'success');
    scrollToCart();
  } else {
    showToast('Those items are no longer on the active menu.', 'error');
  }
}

function setMobileKitchenTab(tab) {
  mobileKitchenTab = tab;
  ['waiting', 'preparing', 'completed'].forEach(t => {
    const col = document.getElementById(`k-col-${t}`);
    const btn = document.getElementById(`k-tab-${t}`);
    if (t === tab) {
      col.classList.remove('hidden');
      btn.className = 'py-2 px-2 rounded-lg text-xs font-bold bg-white text-slate-900 shadow-sm';
    } else {
      col.classList.add('hidden');
      btn.className = 'py-2 px-2 rounded-lg text-xs font-bold text-slate-600';
    }
  });
}

function moveOrderStatus(orderId, nextStatus, addDelayFlag = false) {
  const idx = appState.orders.findIndex(o => o.id === orderId);
  if (idx === -1) return;
  appState.orders[idx].status = nextStatus;

  if (nextStatus === 'preparing') {
    if (!appState.orders[idx].preparingAt) appState.orders[idx].preparingAt = Date.now();
    appState.orders[idx].completedAt = null;
    if (addDelayFlag) appState.orders[idx].isDelayed = true;
  } else if (nextStatus === 'completed') {
    appState.orders[idx].completedAt = Date.now();
  }

  enqueueBackgroundSave({ triggerCloud: true });
  renderAllViews();

  if (nextStatus === 'preparing' && addDelayFlag) showToast(`Order ${orderId} returned to Preparing with DELAYED badge!`, 'error');
  else if (nextStatus === 'preparing') showToast(`Order ${orderId} moved to Preparing.`, 'info');
  else if (nextStatus === 'completed') showToast(`Order ${orderId} marked Completed (10s recall window active).`, 'success');
}

function toggleOrderDelayBadge(orderId) {
  const idx = appState.orders.findIndex(o => o.id === orderId);
  if (idx === -1) return;
  appState.orders[idx].isDelayed = !appState.orders[idx].isDelayed;
  enqueueBackgroundSave({ triggerCloud: true });
  renderAllViews();
  showToast(appState.orders[idx].isDelayed ? `DELAYED badge added to ${orderId}` : `DELAYED badge removed from ${orderId}`, appState.orders[idx].isDelayed ? 'error' : 'info');
}

function renderKitchenPage() {
  const clockEl = document.getElementById('kitchen-live-clock');
  if (clockEl) clockEl.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const receivedOrders = appState.orders.filter(o => o.status === 'received');
  const waitingOrders = appState.orders.filter(o => o.status === 'waiting');
  const preparingOrders = appState.orders.filter(o => o.status === 'preparing');
  const completedOrders = appState.orders.filter(o => o.status === 'completed');
  const allCompletedArchive = appState.orders.filter(o => o.status === 'completed' || o.status === 'archived');

  const activeKitchenCount = waitingOrders.length + preparingOrders.length;
  const navBadge = document.getElementById('nav-kitchen-badge');
  if (activeKitchenCount > 0) {
    navBadge.textContent = activeKitchenCount;
    navBadge.classList.remove('hidden');
  } else navBadge.classList.add('hidden');

  const totalQueuedAll = receivedOrders.length + waitingOrders.length + preparingOrders.length;
  const adminQueueBadge = document.getElementById('nav-admin-queue-badge');
  if (totalQueuedAll > 0) {
    adminQueueBadge.textContent = totalQueuedAll;
    adminQueueBadge.classList.remove('hidden');
  } else adminQueueBadge.classList.add('hidden');

  document.getElementById('kitchen-archive-count-badge').textContent = allCompletedArchive.length;
  const lockIcon = document.getElementById('kitchen-archive-lock-icon');
  if (lockIcon) {
    lockIcon.setAttribute('data-lucide', loggedInHeadChef ? 'unlock' : 'lock');
    lockIcon.className = loggedInHeadChef ? 'w-3.5 h-3.5 text-emerald-400' : 'w-3.5 h-3.5 text-slate-400';
  }

  const intakePill = document.getElementById('kitchen-intake-pill');
  if (receivedOrders.length > 0) {
    intakePill.classList.remove('hidden');
    intakePill.classList.add('inline-flex');
    document.getElementById('kitchen-intake-text').textContent = `${receivedOrders.length} order${receivedOrders.length > 1 ? 's' : ''} incoming → entering Waiting...`;
  } else {
    intakePill.classList.add('hidden');
    intakePill.classList.remove('inline-flex');
  }

  document.getElementById('k-count-waiting').textContent = waitingOrders.length;
  document.getElementById('k-count-preparing').textContent = preparingOrders.length;
  document.getElementById('k-count-completed').textContent = completedOrders.length;
  document.getElementById('k-mob-count-waiting').textContent = waitingOrders.length;
  document.getElementById('k-mob-count-preparing').textContent = preparingOrders.length;
  document.getElementById('k-mob-count-completed').textContent = completedOrders.length;

  const allDayStrip = document.getElementById('kitchen-allday-strip');
  const allDayItemsEl = document.getElementById('kitchen-allday-items');
  const activeBatchMap = {};
  [...waitingOrders, ...preparingOrders].forEach(o => {
    o.items.forEach(item => { activeBatchMap[item.name] = (activeBatchMap[item.name] || 0) + item.qty; });
  });
  const batchEntries = Object.entries(activeBatchMap).sort((a, b) => b[1] - a[1]);
  if (allDayStrip && allDayItemsEl) {
    if (batchEntries.length > 0) {
      allDayStrip.classList.remove('hidden');
      allDayItemsEl.innerHTML = batchEntries.map(([dishName, totalQty]) => `
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-slate-100">
          <span class="px-1.5 py-0.2 rounded bg-amber-400 text-slate-950 font-mono font-extrabold text-[11px]">${totalQty}×</span>
          <span>${escapeHtml(dishName)}</span>
        </span>
      `).join('');
    } else allDayStrip.classList.add('hidden');
  }

  renderKitchenColumn('k-list-waiting', waitingOrders, 'waiting');
  renderKitchenColumn('k-list-preparing', preparingOrders, 'preparing');
  renderKitchenColumn('k-list-completed', completedOrders, 'completed');
  lucide.createIcons();
}

function renderKitchenColumn(containerId, orders, section) {
  const container = document.getElementById(containerId);
  if (orders.length === 0) {
    container.innerHTML = `<div class="bg-white/60 border border-dashed border-slate-300 rounded-2xl p-8 text-center"><p class="text-xs font-bold text-slate-400">${section === 'completed' ? 'No orders in 10s recall window' : `No orders in ${section}`}</p></div>`;
    return;
  }

  container.innerHTML = orders.map(order => {
    const targetPrepMins = Math.max(...order.items.map(i => i.prepTime));
    const refTime = section === 'preparing' && order.preparingAt ? order.preparingAt : (order.waitingAt || order.createdAt);
    const elapsedSecs = Math.max(0, Math.floor((Date.now() - refTime) / 1000));
    const mins = String(Math.floor(elapsedSecs / 60)).padStart(2, '0');
    const secs = String(elapsedSecs % 60).padStart(2, '0');
    const targetSecs = targetPrepMins * 60;
    const isOverdue = section === 'preparing' && elapsedSecs > targetSecs;
    const isWarningUrgency = section === 'preparing' && !isOverdue && elapsedSecs >= targetSecs * 0.8;

    let actionBlockHtml = '';
    if (section === 'waiting') {
      actionBlockHtml = `<button onclick="moveOrderStatus('${order.id}', 'preparing', false)" class="w-full py-3.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-[0.99] text-slate-950 font-extrabold text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-1.5"><span>Start Preparing</span><i data-lucide="arrow-right" class="w-4 h-4"></i></button>`;
    } else if (section === 'preparing') {
      actionBlockHtml = `
        <div class="space-y-2">
          <button onclick="moveOrderStatus('${order.id}', 'completed', false)" class="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-extrabold text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-1.5"><i data-lucide="check-circle-2" class="w-4 h-4"></i><span>Mark Completed</span></button>
          <button onclick="toggleOrderDelayBadge('${order.id}')" class="w-full py-2 px-3 rounded-lg border ${order.isDelayed ? 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100' : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'} font-bold text-[11px] flex items-center justify-center gap-1 transition-colors"><i data-lucide="alert-circle" class="w-3.5 h-3.5"></i><span>${order.isDelayed ? 'Remove Delay Badge' : 'Flag Delay Badge'}</span></button>
        </div>`;
    } else if (section === 'completed') {
      const elapsedCompletedMs = Math.max(0, Date.now() - (order.completedAt || Date.now()));
      const remainingMs = Math.max(0, COMPLETED_RECALL_MS - elapsedCompletedMs);
      const remainingSecs = Math.ceil(remainingMs / 1000);
      const pct = Math.max(0, Math.min(100, (remainingMs / COMPLETED_RECALL_MS) * 100));
      actionBlockHtml = `
        <div class="space-y-2.5 pt-1">
          <div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5">
            <div class="flex items-center justify-between text-[11px] font-extrabold text-emerald-900"><span class="flex items-center gap-1"><i data-lucide="hourglass" class="w-3.5 h-3.5 text-emerald-600 animate-spin"></i>Auto-removing in</span><span class="font-mono text-xs px-2 py-0.5 rounded bg-emerald-600 text-white">${remainingSecs}s</span></div>
            <div class="w-full h-1.5 bg-emerald-200 rounded-full overflow-hidden"><div class="h-full bg-emerald-600 transition-all duration-200" style="width: ${pct}%"></div></div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            <button onclick="moveOrderStatus('${order.id}', 'preparing', false)" class="py-2.5 px-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 font-extrabold text-[11px] flex items-center justify-center gap-1 transition-colors"><i data-lucide="undo-2" class="w-3.5 h-3.5"></i><span>Back to Preparing</span></button>
            <button onclick="moveOrderStatus('${order.id}', 'preparing', true)" class="py-2.5 px-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[11px] shadow-sm flex items-center justify-center gap-1 transition-colors"><i data-lucide="alert-triangle" class="w-3.5 h-3.5"></i><span>Return + Delay Badge</span></button>
          </div>
        </div>`;
    }

    const timerBadgeClass = (isOverdue || order.isDelayed)
      ? 'bg-rose-100 text-rose-700 animate-pulse'
      : (isWarningUrgency ? 'bg-amber-100 text-amber-900 border border-amber-300' : (section === 'preparing' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-700'));

    return `
      <div class="bg-white rounded-2xl border-2 ${order.isDelayed || isOverdue ? 'border-rose-500 ring-1 ring-rose-500/20' : (isWarningUrgency ? 'border-amber-400' : 'border-slate-200')} p-4 shadow-sm space-y-3">
        <div class="flex items-start justify-between gap-2">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="font-mono font-extrabold text-sm text-slate-900">${order.id}</span>
              <span class="px-2 py-0.5 rounded-lg text-[11px] font-extrabold ${order.orderType === 'Dine-In' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-amber-100 text-amber-900 border border-amber-200'}">${order.orderType === 'Dine-In' ? `Dine-In · T-${order.tableNo}` : 'Parcel'}</span>
              ${order.isDelayed ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-extrabold bg-rose-600 text-white uppercase tracking-wide animate-pulse"><i data-lucide="alert-circle" class="w-3 h-3"></i>DELAYED</span>` : ''}
            </div>
            ${order.customerName ? `<div class="text-[11px] font-bold text-slate-700 flex items-center gap-1"><i data-lucide="user" class="w-3 h-3 text-slate-400"></i><span>${escapeHtml(order.customerName)} · <span class="font-mono text-slate-500">${order.customerPhone}</span></span></div>` : ''}
            <div class="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5"><i data-lucide="wallet" class="w-3 h-3"></i><span>${order.paymentMethod}</span></div>
          </div>
          <div class="text-right shrink-0">
            <span class="inline-flex items-center gap-1 px-2 py-1 rounded-lg font-mono text-xs font-bold ${timerBadgeClass}"><i data-lucide="timer" class="w-3 h-3"></i>${mins}:${secs}</span>
            <span class="block text-[10px] text-slate-400 mt-0.5">Target: ${targetPrepMins}m</span>
          </div>
        </div>
        ${order.notes ? `<div class="px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-900">Note: ${escapeHtml(order.notes)}</div>` : ''}
        <ul class="divide-y divide-slate-100 border-y border-slate-100 py-1.5">
          ${order.items.map(item => `<li class="py-1.5 flex items-center justify-between text-xs"><div class="flex items-center gap-2"><span class="w-6 h-6 rounded-lg bg-slate-950 text-amber-400 font-extrabold flex items-center justify-center text-xs shrink-0">${item.qty}</span><span class="font-bold text-slate-800">${escapeHtml(item.name)}</span></div><span class="text-[11px] font-medium text-slate-400">${item.prepTime}m</span></li>`).join('')}
        </ul>
        ${actionBlockHtml}
      </div>
    `;
  }).join('');
}

function toggleKitchenSound() {
  kitchenSoundEnabled = !kitchenSoundEnabled;
  const btn = document.getElementById('kitchen-sound-btn');
  btn.innerHTML = kitchenSoundEnabled
    ? `<i data-lucide="volume-2" class="w-4 h-4 text-emerald-600"></i><span>Chime On</span>`
    : `<i data-lucide="volume-x" class="w-4 h-4 text-slate-400"></i><span>Muted</span>`;
  lucide.createIcons();
}

function openHeadChefArchiveFlow() {
  if (loggedInHeadChef) {
    if (appState.headChefs.some(c => c.id === loggedInHeadChef.id)) {
      openCompletedArchiveModal();
      return;
    } else {
      loggedInHeadChef = null;
      saveHeadChefSession();
    }
  }

  const hintBox = document.getElementById('chef-login-hint-box');
  document.getElementById('chef-login-error').classList.add('hidden');
  document.getElementById('login-chef-username').value = '';
  document.getElementById('login-chef-password').value = '';

  hintBox.innerHTML = appState.headChefs.length === 0
    ? `<div class="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-950 space-y-2"><div class="font-extrabold flex items-center gap-1.5 text-amber-900"><i data-lucide="shield-alert" class="w-4 h-4 text-amber-600"></i><span>No Head Chef Login Created Yet</span></div><p class="leading-relaxed">Head Chef credentials can <strong>only</strong> be created from the <strong>Admin Panel</strong>.</p><button type="button" onclick="closeHeadChefLoginModal(); switchView('admin'); switchAdminTab('chef');" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 text-amber-400 font-bold text-[11px] hover:bg-slate-800 transition-colors"><span>Go to Admin Panel → Head Chef Logins</span><i data-lucide="arrow-right" class="w-3.5 h-3.5"></i></button></div>`
    : `<div class="p-3 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-600 flex items-center gap-2"><i data-lucide="key-round" class="w-4 h-4 text-slate-500 shrink-0"></i><span>Enter the Head Chef credentials created in the <strong>Admin Panel</strong>.</span></div>`;

  document.getElementById('head-chef-login-modal').classList.remove('hidden');
  lucide.createIcons();
}

function closeHeadChefLoginModal() {
  document.getElementById('head-chef-login-modal').classList.add('hidden');
}

function handleHeadChefLoginSubmit(e) {
  e.preventDefault();
  const username = document.getElementById('login-chef-username').value.trim();
  const password = document.getElementById('login-chef-password').value;
  const errorEl = document.getElementById('chef-login-error');

  const matched = appState.headChefs.find(c => c.username.toLowerCase() === username.toLowerCase() && c.password === password);
  if (!matched) {
    errorEl.textContent = appState.headChefs.length === 0
      ? 'No Head Chef accounts exist. Please create one in Admin Panel → Head Chef Logins first.'
      : 'Invalid Head Chef username or password. Verify credentials in Admin Panel.';
    errorEl.classList.remove('hidden');
    return;
  }

  loggedInHeadChef = { id: matched.id, fullName: matched.fullName, username: matched.username };
  saveHeadChefSession();
  closeHeadChefLoginModal();
  renderKitchenPage();
  openCompletedArchiveModal();
  showToast(`Welcome, ${matched.fullName}! Archive unlocked.`, 'success');
}

function logoutHeadChef() {
  loggedInHeadChef = null;
  saveHeadChefSession();
  closeCompletedArchiveModal();
  renderKitchenPage();
  showToast('Head Chef logged out.', 'info');
}

function openCompletedArchiveModal() {
  if (!loggedInHeadChef) return;
  document.getElementById('archive-logged-chef-badge').textContent = `Chef: ${loggedInHeadChef.fullName}`;
  document.getElementById('completed-archive-modal').classList.remove('hidden');
  renderCompletedArchiveList();
  lucide.createIcons();
}

function closeCompletedArchiveModal() {
  document.getElementById('completed-archive-modal').classList.add('hidden');
}

function renderCompletedArchiveList() {
  const body = document.getElementById('completed-archive-body');
  const query = (document.getElementById('archive-search-input')?.value || '').toLowerCase().trim();
  const filter = document.getElementById('archive-filter-select')?.value || 'all';

  let completedAll = appState.orders.filter(o => o.status === 'completed' || o.status === 'archived');
  if (filter === 'delayed') completedAll = completedAll.filter(o => o.isDelayed);
  else if (filter === 'dine-in') completedAll = completedAll.filter(o => o.orderType === 'Dine-In');
  else if (filter === 'parcel') completedAll = completedAll.filter(o => o.orderType === 'Parcel');

  if (query) {
    completedAll = completedAll.filter(o =>
      o.id.toLowerCase().includes(query) ||
      (o.customerName && o.customerName.toLowerCase().includes(query)) ||
      (o.customerPhone && o.customerPhone.includes(query)) ||
      (o.tableNo && `table ${o.tableNo}`.includes(query)) ||
      o.items.some(i => i.name.toLowerCase().includes(query))
    );
  }

  if (completedAll.length === 0) {
    body.innerHTML = `<div class="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2"><i data-lucide="inbox" class="w-9 h-9 text-slate-300 mx-auto"></i><p class="font-extrabold text-slate-700 text-sm">No completed orders found</p></div>`;
    lucide.createIcons();
    return;
  }

  body.innerHTML = completedAll.map(order => {
    const total = typeof order.payableTotal === 'number' ? order.payableTotal : order.items.reduce((s, i) => s + i.price * i.qty, 0);
    const completedTimeStr = order.completedAt ? new Date(order.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'Just now';
    return `
      <div class="bg-white rounded-2xl border ${order.isDelayed ? 'border-rose-300' : 'border-slate-200'} p-4 shadow-sm space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-mono font-extrabold text-sm text-slate-900">${order.id}</span>
            <span class="px-2.5 py-0.5 rounded-lg text-xs font-extrabold ${order.orderType === 'Dine-In' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}">${order.orderType === 'Dine-In' ? `Dine-In · Table ${order.tableNo}` : 'Parcel'}</span>
            ${order.customerName ? `<span class="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-700">${escapeHtml(order.customerName)} (${order.customerPhone})</span>` : ''}
            ${order.isDelayed ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-extrabold bg-rose-600 text-white"><i data-lucide="alert-circle" class="w-3 h-3"></i>DELAYED</span>` : ''}
            ${order.status === 'completed' ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">On Active Board (10s window)</span>` : ''}
          </div>
          <div class="text-right"><span class="font-extrabold text-sm text-slate-900">${formatCurrency(total)}</span><span class="block text-[11px] text-slate-400">Completed at ${completedTimeStr}</span></div>
        </div>
        <div class="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100">
          ${order.items.map(i => `<span class="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-800">${i.qty}× ${escapeHtml(i.name)} <span class="text-slate-400 font-normal">(₹${i.price * i.qty})</span></span>`).join('')}
        </div>
      </div>
    `;
  }).join('');

  lucide.createIcons();
}

function switchAdminTab(tab) {
  ['menu', 'points', 'qr', 'chef', 'backup'].forEach(t => {
    const panel = document.getElementById(`admin-panel-${t}`);
    const btn = document.getElementById(`admin-tab-${t}`);
    if (t === tab) {
      panel.classList.remove('hidden');
      btn.className = 'px-3 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 bg-white text-slate-900 shadow-sm';
    } else {
      panel.classList.add('hidden');
      btn.className = 'px-3 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 text-slate-600 hover:text-slate-900';
    }
  });
  if (tab === 'points') renderAdminPointsAndCustomers();
  if (tab === 'qr') renderAdminQrGrid();
  if (tab === 'chef') renderAdminHeadChefList();
  if (tab === 'backup') renderAdminBackupAndHistory();
  renderAdminSaveAndFirebaseStatus();
  lucide.createIcons();
}

function handleAddMenuItem(e) {
  e.preventDefault();
  const name = document.getElementById('food-name').value.trim();
  const category = document.getElementById('food-category').value;
  const diet = document.getElementById('food-diet')?.value || 'veg';
  const desc = document.getElementById('food-desc').value.trim();
  const price = parseInt(document.getElementById('food-price').value, 10);
  const prepTime = parseInt(document.getElementById('food-prep').value, 10);
  if (!name || isNaN(price) || isNaN(prepTime)) return;
  appState.menu.unshift({ id: 'item-' + Date.now(), name, category, diet, desc, price, prepTime });
  enqueueBackgroundSave({ triggerCloud: true });
  ['food-name', 'food-desc', 'food-price', 'food-prep'].forEach(id => { document.getElementById(id).value = ''; });
  renderAllViews();
  showToast(`Added "${name}" (₹${price} · ${prepTime}m) to menu.`, 'success');
}

function updateMenuItemInline(itemId, field, rawVal) {
  const item = appState.menu.find(m => m.id === itemId);
  if (!item) return;
  const num = parseInt(rawVal, 10);
  if (isNaN(num) || num < 1) return;
  if (field === 'price' && item.price !== num) {
    item.price = num;
    enqueueBackgroundSave({ triggerCloud: true });
    renderAllViews();
    showToast(`Updated "${item.name}" price to ₹${num}.`, 'success');
  } else if (field === 'prepTime' && item.prepTime !== num) {
    item.prepTime = num;
    enqueueBackgroundSave({ triggerCloud: true });
    renderAllViews();
    showToast(`Updated "${item.name}" prep time to ${num}m.`, 'success');
  }
}

function getQueueStatsForMenuItem(menuItem) {
  const activeOrders = appState.orders.filter(o =>
    ['received', 'waiting', 'preparing'].includes(o.status) &&
    o.items.some(i => i.id === menuItem.id || i.name.toLowerCase() === menuItem.name.toLowerCase())
  );
  let totalQty = 0;
  activeOrders.forEach(order => {
    order.items.forEach(i => {
      if (i.id === menuItem.id || i.name.toLowerCase() === menuItem.name.toLowerCase()) totalQty += i.qty;
    });
  });
  return { orderCount: activeOrders.length, totalQty };
}

function requestRemoveMenuItem(itemId) {
  const item = appState.menu.find(m => m.id === itemId);
  if (!item) return;
  const stats = getQueueStatsForMenuItem(item);
  if (stats.orderCount > 0) {
    openConfirmModal(
      'Active Orders in Queue!',
      `"${item.name}" currently has ${stats.totalQty} qty across ${stats.orderCount} active order(s). Remove it anyway?`,
      () => executeRemoveMenuItem(itemId)
    );
  } else executeRemoveMenuItem(itemId);
}

function executeRemoveMenuItem(itemId) {
  const item = appState.menu.find(m => m.id === itemId);
  appState.menu = appState.menu.filter(m => m.id !== itemId);
  enqueueBackgroundSave({ triggerCloud: true });
  closeConfirmModal();
  renderAllViews();
  if (item) showToast(`Removed "${item.name}" from menu.`, 'info');
}

function updateAdminPointRedemptionRate(rawVal) {
  const val = parseFloat(rawVal);
  if (isNaN(val) || val <= 0) return;
  appState.pointsRedemptionRate = val;
  enqueueBackgroundSave({ triggerCloud: true });
  updatePointsFormulaPreview();
  renderCustomerCart();
  renderAdminPointsAndCustomers();
  showToast(`Redemption value set: 1 Point = ₹${val}`, 'success');
}

function updatePointsFormulaPreview() {
  const sampleOrder = parseFloat(document.getElementById('points-calc-sample')?.value || '0');
  const earned = roundPoints(Math.max(0, sampleOrder) / 1000);
  const worth = roundPoints(earned * (appState.pointsRedemptionRate || 100));
  const resEl = document.getElementById('points-calc-result');
  const noteEl = document.getElementById('points-calc-redeem-note');
  if (resEl) resEl.textContent = `${formatPoints(earned)} pts`;
  if (noteEl) noteEl.textContent = `Worth ${formatCurrency(worth)} discount on their next order (at ₹${appState.pointsRedemptionRate}/pt).`;
}

function saveCustomerRecordToAdmin(name, phone, initialPoints = 0) {
  const existingIdx = appState.customers.findIndex(c => c.phone === phone);
  if (existingIdx !== -1) {
    appState.customers[existingIdx].name = name;
    appState.customers[existingIdx].points = roundPoints((appState.customers[existingIdx].points || 0) + initialPoints);
    showToast(`Updated customer ${name} (${phone}).`, 'success');
  } else {
    appState.customers.unshift({ id: 'cust-' + Date.now(), name, phone, points: initialPoints, totalOrders: 0, totalSpent: 0, source: 'Added by Admin', lastOrderAt: null });
    showToast(`Added customer ${name} (${phone}) with ${formatPoints(initialPoints)} pts.`, 'success');
  }
  enqueueBackgroundSave({ triggerCloud: true });
  renderAllViews();
}

function handleAdminAddCustomer(e) {
  e.preventDefault();
  const nameInput = document.getElementById('admin-cust-name');
  const phoneInput = document.getElementById('admin-cust-phone');
  const pointsInput = document.getElementById('admin-cust-points');
  const name = nameInput.value.trim();
  const phone = phoneInput.value.replace(/\D/g, '');
  const pts = roundPoints(Math.max(0, parseFloat(pointsInput.value || '0')));
  if (!name || phone.length !== 10) {
    showToast('Enter a valid customer name and 10-digit phone number.', 'error');
    return;
  }
  saveCustomerRecordToAdmin(name, phone, pts);
  nameInput.value = '';
  phoneInput.value = '';
  pointsInput.value = '';
}

function openAddCustomerModal() {
  document.getElementById('modal-cust-name').value = '';
  document.getElementById('modal-cust-phone').value = '';
  document.getElementById('modal-cust-points').value = '0';
  document.getElementById('modal-cust-rate-hint').textContent = appState.pointsRedemptionRate || 100;
  document.getElementById('add-customer-modal').classList.remove('hidden');
  lucide.createIcons();
}

function closeAddCustomerModal() {
  document.getElementById('add-customer-modal').classList.add('hidden');
}

function handleModalAddCustomer(e) {
  e.preventDefault();
  const name = document.getElementById('modal-cust-name').value.trim();
  const phone = document.getElementById('modal-cust-phone').value.replace(/\D/g, '');
  const pts = roundPoints(Math.max(0, parseFloat(document.getElementById('modal-cust-points').value || '0')));
  if (!name || phone.length !== 10) {
    showToast('Enter a valid customer name and 10-digit phone number.', 'error');
    return;
  }
  saveCustomerRecordToAdmin(name, phone, pts);
  closeAddCustomerModal();
}

function openAdjustPointsModal(custId) {
  const cust = appState.customers.find(c => c.id === custId);
  if (!cust) return;
  adjustingCustomerId = custId;
  document.getElementById('adjust-points-cust-label').textContent = `${cust.name} (${cust.phone})`;
  document.getElementById('adjust-points-current-val').textContent = `${formatPoints(cust.points)} pts`;
  document.getElementById('adjust-points-exact-input').value = formatPoints(cust.points);
  document.getElementById('adjust-points-modal').classList.remove('hidden');
  lucide.createIcons();
}

function closeAdjustPointsModal() {
  document.getElementById('adjust-points-modal').classList.add('hidden');
  adjustingCustomerId = null;
}

function quickNudgePoints(delta) {
  if (!adjustingCustomerId) return;
  const cust = appState.customers.find(c => c.id === adjustingCustomerId);
  if (!cust) return;
  cust.points = roundPoints(Math.max(0, (cust.points || 0) + delta));
  enqueueBackgroundSave({ triggerCloud: true });
  document.getElementById('adjust-points-current-val').textContent = `${formatPoints(cust.points)} pts`;
  document.getElementById('adjust-points-exact-input').value = formatPoints(cust.points);
  renderAllViews();
  showToast(`Updated ${cust.name}'s balance to ${formatPoints(cust.points)} pts.`, 'info');
}

function submitExactPointsSet(e) {
  e.preventDefault();
  if (!adjustingCustomerId) return;
  const cust = appState.customers.find(c => c.id === adjustingCustomerId);
  if (!cust) return;
  const newVal = roundPoints(Math.max(0, parseFloat(document.getElementById('adjust-points-exact-input').value || '0')));
  cust.points = newVal;
  enqueueBackgroundSave({ triggerCloud: true });
  closeAdjustPointsModal();
  renderAllViews();
  showToast(`Set ${cust.name}'s balance to ${formatPoints(newVal)} pts.`, 'success');
}

function deleteCustomerRecord(custId) {
  const cust = appState.customers.find(c => c.id === custId);
  if (!cust) return;
  openConfirmModal(
    'Delete Customer Record?',
    `Remove ${cust.name} (${cust.phone}) and their ${formatPoints(cust.points)} points balance?`,
    () => {
      appState.customers = appState.customers.filter(c => c.id !== custId);
      enqueueBackgroundSave({ triggerCloud: true });
      closeConfirmModal();
      renderAllViews();
      showToast(`Deleted customer record for ${cust.name}.`, 'info');
    }
  );
}

function renderAdminPointsAndCustomers() {
  const rateInput = document.getElementById('admin-point-rate-input');
  if (rateInput && document.activeElement !== rateInput) rateInput.value = appState.pointsRedemptionRate || 100;
  updatePointsFormulaPreview();

  const tbody = document.getElementById('admin-customers-tbody');
  const query = (document.getElementById('admin-cust-search')?.value || '').toLowerCase().trim();
  const filtered = appState.customers.filter(c => !query || c.name.toLowerCase().includes(query) || c.phone.includes(query));

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="py-10 text-center text-xs text-slate-400 font-semibold">No saved customer records found.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(cust => {
    const worthInr = roundPoints((cust.points || 0) * (appState.pointsRedemptionRate || 100));
    const lastDateStr = cust.lastOrderAt ? new Date(cust.lastOrderAt).toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' }) : (cust.source || 'Manual Entry');
    return `
      <tr class="hover:bg-slate-50/80 transition-colors">
        <td class="py-3.5 px-4 font-extrabold text-slate-900">${escapeHtml(cust.name)}</td>
        <td class="py-3.5 px-4 font-mono text-xs font-bold text-slate-700">${escapeHtml(cust.phone)}</td>
        <td class="py-3.5 px-4">
          <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-extrabold bg-amber-100 text-amber-950 border border-amber-300"><i data-lucide="award" class="w-3.5 h-3.5 text-amber-600"></i>${formatPoints(cust.points)} pts</span>
          <span class="block text-[10px] text-slate-400 mt-0.5">Worth ${formatCurrency(worthInr)}</span>
        </td>
        <td class="py-3.5 px-4 text-xs"><span class="font-bold text-slate-800">${cust.totalOrders || 0} orders</span><span class="block text-[11px] text-slate-500">${formatCurrency(cust.totalSpent || 0)} spent</span></td>
        <td class="py-3.5 px-4 text-xs text-slate-500"><span class="block font-medium text-slate-700">${lastDateStr}</span><span class="text-[10px] text-slate-400">${escapeHtml(cust.source || 'Auto (Order)')}</span></td>
        <td class="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
          <button onclick="openAdjustPointsModal('${cust.id}')" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold transition-colors"><i data-lucide="sliders" class="w-3.5 h-3.5"></i><span>Adjust Pts</span></button>
          <button onclick="deleteCustomerRecord('${cust.id}')" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 text-xs font-bold transition-colors"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i><span>Delete</span></button>
        </td>
      </tr>
    `;
  }).join('');
  lucide.createIcons();
}

function handleCreateHeadChef(e) {
  e.preventDefault();
  const fullNameInput = document.getElementById('chef-fullname');
  const usernameInput = document.getElementById('chef-username');
  const passwordInput = document.getElementById('chef-password');
  const fullName = fullNameInput.value.trim();
  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();
  if (!fullName || !username || !password) return;

  if (appState.headChefs.some(c => c.username.toLowerCase() === username.toLowerCase())) {
    showToast(`Username "${username}" already exists. Choose a unique Login ID.`, 'error');
    return;
  }

  appState.headChefs.unshift({ id: 'chef-' + Date.now(), fullName, username, password, createdAt: Date.now() });
  enqueueBackgroundSave({ triggerCloud: true });
  fullNameInput.value = '';
  usernameInput.value = '';
  passwordInput.value = '';
  renderAdminHeadChefList();
  renderAdminPage();
  showToast(`Head Chef login "${username}" created!`, 'success');
}

function deleteHeadChef(chefId) {
  const target = appState.headChefs.find(c => c.id === chefId);
  if (!target) return;
  openConfirmModal(
    'Revoke Head Chef Login?',
    `Remove login access for "${target.fullName}" (@${target.username})?`,
    () => {
      appState.headChefs = appState.headChefs.filter(c => c.id !== chefId);
      if (loggedInHeadChef && loggedInHeadChef.id === chefId) {
        loggedInHeadChef = null;
        saveHeadChefSession();
      }
      enqueueBackgroundSave({ triggerCloud: true });
      closeConfirmModal();
      renderAllViews();
      showToast(`Removed Head Chef account "${target.username}".`, 'info');
    }
  );
}

function renderAdminHeadChefList() {
  const list = document.getElementById('admin-chef-list');
  const totalBadge = document.getElementById('admin-chef-total-badge');
  totalBadge.textContent = `${appState.headChefs.length} ${appState.headChefs.length === 1 ? 'Account' : 'Accounts'}`;

  if (appState.headChefs.length === 0) {
    list.innerHTML = `<div class="p-10 text-center space-y-2"><p class="font-extrabold text-sm text-slate-700">No Head Chef Logins Created</p><p class="text-xs text-slate-500">Create a Head Chef account on the left so kitchen leadership can unlock All Completed Orders.</p></div>`;
    return;
  }

  list.innerHTML = appState.headChefs.map(chef => `
    <div class="p-4 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50 transition-colors">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-slate-950 text-amber-400 flex items-center justify-center font-extrabold shrink-0"><i data-lucide="chef-hat" class="w-5 h-5"></i></div>
        <div>
          <div class="font-extrabold text-sm text-slate-900">${escapeHtml(chef.fullName)}</div>
          <div class="flex flex-wrap items-center gap-2 mt-0.5 text-xs">
            <span class="font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">ID: ${escapeHtml(chef.username)}</span>
            <span class="font-mono px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 font-semibold">PIN: ${escapeHtml(chef.password)}</span>
          </div>
        </div>
      </div>
      <button onclick="deleteHeadChef('${chef.id}')" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i><span>Revoke</span></button>
    </div>
  `).join('');
  lucide.createIcons();
}

function buildFullBackupPayload() {
  return {
    app: 'Spice & Saffron POS',
    exportedAt: new Date().toISOString(),
    summary: {
      customersCount: appState.customers.length,
      menuItemsCount: appState.menu.length,
      headChefsCount: appState.headChefs.length,
      ordersHistoryCount: appState.orders.length
    },
    data: {
      customers: appState.customers,
      menu: appState.menu,
      headChefs: appState.headChefs,
      orders: appState.orders,
      tables: appState.tables,
      pointsRedemptionRate: appState.pointsRedemptionRate
    }
  };
}

function triggerFileDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadFullJsonBackup() {
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  triggerFileDownload(JSON.stringify(buildFullBackupPayload(), null, 2), `spice-saffron-pos-backup-${stamp}.json`, 'application/json;charset=utf-8');
  showToast(`Downloaded full backup (${appState.customers.length} customers, ${appState.menu.length} dishes, ${appState.orders.length} orders).`, 'success');
}

function handleRestoreJsonBackup(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      const root = parsed.data ? parsed.data : parsed;
      if (!Array.isArray(root.customers) || !Array.isArray(root.menu) || !Array.isArray(root.orders)) {
        throw new Error('Invalid backup format.');
      }
      openConfirmModal(
        'Restore Full Backup (.JSON)?',
        `Replace current records with ${root.customers.length} Customer(s), ${root.menu.length} Menu Item(s), ${(root.headChefs || []).length} Head Chef Login(s), and ${root.orders.length} Order(s)?`,
        () => {
          appState.customers = root.customers;
          appState.menu = root.menu;
          appState.headChefs = Array.isArray(root.headChefs) ? root.headChefs : [];
          appState.orders = root.orders;
          appState.tables = Array.isArray(root.tables) && root.tables.length > 0 ? root.tables : [1, 2, 3, 4];
          appState.pointsRedemptionRate = typeof root.pointsRedemptionRate === 'number' && root.pointsRedemptionRate > 0 ? root.pointsRedemptionRate : 100;
          enqueueBackgroundSave({ triggerCloud: true });
          resumeReceivedOrderTimers();
          closeConfirmModal();
          renderAllViews();
          showToast('Backup restored!', 'success');
        }
      );
    } catch (err) {
      showToast(`Failed to restore backup: ${err.message}`, 'error');
    } finally {
      event.target.value = '';
    }
  };
  reader.readAsText(file);
}

function escapeCsvCell(val) {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

function exportCustomersCsv() {
  const headers = ['Customer Name', 'Phone Number', 'Available Points', 'Total Orders', 'Total Spent (INR)', 'Source', 'Last Order Date'];
  const rows = appState.customers.map(c => [c.name, c.phone, formatPoints(c.points), c.totalOrders || 0, c.totalSpent || 0, c.source || 'Auto (Order)', c.lastOrderAt ? new Date(c.lastOrderAt).toLocaleString() : 'N/A']);
  const csv = [headers, ...rows].map(r => r.map(escapeCsvCell).join(',')).join('\n');
  triggerFileDownload(csv, `customers-loyalty-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8');
  showToast(`Exported ${appState.customers.length} customer records to CSV.`, 'success');
}

function exportOrdersHistoryCsv() {
  const headers = ['Order ID', 'Date & Time', 'Customer Name', 'Customer Phone', 'Order Type', 'Table No', 'Payment Method', 'Items', 'Subtotal (INR)', 'Points Redeemed', 'Discount (INR)', 'Payable Total (INR)', 'Points Earned', 'Status', 'Delayed Flag'];
  const rows = appState.orders.map(o => [o.id, new Date(o.createdAt).toLocaleString(), o.customerName || 'Guest', o.customerPhone || '', o.orderType, o.tableNo || 'Parcel', o.paymentMethod, o.items.map(i => `${i.qty}x ${i.name}`).join(' | '), o.subtotal ?? o.items.reduce((s, i) => s + i.price * i.qty, 0), formatPoints(o.redeemedPoints || 0), o.discountAmount || 0, o.payableTotal ?? o.items.reduce((s, i) => s + i.price * i.qty, 0), formatPoints(o.earnedPoints || 0), o.status.toUpperCase(), o.isDelayed ? 'YES' : 'NO']);
  const csv = [headers, ...rows].map(r => r.map(escapeCsvCell).join(',')).join('\n');
  triggerFileDownload(csv, `orders-history-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8');
  showToast(`Exported ${appState.orders.length} orders to CSV.`, 'success');
}

function renderAdminBackupAndHistory() {
  document.getElementById('backup-stat-customers').textContent = appState.customers.length;
  document.getElementById('backup-stat-menu').textContent = appState.menu.length;
  document.getElementById('backup-stat-chefs').textContent = appState.headChefs.length;
  document.getElementById('backup-stat-orders').textContent = appState.orders.length;
  renderAdminSaveAndFirebaseStatus();

  const tbody = document.getElementById('admin-orders-history-tbody');
  const query = (document.getElementById('admin-orders-history-search')?.value || '').toLowerCase().trim();
  const filtered = appState.orders.filter(o => !query || o.id.toLowerCase().includes(query) || (o.customerName && o.customerName.toLowerCase().includes(query)) || (o.customerPhone && o.customerPhone.includes(query)) || o.items.some(i => i.name.toLowerCase().includes(query)));

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="py-10 text-center text-xs text-slate-400 font-semibold">No orders in history matching your search.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(order => {
    const payable = typeof order.payableTotal === 'number' ? order.payableTotal : order.items.reduce((s, i) => s + i.price * i.qty, 0);
    const earned = typeof order.earnedPoints === 'number' ? order.earnedPoints : roundPoints(payable / 1000);
    const createdStr = new Date(order.createdAt).toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
    const statusBadgeMap = { received: 'bg-sky-100 text-sky-800', waiting: 'bg-amber-100 text-amber-900', preparing: 'bg-blue-100 text-blue-800', completed: 'bg-emerald-100 text-emerald-800', archived: 'bg-slate-200 text-slate-800' };
    return `
      <tr class="hover:bg-slate-50/80 transition-colors">
        <td class="py-3 px-4"><div class="font-mono font-extrabold text-slate-900">${order.id}</div><div class="text-[11px] text-slate-400">${createdStr}</div></td>
        <td class="py-3 px-4"><div class="font-bold text-slate-900">${escapeHtml(order.customerName || 'Guest')}</div><div class="font-mono text-[11px] text-slate-500">${escapeHtml(order.customerPhone || '—')}</div></td>
        <td class="py-3 px-4"><span class="inline-block px-2 py-0.5 rounded-md font-bold text-[11px] ${order.orderType === 'Dine-In' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'}">${order.orderType === 'Dine-In' ? `Dine-In · T-${order.tableNo}` : 'Parcel'}</span><div class="text-[11px] text-slate-500 mt-0.5">${escapeHtml(order.paymentMethod)}</div></td>
        <td class="py-3 px-4 max-w-xs"><div class="flex flex-wrap gap-1">${order.items.map(i => `<span class="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-semibold text-[11px]">${i.qty}× ${escapeHtml(i.name)}</span>`).join('')}</div></td>
        <td class="py-3 px-4"><div class="font-extrabold text-slate-900">${formatCurrency(payable)}</div><div class="font-mono text-[10px] text-emerald-700 font-bold">+${formatPoints(earned)} pts</div></td>
        <td class="py-3 px-4"><span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${statusBadgeMap[order.status] || 'bg-slate-100 text-slate-700'}">${order.status}</span>${order.isDelayed ? `<span class="ml-1 inline-block px-1.5 py-0.5 rounded bg-rose-600 text-white text-[9px] font-extrabold">DELAYED</span>` : ''}</td>
      </tr>
    `;
  }).join('');
}

function renderAdminPage() {
  const tbody = document.getElementById('admin-menu-tbody');
  document.getElementById('admin-menu-count').textContent = `${appState.menu.length} Items`;
  document.getElementById('admin-customers-count-pill').textContent = appState.customers.length;
  document.getElementById('admin-chef-count-pill').textContent = appState.headChefs.length;

  const totalRevenue = appState.orders.reduce((sum, o) => sum + (typeof o.payableTotal === 'number' ? o.payableTotal : o.items.reduce((s, i) => s + i.price * i.qty, 0)), 0);
  const activeQueueCount = appState.orders.filter(o => ['received', 'waiting', 'preparing'].includes(o.status)).length;
  const totalHeldPoints = roundPoints(appState.customers.reduce((sum, c) => sum + (c.points || 0), 0));
  const revEl = document.getElementById('admin-kpi-revenue');
  const actEl = document.getElementById('admin-kpi-active-orders');
  const ptsEl = document.getElementById('admin-kpi-total-points');
  if (revEl) revEl.textContent = formatCurrency(totalRevenue);
  if (actEl) actEl.textContent = activeQueueCount;
  if (ptsEl) ptsEl.textContent = `${formatPoints(totalHeldPoints)} pts`;

  renderAdminSaveAndFirebaseStatus();

  tbody.innerHTML = appState.menu.length === 0
    ? `<tr><td colspan="5" class="py-10 text-center text-xs text-slate-400 font-semibold">No food items in menu.</td></tr>`
    : appState.menu.map(item => {
        const stats = getQueueStatsForMenuItem(item);
        return `
          <tr class="hover:bg-slate-50/80 transition-colors">
            <td class="py-3.5 px-4">
              <div class="flex items-center gap-1.5">${getDietBadgeHtml(item.diet)}<span class="font-bold text-slate-900">${escapeHtml(item.name)}</span></div>
              <div class="text-[11px] text-slate-400 mt-0.5">${escapeHtml(item.category)}${item.desc ? ` · ${escapeHtml(item.desc)}` : ''}</div>
            </td>
            <td class="py-3.5 px-4"><div class="inline-flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1"><span class="text-xs font-bold text-slate-400">₹</span><input type="number" min="1" value="${item.price}" onchange="updateMenuItemInline('${item.id}', 'price', this.value)" class="w-14 bg-transparent font-extrabold text-slate-800 text-xs focus:outline-none" /></div></td>
            <td class="py-3.5 px-4"><div class="inline-flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1"><input type="number" min="1" max="120" value="${item.prepTime}" onchange="updateMenuItemInline('${item.id}', 'prepTime', this.value)" class="w-10 bg-transparent font-bold text-slate-700 text-xs focus:outline-none" /><span class="text-[11px] text-slate-400">m</span></div></td>
            <td class="py-3.5 px-4">${stats.orderCount > 0 ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-900 border border-amber-300"><span class="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>In Queue: ${stats.totalQty} qty (${stats.orderCount} ${stats.orderCount === 1 ? 'order' : 'orders'})</span>` : `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-500"><span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span>No active queue</span>`}</td>
            <td class="py-3.5 px-4 text-right"><button onclick="requestRemoveMenuItem('${item.id}')" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i><span>Remove</span></button></td>
          </tr>
        `;
      }).join('');

  if (!document.getElementById('admin-panel-points').classList.contains('hidden')) renderAdminPointsAndCustomers();
  if (!document.getElementById('admin-panel-qr').classList.contains('hidden')) renderAdminQrGrid();
  if (!document.getElementById('admin-panel-chef').classList.contains('hidden')) renderAdminHeadChefList();
  if (!document.getElementById('admin-panel-backup').classList.contains('hidden')) renderAdminBackupAndHistory();
  lucide.createIcons();
}

function getTableQrUrl(tableNum) {
  return `https://sahio2803.github.io/Spice-Saffron-POS/?table=${tableNum}`;
}

function buildFallbackQrSvg(seedNum, size = 128) {
  const cells = 21;
  let rects = '';
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const isTopLeft = r < 7 && c < 7;
      const isTopRight = r < 7 && c >= cells - 7;
      const isBotLeft = r >= cells - 7 && c < 7;
      let filled = false;
      if (isTopLeft || isTopRight || isBotLeft) {
        const lr = isBotLeft ? r - (cells - 7) : r;
        const lc = isTopRight ? c - (cells - 7) : c;
        filled = lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
      } else {
        const hash = ((r * 31 + c * 17 + Number(seedNum) * 13) ^ (r * c)) % 5;
        filled = hash === 0 || hash === 2;
      }
      if (filled) rects += `<rect x="${c}" y="${r}" width="1" height="1" fill="#0f172a"/>`;
    }
  }
  return `<svg viewBox="0 0 ${cells} ${cells}" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><rect width="${cells}" height="${cells}" fill="#ffffff"/>${rects}</svg>`;
}

function handleQrImgError(imgEl, tableNum, size = 128) {
  if (imgEl.parentElement) imgEl.parentElement.innerHTML = buildFallbackQrSvg(tableNum, size);
}

function handleAddTableQr(e) {
  e.preventDefault();
  const input = document.getElementById('new-table-number');
  const num = parseInt(input.value, 10);
  if (isNaN(num) || num < 1) return;
  if (!appState.tables.includes(num)) {
    appState.tables.push(num);
    appState.tables.sort((a, b) => a - b);
    enqueueBackgroundSave({ triggerCloud: true });
    showToast(`Generated QR code for Table ${num}.`, 'success');
  } else {
    showToast(`Table ${num} QR already exists.`, 'info');
  }
  input.value = '';
  renderAdminQrGrid();
}

function renderAdminQrGrid() {
  const grid = document.getElementById('admin-qr-grid');
  grid.innerHTML = appState.tables.map(tableNum => {
    const targetUrl = getTableQrUrl(tableNum);
    const qrApiSrc = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(targetUrl)}`;
    return `
      <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col items-center text-center space-y-3">
        <div class="w-full flex items-center justify-between"><span class="px-2.5 py-1 rounded-lg bg-slate-950 text-amber-400 font-extrabold text-xs">Table #${tableNum}</span><span class="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">Dine-In QR</span></div>
        <div class="p-3 bg-white rounded-2xl border border-slate-200 shadow-inner flex items-center justify-center min-h-[152px] min-w-[152px]"><img src="${qrApiSrc}" alt="QR Code Table ${tableNum}" width="128" height="128" class="w-32 h-32 rounded-lg" onerror="handleQrImgError(this, ${tableNum}, 128)" /></div>
        <div class="w-full bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200/80 font-mono text-[10px] text-slate-500 truncate" title="${targetUrl}">?table=${tableNum}</div>
        <div class="w-full grid grid-cols-2 gap-2 pt-1">
          <button onclick="printSingleTableQr(${tableNum})" class="py-2 px-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-1 transition-colors"><i data-lucide="printer" class="w-3.5 h-3.5"></i><span>Print</span></button>
          <button onclick="applyScannedTable('${tableNum}', true)" class="py-2 px-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1 transition-colors"><i data-lucide="scan-line" class="w-3.5 h-3.5"></i><span>Simulate Scan</span></button>
        </div>
      </div>
    `;
  }).join('');
  lucide.createIcons();
}

function printSingleTableQr(tableNum) {
  const targetUrl = getTableQrUrl(tableNum);
  const qrApiSrc = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(targetUrl)}`;
  const printArea = document.getElementById('print-qr-area');
  printArea.innerHTML = `<div style="border: 3px solid #0f172a; border-radius: 24px; padding: 36px; text-align: center; font-family: Inter, sans-serif;"><h2 style="font-size: 24px; font-weight: 800; margin-bottom: 4px;">Spice &amp; Saffron</h2><p style="font-size: 14px; color: #475569; margin-bottom: 20px;">Scan to Order &amp; Earn Loyalty Points</p><div style="display: inline-block; padding: 16px; border: 1px solid #e2e8f0; border-radius: 16px;"><img src="${qrApiSrc}" width="220" height="220" onerror="handleQrImgError(this, ${tableNum}, 220)" /></div><div style="margin-top: 20px; font-size: 28px; font-weight: 900;">TABLE #${tableNum}</div><div style="margin-top: 6px; font-size: 11px; color: #64748b; font-family: monospace;">${targetUrl}</div></div>`;
  setTimeout(() => window.print(), 200);
}

function openQrScannerModal() {
  const modal = document.getElementById('qr-scanner-modal');
  const tableGrid = document.getElementById('scanner-modal-tables');
  tableGrid.innerHTML = appState.tables.map(t => `<button onclick="applyScannedTable('${t}', true)" class="py-2.5 px-3 rounded-xl bg-amber-50 hover:bg-amber-500 text-slate-900 hover:text-slate-950 border border-amber-200 font-extrabold text-xs transition-all flex items-center justify-center gap-1.5"><i data-lucide="qr-code" class="w-3.5 h-3.5"></i><span>Table ${t}</span></button>`).join('');
  modal.classList.remove('hidden');
  lucide.createIcons();
}

function closeQrScannerModal() {
  document.getElementById('qr-scanner-modal').classList.add('hidden');
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }
  document.getElementById('qr-camera-video').classList.add('hidden');
  document.getElementById('qr-viewfinder-placeholder').classList.remove('hidden');
}

async function startLiveCamera() {
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('Camera API unavailable here. Tap any Table QR below to simulate scan.', 'info');
      return;
    }
    cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    const video = document.getElementById('qr-camera-video');
    video.srcObject = cameraStream;
    video.classList.remove('hidden');
    document.getElementById('qr-viewfinder-placeholder').classList.add('hidden');
  } catch (err) {
    showToast('Camera permission denied. Tap any Table QR button below to simulate scanning.', 'info');
  }
}

let pendingConfirmCallback = null;

function openConfirmModal(title, message, onConfirm) {
  document.getElementById('confirm-modal-title').textContent = title;
  document.getElementById('confirm-modal-message').textContent = message;
  pendingConfirmCallback = onConfirm;
  document.getElementById('confirm-modal-action-btn').onclick = () => {
    if (pendingConfirmCallback) pendingConfirmCallback();
  };
  document.getElementById('confirm-modal').classList.remove('hidden');
  lucide.createIcons();
}

function closeConfirmModal() {
  document.getElementById('confirm-modal').classList.add('hidden');
  pendingConfirmCallback = null;
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  const colors = {
    success: 'bg-slate-950 text-white border-emerald-500/60',
    info: 'bg-slate-950 text-white border-amber-400/60',
    error: 'bg-rose-950 text-white border-rose-500'
  };
  toast.className = `pointer-events-auto px-4 py-3 rounded-2xl border shadow-xl text-xs font-semibold flex items-center justify-between gap-3 transition-all ${colors[type] || colors.info}`;
  toast.innerHTML = `<span>${escapeHtml(message)}</span><button onclick="this.parentElement.remove()" class="text-slate-400 hover:text-white">✕</button>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3800);
}

function playNotificationChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch (e) {}
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderAllViews() {
  renderCustomerPage();
  renderKitchenPage();
  renderAdminPage();
  updateSimulatorBarDisplay();
  if (!document.getElementById('completed-archive-modal').classList.contains('hidden')) {
    renderCompletedArchiveList();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  loadFirebaseConfigFromStorage();
  clearEphemeralApiKeyOnReload();
  loadStateFromStorage();
  loadCustomerSession();
  resumeReceivedOrderTimers();

  const urlTable = parseTableFromUrl();
  if (urlTable) {
    applyScannedTable(urlTable, false);
    guestRoleLocked = true;
  }
  updateGuestRoleLockUi();

  updateSimulatorBarDisplay();
  switchView('customer');

  setInterval(() => {
    checkCompletedTenSecondExpiry();
  }, 250);
});