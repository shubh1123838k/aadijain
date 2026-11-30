import { SWADISHTAM, type MenuCategory, type MenuItem } from '../data/swadishtam';

export interface CartLine {
  k: string;
  id: string;
  opt: string;
  qty: number;
}

export interface CartTotals {
  sub: number;
  fee: number | null;
  feeKnown: boolean;
  total: number;
}

export interface CheckoutFormFields {
  name: string;
  phone: string;
  house: string;
  area: string;
  landmark?: string;
  pin: string;
  note?: string;
}

export type CheckoutFieldKey = 'name' | 'phone' | 'house' | 'area' | 'pin';

export interface ValidationResult {
  errors: Partial<Record<CheckoutFieldKey, string>>;
  firstError: { field: CheckoutFieldKey; msg: string } | null;
}

export const rupee = (n: number): string => '₹' + Number(n).toLocaleString('en-IN');

export const normalizeSearch = (t: string): string =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export const whatsappUrl = (text: string, phone = SWADISHTAM.contact.whatsapp): string =>
  `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;

export const mapsDirectionsUrl = (query = SWADISHTAM.location.mapsQuery): string =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;

export const toMinutes = (timeStr: string): number => {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};

export const formatMinutes = (min: number): string => {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h >= 12 ? 'PM' : 'AM'}`;
};

export const getHoursForDay = (
  hours: { open: string; close: string; sundayOpen?: string; sundayClose?: string },
  day: number
): { open: string; close: string } => {
  if (day === 0 && hours.sundayOpen && hours.sundayClose) {
    return { open: hours.sundayOpen, close: hours.sundayClose };
  }
  return { open: hours.open, close: hours.close };
};

export const isShopOpen = (
  hours: {
    open: string;
    close: string;
    sundayOpen?: string;
    sundayClose?: string;
    days: number[];
  },
  min: number,
  day: number
): boolean => {
  const { open, close } = getHoursForDay(hours, day);
  const o = toMinutes(open);
  const c = toMinutes(close);
  return hours.days.includes(day) && min >= o && min < c;
};

