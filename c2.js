// ============================================================
// C2: User Registration Validation Engine
// ============================================================
//
// APPROACH:
// - We collect errors into an array as we check each field (guard-clause
//   style checks, but instead of returning immediately on the first error,
//   we gather ALL errors so the user sees every problem at once -- this is
//   more user-friendly for a real registration form).
// - We use typeof to check types, Number() + isNaN() to coerce/validate age,
//   and the nullish coalescing operator (??) to apply the default role.
// - The function is PURE: we never modify 'data'. We build a brand-new
//   'cleaned' object for the result.

function validateUser(data) {
  const errors = [];

  // ---- name ----
  // Must be a non-empty string. typeof check first (handles non-strings),
  // then trim() + length check handles '' and whitespace-only strings.
  const name = data.name;
  if (typeof name !== 'string' || name.trim() === '') {
    errors.push('Name cannot be empty');
  }

  // ---- email ----
  // Must be a string containing both '@' and '.'
  const email = data.email;
  if (typeof email !== 'string' || !email.includes('@') || !email.includes('.')) {
    errors.push('Invalid email format');
  }

  // ---- age ----
  // age may arrive as a string ('25') -- coerce with Number().
  // If Number() produces NaN, the value wasn't a valid number at all.
  const ageNum = Number(data.age);
  if (data.age === undefined || data.age === null || isNaN(ageNum)) {
    errors.push('Age must be a valid number');
  } else if (ageNum < 13 || ageNum > 120) {
    errors.push('Age must be between 13 and 120');
  }

  // ---- password ----
  const password = data.password;
  if (typeof password !== 'string' || password.length < 8) {
    errors.push('Password must be at least 8 characters');
  }

  // ---- role ----
  // Use ?? to default to 'user' if role is null/undefined.
  // Then validate it's one of the allowed values.
  const role = data.role ?? 'user';
  const allowedRoles = ['admin', 'editor', 'user'];
  if (!allowedRoles.includes(role)) {
    errors.push('Role must be admin, editor, or user');
  }

  // ---- final result ----
  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    user: {
      name: name,
      email: email,
      age: ageNum,       // store the COERCED number, not the raw string
      password: password,
      role: role,
    },
  };
}

// ---------- TEST CALLS ----------

console.log("Test 1:");
console.log(validateUser({ name: 'Ali', email: 'ali@test.com', age: '25', password: 'pass1234' }));
// Expected: valid: true, age coerced from '25' (string) to 25 (number),
// role defaults to 'user'

console.log("\nTest 2:");
console.log(validateUser({ name: '', email: 'notanemail', age: 10, password: 'abc' }));
// Expected: valid: false, errors:
//  - 'Name cannot be empty'        (empty string)
//  - 'Invalid email format'        (no '@' / '.' -- actually has neither)
//  - 'Age must be between 13 and 120' (10 is below 13)
//  - 'Password must be at least 8 characters' ('abc' is only 3 chars)

console.log("\nTest 3:");
console.log(validateUser({ name: 'Sara', email: 'sara@x.io', age: 30, password: 'secure99', role: 'admin' }));
// Expected: valid: true, role: 'admin' (explicitly provided and allowed)

console.log("\nTest 4:");
console.log(validateUser({ name: 'X', email: 'x@x.com', age: '17abc', password: 'hello123' }));
// Expected: valid: false, errors: ['Age must be a valid number']
// EXPLANATION: Number('17abc') === NaN, because the ENTIRE string must be
// numeric for Number() to succeed (unlike parseInt, which would stop at '17').
// All other fields are valid, so this is the ONLY error.

// ---------- PROOF OF PURITY: original 'data' object is never mutated ----------
console.log("\n===== Purity check =====");
const inputData = { name: 'Test', email: 'test@test.com', age: '20', password: 'longpass1' };
const before = JSON.stringify(inputData);
validateUser(inputData);
const after = JSON.stringify(inputData);
console.log('Unchanged?', before === after); // true
