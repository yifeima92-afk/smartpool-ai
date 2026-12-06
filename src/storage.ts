export type DeliveryMethod = 'supplier' | 'courier' | 'pickup' | 'batch' | 'urgent';

export interface CartLine {
  id: string;
  qty: number;
  method: DeliveryMethod;
  area: string;
  locality: string;
  postcode: string;
  street?: string;
  splitRound?: string;
  useVoucher?: boolean;
}

interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function browserStore(kind: 'localStorage' | 'sessionStorage'): KeyValueStore {
  return {
    getItem: key => window[kind].getItem(key),
    setItem: (key, value) => window[kind].setItem(key, value),
    removeItem: key => window[kind].removeItem(key)
  };
}

export const browserDocuments = browserStore('localStorage');
export const browserSession = browserStore('sessionStorage');

export function readDocument<T = Record<string, unknown>>(key: string, fallback: T = {} as T): T {
  try {
    const raw = browserDocuments.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T | null) ?? fallback;
  } catch {
    return fallback;
  }
}

const methods: ReadonlySet<string> = new Set(['supplier', 'courier', 'pickup', 'batch', 'urgent']);

function isCartLine(value: unknown): value is CartLine {
  if (typeof value !== 'object' || value === null) return false;
  const line = value as Partial<CartLine>;
  return typeof line.id === 'string' &&
    typeof line.qty === 'number' && Number.isSafeInteger(line.qty) && line.qty > 0 &&
    typeof line.method === 'string' && methods.has(line.method) &&
    typeof line.area === 'string' && typeof line.locality === 'string' &&
    typeof line.postcode === 'string' &&
    (line.street === undefined || typeof line.street === 'string') &&
    (line.splitRound === undefined || typeof line.splitRound === 'string') &&
    (line.useVoucher === undefined || typeof line.useVoucher === 'boolean');
}

export function readCart(key: string): CartLine[] {
  const saved = readDocument<unknown>(key, []);
  return Array.isArray(saved) ? saved.filter(isCartLine) : [];
}

export function writeCart(key: string, lines: CartLine[]): void {
  try {
    if (lines.length) browserDocuments.setItem(key, JSON.stringify(lines));
    else browserDocuments.removeItem(key);
  } catch {
    // The current cart remains available in memory if browser storage is full or blocked.
  }
}
