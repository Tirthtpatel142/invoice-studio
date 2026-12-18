import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

function loadIndexScriptSandbox() {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const scriptMatch = html.match(/<script>((?:(?!<\/script>)[\s\S])*)<\/script>\s*<\/body>/);
  assert.ok(scriptMatch, 'Expected inline <script> block in index.html');

  let body = scriptMatch[1].trim();
  body = body.replace(/^\(function\s*\(\)\s*\{/, '').replace(/\}\)\(\);$/, '');
  const startupIdx = body.indexOf('// ---- Startup');
  assert.ok(startupIdx > 0, 'Expected startup marker in index.html script');
  const pureAndCore = body.slice(0, startupIdx);

  const storage = new Map<string, string>();
  const noop = () => {};
  const stubEl = {
    value: '',
    textContent: '',
    innerHTML: '',
    checked: false,
    hidden: false,
    offsetWidth: 0,
    offsetHeight: 0,
    clientWidth: 0,
    dataset: {},
    style: { setProperty: noop },
    classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
    addEventListener: noop,
    removeEventListener: noop,
    setAttribute: noop,
    querySelector: () => null,
    querySelectorAll: () => [],
  };

  const sandbox: Record<string, unknown> = {
    console,
    Math,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Date,
    Set,
    Map,
    JSON,
    Intl,
    RegExp,
    Error,
    parseFloat,
    parseInt,
    isFinite,
    encodeURIComponent,
    structuredClone,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    URL,
    TextEncoder,
    TextDecoder,
    Uint8Array,
    Uint32Array,
    crypto: globalThis.crypto,
    btoa: (bin: string) => Buffer.from(bin, 'binary').toString('base64'),
    atob: (b64: string) => Buffer.from(b64, 'base64').toString('binary'),
    localStorage: {
      getItem: (k: string) => (storage.has(k) ? storage.get(k)! : null),
      setItem: (k: string, v: string) => storage.set(k, String(v)),
      removeItem: (k: string) => storage.delete(k),
    },
    document: {
      hidden: false,
      title: 'Invoice Studio',
      documentElement: {
        dataset: {},
        style: { setProperty: noop },
        setAttribute: noop,
        classList: stubEl.classList,
      },
      body: { classList: stubEl.classList, dataset: {} },
      getElementById: () => stubEl,
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: () => stubEl,
      fonts: { ready: Promise.resolve() },
    },
    window: {
      crypto: globalThis.crypto,
      addEventListener: noop,
      removeEventListener: noop,
      scrollTo: noop,
    },
    getComputedStyle: () => ({ paddingLeft: '0', paddingRight: '0' }),
  };

  const ctx = vm.createContext(sandbox);
  vm.runInContext(
    pureAndCore +
      '\nthis.__exports = { APP_VERSION, FIREBASE_APP_NAME, FIREBASE_PROJECT_ID, FIREBASE_DB_URL, SYNC_PBKDF2_ITERATIONS, SYNC_MAX_VAULT_BYTES, SYNC_CUSTOM_DB_URL_LS, isBrowserOffline, formatLastSyncedLabel, getFirstEmptyAuthFieldId, sanitizeScopeSegment, getAccountScopeKey, getScopedStorageKey, canUseCloudSync, sanitizeSafePhotoUrl, getInitialsFromProfile, evaluatePasswordStrength, classifyAuthError, defaultPersonalization, normalizePersonalization, mergePersonalization, validateSyncDbUrl, getActiveSyncTransport, classifySyncError, sha256Hex, generateDeviceId, generateSixDigitCode, generateSyncSaltBase64, normalizeSixDigit, isValidSixDigit, computeCodeBeaconHash, computeRoomHash, deriveSyncAesKey, encryptVaultPayload, decryptVaultPayload, sanitizeParsedJson, validateSyncedStoreShape, recordFailedConnectAttempt, getConnectLockoutRemainingSec, pruneExpiredPendingDevices, isOwnerOfSyncedShop, isDeviceRevokedInMeta, mergeShopData, formatSyncTimeAgo, createDefaultSyncState, createBusinessProfile, migrateToMultiBusiness, syncRootToActiveBusiness, syncActiveBusinessToRoot, getBusinessDisplayName, fmtMonthLabel, findInvoiceOverwriteConflict, getNextAvailableNumber, computeQuickCashTender, csvCell, buildSalesCsv, getFinancialYearRange, buildExportYearOptions, filterBillsByPeriod, buildPeriodSalesCsv, buildGstr1HsnCsv, normalizeExpense, calcExpensesSummary, nextCreditNoteNumber, createReturnDraftFromBill, getDocHeading, getPdfPrintPageCss, isValidPin, hashPin, verifyAppPin, buildHistoryQrPaymentSpec, calcInvoice, classifyInvoiceStatus, calcTodaySales, calcSalesSummary, buildSharePdfBytes, buildPdfFromJpegBytes, isUntouchedDraft, refreshStaleDraft, clampItemIndex, getQrPaymentSpec, resolveInvoiceTerms, effectiveQty, amountWords, inWords, today, yesterday, formatRelativeBillDate, sanitizeIndianWhatsAppPhone, buildWhatsAppReminderUrl, calcQtyFromRupeeAmount, calcPendingUdhar, getReceiptPrintPageCss, nowTime, addDays, fy, r2, esc, clone, GSTIN_RE, STATES, UT_NO_LEG, defaults, parseVoiceCatalogInput, renderCode128Svg };',
    ctx
  );

  (ctx.__exports as any).__storage = storage;
  (ctx.__exports as any).__window = sandbox.window;

  return ctx.__exports as {
    __storage: Map<string, string>;
    __window: Record<string, any>;
    APP_VERSION: string;
    isBrowserOffline: (navObj?: any) => boolean;
    formatLastSyncedLabel: (ts: number, syncStatus: string, isOnline: boolean, nowMs?: number) => string;
    getFirstEmptyAuthFieldId: (tab: string, values?: Record<string, string>) => string;
    FIREBASE_APP_NAME: string;
    FIREBASE_PROJECT_ID: string;
    FIREBASE_DB_URL: string;
    SYNC_PBKDF2_ITERATIONS: number;
    SYNC_MAX_VAULT_BYTES: number;
    SYNC_CUSTOM_DB_URL_LS: string;
    sanitizeScopeSegment: (raw: unknown) => string;
    getAccountScopeKey: (session: any) => string;
    getScopedStorageKey: (baseKey: string, scopeKey: string) => string;
    canUseCloudSync: (session: any) => boolean;
    sanitizeSafePhotoUrl: (rawUrl: unknown) => string;
    getInitialsFromProfile: (displayName: unknown, email: unknown, isGuest?: boolean) => string;
    evaluatePasswordStrength: (password: unknown) => { score: number; label: string; valid: boolean; hasMinLen: boolean; hasUpper: boolean; hasLower: boolean; hasNumber: boolean; hasSpecial: boolean };
    classifyAuthError: (err: any) => string;
    defaultPersonalization: () => { accent: string; density: string; defaultBillMode: string; defaultVoiceLang: string; updatedAt: number };
    normalizePersonalization: (raw: any) => { accent: string; density: string; defaultBillMode: string; defaultVoiceLang: string; updatedAt: number };
    mergePersonalization: (localPrefs: any, remotePrefs: any) => { accent: string; density: string; defaultBillMode: string; defaultVoiceLang: string; updatedAt: number };
    validateSyncDbUrl: (rawUrl: string) => { ok: boolean; reason: string; url: string };
    getActiveSyncTransport: () => { kind: string; ok: boolean; isCustom: boolean; url: string; reason: string };
    classifySyncError: (err: any) => string;
    sha256Hex: (str: string) => Promise<string>;
    generateDeviceId: () => string;
    generateSixDigitCode: () => string;
    generateSyncSaltBase64: () => string;
    normalizeSixDigit: (val: unknown) => string;
    isValidSixDigit: (val: unknown) => boolean;
    computeCodeBeaconHash: (shopCode: string) => Promise<string>;
    computeRoomHash: (shopCode: string, syncPin: string) => Promise<string>;
    deriveSyncAesKey: (shopCode: string, syncPin: string, saltBase64: string) => Promise<CryptoKey>;
    encryptVaultPayload: (payloadObj: any, cryptoKey: CryptoKey, vaultVersion: number, updatedBy: string) => Promise<{ vaultVersion: number; iv: string; ciphertext: string; updatedAt: string; updatedBy: string }>;
    decryptVaultPayload: (envelope: any, cryptoKey: CryptoKey) => Promise<any>;
    sanitizeParsedJson: (val: any) => any;
    validateSyncedStoreShape: (obj: any) => any;
    recordFailedConnectAttempt: (state: any, nowMs?: number) => { locked: boolean; attempts: number; remainingSec: number };
    getConnectLockoutRemainingSec: (state: any, nowMs?: number) => number;
    pruneExpiredPendingDevices: (pendingMap: any, nowMs?: number, ttlMs?: number) => { active: Record<string, any>; expiredIds: string[] };
    isOwnerOfSyncedShop: (state: any) => boolean;
    isDeviceRevokedInMeta: (meta: any, deviceId: string, expectedSalt?: string) => boolean;
    mergeShopData: (localStore: any, remoteStore: any) => any;
    formatSyncTimeAgo: (epochMs: number, nowMs?: number) => string;
    createDefaultSyncState: () => any;
    createBusinessProfile: (seed?: any, fallbackId?: string) => any;
    migrateToMultiBusiness: (raw?: any) => any;
    syncRootToActiveBusiness: (store: any) => any;
    syncActiveBusinessToRoot: (store: any) => any;
    getBusinessDisplayName: (biz: any, idx?: number) => string;
    fmtMonthLabel: (ymStr: string) => string;
    findInvoiceOverwriteConflict: (history: any[], invNum: string, currentClientName: string, billMode?: string) => any;
    getNextAvailableNumber: (history: any[], counter: any) => { number: string; nextCounter: number };
    computeQuickCashTender: (chipVal: string | number, total: number) => { amountPaid: string; status: string };
    csvCell: (val: unknown) => string;
    buildSalesCsv: (history: any[], seller: any, mode?: string, targetDate?: string, refTodayStr?: string) => { csv: string; count: number; period: string; date: string; fileName: string };
    getFinancialYearRange: (startYear: number) => { startYear: number; start: string; end: string; slug: string; label: string };
    buildExportYearOptions: (history: any[], refTodayStr?: string) => { fyOptions: any[]; calOptions: any[]; defaultValue: string };
    filterBillsByPeriod: (history: any[], periodSpec: { type: string; value?: string }, refTodayStr?: string) => { matched: any[]; slug: string; label: string };
    buildPeriodSalesCsv: (history: any[], seller: any, periodSpec: { type: string; value?: string }, refTodayStr?: string) => { csv: string; count: number; netTotal: number; slug: string; label: string; fileName: string };
    buildGstr1HsnCsv: (history: any[], seller: any, periodSpec: { type: string; value?: string }, refTodayStr?: string) => { csv: string; billCount: number; groupCount: number; totalTaxable: number; totalTax: number; totalValue: number; slug: string; label: string; fileName: string };
    normalizeExpense: (e: any) => { id: string; date: string; desc: string; amount: number };
    calcExpensesSummary: (expenses: any[], mode?: string, targetDate?: string, refTodayStr?: string) => { mode: string; date: string; month: string; count: number; totalExpenses: number; items: any[] };
    nextCreditNoteNumber: (history: any[], counter?: any, refDate?: Date) => string;
    createReturnDraftFromBill: (origBill: any, history: any[], counter?: any, seller?: any, refTodayStr?: string) => any;
    getDocHeading: (inv: any) => string;
    getPdfPrintPageCss: (pdfSize: string) => string;
    isValidPin: (pin: unknown) => boolean;
    hashPin: (pin: string) => string;
    verifyAppPin: (entered: string, stored: string) => boolean;
    buildHistoryQrPaymentSpec: (h: any, seller: any, info: { bucket: string; total: number; paid: number; balanceDue: number }) => any;
    calcInvoice: (seller: any, inv: any) => any;
    classifyInvoiceStatus: (h: any, seller: any) => { bucket: string; total: number; paid: number; balanceDue: number };
    calcTodaySales: (history: any[], seller: any, targetDate?: string) => { date: string; billCount: number; totalSales: number; collected: number; pending: number };
    calcSalesSummary: (history: any[], seller: any, mode?: string, targetDate?: string, refTodayStr?: string) => { mode: string; date: string; month: string; billCount: number; returnCount?: number; totalSales: number; collected: number; pending: number; gstBillCount: number; gstTaxable: number; gstTotalTax: number };
    buildSharePdfBytes: (seller: any, inv: any, c?: any) => Uint8Array;
    buildPdfFromJpegBytes: (jpegBytes: Uint8Array, widthPx: number, heightPx: number) => Uint8Array;
    isUntouchedDraft: (d: any) => boolean;
    refreshStaleDraft: (d: any, termsDays?: number, currentDate?: string) => boolean;
    clampItemIndex: (idx: number, len: number) => number;
    getQrPaymentSpec: (seller: any, inv: any, c: any) => { amount: number; caption: string; link: string } | null;
    resolveInvoiceTerms: (termsText: string, status: string) => string;
    effectiveQty: (it: any) => number;
    amountWords: (v: number) => string;
    inWords: (n: number) => string;
    today: () => string;
    yesterday: (baseDateStr?: string) => string;
    formatRelativeBillDate: (dateStr: string, todayStr?: string) => string;
    sanitizeIndianWhatsAppPhone: (rawPhone: string) => string;
    buildWhatsAppReminderUrl: (h: any, seller: any, info: { bucket: string; total: number; paid: number; balanceDue: number }) => string;
    calcQtyFromRupeeAmount: (amountVal: unknown, rateVal: unknown, unitType: string, unit: string) => number | null;
    calcPendingUdhar: (rows: Array<{ info: { balanceDue: number }; h?: any }>) => number;
    getReceiptPrintPageCss: (width: string) => string;
    nowTime: (d?: Date) => string;
    addDays: (dateStr: string, days: number) => string;
    fy: (d?: Date) => string;
    r2: (n: number) => number;
    esc: (s: unknown) => string;
    clone: <T>(o: T) => T;
    GSTIN_RE: RegExp;
    STATES: Record<string, string>;
    UT_NO_LEG: Set<string>;
    defaults: () => any;
    parseVoiceCatalogInput: (s: string) => { name: string; unitType: string | null; rate: string };
    renderCode128Svg: (s: string) => string;
  };
}

