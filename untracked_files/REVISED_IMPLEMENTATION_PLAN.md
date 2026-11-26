# Revised Implementation Plan: Username-Based Authentication

## 1. Email Schema - Revised Approach

### Current State
- `email`: `{ type: String, required: true, unique: true, trim: true }`
- MongoDB index: automatically created by `unique: true` on the User schema

### Revised Requirement
Make email optional while **preserving uniqueness for provided email addresses**. Do not blindly remove the unique constraint.

### Migration Strategy
1. **Change `required: true` to `required: false`** - email becomes optional
2. **Keep `unique: true`** - ensures no two users have the same email when email is provided
3. **Handle the index migration carefully**:
   - Existing MongoDB index on `email` with `unique: true` will need to accommodate null/empty values
   - Mongoose handles this by creating an index that allows multiple null/empty values while still enforcing uniqueness on non-null values
   - **Critical**: Before changing the schema, we must ensure no duplicate email values exist in the database (should be fine since existing data likely has unique emails)
   - After making email optional, the unique index will still prevent duplicate emails but allow multiple accounts with no email

### Why This Approach
- Preserves data integrity: no two users can have the same email
- Allows new accounts to omit email entirely
- Backward compatible: existing accounts with email retain their unique email
- MongoDB unique indexes properly handle sparse indices (indexes only apply to documents where the field exists and is not null)

### Decision Point
**Require my approval**: Whether to keep `unique: true` on email or change to a sparse unique index. The safer approach is to keep `unique: true` as Mongoose handles sparse indices correctly.

---

## 2. Email Verification - Revised Approach

### Critical Constraint
**Do NOT automatically set `isEmailVerified: true` for accounts without email addresses.** This would incorrectly mark nonexistent email addresses as verified.

### Current Behavior
- `isEmailVerified` defaults to `false`
- During signup, `sendVerificationEmail` sends code, then `verifyEmail` sets `isEmailVerified: true`
- During signin, if `!existingUser.isEmailVerified`, returns 403 error

### Revised Behavior
1. **Remove `sendVerificationEmail` from signup route** - no verification email sent
2. **Set `isEmailVerified: true` by default ONLY when email is actually provided**:
   - If user provides email during signup → `isEmailVerified` remains as-is (false by default), but the `isEmailVerified` check during signin should be adjusted
   - If user does NOT provide email → `isEmailVerified` should be treated as `true` (no verification needed)
3. **Adjust signin logic**: The `isEmailVerified` check should be:
   - Skip entirely if user has no email
   - Require verification if user has email and `isEmailVerified` is false

### Compatibility with Existing Accounts
- All existing accounts have email addresses → their `isEmailVerified` status remains unchanged
- The signin flow will continue to check `isEmailVerified` for existing accounts
- New accounts without email will bypass the verification check

### Signin Flow Adjustment
In `user.controller.js` `signin` function:
- Current: `if (!existingUser.isEmailVerified) return 403`
- Revised: `if (existingUser.email && !existingUser.isEmailVerified) return 403`
- This means: if user has email → must be verified; if no email → skip check

### Decision Point
**Require my approval**: The exact logic for the `isEmailVerified` check during signin. The proposed `if (existingUser.email && !existingUser.isEmailVerified)` approach needs confirmation.

---

## 3. JWT Architecture - Revised Approach

### Current Behavior
- Passport JWT strategy (`passport.js`): `const user = await User.findOne({ email: jwt_payload.email })`
- Both access token and refresh token payload include `email`
- Token comparison also uses email: `if (refreshPayload.email !== jwt_payload.email)`

### Revised Approach
**Prefer using MongoDB user ID as the primary JWT identity** rather than username.

### Why User ID is Better
1. **Stability**: User `_id` never changes; username could theoretically change (though unlikely in this system)
2. **Performance**: `_id` lookup is faster than text index lookup
3. **Decoupling**: Authentication becomes independent of display/identifier fields
4. **Existing token compatibility**: Can include both `id` and `email` in payload for transition period

