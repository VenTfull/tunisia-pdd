interface TelegramCloudStorage {
  setItem: (key: string, value: string, callback?: (error: Error | null, stored?: boolean) => void) => void;
  getItem: (key: string, callback: (error: Error | null, value?: string) => void) => void;
  getItems: (keys: string[], callback: (error: Error | null, values?: Record<string, string>) => void) => void;
  removeItem: (key: string, callback?: (error: Error | null, removed?: boolean) => void) => void;
}

interface TelegramBackButton {
  isVisible: boolean;
  show: () => void;
  hide: () => void;
  onClick: (cb: () => void) => void;
  offClick: (cb: () => void) => void;
}

interface TelegramHapticFeedback {
  impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
  notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
  selectionChanged: () => void;
}

interface TelegramWebApp {
  initData: string;
  initDataUnsafe?: {
    user?: {
      id: number;
      first_name: string;
      last_name?: string;
      username?: string;
      language_code?: string;
    };
  };
  platform: string;
  colorScheme?: 'light' | 'dark';
  version?: string;
  isExpanded?: boolean;
  ready: () => void;
  expand: () => void;
  disableVerticalSwipes?: () => void;
  enableVerticalSwipes?: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  BackButton?: TelegramBackButton;
  HapticFeedback?: TelegramHapticFeedback;
  CloudStorage?: TelegramCloudStorage;
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  }
}

export function getTelegramApp(): TelegramWebApp | null {
  if (typeof window === 'undefined') return null;
  const wa = window.Telegram?.WebApp;
  if (!wa) return null;
  return wa;
}

export function isInsideTelegram(): boolean {
  const wa = getTelegramApp();
  return Boolean(wa && wa.initData && wa.initData.length > 0);
}

export function initTelegramApp(): void {
  const wa = getTelegramApp();
  if (!wa) return;
  try {
    wa.ready();
    wa.expand();
    wa.setHeaderColor?.('#0f172a');
    wa.setBackgroundColor?.('#020617');
  } catch {
    // Ignore unsupported methods on older Telegram clients
  }
}

export function setVerticalSwipesEnabled(enabled: boolean): void {
  const wa = getTelegramApp();
  if (!wa) return;
  try {
    if (enabled) {
      wa.enableVerticalSwipes?.();
    } else {
      wa.disableVerticalSwipes?.();
    }
  } catch {
    // Ignore on older clients
  }
}

export function getTelegramUserFirstName(): string | null {
  return getTelegramApp()?.initDataUnsafe?.user?.first_name ?? null;
}

export function hapticImpact(style: 'light' | 'medium' | 'heavy' = 'light'): void {
  try {
    getTelegramApp()?.HapticFeedback?.impactOccurred(style);
  } catch {
    // Safe no-op outside Telegram
  }
}

export function hapticNotify(type: 'success' | 'error' | 'warning'): void {
  try {
    getTelegramApp()?.HapticFeedback?.notificationOccurred(type);
  } catch {
    // Safe no-op outside Telegram
  }
}

export function hapticSelect(): void {
  try {
    getTelegramApp()?.HapticFeedback?.selectionChanged();
  } catch {
    // Safe no-op outside Telegram
  }
}

let currentBackHandler: (() => void) | null = null;

export function syncTelegramBackButton(show: boolean, onBack?: () => void): void {
  const bb = getTelegramApp()?.BackButton;
  if (!bb) return;
  try {
    if (currentBackHandler) {
      bb.offClick(currentBackHandler);
      currentBackHandler = null;
    }
    if (show && onBack) {
      currentBackHandler = onBack;
      bb.onClick(onBack);
      bb.show();
    } else {
      bb.hide();
    }
  } catch {
    // Safe no-op outside Telegram
  }
}

function supportsCloudStorage(): boolean {
  const wa = getTelegramApp();
  return Boolean(wa?.CloudStorage && isInsideTelegram());
}

const CHUNK_SIZE = 3800;
const MAX_CHUNKS = 8;

export async function cloudStorageSet(prefix: string, rawJson: string): Promise<void> {
  if (!supportsCloudStorage()) return;
  const cs = getTelegramApp()!.CloudStorage!;
  const chunks: string[] = [];
  for (let i = 0; i < rawJson.length; i += CHUNK_SIZE) {
    chunks.push(rawJson.slice(i, i + CHUNK_SIZE));
  }
  if (chunks.length > MAX_CHUNKS) return;

  await new Promise<void>((resolve) => {
    cs.setItem(`${prefix}_meta`, String(chunks.length), () => resolve());
  });

  await Promise.all(
    chunks.map(
      (chunk, idx) =>
        new Promise<void>((resolve) => {
          cs.setItem(`${prefix}_${idx}`, chunk, () => resolve());
        })
    )
  );
}

export async function cloudStorageGet(prefix: string): Promise<string | null> {
  if (!supportsCloudStorage()) return null;
  const cs = getTelegramApp()!.CloudStorage!;

  const meta = await new Promise<string | null>((resolve) => {
    cs.getItem(`${prefix}_meta`, (err, val) => {
      if (err || !val) resolve(null);
      else resolve(val);
    });
  });

  if (!meta) return null;
  const count = Number.parseInt(meta, 10);
  if (!Number.isFinite(count) || count <= 0 || count > MAX_CHUNKS) return null;

  const keys = Array.from({ length: count }, (_, i) => `${prefix}_${i}`);
  const values = await new Promise<Record<string, string> | null>((resolve) => {
    cs.getItems(keys, (err, res) => {
      if (err || !res) resolve(null);
      else resolve(res);
    });
  });

  if (!values) return null;
  let combined = '';
  for (const key of keys) {
    if (typeof values[key] !== 'string') return null;
    combined += values[key];
  }
  return combined;
}