export function getNowIST(now = new Date()): { min: number; day: number; clockText: string } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hour12: false,
  }).formatToParts(now);
  const get = (t: string) => parts.find((x) => x.type === t)?.value || '00';
  const dayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const clockText = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
    .format(now)
    .toUpperCase();

  return {
    min: (Number(get('hour')) % 24) * 60 + Number(get('minute')),
    day: dayMap[get('weekday')] ?? 0,
    clockText,
  };
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const r = Math.PI / 180;
  const dx = (lat2 - lat1) * r;
  const dy = (lng2 - lng1) * r;
  const h =
    Math.sin(dx / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dy / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatDistance(km: number): string {
  return km < 1
    ? `${Math.round((km * 1000) / 10) * 10} m`
    : `${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
}

export const uniqueMenuItems = (menu: MenuItem[]): MenuItem[] =>
  menu.filter((m, idx, arr) => arr.findIndex((x) => x.name === m.name) === idx);

export function filterMenuByQuery(
  items: MenuItem[],
  categories: MenuCategory[],
  query: string
): {
  matchedIds: Set<string>;
  categoryCounts: Record<string, number>;
  totalMatches: number;
} {
  const q = normalizeSearch(query.trim());
  const catLabelById = Object.fromEntries(categories.map((c) => [c.id, c.label]));
  const matchedIds = new Set<string>();
  const categoryCounts: Record<string, number> = {};
  for (const c of categories) categoryCounts[c.id] = 0;

  for (const item of items) {
    const haystack = normalizeSearch(
      `${item.name} ${item.desc || ''} ${catLabelById[item.cat] || ''}`
    );
    const hit = !q || haystack.includes(q);
    if (hit) {
      matchedIds.add(item.id);
      categoryCounts[item.cat] = (categoryCounts[item.cat] || 0) + 1;
    }
  }

  return {
    matchedIds,
    categoryCounts,
    totalMatches: matchedIds.size,
  };
}

export const cartKey = (id: string, opt?: string): string => (opt ? `${id}|${opt}` : id);

export function addCartLine(
  lines: CartLine[],
  id: string,
  byId: Record<string, MenuItem>,
  opt?: string
): { lines: CartLine[]; addedNew: boolean; resolvedOpt: string } {
  const item = byId[id];
  if (!item) return { lines, addedNew: false, resolvedOpt: '' };
  const resolvedOpt = item.options && !opt ? item.options.choices[0] : opt || '';
  const k = cartKey(id, resolvedOpt);
  const existing = lines.find((l) => l.k === k);
  if (existing) {
    return {
      lines: lines.map((l) => (l.k === k ? { ...l, qty: l.qty + 1 } : l)),
      addedNew: false,
      resolvedOpt,
    };
  }
  return {
    lines: [...lines, { k, id, opt: resolvedOpt, qty: 1 }],
    addedNew: true,
    resolvedOpt,
  };
}

export function changeCartLineQty(lines: CartLine[], k: string, delta: number): CartLine[] {
  return lines
    .map((l) => (l.k === k ? { ...l, qty: l.qty + delta } : l))
    .filter((l) => l.qty > 0);
}

export function changeCartItemQty(lines: CartLine[], id: string, delta: number): CartLine[] {
  const target = [...lines].reverse().find((l) => l.id === id);
  if (!target) return lines;
  return changeCartLineQty(lines, target.k, delta);
}

export function removeCartLine(lines: CartLine[], k: string): CartLine[] {
  return lines.filter((l) => l.k !== k);
}

export function getCartCount(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.qty, 0);
}

export function getItemQty(lines: CartLine[], id: string): number {
  return lines.filter((l) => l.id === id).reduce((sum, l) => sum + l.qty, 0);
}

export function getCartTotals(
  lines: CartLine[],
  byId: Record<string, MenuItem>,
  fee: number | null = SWADISHTAM.delivery.fee
): CartTotals {
  const sub = lines.reduce((sum, l) => sum + (byId[l.id]?.price || 0) * l.qty, 0);
  const feeKnown = typeof fee === 'number';
  return {
    sub,
    fee,
    feeKnown,
    total: feeKnown ? sub + fee : sub,
  };
}

export function formatWhatsAppOrderMessage(
  lines: CartLine[],
  byId: Record<string, MenuItem>,
  fields: CheckoutFormFields,
  fee: number | null = SWADISHTAM.delivery.fee
): string {
  const totals = getCartTotals(lines, byId, fee);
  const g = (v?: string) => (v || '').trim();
  const itemLines = lines.map((l, idx) => {
    const it = byId[l.id];
    return `${idx + 1}. ${it.name}${l.opt ? ` (${l.opt})` : ''} × ${l.qty} @ ${rupee(
      it.price
    )} = ${rupee(it.price * l.qty)}`;
  });

  const parts = [
    '🛵 *New delivery order request: Manohar Bikkaneri website*',
    '',
    '*Order*',
    ...itemLines,
    '',
    `Subtotal: ${rupee(totals.sub)}`,
    totals.feeKnown ? `Delivery charge: ${rupee(totals.fee!)}` : 'Delivery charge: please confirm',
    totals.feeKnown
      ? `*Total: ${rupee(totals.total)}*`
      : `*Total: ${rupee(totals.sub)} + delivery (if any)*`,
    '',
    '*Deliver to*',
    g(fields.name),
    `📞 ${g(fields.phone)}`,
    g(fields.house),
    g(fields.area),
    g(fields.landmark) ? `Landmark: ${g(fields.landmark)}` : '',
    `PIN: ${g(fields.pin)}`,
    g(fields.note) ? `\nInstructions: ${g(fields.note)}` : '',
    '',
    'Please confirm availability, delivery charge and time. 🙏',
  ];

  return parts.filter((x, idx, arr) => !(x === '' && arr[idx - 1] === '')).join('\n');
}

const VALIDATION_RULES: Record<CheckoutFieldKey, (v: string) => true | string> = {
  name: (v) => v.length >= 2 || 'Please enter your name.',
  phone: (v) =>
    /^(\+?91[\s-]?)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '')) ||
    'Enter a valid 10-digit Indian mobile number.',
  house: (v) => v.length >= 2 || 'Add your house or flat number.',
  area: (v) => v.length >= 3 || 'Add your area or locality.',
  pin: (v) => /^\d{6}$/.test(v) || 'PIN code should be 6 digits.',
};

export function validateCheckoutForm(fields: CheckoutFormFields): ValidationResult {
  const errors: Partial<Record<CheckoutFieldKey, string>> = {};
  let firstError: { field: CheckoutFieldKey; msg: string } | null = null;

  (Object.keys(VALIDATION_RULES) as CheckoutFieldKey[]).forEach((key) => {
    const val = (fields[key] || '').trim();
    const res = VALIDATION_RULES[key](val);
    if (res !== true) {
      errors[key] = res;
      if (!firstError) firstError = { field: key, msg: res };
    }
  });

  return { errors, firstError };
}