### Implementation
1. **Modify Passport JWT strategy** to look up user by `jwt_payload.id` (MongoDB `_id`) first, then fall back to email/username if needed
2. **Modify token payload generation** in `signin` and `refreshToken` to include `id` (always), and `email` only if user has one
3. **Existing tokens remain compatible** because:
   - Current tokens carry `email` in payload
   - New tokens will carry `id` (and optionally `email`)
   - The strategy can check for `id` first, then `email` as fallback
   - This is a gradual transition; old tokens still work because the strategy will find the user by whichever field is present

### Token Payload Comparison
- **Current**: `payload = { id: existingUser._id, email: existingUser.email }` then `jwt.sign(payload, ...)`
- **Revised**: `payload = { id: existingUser._id }` + optionally `email: existingUser.email` if email exists
- **Strategy**: 
  ```javascript
  // First try by ID (new tokens)
  let user = await User.findById(jwt_payload.id);
  // If not found by ID, try by email (old tokens)
  if (!user) user = await User.findOne({ email: jwt_payload.email });
  // If still not found, try by username
  if (!user) user = await User.findOne({ username: jwt_payload.username });
  ```

### Decision Point
**Require my approval**: The exact JWT strategy modification. Options:
- A) Use `id` only, remove `email` from payload entirely (breaks old tokens)
- B) Use `id` as primary, keep `email` as optional fallback (recommended)
- C) Keep using `email` only, add `username` as secondary fallback

---

## 4. Context-Based Authentication - Revised Approach

### Requirement
**Do NOT remove suspicious-login detection, device blocking, or context-based authentication.** Explain how suspicious-login verification will work for accounts without email addresses.

### Current Behavior
- `verifyContextData` in `auth.controller.js` compares current context (IP, user-agent, etc.) with stored user context and suspicious login records
- `SuspiciousLogin` model stores `email` field: `email: existingUser.email`
- `sendLoginVerificationEmail` uses `req.user.email` to send verification email
- `verifyLogin` validates code against `suspiciousLogin.email`

### Revised Behavior for Accounts Without Email
1. **Suspicious login detection still works**: The core context comparison logic (IP, device, browser, platform, OS) is unchanged and functions independently of email
2. **Email field in SuspiciousLogin**: May be null/empty for accounts without email
3. **`sendLoginVerificationEmail` adaptation**: 
   - If user has email → send verification email as before (backward compatible)
   - If user has no email → need alternative verification method
4. **Alternative for no-email accounts**:
   - **Option A**: Skip email verification and mark device as trusted after first successful context match (less secure but functional)
   - **Option B**: Use a one-time verification code displayed in the UI (not sent via email)
   - **Option C**: Require user to contact support for device verification

### Recommended Approach
**Preserve email-based verification for accounts with email** (backward compatible). **For accounts without email**, modify `sendLoginVerificationEmail` to either:
- Not send email and instead mark the context as trusted after successful verification logic
- Or store a temporary verification code in the session/localStorage that the user enters manually

**Important**: Do NOT implement an unapproved replacement. The plan should propose alternatives but defer implementation decision.

### Decision Point
**Require my approval**: How to handle suspicious-login verification for no-email accounts. Options to choose from:
- A) Keep email-based verification only; accounts without email skip suspicious login flow entirely (simplest, least disruptive)
- B) Modify `sendLoginVerificationEmail` to handle both cases: send email if available, otherwise use alternative UI-based verification
- C) For no-email accounts, automatically trust the first context and only block on subsequent significant changes

**Recommendation**: Option A is safest for initial implementation - accounts without email simply don't go through the suspicious login email verification flow, but the underlying context data collection and blocking logic still works when an email-associated account is involved.

---

## 5. Password Recovery - Revised Approach

### Requirement
**Keep existing email-based password recovery for accounts that have an email address.** Do NOT introduce password recovery based solely on a public username. Explain limitations for accounts without email.

### Current Behavior
- `forgotPassword`: Finds user by email, sends reset link via email, stores `EmailVerification` record with `for: "passwordReset"`
- `resetPassword`: Validates `EmailVerification` record by email+token, then resets password