const app = loadIndexScriptSandbox();

const workedItems = [
  { desc: 'Brand identity design', hsn: '9983', unitType: 'pack', qty: 1, unit: 'Nos', rate: 85000, disc: 10, gst: 18 },
  { desc: 'Website development', hsn: '998314', unitType: 'pack', qty: 40, unit: 'Hrs', rate: 1500, disc: '', gst: 18 },
  { desc: 'Printed brochures', hsn: '4911', unitType: 'pack', qty: 500, unit: 'Nos', rate: 12.35, disc: '', gst: 5 },
];

test('Step 05 worked example: inter-state IGST matches to the paisa', () => {
  const seller = { ...app.defaults().seller, state: '27', roundOff: true };
  const inv = {
    billMode: 'gst',
    pos: '',
    client: { name: 'Client', state: '29' },
    items: workedItems,
  };
  const res = app.calcInvoice(seller, inv);
  assert.equal(res.intra, false);
  assert.equal(res.pos, '29');
  assert.equal(res.sub, 151175);
  assert.equal(res.disc, 8500);
  assert.equal(res.taxable, 142675);
  assert.deepEqual(
    Array.from(res.taxes, (t: any) => [t.label, t.amt]),
    [
      ['IGST @ 5%', 308.75],
      ['IGST @ 18%', 24570],
    ]
  );
  assert.equal(res.tax, 24878.75);
  assert.equal(res.round, 0.25);
  assert.equal(res.total, 167554);
});

test('Step 05 worked example: intra-state CGST + SGST matches to the paisa', () => {
  const seller = { ...app.defaults().seller, state: '27', roundOff: true };
  const inv = {
    billMode: 'gst',
    pos: '',
    client: { name: 'Client', state: '27' },
    items: workedItems,
  };
  const res = app.calcInvoice(seller, inv);
  assert.equal(res.intra, true);
  assert.equal(res.pos, '27');
  assert.equal(res.taxable, 142675);
  assert.deepEqual(
    Array.from(res.taxes, (t: any) => [t.label, t.amt]),
    [
      ['CGST @ 2.5%', 154.38],
      ['SGST @ 2.5%', 154.38],
      ['CGST @ 9%', 12285],
      ['SGST @ 9%', 12285],
    ]
  );
  assert.equal(res.tax, 24878.76);
  assert.equal(res.round, 0.24);
  assert.equal(res.total, 167554);
});

test('Simple Bill (Cash Memo) mode zeroes taxes and calculates change cleanly', () => {
  const seller = { ...app.defaults().seller, state: '24', roundOff: false };
  const inv = {
    billMode: 'simple',
    amountPaid: '500',
    client: { name: '', state: '24' },
    items: [
      { desc: 'Sugar', unitType: 'weight', qty: 500, unit: 'g', rate: 50, disc: 0, gst: 5 },
      { desc: 'Oil', unitType: 'volume', qty: 500, unit: 'ml', rate: 180, disc: 0, gst: 5 },
      { desc: 'Biscuit', unitType: 'pack', qty: 3, unit: 'Pack', rate: 40, disc: 0, gst: 18 },
    ],
  };
  const res = app.calcInvoice(seller, inv);
  assert.equal(res.isSimple, true);
  assert.equal(res.taxes.length, 0);
  assert.equal(res.tax, 0);
  assert.equal(res.sub, 235); // 25 + 90 + 120
  assert.equal(res.total, 235);
  assert.equal(res.change, 265); // 500 - 235
});

test('Proportional unit calculations work for kg/g, L/ml, and Pack', () => {
  assert.equal(app.effectiveQty({ unitType: 'weight', qty: 500, unit: 'g' }), 0.5);
  assert.equal(app.effectiveQty({ unitType: 'weight', qty: 0.5, unit: 'kg' }), 0.5);
  assert.equal(app.effectiveQty({ unitType: 'volume', qty: 250, unit: 'ml' }), 0.25);
  assert.equal(app.effectiveQty({ unitType: 'volume', qty: 2, unit: 'L' }), 2);
  assert.equal(app.effectiveQty({ unitType: 'pack', qty: 4, unit: 'Pack' }), 4);
});

test('Intra-UT without legislature uses UTGST; UT with legislature uses SGST', () => {
  for (const utCode of ['04', '26', '31', '35', '38']) {
    const seller = { ...app.defaults().seller, state: utCode, roundOff: false };
    const inv = {
      billMode: 'gst',
      pos: utCode,
      client: { state: utCode },
      items: [{ desc: 'Service', unitType: 'pack', qty: 1, unit: 'Nos', rate: 1000, disc: 0, gst: 18 }],
    };
    const res = app.calcInvoice(seller, inv);
    assert.equal(res.taxes[0].label, 'CGST @ 9%');
    assert.equal(res.taxes[1].label, 'UTGST @ 9%');
  }

  for (const legUt of ['07', '34']) {
    const seller = { ...app.defaults().seller, state: legUt, roundOff: false };
    const inv = {
      billMode: 'gst',
      pos: legUt,
      client: { state: legUt },
      items: [{ desc: 'Service', unitType: 'pack', qty: 1, unit: 'Nos', rate: 1000, disc: 0, gst: 18 }],
    };
    const res = app.calcInvoice(seller, inv);
    assert.equal(res.taxes[1].label, 'SGST @ 9%');
  }
});

test('Voice catalog parser extracts name, unit type, and rate in English and Gujarati', () => {
  const en1 = app.parseVoiceCatalogInput('Groundnut oil 1 liter 180');
  assert.equal(en1.name, 'Groundnut oil');
  assert.equal(en1.unitType, 'volume');
  assert.equal(en1.rate, '180');

  const en2 = app.parseVoiceCatalogInput('Basmati rice 1 kg 120');
  assert.equal(en2.name, 'Basmati rice');
  assert.equal(en2.unitType, 'weight');
  assert.equal(en2.rate, '120');

  const gu1 = app.parseVoiceCatalogInput('સીંગતેલ ૧ લિટર ૧૮૦');
  assert.equal(gu1.name, 'સીંગતેલ');
  assert.equal(gu1.unitType, 'volume');
  assert.equal(gu1.rate, '180');

  const gu2 = app.parseVoiceCatalogInput('ખાંડ 1 કિલો 45 રૂપિયા');
  assert.equal(gu2.name, 'ખાંડ');
  assert.equal(gu2.unitType, 'weight');
  assert.equal(gu2.rate, '45');
});

test('amountWords fixes paise rounding (99.996), handles negatives, lakhs, and crores', () => {
  assert.equal(app.amountWords(99.996), 'Indian Rupees One Hundred Only');
  assert.equal(app.amountWords(0), 'Indian Rupees Zero Only');
  assert.equal(
    app.amountWords(167554),
    'Indian Rupees One Lakh Sixty Seven Thousand Five Hundred Fifty Four Only'
  );
  assert.equal(
    app.amountWords(12345678.5),
    'Indian Rupees One Crore Twenty Three Lakh Forty Five Thousand Six Hundred Seventy Eight and Fifty Paise Only'
  );
  assert.equal(app.amountWords(-42.05), 'Minus Indian Rupees Forty Two and Five Paise Only');
});

test('Date/time helpers, Code-128B barcode SVG, GSTIN regex, and escaping work properly', () => {
  assert.match(app.today(), /^\d{4}-\d{2}-\d{2}$/);
  assert.match(app.nowTime(new Date(2026, 10, 30, 14, 5)), /^02:05 PM$/);
  assert.equal(app.addDays('2026-11-30', 15), '2026-12-15');
  assert.equal(app.fy(new Date(2026, 10, 30)), 'INV/26-27/');
  const svg = app.renderCode128Svg('INV/26-27/001');
  assert.ok(svg.startsWith('<svg') && svg.includes('<rect') && svg.includes('INV/26-27/001'));
  assert.equal(app.GSTIN_RE.test('27AABCU9603R1ZM'), true);
  assert.equal(app.esc('<script>"&\'</script>'), '&lt;script&gt;&quot;&amp;&#39;&lt;/script&gt;');
  assert.equal(Object.keys(app.STATES).length, 37);
});

