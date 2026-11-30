import test from 'node:test';
import assert from 'node:assert/strict';
import { SWADISHTAM } from '../data/swadishtam';
import {
  addCartLine,
  changeCartItemQty,
  changeCartLineQty,
  filterMenuByQuery,
  formatDistance,
  formatMinutes,
  formatWhatsAppOrderMessage,
  getCartCount,
  getCartTotals,
  haversineKm,
  isShopOpen,
  normalizeSearch,
  removeCartLine,
  rupee,
  toMinutes,
  uniqueMenuItems,
  validateCheckoutForm,
} from './swadishtam';

const items = uniqueMenuItems(SWADISHTAM.menu);
const byId = Object.fromEntries(items.map((m) => [m.id, m]));

test('rupee formats Indian currency strings', () => {
  assert.equal(rupee(185), '₹185');
  assert.equal(rupee(20500), '₹20,500');
});

test('hours helpers check Mon-Sat and Sunday open/closed state accurately', () => {
  assert.equal(toMinutes('09:00'), 540);
  assert.equal(toMinutes('19:00'), 1140);
  assert.equal(formatMinutes(540), '9 AM');
  assert.equal(formatMinutes(1140), '7 PM');
  // Monday (day=1): 09:00 - 19:00
  assert.equal(isShopOpen(SWADISHTAM.hours, 540, 1), true);
  assert.equal(isShopOpen(SWADISHTAM.hours, 1139, 1), true);
  assert.equal(isShopOpen(SWADISHTAM.hours, 1140, 1), false);
  assert.equal(isShopOpen(SWADISHTAM.hours, 539, 1), false);
  // Sunday (day=0): 10:00 - 17:00
  assert.equal(isShopOpen(SWADISHTAM.hours, 599, 0), false);
  assert.equal(isShopOpen(SWADISHTAM.hours, 600, 0), true);
  assert.equal(isShopOpen(SWADISHTAM.hours, 1019, 0), true);
  assert.equal(isShopOpen(SWADISHTAM.hours, 1020, 0), false);
});

test('menu search normalizes diacritics and filters Manohar categories', () => {
  assert.equal(normalizeSearch('Café Mithai'), 'cafe mithai');
  const res = filterMenuByQuery(items, SWADISHTAM.categories, 'sagai');
  assert.equal(res.categoryCounts.sagai, 11);
  assert.equal(res.categoryCounts.prasadam, 0);
  assert.equal(res.totalMatches, 11);
});

test('cart line operations handle options, increments, decrements, and totals', () => {
  let lines = addCartLine([], 'wedding-special-bhaji-box', byId).lines;
  assert.equal(lines.length, 1);
  assert.equal(lines[0].opt, 'Standard Box');
  assert.equal(lines[0].qty, 1);

  lines = addCartLine(lines, 'wedding-special-bhaji-box', byId, 'Custom Name Print').lines;
  assert.equal(lines.length, 2);
  assert.equal(getCartCount(lines), 2);

  lines = changeCartItemQty(lines, 'wedding-special-bhaji-box', 1);
  assert.equal(getCartCount(lines), 3);

  lines = changeCartLineQty(lines, 'wedding-special-bhaji-box|Standard Box', -1);
  assert.equal(lines.length, 1);
  assert.equal(lines[0].k, 'wedding-special-bhaji-box|Custom Name Print');

  const totals = getCartTotals(lines, byId, null);
  assert.equal(totals.sub, 900);
  assert.equal(totals.feeKnown, false);
  assert.equal(totals.total, 900);

  lines = removeCartLine(lines, 'wedding-special-bhaji-box|Custom Name Print');
  assert.equal(lines.length, 0);
});

test('checkout validation catches invalid inputs and passes valid Delhi NCR details', () => {
  const bad = validateCheckoutForm({
    name: 'A',
    phone: '12345',
    house: '',
    area: 'ab',
    pin: '11000',
  });
  assert.equal(bad.firstError?.field, 'name');
  assert.ok(bad.errors.phone);
  assert.ok(bad.errors.pin);

  const good = validateCheckoutForm({
    name: 'Rohan Sharma',
    phone: '+91 91515 15928',
    house: 'D-14, Block KD',
    area: 'Ashok Vihar, Delhi',
    pin: '110052',
  });
  assert.equal(good.firstError, null);
  assert.deepEqual(good.errors, {});
});

test('WhatsApp order message includes items, total, and delivery details', () => {
  const lines = addCartLine([], 'special-prasadam-box', byId).lines;
  const msg = formatWhatsAppOrderMessage(
    lines,
    byId,
    {
      name: 'Asha Verma',
      phone: '9212265596',
      house: '1512 Ghanta Ghar Chowk',
      area: 'Sabzi Mandi Old, Delhi',
      landmark: 'Opposite Clock Tower',
      pin: '110007',
      note: 'Custom box print',
    },
    null
  );
  assert.match(msg, /Manohar Bikkaneri website/);
  assert.match(msg, /Special Prasadam Box × 1 @ ₹185 = ₹185/);
  assert.match(msg, /Subtotal: ₹185/);
  assert.match(msg, /Landmark: Opposite Clock Tower/);
  assert.match(msg, /Instructions: Custom box print/);
});

test('haversine distance and formatting behave accurately', () => {
  const zero = haversineKm(28.669863, 77.2041335, 28.669863, 77.2041335);
  assert.equal(zero, 0);
  assert.equal(formatDistance(0.342), '340 m');
  assert.equal(formatDistance(2.46), '2.5 km');
  assert.equal(formatDistance(14.2), '14 km');
});