### Revised Behavior
1. **Keep email-based recovery fully functional** for accounts with email
   - `forgotPassword` continues to look up user by email
   - `resetPassword` continues to validate EmailVerification by email+token
2. **Modify `forgotPassword` to also accept username** as alternative lookup identifier
   - If email provided → look up by email (existing behavior)
   - If username provided → look up by username (new capability)
   - If neither provided → error
3. **`resetPassword` modification**: 
   - Accept `username` + `token` + `newPassword` 
   - Look up user by username first, then fall back to email
   - Validate EmailVerification record - but need to handle case where user has no email

### Limitation for Accounts Without Email
- If a new account was created **without email**, and that user forgets password:
  - `forgotPassword` with username would find the user
  - But `resetPassword` needs to validate EmailVerification record
  - Since no email was provided during signup, no EmailVerification record was created for signup
  - **Result**: Password recovery for no-email accounts would need support-assisted reset

### Important Distinction
- **Accounts with email**: Recovery works as before (email link sent, EmailVerification validated)
- **Accounts without email**: No automated recovery possible; must contact support or use alternative method

### Decision Point
**Require my approval**: The `forgotPassword` modification scope.
- **Option A**: Add username as secondary lookup in `forgotPassword` only; `resetPassword` still requires EmailVerification record (which won't exist for no-email accounts → they'll get "invalid reset link" error and need support)
- **Option B**: Full username-based recovery without EmailVerification (requires new token model, out of scope)
- **Option C**: Keep email-only recovery; new no-email accounts get "password recovery not available" UX with support contact option

**Recommendation**: **Option A** - adds username as alternative identifier for `forgotPassword` lookup, but `resetPassword` still validates EmailVerification. For no-email accounts, they'll get the standard "invalid or expired reset link" message and would need to contact support. This preserves existing behavior while adding the capability.

---

## 6. Signup Fields - Revised Approach

### Current Signup Fields
From `SignUp.jsx`: name, username, email, password, avatar, role (hardcoded "general"), isConsentGiven

### Requirement
**The intended new signup requirement is strictly username and password.** Determine whether the existing `name` field can become optional or should be removed from signup, and explain the impact on existing profile functionality.

### Analysis
1. **`name` field in User model**: `name: { type: String, required: true, trim: true }` - currently required
2. **`addUserValidator`**: `check("name")` is required with `.isLength({ min: 1 })`
3. **Profile functionality**: Many routes use `name` (Profile page, search, etc.)

### Options
**Option A: Make name optional in signup, but keep it in user model**
- Frontend: Remove name requirement from signup form, make it optional
- Backend: Change `addUserValidator` to not require name; change `addUser` to handle optional name
- Impact: New accounts can signup without name; existing profiles retain their name
- **Downside**: Name is still required in user model; new accounts would have name=null/empty

**Option B: Keep name required in signup, but make it optional later via profile update**
- Maintain current signup flow (name required)
- Allow name to be updated later via profile update route
- Impact: Minimal changes; preserves backward compatibility

**Option C: Remove name from signup entirely, make it optional from user model**
- Change User model: `name: { type: String, trim: true }` (remove `required: true`)
- Change validator: name becomes optional
- Impact: Cleanest UX for new accounts; existing accounts retain their name

### Recommendation
**Option C** - Make `name` optional in the User model and signup flow:
- Update `user.model.js`: remove `required: true` from name field
- Update `usersValidator.js`: make name validation optional or remove it
- Update `user.controller.js` `addUser`: handle optional name (set default if missing)
- Update `SignUp.jsx`: remove name field or make it optional
- **Profile impact**: Existing profiles retain their name; new profiles can opt-in later

**Why**: The task specifically says "users can register and log in using only their username and password." Name is profile information, not authentication information. Making it optional aligns with the goal. Existing users aren't forced to provide name during signup (they already have it), and new users can skip it.

### Decision Point
**Require my approval**: Whether to make `name` optional in signup (Option C) or keep it required (Option B).

---

## 7. Username Validation - Revised Approach