test('Payment status calculations compute Balance Due and Change accurately', () => {
  const seller = { ...app.defaults().seller, state: '24', roundOff: false };
  const baseItems = [{ desc: 'Rice', unitType: 'weight', qty: 5, unit: 'kg', rate: 100, disc: 0, gst: 0 }];

  // Partial paid: 300 on 500 -> Balance Due 200, Change 0, showPartialBreakdown true
  const partialRes = app.calcInvoice(seller, {
    billMode: 'simple',
    status: 'partial',
    amountPaid: '300',
    client: { name: 'Ramesh' },
    items: baseItems,
  });
  assert.equal(partialRes.total, 500);
  assert.equal(partialRes.paid, 300);
  assert.equal(partialRes.balanceDue, 200);
  assert.equal(partialRes.change, 0);
  assert.equal(partialRes.showPartialBreakdown, true);

  // Overpayment: 600 on 500 -> Change 100, Balance Due 0
  const overRes = app.calcInvoice(seller, {
    billMode: 'simple',
    status: 'paid',
    amountPaid: '600',
    client: { name: 'Ramesh' },
    items: baseItems,
  });
  assert.equal(overRes.balanceDue, 0);
  assert.equal(overRes.change, 100);
  assert.equal(overRes.showPartialBreakdown, false);

  // Unpaid: 0 paid -> Balance Due 500
  const unpaidRes = app.calcInvoice(seller, {
    billMode: 'simple',
    status: 'unpaid',
    amountPaid: '',
    client: { name: 'Ramesh' },
    items: baseItems,
  });
  assert.equal(unpaidRes.paid, 0);
  assert.equal(unpaidRes.balanceDue, 500);
  assert.equal(unpaidRes.change, 0);
});

test('classifyInvoiceStatus and calcTodaySales compute Paid, Partial Paid, Unpaid, and daily totals accurately', () => {
  const seller = { ...app.defaults().seller, state: '24', roundOff: false };
  const todayStr = '2026-12-02';
  const history = [
    { number: 'INV/1', date: todayStr, status: 'paid', savedTotal: 400, amountPaid: '400' },
    { number: 'INV/2', date: todayStr, status: 'partial', savedTotal: 500, amountPaid: '300' },
    { number: 'INV/3', date: todayStr, status: 'unpaid', savedTotal: 250, amountPaid: '' },
    { number: 'INV/4', date: todayStr, status: 'none', savedTotal: 150, amountPaid: '' }, // defaults to unpaid
    { number: 'INV/OLD', date: '2026-11-30', status: 'paid', savedTotal: 999, amountPaid: '999' }, // other date ignored
  ];

  assert.equal(app.classifyInvoiceStatus(history[0], seller).bucket, 'paid');
  assert.equal(app.classifyInvoiceStatus(history[1], seller).bucket, 'partial');
  assert.equal(app.classifyInvoiceStatus(history[1], seller).balanceDue, 200);
  assert.equal(app.classifyInvoiceStatus(history[2], seller).bucket, 'unpaid');
  assert.equal(app.classifyInvoiceStatus(history[3], seller).bucket, 'unpaid');

  const summary = app.calcTodaySales(history, seller, todayStr);
  assert.equal(summary.billCount, 4);
  assert.equal(summary.totalSales, 1300); // 400 + 500 + 250 + 150
  assert.equal(summary.collected, 700); // 400 + 300
  assert.equal(summary.pending, 600); // 200 + 250 + 150
});

test('buildSharePdfBytes produces a valid PDF 1.4 binary and omits GSTIN in Simple Bill mode', () => {
  const seller = {
    ...app.defaults().seller,
    name: 'Patel Kirana Store',
    gstin: '24ABCDE1234F1Z5',
    state: '24',
    roundOff: false,
  };
  const inv = {
    billMode: 'simple',
    number: 'INV/26-27/007',
    date: '2026-12-02',
    time: '11:30 AM',
    status: 'partial',
    paymentMode: 'UPI',
    amountPaid: '300',
    client: { name: 'Suresh Bhai' },
    items: [{ desc: 'Groundnut Oil', unitType: 'volume', qty: 2, unit: 'L', rate: 250, disc: 0, gst: 0 }],
    notes: 'Balance next week',
  };
  const simpleBytes = app.buildSharePdfBytes(seller, inv);
  assert.ok(simpleBytes && simpleBytes.length > 200);
  const simpleText = Buffer.from(simpleBytes).toString('latin1');
  assert.ok(simpleText.startsWith('%PDF-1.4'));
  assert.ok(simpleText.includes('%%EOF'));
  assert.ok(simpleText.includes('INV/26-27/007'));
  assert.ok(simpleText.includes('PARTIAL PAID'));
  assert.ok(simpleText.includes('BALANCE DUE'));
  assert.ok(simpleText.includes('200.00'));
  assert.equal(simpleText.includes('GSTIN: 24ABCDE1234F1Z5'), false);

  const gstBytes = app.buildSharePdfBytes(seller, { ...inv, billMode: 'gst' });
  const gstText = Buffer.from(gstBytes).toString('latin1');
  assert.ok(gstText.includes('GSTIN: 24ABCDE1234F1Z5'));
});

test('buildPdfFromJpegBytes embeds JPEG cleanly inside a single-page A4 PDF with DCTDecode', () => {
  const fakeJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0xff, 0xd9]);
  const pdf = app.buildPdfFromJpegBytes(fakeJpeg, 1240, 1754);
  const text = Buffer.from(pdf).toString('latin1');
  assert.ok(text.startsWith('%PDF-1.4'));
  assert.ok(text.includes('/Subtype /Image'));
  assert.ok(text.includes('/Filter /DCTDecode'));
  assert.ok(text.includes('/Width 1240'));
  assert.ok(text.includes('/Height 1754'));
  assert.ok(text.includes('/Length 12'));
  assert.ok(text.includes('xref'));
  assert.ok(text.includes('%%EOF'));
  // Confirm raw JPEG markers exist intact inside binary stream
  let foundSoi = false;
  for (let i = 0; i < pdf.length - 1; i++) {
    if (pdf[i] === 0xff && pdf[i + 1] === 0xd8) {
      foundSoi = true;
      break;
    }
  }
  assert.equal(foundSoi, true);
});

test('calcSalesSummary supports today, all, and date modes', () => {
  const seller = { ...app.defaults().seller, state: '24', roundOff: false };
  const history = [
    { number: 'INV/1', date: '2026-12-04', status: 'paid', savedTotal: 400, amountPaid: '400' },
    { number: 'INV/2', date: '2026-12-04', status: 'partial', savedTotal: 500, amountPaid: '200' },
    { number: 'INV/3', date: '2026-12-01', status: 'unpaid', savedTotal: 300, amountPaid: '' },
  ];

  const todaySum = app.calcSalesSummary(history, seller, 'today', '2026-12-01', '2026-12-04');
  assert.equal(todaySum.billCount, 2);
  assert.equal(todaySum.totalSales, 900);
  assert.equal(todaySum.collected, 600);
  assert.equal(todaySum.pending, 300);

  const allSum = app.calcSalesSummary(history, seller, 'all', '2026-12-01', '2026-12-04');
  assert.equal(allSum.billCount, 3);
  assert.equal(allSum.totalSales, 1200);
  assert.equal(allSum.collected, 600);
  assert.equal(allSum.pending, 600);

  const dateSum = app.calcSalesSummary(history, seller, 'date', '2026-12-01', '2026-12-04');
  assert.equal(dateSum.billCount, 1);
  assert.equal(dateSum.totalSales, 300);
  assert.equal(dateSum.collected, 0);
  assert.equal(dateSum.pending, 300);
});

test('isUntouchedDraft and refreshStaleDraft reset untouched old drafts to today without touching edited ones', () => {
  const stale = {
    date: '2026-11-20',
    due: '2026-12-05',
    time: '09:00 AM',
    notes: '',
    amountPaid: '',
    client: { name: '', phone: '', gstin: '', address: '' },
    items: [{ desc: '', rate: '' }],
  };
  assert.equal(app.isUntouchedDraft(stale), true);
  assert.equal(app.refreshStaleDraft(stale, 15, '2026-12-04'), true);
  assert.equal(stale.date, '2026-12-04');

  const edited = {
    ...stale,
    date: '2026-11-20',
    client: { name: 'Ramesh', phone: '', gstin: '', address: '' },
  };
  assert.equal(app.isUntouchedDraft(edited), false);
  assert.equal(app.refreshStaleDraft(edited, 15, '2026-12-04'), false);
  assert.equal(edited.date, '2026-11-20');
});

test('clampItemIndex keeps active item index strictly in bounds', () => {
  assert.equal(app.clampItemIndex(-2, 3), 0);
  assert.equal(app.clampItemIndex(0, 3), 0);
  assert.equal(app.clampItemIndex(2, 3), 2);
  assert.equal(app.clampItemIndex(9, 3), 2);
  assert.equal(app.clampItemIndex(1, 0), 0);
});

test('getQrPaymentSpec shows UPI QR only for partial (balanceDue) and unpaid (total) bills', () => {
  const seller = { ...app.defaults().seller, name: 'Patel Store', upi: 'patel@upi', showQR: true };
  const inv = { number: 'INV/26-27/010' };

  assert.equal(app.getQrPaymentSpec(seller, inv, { status: 'paid', total: 500, balanceDue: 0 }), null);
  assert.equal(app.getQrPaymentSpec(seller, inv, { status: 'none', total: 500, balanceDue: 0 }), null);

  const partial = app.getQrPaymentSpec(seller, inv, { status: 'partial', total: 500, balanceDue: 300 });
  assert.ok(partial);
  assert.equal(partial.amount, 300);
  assert.equal(partial.caption, 'Scan to pay ₹300.00');
  assert.ok(partial.link.includes('am=300.00'));

  const unpaid = app.getQrPaymentSpec(seller, inv, { status: 'unpaid', total: 500, balanceDue: 500 });
  assert.ok(unpaid);
  assert.equal(unpaid.amount, 500);
  assert.equal(unpaid.caption, 'Scan to pay');
  assert.ok(unpaid.link.includes('am=500.00'));

  assert.equal(app.getQrPaymentSpec(seller, inv, { status: 'partial', total: 500, balanceDue: 0 }), null);
});

test('resolveInvoiceTerms replaces default due terms on paid bills and preserves unpaid/partial terms', () => {
  const def = 'Payment is due within 15 days of the invoice date.';
  assert.equal(app.resolveInvoiceTerms(def, 'paid'), 'Payment received in full. Thank you!');
  assert.equal(app.resolveInvoiceTerms('', 'paid'), 'Payment received in full. Thank you!');
  assert.equal(app.resolveInvoiceTerms(def, 'unpaid'), def);
  assert.equal(app.resolveInvoiceTerms(def, 'partial'), def);
  assert.equal(app.resolveInvoiceTerms('Goods once sold cannot be returned.', 'paid'), 'Goods once sold cannot be returned.');
});

test('App version remains strictly locked at Version 1', () => {
  assert.equal(app.APP_VERSION, 'Version 1');
});

test('yesterday, formatRelativeBillDate, and calcSalesSummary yesterday rollover work accurately', () => {
  assert.equal(app.yesterday('2026-12-05'), '2026-12-04');
  assert.equal(app.yesterday('2026-12-01'), '2026-11-30');
  assert.equal(app.formatRelativeBillDate('2026-12-05', '2026-12-05'), 'Today · 05 Dec 2026');
  assert.equal(app.formatRelativeBillDate('2026-12-04', '2026-12-05'), 'Yesterday · 04 Dec 2026');
  assert.equal(app.formatRelativeBillDate('2026-12-01', '2026-12-05'), '01 Dec 2026');
  assert.equal(app.formatRelativeBillDate('2026-12-05', '2026-12-06'), 'Yesterday · 05 Dec 2026');

  const seller = { ...app.defaults().seller, state: '24', roundOff: false };
  const history = [
    { number: 'INV/1', date: '2026-12-05', status: 'paid', savedTotal: 600, amountPaid: '600' },
    { number: 'INV/2', date: '2026-12-04', status: 'partial', savedTotal: 400, amountPaid: '150' },
    { number: 'INV/3', date: '2026-12-04', status: 'unpaid', savedTotal: 250, amountPaid: '' },
  ];
  const ySum = app.calcSalesSummary(history, seller, 'yesterday', '2026-12-01', '2026-12-05');
  assert.equal(ySum.date, '2026-12-04');
  assert.equal(ySum.billCount, 2);
  assert.equal(ySum.totalSales, 650);
  assert.equal(ySum.collected, 150);
  assert.equal(ySum.pending, 500);
});

