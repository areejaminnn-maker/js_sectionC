// ============================================================
// C1: E-Commerce Shopping Cart System — Bug Hunt & Fix
// ============================================================

console.log("===== TASK 1 & 2: Original code analysis =====");

// --- ORIGINAL (buggy) code, with bug explanations as comments ---

// BUG (line below): 'cartB = cartA' does NOT create a copy. Both variables
// now point to the EXACT SAME object in memory. Any change made through
// cartB also appears through cartA -- this is the "two tabs show the same
// changes" bug the customer is reporting.
var cartA = { owner: 'Asad', items: [{ name: 'Laptop', price: 150000 }], total: 150000 };
var cartB = cartA; // 'copy' for Tab 2 -- BUG: this is a REFERENCE, not a copy!

// Tab 2 user adds an item
cartB.items.push({ name: 'Mouse', price: 2500 }); // mutates the SHARED array
cartB.total = cartB.total + 2500;                  // mutates the SHARED object

console.log('Tab 1 cart items:', cartA.items.length);
// Output: 2
// EXPLANATION: cartA.items and cartB.items are literally the same array.
// Pushing into cartB.items also changes what cartA.items sees.

console.log('Tab 1 total:', cartA.total);
// Output: 152500
// EXPLANATION: same reason -- cartA and cartB are the same object,
// so cartB.total = ... directly changed cartA.total too.

// A function to apply a promo code
function applyPromo(cart, discount) {
  // BUG: this MUTATES the 'cart' object passed in. Since objects are
  // passed by reference, this also changes the caller's 'originalCart'.
  cart.total = cart.total - discount;
  cart.promoApplied = true;
  return cart;
}

const originalCart = { owner: 'Sara', items: ['Book'], total: 500 };
const discountedCart = applyPromo(originalCart, 50);

console.log('Original total:', originalCart.total);
// Output: 450
// EXPLANATION: applyPromo mutated 'cart.total' directly, and 'cart' is the
// SAME object as 'originalCart' -- so the "original" was changed even
// though the caller probably expected a separate "discounted" version.


console.log("\n===== TASK 3: FIXED VERSION =====");

// FIX 1: cartB must be an INDEPENDENT DEEP COPY of cartA.
// We use structuredClone() because cartA has a nested array of objects --
// a shallow copy ({...cartA}) would still share the 'items' array.
const cartAFixed = { owner: 'Asad', items: [{ name: 'Laptop', price: 150000 }], total: 150000 };
const cartBFixed = structuredClone(cartAFixed); // TRUE deep copy

// Tab 2 user adds an item -- only affects cartBFixed now
cartBFixed.items.push({ name: 'Mouse', price: 2500 });
cartBFixed.total = cartBFixed.total + 2500;

console.log('Tab 1 (cartAFixed) items:', cartAFixed.items.length); // 1 -- correct!
console.log('Tab 1 (cartAFixed) total:', cartAFixed.total);         // 150000 -- correct!
console.log('Tab 2 (cartBFixed) items:', cartBFixed.items.length);  // 2
console.log('Tab 2 (cartBFixed) total:', cartBFixed.total);         // 152500

// FIX 2: applyPromo must NOT mutate the original -- return a NEW cart object.
function applyPromoFixed(cart, discount) {
  return {
    ...cart,                          // copy top-level properties
    total: cart.total - discount,     // new computed total
    promoApplied: true,
  };
}

const originalCartFixed = { owner: 'Sara', items: ['Book'], total: 500 };
const discountedCartFixed = applyPromoFixed(originalCartFixed, 50);

console.log('\noriginalCartFixed.total (unchanged):', originalCartFixed.total); // 500
console.log('discountedCartFixed.total (new):', discountedCartFixed.total);     // 450
console.log('discountedCartFixed.promoApplied:', discountedCartFixed.promoApplied); // true


console.log("\n===== TASK 4: addItem(cart, item) =====");

// Pure function: returns a NEW cart with the item added and total updated.
// Does not mutate the input cart or its nested items array.
function addItem(cart, item) {
  return {
    ...cart,
    items: [...cart.items, item],         // new array, original items untouched
    total: cart.total + item.price,
  };
}

const cartBeforeAddItem = { owner: 'Asad', items: [{ name: 'Laptop', price: 150000 }], total: 150000 };
console.log('Before addItem:', JSON.stringify(cartBeforeAddItem));

const cartAfterAddItem = addItem(cartBeforeAddItem, { name: 'Keyboard', price: 3500 });
console.log('After addItem (new cart):', JSON.stringify(cartAfterAddItem));
console.log('Original cart still:', JSON.stringify(cartBeforeAddItem));
// Proves cartBeforeAddItem.items.length is still 1 and total is still 150000 --
// the original was never touched, only a new cart object was returned.