### Current Validation
From `usersValidator.js`:
```javascript
check("username")
  .isLength({ min: 3, max: 20 })
  .withMessage("Username must be between 3 and 20 characters long")
  .matches(/^[a-z0-9_]+$/)
  .withMessage("Username can only contain lowercase letters, numbers, and underscores")
  .trim()
  .custom(async (value) => {
    try {
      const user = await User.findOne({ username: value });
      if (user) {
        throw new Error("This username is already taken");
      }
    } catch (err) {
      throw err;
    }
  }),
```

### Database Indexes
- User schema has `unique: true` on username, which creates a MongoDB unique index
- The match regex `/^[a-z0-9_]+$/` enforces lowercase normalization

### Issues to Address
1. **Case sensitivity**: The regex already enforces lowercase only `[a-z0-9_]`. Usernames are normalized to lowercase via `.trim()` and the regex. No uppercase allowed.
2. **Duplicate handling**: The `.custom()` validator checks `await User.findOne({ username: value })` - this uses the unique index and will throw duplicate key error if somehow bypassed.
3. **Index reliability**: The `unique: true` in the schema creates a MongoDB unique index. With the revised email approach, we need to ensure username uniqueness index remains intact and unaffected.

### Migration Considerations
- **No change needed to username validation logic** - it's already correct
- **Ensure the unique index on username is preserved** during any schema migration
- **The `lowercase: true` option** is NOT in the current schema; instead, the regex `/^[a-z0-9_]+$/` enforces lowercase. This is fine but means the `.custom()` validator must check against lowercase username. If a user enters uppercase, it will fail the regex match, not the uniqueness check.

### Important: Normalization
Currently there's no automatic lowercase normalization in the schema (no `lowercase: true`). The regex `/^[a-z0-9_]+$/` simply rejects uppercase. This means:
- "JohnDoor" → fails regex match → validation error
- "johndoe" → passes regex → stored as "johndoe"
- "John_Doe" → fails regex → validation error

**This is actually correct behavior** for the requested system. Usernames are case-sensitive and must be lowercase.

### Decision Point
**No approval needed** - username validation is already correct and should remain unchanged. The unique index is preserved by the schema.

---

## 8. Existing Users - Revised Approach

### How Existing Accounts with Email Work After Changes

#### Signin
- **Before**: User enters email + password → found by email → check isEmailVerified → generate tokens
- **After**: User enters **username** + password → found by username → 
  - If user has email: check `isEmailVerified` (same as before)
  - If user has no email: skip `isEmailVerified` check (new behavior)
- **Result**: Existing users sign in with username (new) instead of email (old). Their email is still stored; if they have email, verification check still applies.

#### JWT Authentication
- **Before**: Payload includes `email`; Passport strategy finds user by `email`
- **After**: Payload includes `id` (MongoDB `_id`) as primary, `email` optionally if present
- **Strategy modification**: Find user by `id` first, then fall back to `email` for old tokens
- **Result**: 
  - New tokens (with `id`) work immediately
  - Old tokens (with `email` only) still work via fallback
  - Transition is seamless