test('sanitizeIndianWhatsAppPhone and buildWhatsAppReminderUrl handle Indian numbers, fallback, partial/unpaid details, and UPI ID', () => {
  assert.equal(app.sanitizeIndianWhatsAppPhone('9876543210'), '919876543210');
  assert.equal(app.sanitizeIndianWhatsAppPhone('09876543210'), '919876543210');
  assert.equal(app.sanitizeIndianWhatsAppPhone('+91 98765 43210'), '919876543210');
  assert.equal(app.sanitizeIndianWhatsAppPhone(''), '');
  assert.equal(app.sanitizeIndianWhatsAppPhone('12345'), '');

  const seller = { ...app.defaults().seller, name: 'Patel Kirana', upi: 'patel@upi' };
  const partialBill = {
    number: 'INV/26-27/011',
    date: '2026-12-05',
    client: { name: 'Ramesh Patel', phone: '9876543210' },
  };
  const partialUrl = app.buildWhatsAppReminderUrl(partialBill, seller, {
    bucket: 'partial',
    total: 500,
    paid: 200,
    balanceDue: 300,
  });
  assert.ok(partialUrl.startsWith('https://wa.me/919876543210?text='));
  const decodedPartial = decodeURIComponent(partialUrl.split('text=')[1]);
  assert.ok(decodedPartial.includes('Patel Kirana'));
  assert.ok(decodedPartial.includes('INV/26-27/011'));
  assert.ok(decodedPartial.includes('05 Dec 2026'));
  assert.ok(decodedPartial.includes('Total Amount: ₹500.00'));
  assert.ok(decodedPartial.includes('Amount Paid: ₹200.00'));
  assert.ok(decodedPartial.includes('Balance Due: ₹300.00'));
  assert.ok(decodedPartial.includes('UPI ID: patel@upi'));

  const noPhoneUnpaid = {
    number: 'INV/26-27/012',
    date: '2026-12-04',
    client: { name: 'Suresh', phone: '' },
  };
  const unpaidUrl = app.buildWhatsAppReminderUrl(noPhoneUnpaid, { ...seller, upi: '' }, {
    bucket: 'unpaid',
    total: 400,
    paid: 0,
    balanceDue: 400,
  });
  assert.ok(unpaidUrl.startsWith('https://wa.me/?text='));
  const decodedUnpaid = decodeURIComponent(unpaidUrl.split('text=')[1]);
  assert.equal(decodedUnpaid.includes('Amount Paid:'), false);
  assert.equal(decodedUnpaid.includes('UPI ID:'), false);
  assert.ok(decodedUnpaid.includes('Balance Due: ₹400.00'));
});

test('calcQtyFromRupeeAmount calculates exact weight/volume quantities and rejects pack or zero rate', () => {
  assert.equal(app.calcQtyFromRupeeAmount(50, 50, 'weight', 'kg'), 1);
  assert.equal(app.calcQtyFromRupeeAmount(50, 50, 'weight', 'g'), 1000);
  assert.equal(app.calcQtyFromRupeeAmount(45, 60, 'weight', 'kg'), 0.75);
  assert.equal(app.calcQtyFromRupeeAmount(45, 60, 'weight', 'g'), 750);
  assert.equal(app.calcQtyFromRupeeAmount(100, 180, 'volume', 'L'), 0.556);
  assert.equal(app.calcQtyFromRupeeAmount(100, 180, 'volume', 'ml'), 556);
  assert.equal(app.calcQtyFromRupeeAmount(100, 50, 'pack', 'Pack'), null);
  assert.equal(app.calcQtyFromRupeeAmount(100, 0, 'weight', 'kg'), null);
  assert.equal(app.calcQtyFromRupeeAmount('', 60, 'weight', 'kg'), null);
});

test('calcPendingUdhar sums visible balanceDue accurately and getReceiptPrintPageCss toggles 58mm/80mm', () => {
  const sum = app.calcPendingUdhar([
    { info: { balanceDue: 300.5 } },
    { info: { balanceDue: 149.25 } },
    { info: { balanceDue: 0 } },
  ]);
  assert.equal(sum, 449.75);
  assert.equal(app.calcPendingUdhar([]), 0);

  const css58 = app.getReceiptPrintPageCss('58mm');
  const css80 = app.getReceiptPrintPageCss('80mm');
  assert.ok(css58.includes('size: 58mm auto') && css58.includes('margin: 1.5mm'));
  assert.ok(css80.includes('size: 80mm auto') && css80.includes('margin: 2mm'));
});

test('migrateToMultiBusiness safely migrates existing single-business data with zero data loss and isolates profiles', () => {
  const legacy = {
    seller: { name: 'Patel Kirana', gstin: '24ABCDE1234F1Z5', state: '24', upi: 'patel@upi' },
    counter: { prefix: 'INV/26-27/', next: 14 },
    catalog: [{ id: 'c1', name: 'Sugar', unitType: 'weight', rate: 48, gst: 5 }],
    clients: [{ name: 'Ramesh', phone: '9876543210' }],
    history: [{ number: 'INV/26-27/013', date: '2026-12-05', status: 'paid', savedTotal: 500 }],
    draft: { number: 'INV/26-27/014', billMode: 'simple' },
  };
  const migrated = app.migrateToMultiBusiness(legacy);
  assert.equal(migrated.businesses.length, 1);
  assert.equal(migrated.activeBusinessId, 'biz_1');
  assert.equal(migrated.seller.name, 'Patel Kirana');
  assert.equal(migrated.counter.next, 14);
  assert.equal(migrated.catalog.length, 1);
  assert.equal(migrated.clients.length, 1);
  assert.equal(migrated.history.length, 1);
  assert.equal(migrated.draft.number, 'INV/26-27/014');

  // Add second isolated business and switch
  const biz2 = app.createBusinessProfile({ seller: { name: 'Shree Textiles' }, counter: { prefix: 'TEX/26-27/', next: 1 } }, 'biz_2');
  migrated.businesses.push(biz2);
  app.syncRootToActiveBusiness(migrated);
  migrated.activeBusinessId = 'biz_2';
  app.syncActiveBusinessToRoot(migrated);

  assert.equal(migrated.seller.name, 'Shree Textiles');
  assert.equal(migrated.counter.next, 1);
  assert.equal(migrated.history.length, 0);
  assert.equal(migrated.catalog.length, 0);
  assert.equal(app.getBusinessDisplayName(migrated.businesses[0], 0), 'Patel Kirana');
  assert.equal(app.getBusinessDisplayName({ seller: { name: '' } }, 1), 'Business 2');
});

test('buildSalesCsv exports UTF-8 BOM Excel CSV with all 18 columns, tax splits, Gujarati names, and period filtering', () => {
  const seller = { ...app.defaults().seller, name: 'પટેલ કિરાણા', state: '24', roundOff: false };
  const history = [
    {
      number: 'INV/26-27/001',
      date: '2026-12-05',
      time: '10:30 AM',
      billMode: 'gst',
      docType: 'Tax Invoice',
      status: 'paid',
      paymentMode: 'UPI',
      amountPaid: '1180',
      pos: '24',
      client: { name: 'રમેશ, પટેલ', gstin: '24AABCU9603R1ZM', state: '24' },
      items: [{ desc: 'Oil', unitType: 'pack', qty: 1, unit: 'Nos', rate: 1000, disc: 0, gst: 18 }],
    },
    {
      number: 'INV/26-27/002',
      date: '2026-12-04',
      time: '04:00 PM',
      billMode: 'gst',
      docType: 'Tax Invoice',
      status: 'partial',
      paymentMode: 'Cash',
      amountPaid: '500',
      pos: '27',
      client: { name: 'Mumbai Traders', gstin: '27AABCU9603R1ZM', state: '27' },
      items: [{ desc: 'Cloth', unitType: 'pack', qty: 1, unit: 'Nos', rate: 1000, disc: 0, gst: 18 }],
    },
  ];

  const todayCsv = app.buildSalesCsv(history, seller, 'today', '', '2026-12-05');
  assert.equal(todayCsv.count, 1);
  assert.ok(todayCsv.csv.startsWith('\uFEFFInvoice No,Date,Time,Bill Mode,Document Type,Client Name,Client GSTIN,Place of Supply,Taxable Value,CGST,SGST/UTGST,IGST,Round Off,Grand Total,Status,Amount Paid,Balance Due,Payment Mode'));
  assert.ok(todayCsv.csv.includes('"રમેશ, પટેલ"'));
  assert.ok(todayCsv.csv.includes('24 - Gujarat,1000.00,90.00,90.00,0.00,0.00,1180.00,Paid,1180.00,0.00,UPI'));

  const yestCsv = app.buildSalesCsv(history, seller, 'yesterday', '', '2026-12-05');
  assert.equal(yestCsv.count, 1);
  assert.ok(yestCsv.csv.includes('27 - Maharashtra,1000.00,0.00,0.00,180.00,0.00,1180.00,Partial Paid,500.00,680.00,Cash'));

  const allCsv = app.buildSalesCsv(history, seller, 'all', '', '2026-12-05');
  assert.equal(allCsv.count, 2);
});

test('App Lock PIN helpers validate 4 digits strictly and hash/verify securely', () => {
  assert.equal(app.isValidPin('1234'), true);
  assert.equal(app.isValidPin('0000'), true);
  assert.equal(app.isValidPin('123'), false);
  assert.equal(app.isValidPin('12345'), false);
  assert.equal(app.isValidPin('12a4'), false);
  assert.equal(app.isValidPin(''), false);

  const hashed = app.hashPin('2580');
  assert.ok(hashed.startsWith('p1:'));
  assert.notEqual(hashed, '2580');
  assert.equal(app.verifyAppPin('2580', hashed), true);
  assert.equal(app.verifyAppPin('1234', hashed), false);
});

test('buildHistoryQrPaymentSpec builds exact UPI QR details for Partial Paid (balanceDue) and Unpaid (total) and warns when UPI missing', () => {
  const bill = { number: 'INV/26-27/055', billMode: 'simple', client: { name: 'Ramesh Patel' } };
  const noUpi = app.buildHistoryQrPaymentSpec(bill, { name: 'Patel Store', upi: '' }, { bucket: 'unpaid', total: 400, paid: 0, balanceDue: 400 });
  assert.equal(noUpi.error, 'Add your UPI ID in Your business first');

  const partial = app.buildHistoryQrPaymentSpec(bill, { name: 'Patel Store', upi: 'patel@upi' }, { bucket: 'partial', total: 500, paid: 200, balanceDue: 300 });
  assert.equal(partial.error, undefined);
  assert.equal(partial.dueAmount, 300);
  assert.ok(partial.upiLink.includes('pa=patel%40upi'));
  assert.ok(partial.upiLink.includes('am=300.00'));
  assert.ok(partial.upiLink.includes('cu=INR'));
  assert.ok(partial.fileName.endsWith('.png'));

  const unpaid = app.buildHistoryQrPaymentSpec(bill, { name: 'Patel Store', upi: 'patel@upi' }, { bucket: 'unpaid', total: 500, paid: 0, balanceDue: 500 });
  assert.equal(unpaid.dueAmount, 500);
  assert.ok(unpaid.upiLink.includes('am=500.00'));
});