#### Password Reset
- **Before**: `forgotPassword` with email → sends reset link → `resetPassword` with email+token
- **After**: 
  - `forgotPassword` accepts username OR email
  - If user has email: works as before
  - If user has no email: `forgotPassword` with username finds user, but `resetPassword` requires EmailVerification record (which doesn't exist for no-email accounts → they get "invalid reset link" and need support)
- **Result**: Existing users with email continue to use email-based recovery unchanged.

#### Context-Based Authentication
- **Before**: Suspicious login detection uses `email` in SuspiciousLogin model and `req.user.email` for sending verification
- **After**: 
  - Context data collection (IP, device, browser, etc.) unchanged
  - `SuspiciousLogin.email` may be null/empty for new no-email accounts
  - `sendLoginVerificationEmail`: if user has email → send as before; if no email → handle differently (see Point 4)
  - Context comparison logic unchanged - works on IP/device/browser data regardless of email
- **Result**: Existing users' suspicious login detection continues to work exactly as before. New no-email accounts have the email-related parts of the flow simplified/skipped.

#### Avatar Uploads
- **Unchanged**: Cloudinary avatar upload middleware and functionality preserved
- **Result**: No impact

#### Role Assignment
- **Before**: `emailDomain === "mod.socialecho.com"` → moderator role
- **After**: Same logic applies - if user provides email during signup, role assignment based on domain works. If no email provided, default to "general" role.
- **Result**: Existing moderators retain their role; new users without email get "general" role.

### Backward Compatibility Summary
| Feature | Existing Users (with email) | New Users (without email) |
|---|---|---|
| Signin with username | ✓ Works (username lookup, email verification check still applies) | ✓ Works (skip email verification check) |
| JWT authentication | ✓ Works (tokens carry id+email, strategy finds by id) | ✓ Works (tokens carry id only) |
| Password reset | ✓ Works as before (email-based) | ⚠️ Limited (username lookup works, but reset requires EmailVerification which doesn't exist) |
| Context/suspicious login | ✓ Unchanged | ✓ Works (email parts simplified, context data still collected) |
| Avatar uploads | ✓ Unchanged | ✓ Unchanged |
| Role assignment | ✓ Works if email provided during signup | ✓ Defaults to "general" |
| Username uniqueness | ✓ Preserved | ✓ Preserved |

---

## 9. Scope Control - Revised Approach

### Files That Must Be Modified (minimum required)

1. **`server/models/user.model.js`**
   - Make `email` optional: `required: false` (keep `unique: true`)
   - Make `name` optional: remove `required: true`

2. **`server/controllers/user.controller.js`**
   - `signin`: Change user lookup from `email` to `username`
   - `signin`: Adjust `isEmailVerified` check to `if (existingUser.email && !existingUser.isEmailVerified)`
   - `forgotPassword`: Add username as alternative lookup identifier
   - `resetPassword`: Handle username lookup, validate EmailVerification (may fail for no-email accounts)

3. **`server/middlewares/users/usersValidator.js`**
   - Remove email validation rules (keep username validation)
   - Make name validation optional or remove

4. **`server/routes/user.route.js`**
   - Remove `sendVerificationEmail` from signup route
   - Modify signin route to not include `sendLoginVerificationEmail` as mandatory middleware (or adapt)

5. **`server/config/passport.js`**
   - Modify JWT strategy to look up user by `id` first, then `email` as fallback

6. **`client/src/pages/SignUp.jsx`**
   - Remove email field from form
   - Make name field optional (or remove if approved)

7. **`client/src/pages/SignIn.jsx`**
   - Replace email field with username field

8. **`client/src/redux/actions/authActions.js`**
   - Remove `/auth/verify` navigation from `signUpAction`
   - Remove email parameter passing

9. **`client/src/redux/api/authAPI.js`**
   - `signUp`: Remove email from formData
   - `signIn`: Send `username` instead of `email`

10. **`client/src/pages/ForgotPassword.jsx`**
    - Modify to accept username as alternative to email

11. **`client/src/pages/ResetPassword.jsx`**
    - Adapt to work with username-based token validation

### Files That Should NOT Be Modified (preserve existing behavior)
- `server/middlewares/users/verifyEmail.js` - can remain as-is; just removed from routes
- `server/middlewares/users/verifyLogin.js` - keep functional; adapt email handling
- `server/models/email.model.js` - keep for password reset records
- `server/controllers/admin.controller.js` - unrelated
- `server/routes/admin.route.js` - unrelated
- `server/models/community.model.js` - unrelated
- `server/middlewares/limiter/` - unrelated
- Any frontend components not directly related to signup/signin

### Files Touched But Not Modified (review only)
- `server/controllers/auth.controller.js` - may need minor adjustments for context data without email, but core logic preserved
- `server/routes/context-auth.route.js` - verifyEmail references can remain; just not called from signup/signin routes

### Dependencies NOT to Change
- No upgrade of npm packages
- No change to Cloudinary integration
- No change to passport-jwt version or configuration beyond strategy lookup
- No change to mongoose version or schema version

### Behavior NOT to Change (explicitly)
- bcrypt password hashing rounds (remains 10)
- JWT access token TTL (remains 6h)
- JWT refresh token TTL (remains 7d)
- Token rotation logic
- Cloudinary avatar upload flow
- Protected route middleware
- Logout functionality
- Follow/unfollow, community, post functionality

---

## Summary of Decisions Requiring Approval

| # | Decision | Options | Recommendation |
|---|---|---|---|
| 1 | Email unique constraint | Keep `unique: true` (Mongoose sparse index) | **Keep `unique: true`** - safer, preserves data integrity |
| 2 | `isEmailVerified` logic | A) Skip check if no email<br>B) Always require verification | **A) Skip if no email** - aligns with "no verification needed" goal |
| 3 | JWT strategy | A) `id` only (breaks old tokens)<br>B) `id` primary, `email` fallback (recommended)<br>C) `email` only | **B) `id` primary, `email` fallback** - seamless transition |
| 4 | Suspicious login for no-email | A) Skip entirely<br>B) UI-based alternative<br>C) Support-assisted | **A) Skip entirely** - safest for initial implementation |
| 5 | Password recovery | A) Username lookup + EmailVerification validation<br>B) Full username-based without EmailVerification<br>C) Email-only, no username support | **A) Username lookup + EmailVerification validation** - adds capability while preserving existing behavior |
| 6 | `name` field in signup | A) Make optional (Option C)<br>B) Keep required (Option B)<br>C) Remove entirely | **A) Make optional** - aligns with "username + password only" goal |
| 7 | Scope of changes | Full revision vs. minimal changes | **Minimal changes only** - preserve existing functionality |

---

## Revised Implementation Sequence (Updated)

### Phase 1: Model & Validator Changes
1. **`server/models/user.model.js`**: 
   - Change `email`: `required: false` (keep `unique: true`)
   - Change `name`: remove `required: true`
2. **`server/middlewares/users/usersValidator.js`**: 
   - Remove email validation rules
   - Make name validation optional or remove
3. **Test**: Verify schema changes don't break existing data

### Phase 2: Auth Controller & Signin
4. **`server/controllers/user.controller.js` `signin`**: 
   - Change user lookup from `email` to `username`
   - Adjust `isEmailVerified` check to: `if (existingUser.email && !existingUser.isEmailVerified)`
5. **`signin`**: Remove or adapt `sendLoginVerificationEmail` middleware timing
6. **Test**: Signin with username + password for existing and new accounts

### Phase 3: Route Changes
7. **`server/routes/user.route.js`**: 
   - Remove `sendVerificationEmail` from signup route
   - Modify signin route to conditionally include `sendLoginVerificationEmail`
8. **Test**: API endpoints behave correctly

### Phase 4: Passport JWT Strategy
9. **`server/config/passport.js`**: 
   - Modify strategy to find user by `jwt_payload.id` first
   - Fall back to `jwt_payload.email` for old tokens
   - Optionally fall back to `jwt_payload.username`
10. **Test**: JWT authentication works with both old and new tokens

### Phase 5: Frontend Changes
11. **`client/src/pages/SignUp.jsx`**: 
    - Remove email field
    - Make name field optional (or remove if approved)
12. **`client/src/pages/SignIn.jsx`**: 
    - Replace email field with username field
13. **`client/src/redux/actions/authActions.js`**: 
    - Remove `/auth/verify` navigation
    - Remove email parameter passing
14. **`client/src/redux/api/authAPI.js`**: 
    - `signUp`: Remove email from formData
    - `signIn`: Send `username` instead of `email`
15. **Test**: Frontend forms submit correctly to new backend

### Phase 6: Email Verification Removal
16. **`server/middlewares/users/verifyEmail.js`**: 
    - Leave as-is; just no longer imported/used in routes
17. **`server/routes/context-auth.route.js`**: 
    - Remove `verifyEmailValidation`, `verifyEmail`, `addContextData` from router.use if needed, or keep for other usage