test('getBusinessDisplayName prioritizes customName and falls back to live seller.name or default index label', () => {
  const biz = app.createBusinessProfile({ seller: { name: 'Patel Kirana' } }, 'biz_1');
  assert.equal(app.getBusinessDisplayName(biz, 0), 'Patel Kirana');
  biz.seller.name = 'Patel Super Mart';
  assert.equal(app.getBusinessDisplayName(biz, 0), 'Patel Super Mart');
  biz.customName = 'Main Kirana Shop';
  assert.equal(app.getBusinessDisplayName(biz, 0), 'Main Kirana Shop');
  biz.seller.name = 'Different Legal Name';
  assert.equal(app.getBusinessDisplayName(biz, 0), 'Main Kirana Shop');
  biz.customName = '';
  assert.equal(app.getBusinessDisplayName(biz, 0), 'Different Legal Name');
  biz.seller.name = '';
  assert.equal(app.getBusinessDisplayName(biz, 1), 'Business 2');
});

test('calcSalesSummary and buildSalesCsv support This Month filter and compute exact GST Collected totals', () => {
  assert.equal(app.fmtMonthLabel('2026-12'), 'Dec 2026');
  const seller = { name: 'Patel GST Firm', state: '24', roundOff: false };
  const history = [
    {
      number: 'INV/26-27/001',
      date: '2026-12-05',
      billMode: 'gst',
      status: 'paid',
      amountPaid: '1180',
      client: { name: 'Ramesh', state: '24' },
      items: [{ desc: 'Oil', unitType: 'pack', qty: 1, unit: 'Nos', rate: 1000, disc: 0, gst: 18 }],
    },
    {
      number: 'INV/26-27/002',
      date: '2026-12-05',
      billMode: 'simple',
      status: 'paid',
      amountPaid: '500',
      client: { name: 'Cash Customer' },
      items: [{ desc: 'Sugar', unitType: 'pack', qty: 1, unit: 'Nos', rate: 500, disc: 0, gst: 0 }],
    },
    {
      number: 'INV/26-27/003',
      date: '2026-12-01',
      billMode: 'gst',
      status: 'unpaid',
      amountPaid: '',
      client: { name: 'Mumbai Co', state: '27' },
      items: [{ desc: 'Spices', unitType: 'pack', qty: 1, unit: 'Nos', rate: 2000, disc: 0, gst: 5 }],
    },
    {
      number: 'INV/26-27/004',
      date: '2026-11-28',
      billMode: 'gst',
      status: 'paid',
      amountPaid: '1180',
      client: { name: 'Old Month Client', state: '24' },
      items: [{ desc: 'Tea', unitType: 'pack', qty: 1, unit: 'Nos', rate: 1000, disc: 0, gst: 18 }],
    },
  ];

  const monthSummary = app.calcSalesSummary(history, seller, 'month', '', '2026-12-05');
  assert.equal(monthSummary.mode, 'month');
  assert.equal(monthSummary.month, '2026-12');
  assert.equal(monthSummary.billCount, 3);
  assert.equal(monthSummary.gstBillCount, 2);
  assert.equal(monthSummary.gstTaxable, 3000);
  assert.equal(monthSummary.gstTotalTax, 280);
  assert.equal(monthSummary.totalSales, 3780);

  const todaySummary = app.calcSalesSummary(history, seller, 'today', '', '2026-12-05');
  assert.equal(todaySummary.billCount, 2);
  assert.equal(todaySummary.gstBillCount, 1);
  assert.equal(todaySummary.gstTaxable, 1000);
  assert.equal(todaySummary.gstTotalTax, 180);

  const monthCsv = app.buildSalesCsv(history, seller, 'month', '', '2026-12-05');
  assert.equal(monthCsv.count, 3);
  assert.ok(monthCsv.fileName.endsWith('-2026-12.csv'));
});

test('Accidental bill overwrite protection detects different client conflicts and computes next unused number', () => {
  const history = [
    { number: 'INV/26-27/001', billMode: 'gst', client: { name: 'Ramesh Patel' } },
    { number: 'INV/26-27/002', billMode: 'gst', client: { name: 'Kiran Desai' } },
  ];

  const conflict = app.findInvoiceOverwriteConflict(history, 'INV/26-27/001', 'Suresh Shah', 'gst');
  assert.ok(conflict);
  assert.equal(conflict.oldClient, 'Ramesh Patel');
  assert.equal(conflict.number, 'INV/26-27/001');

  const sameClient = app.findInvoiceOverwriteConflict(history, 'INV/26-27/001', 'ramesh patel', 'gst');
  assert.equal(sameClient, null);

  const newNum = app.findInvoiceOverwriteConflict(history, 'INV/26-27/003', 'Suresh Shah', 'gst');
  assert.equal(newNum, null);

  const suggested = app.getNextAvailableNumber(history, { prefix: 'INV/26-27/', next: 1 });
  assert.equal(suggested.number, 'INV/26-27/003');
  assert.equal(suggested.nextCounter, 4);
});

test('computeQuickCashTender handles Exact and fixed note chips cleanly', () => {
  assert.deepEqual({ ...app.computeQuickCashTender('exact', 275.5) }, { amountPaid: '275.5', status: 'paid' });
  assert.deepEqual({ ...app.computeQuickCashTender('500', 275.5) }, { amountPaid: '500', status: 'paid' });
  assert.deepEqual({ ...app.computeQuickCashTender('200', 275.5) }, { amountPaid: '200', status: 'partial' });
  assert.deepEqual({ ...app.computeQuickCashTender('100', 100) }, { amountPaid: '100', status: 'paid' });
  assert.deepEqual({ ...app.computeQuickCashTender('1000', 0) }, { amountPaid: '1000', status: 'none' });
});

test('buildPeriodSalesCsv supports Single Day, Month, Indian FY, Calendar Year, All Time, filenames, and TOTAL row', () => {
  const seller = { ...app.defaults().seller, name: 'Patel Mart', state: '24', roundOff: false };
  const history = [
    {
      number: 'INV/26-27/001',
      date: '2026-12-06',
      billMode: 'gst',
      docType: 'Tax Invoice',
      status: 'paid',
      amountPaid: '1180',
      client: { name: 'Ramesh', state: '24' },
      items: [{ desc: 'Oil', hsn: '1508', unitType: 'volume', qty: 1, unit: 'L', rate: 1000, disc: 0, gst: 18 }],
    },
    {
      number: 'INV/26-27/002',
      date: '2026-05-10',
      billMode: 'simple',
      status: 'paid',
      amountPaid: '500',
      client: { name: 'Cash Customer' },
      items: [{ desc: 'Sugar', unitType: 'weight', qty: 10, unit: 'kg', rate: 50, disc: 0, gst: 0 }],
    },
    {
      number: 'INV/25-26/099',
      date: '2026-02-15',
      billMode: 'gst',
      docType: 'Tax Invoice',
      status: 'paid',
      amountPaid: '1050',
      client: { name: 'Old FY Client', state: '24' },
      items: [{ desc: 'Rice', hsn: '1006', unitType: 'weight', qty: 10, unit: 'kg', rate: 100, disc: 0, gst: 5 }],
    },
  ];

  const dayRes = app.buildPeriodSalesCsv(history, seller, { type: 'day', value: '2026-12-06' }, '2026-12-06');
  assert.equal(dayRes.count, 1);
  assert.equal(dayRes.fileName, 'sales-2026-12-06.csv');
  assert.equal(dayRes.netTotal, 1180);
  assert.ok(dayRes.csv.includes('\r\nTOTAL,'));

  const monthRes = app.buildPeriodSalesCsv(history, seller, { type: 'month', value: '2026-12' }, '2026-12-06');
  assert.equal(monthRes.count, 1);
  assert.equal(monthRes.fileName, 'sales-2026-12.csv');

  const fyRes = app.buildPeriodSalesCsv(history, seller, { type: 'year', value: 'fy:2026' }, '2026-12-06');
  assert.equal(fyRes.count, 2); // May 2026 + Dec 2026 (excludes Feb 2026!)
  assert.equal(fyRes.fileName, 'sales-FY26-27.csv');
  assert.equal(fyRes.netTotal, 1680);

  const calRes = app.buildPeriodSalesCsv(history, seller, { type: 'year', value: 'cal:2026' }, '2026-12-06');
  assert.equal(calRes.count, 3); // Includes Feb, May, Dec 2026
  assert.equal(calRes.fileName, 'sales-2026.csv');
  assert.equal(calRes.netTotal, 2730);

  const allRes = app.buildPeriodSalesCsv(history, seller, { type: 'all', value: '' }, '2026-12-06');
  assert.equal(allRes.count, 3);
  assert.equal(allRes.fileName, 'sales-all-time.csv');

  const yearOpts = app.buildExportYearOptions(history, '2026-12-06');
  assert.equal(yearOpts.defaultValue, 'fy:2026');
  assert.ok(yearOpts.fyOptions.some((o: any) => o.value === 'fy:2026' && o.label.includes('FY 2026-27')));
  assert.ok(yearOpts.calOptions.some((o: any) => o.value === 'cal:2026'));
});

test('buildGstr1HsnCsv groups GST items by HSN/SAC + GST Rate %, handles CGST/SGST vs IGST and subtracts returns', () => {
  const seller = { ...app.defaults().seller, name: 'Patel GST Firm', state: '24', roundOff: false };
  const history = [
    {
      number: 'INV/26-27/001',
      date: '2026-12-06',
      billMode: 'gst',
      docType: 'Tax Invoice',
      pos: '24',
      client: { name: 'Local Buyer', state: '24' },
      items: [
        { desc: 'Groundnut Oil', hsn: '1508', unitType: 'volume', qty: 2, unit: 'L', rate: 200, disc: 0, gst: 5 },
        { desc: 'Mustard Oil', hsn: '1508', unitType: 'volume', qty: 500, unit: 'ml', rate: 200, disc: 0, gst: 5 },
      ],
    },
    {
      number: 'INV/26-27/002',
      date: '2026-12-06',
      billMode: 'gst',
      docType: 'Tax Invoice',
      pos: '27',
      client: { name: 'Mumbai Buyer', state: '27' },
      items: [
        { desc: 'Packaging', hsn: '3923', unitType: 'pack', qty: 10, unit: 'Nos', rate: 100, disc: 0, gst: 18 },
      ],
    },
    {
      number: 'CN/26-27/001',
      date: '2026-12-06',
      billMode: 'gst',
      docType: 'Credit Note',
      isReturn: true,
      pos: '24',
      client: { name: 'Local Buyer', state: '24' },
      items: [
        { desc: 'Groundnut Oil', hsn: '1508', unitType: 'volume', qty: 1, unit: 'L', rate: 200, disc: 0, gst: 5 },
      ],
    },
    {
      number: 'INV/26-27/003',
      date: '2026-12-06',
      billMode: 'simple', // ignored in GSTR-1 HSN summary
      client: { name: 'Cash Customer' },
      items: [{ desc: 'Sugar', hsn: '1701', unitType: 'weight', qty: 1, unit: 'kg', rate: 50, disc: 0, gst: 0 }],
    },
  ];

  const hsn = app.buildGstr1HsnCsv(history, seller, { type: 'day', value: '2026-12-06' }, '2026-12-06');
  assert.equal(hsn.billCount, 3);
  assert.equal(hsn.groupCount, 2);
  assert.equal(hsn.fileName, 'gstr1-hsn-2026-12-06.csv');
  assert.ok(hsn.csv.startsWith('\uFEFFHSN/SAC,Unit,Total Qty,GST Rate %,Taxable Value,CGST,SGST/UTGST,IGST,Total Tax,Total Value'));
  // HSN 1508 @ 5%: 2.5L - 1L = 1.5L, taxable 500 - 200 = 300, CGST 7.50, SGST 7.50, Total Tax 15.00, Total 315.00
  assert.ok(hsn.csv.includes('1508,L,1.5,5,300.00,7.50,7.50,0.00,15.00,315.00'));
  // HSN 3923 @ 18%: 10 Nos, taxable 1000, IGST 180, Total 1180
  assert.ok(hsn.csv.includes('3923,Nos,10,18,1000.00,0.00,0.00,180.00,180.00,1180.00'));
  assert.equal(hsn.totalTaxable, 1300);
  assert.equal(hsn.totalTax, 195);
  assert.equal(hsn.totalValue, 1495);
  assert.ok(hsn.csv.includes('TOTAL,,11.5,,1300.00,7.50,7.50,180.00,195.00,1495.00'));
});

test('Return / Credit Note creation, headings, and Sales Summary subtraction work accurately', () => {
  const seller = { ...app.defaults().seller, name: 'Patel Kirana', state: '24', roundOff: false };
  const origGst = {
    number: 'INV/26-27/005',
    date: '2026-12-06',
    billMode: 'gst',
    docType: 'Tax Invoice',
    status: 'paid',
    amountPaid: '1180',
    pos: '24',
    client: { name: 'Ramesh', state: '24' },
    items: [{ desc: 'Oil', hsn: '1508', unitType: 'pack', qty: 1, unit: 'Nos', rate: 1000, disc: 0, gst: 18 }],
  };
  const retDraft = app.createReturnDraftFromBill(origGst, [origGst], { prefix: 'INV/26-27/', next: 6 }, seller, '2026-12-06');
  assert.equal(retDraft.isReturn, true);
  assert.equal(retDraft.docType, 'Credit Note');
  assert.equal(retDraft.number, 'CN/26-27/001');
  assert.equal(retDraft.notes, 'Return against INV/26-27/005');
  assert.equal(app.getDocHeading(retDraft), 'CREDIT NOTE');

  const simpleRet = app.createReturnDraftFromBill({ ...origGst, billMode: 'simple' }, [origGst, retDraft], { prefix: 'INV/26-27/', next: 6 }, seller, '2026-12-06');
  assert.equal(simpleRet.number, 'CN/26-27/002');
  assert.equal(app.getDocHeading(simpleRet), 'RETURN BILL');

  // Partial return of 500 + 18% GST (590 total) against 1000 + 18% GST (1180 total)
  const partialRetBill = {
    ...retDraft,
    items: [{ desc: 'Oil', hsn: '1508', unitType: 'pack', qty: 1, unit: 'Nos', rate: 500, disc: 0, gst: 18 }],
    savedTotal: 590,
  };
  const sum = app.calcSalesSummary([origGst, partialRetBill], seller, 'today', '', '2026-12-06');
  assert.equal(sum.billCount, 2);
  assert.equal(sum.returnCount, 1);
  assert.equal(sum.totalSales, 590); // 1180 - 590
  assert.equal(sum.collected, 590); // 1180 - 590
  assert.equal(sum.gstTaxable, 500); // 1000 - 500
  assert.equal(sum.gstTotalTax, 90); // 180 - 90
  assert.equal(sum.pending, 0);
});

test('Daily Shop Expenses filter by active period, isolate per business, and compute Net Cash accurately', () => {
  const expenses = [
    { id: 'e1', date: '2026-12-06', desc: 'Tea & snacks', amount: 120 },
    { id: 'e2', date: '2026-12-06', desc: 'Auto transport', amount: 250.5 },
    { id: 'e3', date: '2026-12-05', desc: 'Packaging tape', amount: 80 },
    { id: 'e4', date: '2026-11-20', desc: 'Electricity', amount: 1500 },
  ];
  const todayExp = app.calcExpensesSummary(expenses, 'today', '', '2026-12-06');
  assert.equal(todayExp.count, 2);
  assert.equal(todayExp.totalExpenses, 370.5);

  const yestExp = app.calcExpensesSummary(expenses, 'yesterday', '', '2026-12-06');
  assert.equal(yestExp.count, 1);
  assert.equal(yestExp.totalExpenses, 80);

  const monthExp = app.calcExpensesSummary(expenses, 'month', '', '2026-12-06');
  assert.equal(monthExp.count, 3);
  assert.equal(monthExp.totalExpenses, 450.5);

  const allExp = app.calcExpensesSummary(expenses, 'all', '', '2026-12-06');
  assert.equal(allExp.count, 4);
  assert.equal(allExp.totalExpenses, 1950.5);

  const migrated = app.migrateToMultiBusiness({ seller: { name: 'Shop A' }, expenses });
  assert.equal(migrated.expenses.length, 4);
  const biz2 = app.createBusinessProfile({ seller: { name: 'Shop B' } }, 'biz_2');
  assert.equal(biz2.expenses.length, 0);
});

test('PDF A4/A5 print CSS and clean per-device empty defaults work properly', () => {
  assert.equal(app.getPdfPrintPageCss('A4'), '@page { size: A4; margin: 0; }');
  assert.equal(app.getPdfPrintPageCss('A5'), '@page { size: A5; margin: 0; }');

  const d = app.defaults();
  assert.equal(d.seller.name, '');
  assert.equal(d.seller.footerMsg, '');
  assert.equal(d.clients.length, 0);
  assert.equal(d.catalog.length, 0);
  assert.equal(d.history.length, 0);
  assert.equal(d.expenses.length, 0);
});

test('Live Multi-Phone Sync config branding, HTTPS-only URL guard, and private default state', () => {
  assert.equal(app.FIREBASE_APP_NAME, 'Invoice Studio');
  assert.equal(app.FIREBASE_PROJECT_ID, 'invoicestudio-sync');
  assert.equal(
    app.FIREBASE_DB_URL,
    'https://invoicestudio-sync-default-rtdb.asia-southeast1.firebasedatabase.app'
  );
  assert.equal(app.SYNC_PBKDF2_ITERATIONS, 200000);
  assert.equal(app.SYNC_MAX_VAULT_BYTES, 2 * 1024 * 1024);

  assert.equal(app.validateSyncDbUrl('').ok, false);
  assert.equal(app.validateSyncDbUrl('').reason, 'empty');
  assert.equal(app.validateSyncDbUrl('http://invoice-studio.firebaseio.com').ok, false);
  assert.equal(app.validateSyncDbUrl('http://invoice-studio.firebaseio.com').reason, 'insecure');
  assert.equal(app.validateSyncDbUrl('not-a-url').ok, false);
  assert.equal(app.validateSyncDbUrl('https://invalidhost').ok, false);
  const okUrl = app.validateSyncDbUrl('  https://invoice-studio-default-rtdb.firebaseio.com///  ');
  assert.equal(okUrl.ok, true);
  assert.equal(okUrl.url, 'https://invoice-studio-default-rtdb.firebaseio.com');

  const st = app.createDefaultSyncState();
  assert.equal(st.mode, 'local');
  assert.equal(st.requireApproval, true);
  assert.equal(st.lockNewDevices, false);
  assert.equal(app.isValidSixDigit(st.ownShopCode), true);
  assert.equal(app.isValidSixDigit(st.ownSyncPin), true);
  assert.ok(st.deviceId.length >= 32);
  assert.ok(st.ownSyncSalt.length >= 20);
});

test('E2E AES-256-GCM encryption uses PBKDF2 200k + fresh 12-byte IV per encrypt, rejects wrong PIN, and enforces 2MB limit', async () => {
  const code = '482915';
  const pin = '739104';
  const salt = app.generateSyncSaltBase64();

  const room1 = await app.computeRoomHash(code, pin);
  const room2 = await app.computeRoomHash(code, pin);
  const roomWrong = await app.computeRoomHash(code, '000000');
  assert.equal(room1.length, 64);
  assert.equal(room1, room2);
  assert.notEqual(room1, roomWrong);

  const key = await app.deriveSyncAesKey(code, pin, salt);
  const payload = {
    businesses: [{ id: 'biz_1', seller: { name: 'પટેલ કિરાણા' }, history: [{ number: 'INV/26-27/001', savedTotal: 540 }] }],
    activeBusinessId: 'biz_1',
  };

  const env1 = await app.encryptVaultPayload(payload, key, 1, 'dev-owner');
  const env2 = await app.encryptVaultPayload(payload, key, 2, 'dev-owner');
  assert.notEqual(env1.iv, env2.iv); // Brand-new 12-byte IV on every encrypt
  assert.notEqual(env1.ciphertext, env2.ciphertext);
  assert.equal(Buffer.from(env1.iv, 'base64').length, 12);

  const decrypted = await app.decryptVaultPayload(env1, key);
  assert.equal(decrypted.businesses[0].seller.name, 'પટેલ કિરાણા');
  assert.equal(decrypted.businesses[0].history[0].savedTotal, 540);

  // Wrong PIN must fail AES-GCM authentication tag verification
  const wrongKey = await app.deriveSyncAesKey(code, '999999', salt);
  await assert.rejects(() => app.decryptVaultPayload(env1, wrongKey));

  // Payload > 2 MB must be rejected before upload
  const hugePayload = { businesses: [{ id: 'biz_1', blob: 'A'.repeat(2.1 * 1024 * 1024) }] };
  await assert.rejects(() => app.encryptVaultPayload(hugePayload, key, 3, 'dev-owner'), /PAYLOAD_TOO_LARGE/);
});