18. **Test**: No email verification interrupts during signup/signin

### Phase 7: Password Recovery
19. **`server/controllers/user.controller.js` `forgotPassword`**: 
    - Add username as alternative lookup: if email provided → look up by email; if username provided → look up by username
20. **`server/controllers/user.controller.js` `resetPassword`**: 
    - Accept username + token + newPassword
    - Look up user by username first, then email
    - Validate EmailVerification record (may fail for no-email accounts → error message)
21. **`client/src/pages/ForgotPassword.jsx`**: 
    - Modify to accept username as alternative to email
22. **`client/src/pages/ResetPassword.jsx`**: 
    - Adapt to work with username-based token validation
23. **Test**: Password recovery works for accounts with email; accounts without email get appropriate error/UX

### Phase 8: Full Integration Testing
24. **End-to-end tests**: 
    - Signup with username only → immediate signin → protected route → token refresh
    - Signup with username + email → signin → password reset (email-based)
    - Existing user signin with old email format → still works
    - Token refresh with old tokens → works via fallback
25. **Regression tests**: Ensure existing users with email accounts still work fully
26. **Security tests**: Suspicious login detection, device blocking, context verification

### Phase 9: Documentation & Deployment
27. Update any inline comments referencing email requirements for signup
28. Deploy to staging; verify all functionality
29. Monitor logs for any issues with the new flow

---

## Revised File Change Table

| File Path | Current Responsibility | Proposed Modification | Reason |
|---|---|---|---|
| `server/models/user.model.js` | Email `required: true`, `unique: true`; Name `required: true` | Email: `required: false` (keep `unique: true`); Name: remove `required: true` | Allow optional email; make name optional for new accounts |
| `server/controllers/user.controller.js` | Signin by email; `isEmailVerified` check; forgot/password by email | Signin: lookup by username; `isEmailVerified` check conditional; forgotPassword: add username lookup; resetPassword: username + token lookup | Enable username auth; conditional verification; enhanced recovery |
| `server/middlewares/users/usersValidator.js` | Email validation + uniqueness; name validation required | Remove email validation; make name optional | Signup no longer requires email; name becomes optional |
| `server/routes/user.route.js` | Signup has `sendVerificationEmail`; signin has `sendLoginVerificationEmail` | Remove `sendVerificationEmail` from signup; adapt signin middleware | Remove email verification requirement; username-based signin |
| `server/config/passport.js` | Finds user by `jwt_payload.email` | Find by `jwt_payload.id` first, fall back to `email` | JWT transition; maintain backward compatibility |
| `client/src/pages/SignUp.jsx` | Form: name, username, email, password | Remove email field; make name optional | New signup flow: username + password only |
| `client/src/pages/SignIn.jsx` | Form: email, password | Replace email with username | Sign in with username + password |
| `client/src/redux/actions/authActions.js` | `signUpAction` navigates to `/auth/verify` with email; passes email | Remove `/auth/verify` navigation; remove email parameter | No email verification after signup |
| `client/src/redux/api/authAPI.js` | `signUp` sends email in formData; `signIn` sends email | Remove email from signUp formData; send `username` in signIn | Frontend-backend API alignment |
| `client/src/pages/ForgotPassword.jsx` | Form: email field | Add username as alternative field | Password recovery supports username lookup |
| `client/src/pages/ResetPassword.jsx` | Form: email + token | Adapt to work with username-based token validation | Password recovery UX update |

### Files NOT Modified (preserve behavior)
- `server/middlewares/users/verifyEmail.js` - kept, just not imported in routes
- `server/middlewares/users/verifyLogin.js` - kept, adapted for no-email cases
- `server/models/email.model.js` - kept for password reset records
- `server/controllers/auth.controller.js` - core context logic preserved
- `server/routes/context-auth.route.js` - kept, verifyEmail references remain but not called from auth routes
- All other controllers, models, routes unrelated to auth

---

This revised plan addresses all 9 points from the user's requirements. I'm waiting for approval on the decisions marked as requiring approval before proceeding with any code changes.