test('sanitizeParsedJson strips prototype-pollution keys and validates synced store shape', () => {
  const malicious = JSON.parse('{"businesses":[{"id":"biz_1","seller":{"name":"Safe Shop"},"__proto__":{"polluted":true},"constructor":{"bad":1},"prototype":{"x":2}}],"__proto__":{"admin":true}}');
  const clean = app.sanitizeParsedJson(malicious);
  assert.equal(Object.prototype.hasOwnProperty.call(clean, '__proto__'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(clean.businesses[0], '__proto__'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(clean.businesses[0], 'constructor'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(clean.businesses[0], 'prototype'), false);
  assert.equal(({} as any).polluted, undefined);
  assert.equal(({} as any).admin, undefined);

  const valid = app.validateSyncedStoreShape(clean);
  assert.ok(valid);
  assert.equal(valid.seller.name, 'Safe Shop');
  assert.equal(app.validateSyncedStoreShape({ random: 123 }), null);
});

test('Brute-force rate limit locks after 5 wrong attempts for 60s and pending approvals auto-expire after 5 min', () => {
  const st = { failedAttempts: 0, lockoutUntil: 0 };
  const t0 = 1_700_000_000_000;
  for (let i = 1; i <= 4; i++) {
    const r = app.recordFailedConnectAttempt(st, t0 + i * 1000);
    assert.equal(r.locked, false);
    assert.equal(r.attempts, i);
  }
  const r5 = app.recordFailedConnectAttempt(st, t0 + 5000);
  assert.equal(r5.locked, true);
  assert.equal(r5.remainingSec, 60);
  assert.equal(app.getConnectLockoutRemainingSec(st, t0 + 35000), 30);
  assert.equal(app.getConnectLockoutRemainingSec(st, t0 + 66000), 0);

  // 5-minute pending approval expiry
  const pruned = app.pruneExpiredPendingDevices(
    {
      devFresh: { name: 'Counter 2', requestedAt: t0 + 200_000 },
      devExpired: { name: 'Old Phone', requestedAt: t0 - 301_000 },
    },
    t0 + 210_000,
    5 * 60 * 1000
  );
  assert.ok(pruned.active.devFresh);
  assert.equal(pruned.active.devExpired, undefined);
  assert.deepEqual(Array.from(pruned.expiredIds), ['devExpired']);
});

test('Strict Owner Role Lock and revocation detection enforce owner-only control and instant staff wipe triggers', () => {
  assert.equal(app.isOwnerOfSyncedShop({ mode: 'local', deviceId: 'd1' }), true);
  assert.equal(app.isOwnerOfSyncedShop({ mode: 'owner', deviceId: 'd1', ownerDeviceId: 'd1' }), true);
  assert.equal(app.isOwnerOfSyncedShop({ mode: 'owner', deviceId: 'd2', ownerDeviceId: 'd1' }), false);
  assert.equal(app.isOwnerOfSyncedShop({ mode: 'staff', deviceId: 'd2', ownerDeviceId: 'd1' }), false);
  assert.equal(app.isOwnerOfSyncedShop({ mode: 'pending', deviceId: 'd2', ownerDeviceId: 'd1' }), false);

  const meta = {
    ownerDeviceId: 'd1',
    syncSalt: 'salt-v1',
    devices: { d1: { role: 'owner' }, d2: { role: 'staff' } },
    revokedDevices: {},
  };
  assert.equal(app.isDeviceRevokedInMeta(meta, 'd2', 'salt-v1'), false);
  assert.equal(app.isDeviceRevokedInMeta(meta, 'd2', 'salt-v2'), true); // Salt rotated via Regenerate Code
  assert.equal(app.isDeviceRevokedInMeta({ ...meta, revokedDevices: { d2: { revokedAt: 1 } } }, 'd2', 'salt-v1'), true);
  assert.equal(app.isDeviceRevokedInMeta({ ...meta, devices: { d1: { role: 'owner' } } }, 'd2', 'salt-v1'), true);
});

test('Smart Merge combines history, catalog, clients, expenses without data loss, auto-bumps counter.next, and preserves local draft', () => {
  const localStore = app.migrateToMultiBusiness({
    businesses: [
      {
        id: 'biz_1',
        seller: { name: 'Patel Store', upi: 'old@upi' },
        sellerUpdatedAt: '2026-12-06T10:00:00.000Z',
        counter: { prefix: 'INV/26-27/', next: 2 },
        catalog: [{ id: 'cat1', name: 'Sugar', rate: 48, updatedAt: '2026-12-06T10:00:00.000Z' }],
        clients: [{ name: 'Ramesh', phone: '9876543210', updatedAt: '2026-12-06T10:00:00.000Z' }],
        expenses: [{ id: 'exp1', date: '2026-12-06', desc: 'Tea', amount: 50 }],
        history: [{ number: 'INV/26-27/001', date: '2026-12-06', savedAt: '2026-12-06T10:05:00.000Z', savedTotal: 300 }],
        draft: { number: 'INV/26-27/002', client: { name: 'In-Progress Local Customer' }, items: [{ desc: 'Oil', rate: 200 }] },
      },
    ],
    activeBusinessId: 'biz_1',
  });

  const remoteStore = app.migrateToMultiBusiness({
    businesses: [
      {
        id: 'biz_1',
        seller: { name: 'Patel Super Mart', upi: 'new@upi' },
        sellerUpdatedAt: '2026-12-06T11:00:00.000Z', // Newer seller update wins
        counter: { prefix: 'INV/26-27/', next: 3 },
        catalog: [{ id: 'cat2', name: 'Rice', rate: 95, updatedAt: '2026-12-06T11:00:00.000Z' }],
        clients: [{ name: 'Suresh', phone: '9123456789', updatedAt: '2026-12-06T11:00:00.000Z' }],
        expenses: [{ id: 'exp2', date: '2026-12-06', desc: 'Transport', amount: 150 }],
        history: [
          { number: 'INV/26-27/001', date: '2026-12-06', savedAt: '2026-12-06T10:30:00.000Z', savedTotal: 350 }, // Newer version of bill 001
          { number: 'INV/26-27/002', date: '2026-12-06', savedAt: '2026-12-06T10:45:00.000Z', savedTotal: 700 }, // Created on Counter 2
        ],
        draft: null,
      },
    ],
    activeBusinessId: 'biz_1',
  });

  const merged = app.mergeShopData(localStore, remoteStore);
  assert.equal(merged.seller.name, 'Patel Super Mart');
  assert.equal(merged.seller.upi, 'new@upi');
  assert.equal(merged.history.length, 2);
  const bill1 = merged.history.find((h: any) => h.number === 'INV/26-27/001');
  assert.equal(bill1.savedTotal, 350);
  assert.equal(merged.catalog.length, 2);
  assert.equal(merged.clients.length, 2);
  assert.equal(merged.expenses.length, 2);
  assert.equal(merged.counter.next, 3); // Auto-bumped past max bill 002
  // Local active draft MUST remain untouched!
  assert.equal(merged.draft.client.name, 'In-Progress Local Customer');
});

test('sha256Hex returns 64-char lowercase hex and getActiveSyncTransport routes default via rtdb-sdk (App Check) and custom URL via rtdb-rest', async () => {
  const hash = await app.sha256Hex('abc');
  assert.equal(hash, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  const room = await app.computeRoomHash('482915', '739104');
  assert.match(room, /^[0-9a-f]{64}$/);

  // 1. Default without any custom URL -> built-in default RTDB JS SDK + App Check (kind: rtdb-sdk, isCustom: false)
  app.__storage.delete(app.SYNC_CUSTOM_DB_URL_LS);
  const defTrans = app.getActiveSyncTransport();
  assert.equal(defTrans.ok, true);
  assert.equal(defTrans.kind, 'rtdb-sdk');
  assert.equal(defTrans.isCustom, false);
  assert.equal(defTrans.url, 'https://invoicestudio-sync-default-rtdb.asia-southeast1.firebasedatabase.app');

  // 2. Insecure http:// custom URL is strictly rejected (ok: false, reason: insecure)
  app.__storage.set(app.SYNC_CUSTOM_DB_URL_LS, 'http://invoice-studio.firebaseio.com');
  const bad = app.getActiveSyncTransport();
  assert.equal(bad.ok, false);
  assert.equal(bad.kind, 'rtdb-rest');
  assert.equal(bad.reason, 'insecure');

  // 3. Valid https:// custom RTDB URL overrides the default via HTTPS REST (kind: rtdb-rest) and strips trailing slashes
  app.__storage.set(app.SYNC_CUSTOM_DB_URL_LS, '  https://custom-shop-rtdb.firebasedatabase.app///  ');
  const customTrans = app.getActiveSyncTransport();
  assert.equal(customTrans.ok, true);
  assert.equal(customTrans.kind, 'rtdb-rest');
  assert.equal(customTrans.isCustom, true);
  assert.equal(customTrans.url, 'https://custom-shop-rtdb.firebasedatabase.app');

  // 4. Clearing custom URL immediately resets back to the built-in default SDK + App Check server
  app.__storage.delete(app.SYNC_CUSTOM_DB_URL_LS);
  const resetTrans = app.getActiveSyncTransport();
  assert.equal(resetTrans.ok, true);
  assert.equal(resetTrans.kind, 'rtdb-sdk');
  assert.equal(resetTrans.isCustom, false);
  assert.equal(resetTrans.url, 'https://invoicestudio-sync-default-rtdb.asia-southeast1.firebasedatabase.app');
});

test('classifySyncError produces user-friendly messages and index.html enforces App Check production rules', () => {
  assert.match(app.classifySyncError({ code: 'appCheck/fetch-status-error', message: 'App Check failed' }), /App Check/i);
  assert.match(app.classifySyncError({ code: 'PERMISSION_DENIED', message: 'permission_denied' }), /access denied/i);
  assert.match(app.classifySyncError(new Error('SDK_UNAVAILABLE')), /offline/i);
  assert.match(app.classifySyncError(new Error('PAYLOAD_TOO_LARGE')), /size limit/i);

  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  assert.ok(html.includes('ReCaptchaEnterpriseProvider'), 'Must use ReCaptchaEnterpriseProvider');
  assert.ok(html.includes('6Lfn7kMuAAAAAIOmf144ly6w--KaNEUqiU8uCj2B'), 'Must use exact reCAPTCHA Enterprise Site Key');
  assert.ok(html.includes('isTokenAutoRefreshEnabled: true'), 'Must enable App Check token auto-refresh');
  assert.ok(!html.includes('FIREBASE_APPCHECK_DEBUG_TOKEN'), 'Must NOT enable FIREBASE_APPCHECK_DEBUG_TOKEN in production');
  assert.ok(!html.includes('getAnalytics'), 'Must NOT require Firebase Analytics');

  // Verify strict initialization order: initializeApp -> initializeAppCheck -> getDatabase
  const initAppIdx = html.indexOf('appMod.initializeApp(firebaseConfig)');
  const initAppCheckIdx = html.indexOf('appCheckMod.initializeAppCheck(app');
  const getDbIdx = html.indexOf('dbMod.getDatabase(app)');
  assert.ok(initAppIdx > 0 && initAppCheckIdx > initAppIdx && getDbIdx > initAppCheckIdx, 'initializeAppCheck must run immediately after initializeApp and BEFORE getDatabase');
});

test('Code/PIN normalization matches across devices and decryptVaultPayload throws PIN_MISMATCH only for actual wrong PIN', async () => {
  assert.equal(app.normalizeSixDigit(' 482 915 '), '482915');
  assert.equal(app.normalizeSixDigit('739-104'), '739104');

  // Formatted vs clean Code + PIN must derive identical roomHash, codeBeaconHash, and AES-GCM key
  const h1 = await app.computeRoomHash('482915', '739104');
  const h2 = await app.computeRoomHash(' 482 915 ', ' 739-104 ');
  assert.equal(h1, h2);
  assert.match(h1, /^[0-9a-f]{64}$/);

  const b1 = await app.computeCodeBeaconHash('482915');
  const b2 = await app.computeCodeBeaconHash(' 482-915 ');
  assert.equal(b1, b2);
  assert.match(b1, /^[0-9a-f]{64}$/);
  assert.notEqual(b1, h1);

  const salt = app.generateSyncSaltBase64();
  const ownerKey = await app.deriveSyncAesKey('482915', '739104', salt);
  const staffKey = await app.deriveSyncAesKey(' 482 915 ', ' 739 104 ', salt);
  const env = await app.encryptVaultPayload({ businesses: [{ id: 'b1' }] }, ownerKey, 1, 'owner-1');
  const dec = await app.decryptVaultPayload(env, staffKey);
  assert.equal(dec.businesses[0].id, 'b1');

  // Actual wrong PIN must throw PIN_MISMATCH and classifySyncError must map it to Incorrect PIN
  const badKey = await app.deriveSyncAesKey('482915', '000000', salt);
  await assert.rejects(() => app.decryptVaultPayload(env, badKey), /PIN_MISMATCH/);
  assert.match(app.classifySyncError({ message: 'PIN_MISMATCH' }), /Incorrect PIN/i);
  assert.doesNotMatch(app.classifySyncError({ code: 'appCheck/fetch-status-error' }), /Incorrect PIN/i);
  assert.doesNotMatch(app.classifySyncError({ code: 'PERMISSION_DENIED' }), /Incorrect PIN/i);
  assert.doesNotMatch(app.classifySyncError(new Error('Failed to fetch')), /Incorrect PIN/i);
});

test('Per-account storage isolation and Guest Mode cloud sync gating enforce zero cross-account leakage', () => {
  const scopeA = app.getAccountScopeKey({ status: 'signed_in', uid: 'userAlpha123', isGuest: false });
  const scopeB = app.getAccountScopeKey({ status: 'signed_in', uid: 'userBeta456', isGuest: false });
  const scopeGuest = app.getAccountScopeKey({ status: 'guest', uid: '', isGuest: true });
  const scopeOut = app.getAccountScopeKey({ status: 'signed_out', uid: '', isGuest: false });

  assert.equal(scopeA, 'uid_userAlpha123');
  assert.equal(scopeB, 'uid_userBeta456');
  assert.equal(scopeGuest, 'guest');
  assert.equal(scopeOut, '');

  const keyA = app.getScopedStorageKey('invoice-studio.v1', scopeA);
  const keyB = app.getScopedStorageKey('invoice-studio.v1', scopeB);
  const keyGuest = app.getScopedStorageKey('invoice-studio.v1', scopeGuest);
  assert.equal(keyA, 'invoice-studio.v1.uid_userAlpha123');
  assert.equal(keyB, 'invoice-studio.v1.uid_userBeta456');
  assert.equal(keyGuest, 'invoice-studio.v1.guest');
  assert.notEqual(keyA, keyB);
  assert.notEqual(keyA, keyGuest);

  // Strict Guest Mode gating: cloud sync allowed ONLY for signed-in accounts
  assert.equal(app.canUseCloudSync({ status: 'signed_in', uid: 'userAlpha123', isGuest: false }), true);
  assert.equal(app.canUseCloudSync({ status: 'guest', uid: '', isGuest: true }), false);
  assert.equal(app.canUseCloudSync({ status: 'signed_out', uid: '', isGuest: false }), false);
  assert.equal(app.canUseCloudSync({ status: 'signed_in', uid: '   ', isGuest: false }), false);
});

test('Password strength rules, auth error classification, safe photoURL, and personalization merge work accurately', () => {
  assert.equal(app.evaluatePasswordStrength('').valid, false);
  assert.equal(app.evaluatePasswordStrength('short1A').valid, false);
  assert.equal(app.evaluatePasswordStrength('alllowercase1').valid, false);
  assert.equal(app.evaluatePasswordStrength('NoNumbersHere').valid, false);
  const goodPw = app.evaluatePasswordStrength('ShopPass9');
  assert.equal(goodPw.valid, true);
  assert.ok(goodPw.score >= 3);
  const strongPw = app.evaluatePasswordStrength('ShopPass9!2026');
  assert.equal(strongPw.valid, true);
  assert.equal(strongPw.score, 4);

  assert.match(app.classifyAuthError({ code: 'auth/wrong-password' }), /Incorrect email or password/i);
  assert.match(app.classifyAuthError({ code: 'auth/email-already-in-use' }), /already exists/i);
  assert.match(app.classifyAuthError({ code: 'auth/weak-password' }), /too weak/i);
  assert.match(app.classifyAuthError({ code: 'auth/unauthorized-domain' }), /authorized.*\(\[auth\/unauthorized-domain\]\)/i);
  assert.match(app.classifyAuthError({ code: 'auth/operation-not-allowed' }), /not enabled.*\(\[auth\/operation-not-allowed\]\)/i);
  assert.match(app.classifyAuthError({ code: 'auth/popup-blocked' }), /popup.*\(\[auth\/popup-blocked\]\)/i);
  assert.match(app.classifyAuthError({ code: 'auth/invalid-api-key' }), /API key.*\(\[auth\/invalid-api-key\]\)/i);
  assert.match(app.classifyAuthError({ code: 'appCheck/fetch-status-error' }), /App Check.*\(\[appCheck\/fetch-status-error\]\)/i);
  assert.match(app.classifyAuthError({ code: 'auth/firebase-app-check-token-is-invalid' }), /App Check.*\(\[auth\/firebase-app-check-token-is-invalid\]\)/i);
  assert.match(app.classifyAuthError({ code: 'auth/permission-denied-on-the-service.' }), /restrictions.*\(\[auth\/permission-denied-on-the-service\.\]\)/i);
  assert.match(app.classifyAuthError({ code: 'auth/network-request-failed' }), /offline.*\(\[auth\/network-request-failed\]\)/i);
  assert.match(app.classifyAuthError({ code: 'auth/internal-error' }), /\(\[auth\/internal-error\]\)$/);
  assert.match(app.classifyAuthError(new Error('CDN script blocked by browser extension')), /CDN script blocked by browser extension/);

  assert.equal(app.sanitizeSafePhotoUrl('https://lh3.googleusercontent.com/a/avatar123'), 'https://lh3.googleusercontent.com/a/avatar123');
  assert.equal(app.sanitizeSafePhotoUrl('javascript:alert(1)'), '');
  assert.equal(app.sanitizeSafePhotoUrl('http://insecure.example.com/pic.png'), '');
  assert.equal(app.sanitizeSafePhotoUrl('data:image/svg+xml;base64,abc'), '');

  assert.equal(app.getInitialsFromProfile('Tirth Patel', 'tirth@example.com', false), 'TP');
  assert.equal(app.getInitialsFromProfile('', 'owner@shop.in', false), 'OW');
  assert.equal(app.getInitialsFromProfile('Anyone', 'a@b.com', true), 'G');

  const norm = app.normalizePersonalization({ accent: 'emerald', density: 'compact', defaultBillMode: 'simple', defaultVoiceLang: 'gu-IN', updatedAt: 500 });
  assert.deepEqual(JSON.parse(JSON.stringify(norm)), { accent: 'emerald', density: 'compact', defaultBillMode: 'simple', defaultVoiceLang: 'gu-IN', updatedAt: 500 });
  const badNorm = app.normalizePersonalization({ accent: 'neon', density: 'giant', defaultBillMode: 'foo', defaultVoiceLang: 'fr-FR' });
  assert.equal(badNorm.accent, 'indigo');
  assert.equal(badNorm.density, 'comfortable');
  assert.equal(badNorm.defaultBillMode, 'gst');
  assert.equal(badNorm.defaultVoiceLang, 'en-IN');

  const merged = app.mergePersonalization(
    { accent: 'indigo', density: 'comfortable', defaultBillMode: 'gst', defaultVoiceLang: 'en-IN', updatedAt: 100 },
    { accent: 'rose', density: 'compact', defaultBillMode: 'simple', defaultVoiceLang: 'gu-IN', updatedAt: 900 }
  );
  assert.equal(merged.accent, 'rose');
  assert.equal(merged.density, 'compact');
  assert.equal(merged.defaultBillMode, 'simple');
  assert.equal(merged.defaultVoiceLang, 'gu-IN');
});

test('Firebase Auth SDK, readyPromise, App Check try/catch isolation, browserLocalPersistence, and Version 1 Creator lock are intact in index.html', () => {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  assert.ok(html.includes('/firebase-auth.js'), 'Must load firebase-auth.js from the same Firebase CDN');
  assert.ok(html.includes('browserLocalPersistence'), 'Must configure browserLocalPersistence');
  assert.ok(html.includes('signInWithPopup') && html.includes('signInWithRedirect') && html.includes('getRedirectResult'), 'Must support Google popup with redirect fallback and getRedirectResult');
  assert.ok(html.includes('invoicestudio-sync'), 'Must stay connected to invoicestudio-sync project');
  assert.ok(html.includes('6Lfn7kMuAAAAAIOmf144ly6w--KaNEUqiU8uCj2B'), 'Must keep verified reCAPTCHA Enterprise Site Key');
  assert.ok(html.includes('Tirth Patel'), 'Must keep Creator: Tirth Patel intact');
  assert.equal(app.APP_VERSION, 'Version 1');

  assert.ok(html.includes('authBridge.readyPromise = initPromise'), 'Must expose authBridge.readyPromise');
  assert.ok(html.includes('authSdk.readyPromise'), 'Auth click/submit handlers must await authSdk.readyPromise');
  assert.ok(html.includes('setAuthLoading(true, "Connecting…")'), 'Must show Connecting… indicator while waiting for SDK');
  assert.ok(html.includes('authSdk.initError'), 'Must propagate authSdk.initError into classifyAuthError when SDK fails');
  assert.match(
    html,
    /try\s*\{\s*if\s*\(appCheckMod[\s\S]*?appCheckMod\.initializeAppCheck\([\s\S]*?\}\s*catch\s*\(appCheckErr\)/,
    'initializeAppCheck must be isolated in its own try/catch inside ensureAppAndAppCheck'
  );

  const initAppIdx = html.indexOf('appMod.initializeApp(firebaseConfig)');
  const initAppCheckIdx = html.indexOf('appCheckMod.initializeAppCheck(');
  const getDbIdx = html.indexOf('dbMod.getDatabase(app)');
  const getAuthIdx = html.indexOf('authMod.getAuth(app)');
  assert.ok(
    initAppIdx > 0 && initAppCheckIdx > initAppIdx && getDbIdx > initAppCheckIdx && getAuthIdx > initAppCheckIdx,
    'App Check must initialize immediately after initializeApp and BEFORE both getDatabase and getAuth'
  );
});

test('Real PNG app icons, Web App Manifest, Splash overlay, consistent branding, and UX status helpers work cleanly', () => {
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const rel of ['public/favicon.png', 'public/icon-192.png', 'public/icon-512.png', 'public/apple-touch-icon.png']) {
    const abs = path.resolve(process.cwd(), rel);
    assert.ok(fs.existsSync(abs), `Missing PNG icon asset: ${rel}`);
    const bytes = fs.readFileSync(abs);
    assert.ok(bytes.subarray(0, 8).equals(pngMagic), `${rel} must be a genuine PNG file`);
  }

  const manifestPath = path.resolve(process.cwd(), 'public/manifest.json');
  assert.ok(fs.existsSync(manifestPath), 'Missing public/manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.name, 'Invoice Studio');
  assert.equal(manifest.display, 'standalone');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);
  const icon192 = manifest.icons.find((i: any) => i.sizes === '192x192');
  const icon512 = manifest.icons.find((i: any) => i.sizes === '512x512');
  assert.ok(icon192 && icon192.type === 'image/png' && icon192.purpose === 'any maskable');
  assert.ok(icon512 && icon512.type === 'image/png' && icon512.purpose === 'any maskable');
  assert.ok(manifest.icons.every((i: any) => i.type === 'image/png'), 'Manifest must use real PNG icons, not SVG');

  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  assert.ok(html.includes('<link rel="icon" type="image/png" sizes="64x64" href="./favicon.png">'));
  assert.ok(html.includes('<link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png">'));
  assert.ok(html.includes('<link rel="manifest" id="pwaManifestLink" href="./manifest.json">'));
  assert.ok(html.includes('id="appSplashOverlay"'));
  assert.ok(html.includes('class="splash-logo-img"'));
  assert.ok(html.includes('class="brand-logo-badge"'));
  assert.ok(html.includes('class="auth-emblem-img"'));
  assert.ok(html.includes('class="about-logo-img"'));
  assert.ok(html.includes('id="workspaceSyncPill"'));
  assert.ok(html.includes('id="offlineStatusPill"'));
  assert.ok(html.includes('id="btnProfileSyncNow"'));

  // Pure UX status helpers
  assert.equal(app.isBrowserOffline({ onLine: false }), true);
  assert.equal(app.isBrowserOffline({ onLine: true }), false);

  const tNow = 1_765_000_000_000;
  assert.equal(app.formatLastSyncedLabel(tNow, 'synced', false, tNow), 'Offline · Local changes saved');
  assert.equal(app.formatLastSyncedLabel(tNow, 'syncing', true, tNow), 'Syncing workspace…');
  assert.equal(app.formatLastSyncedLabel(tNow - 15_000, 'synced', true, tNow), 'Synced · Just now');
  assert.match(app.formatLastSyncedLabel(tNow - 300_000, 'synced', true, tNow), /^Synced · /);
  assert.equal(app.formatLastSyncedLabel(0, 'offline', true, tNow), 'Offline · Local changes saved');

  assert.equal(app.getFirstEmptyAuthFieldId('signin', {}), 'authLoginEmail');
  assert.equal(app.getFirstEmptyAuthFieldId('signin', { authLoginEmail: 'a@b.com' }), 'authLoginPassword');
  assert.equal(app.getFirstEmptyAuthFieldId('signup', {}), 'authSignUpName');
  assert.equal(app.getFirstEmptyAuthFieldId('signup', { authSignUpName: 'Tirth', authSignUpEmail: 'a@b.com' }), 'authSignUpPassword');
});
