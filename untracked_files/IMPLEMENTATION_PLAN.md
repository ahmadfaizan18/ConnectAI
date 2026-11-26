# Implementation Plan: Username-Based Authentication

## 1. Current Architecture

### Signup Flow
1. **Frontend** (`SignUp.jsx`): User submits form with `name`, `username`, `email`, `password`, and optional avatar.
2. **API** (`authAPI.js`): POST `/users/signup` with multipart/form-data.
3. **Backend Routes** (`user.route.js`): 
   - `addUserValidator` validates email format, username uniqueness, password length (min 6).
   - `addUser` controller creates a new User document with all fields including email.
   - `sendVerificationEmail` middleware sends a verification email to the provided email address.
4. **Backend Response**: After signup, `signUpAction` navigates to `/auth/verify` (if consent given) or `/signin`.

### Signin Flow
1. **Frontend** (`SignIn.jsx`): User submits form with `email` and `password`.
2. **API** (`authAPI.js`): POST `/users/signin` with JSON.
3. **Backend Routes** (`user.route.js`):
   - `signin` controller in `user.controller.js`:
     - Finds user by `email` from request body.
     - Compares password using bcrypt.
     - Checks `isEmailVerified` flag - if false, returns 403 error.
     - Runs context-based authentication (suspicious login detection, device blocking).
     - Generates JWT `accessToken` (6h) and `refreshToken` (7d).
     - Saves refresh token to `Token` model.
     - Calls `sendLoginVerificationEmail` middleware for suspicious activity.
4. **Backend Response**: Returns tokens and user data; frontend stores profile and navigates to `/`.

### Email Verification
- `verifyEmail` middleware: Validates verification code, sets `isEmailVerified: true` on user, creates user preferences.
- `verifyLogin` middleware: Sends verification email when suspicious login detected; verifies login via code.

### Password Reset
- `forgotPassword`: Finds user by email, sends reset link via email, stores `EmailVerification` record.
- `resetPassword`: Validates reset token from EmailVerification, updates user password.

### JWT Authentication
- Passport JWT strategy (`passport.js`): Finds user by `email` from JWT payload, verifies refresh token, renews access token.
- Both access and refresh tokens include `email` in their payload.

### User Model
- `email`: required, unique string
- `username`: required, unique, lowercase, 3-20 chars, `[a-z0-9_]+`
- `isEmailVerified`: Boolean, default false
- `name`, `password`, `avatar`, `followers`, `following`, etc.

---

## 2. Current Email Dependencies

| Component | Purpose | Email Dependency |
|---|---|---|
| `sendVerificationEmail` (verifyEmail.js) | Sends verification code during signup | **Required** - email is mandatory in body and used to send verification email |
| `verifyEmail` (verifyEmail.js) | Verifies code and sets `isEmailVerified: true` | **Required** - looks up user by email, updates `isEmailVerified` |
| `sendLoginVerificationEmail` (verifyLogin.js) | Sends suspicious login verification email | **Required** - uses `req.user.email` from authenticated user |
| `verifyLogin` (verifyLogin.js) | Verifies login verification code | **Required** - looks up suspicious login by email |
| `verifyLoginValidation` | Validates login verification query params | **Required** - validates email and id |
| `forgotPassword` (user.controller.js) | Sends password reset email | **Required** - finds user by email, sends reset link |
| `resetPassword` (user.controller.js) | Resets password using token | **Required** - validates EmailVerification record by email+token |
| `EmailVerification` model | Stores verification codes with 30min TTL | **Required** - stores email, verificationCode, for-type |
| Passport JWT strategy (`passport.js`) | Authenticates requests using access/refresh tokens | **Required** - finds user by `jwt_payload.email` |
| `addContextData` (auth.controller.js) | Stores context data including email | **Required** - stores `email` field in UserContext |
| `verifyContextData` (auth.controller.js) | Context-based authentication | **Required** - compares current context with stored user context (includes email) |

---

## 3. Proposed Architecture

### Signup Flow (Username + Password Only)
1. **Frontend** (`SignUp.jsx`): User submits form with `name`, `username`, `password`, and optional avatar. **Email field removed.**
2. **API** (`authAPI.js`): POST `/users/signup` with multipart/form-data (no email).
3. **Backend Routes** (`user.route.js`):
   - `addUserValidator`: Remove email validation; keep username validation (uniqueness, format, length).
   - `addUser` controller: Create User without email. Set `isEmailVerified: true` by default (since no verification needed).
   - **Remove** `sendVerificationEmail` middleware from signup route.
4. **Backend Response**: User created successfully; navigate to `/signin`.

### Signin Flow (Username + Password)
1. **Frontend** (`SignIn.jsx`): User submits form with `username` and `password`. **Email field removed.**
2. **API** (`authAPI.js`): POST `/users/signin` with JSON containing `username` and `password`.
3. **Backend Routes** (`user.route.js`):
   - `signin` controller: Find user by `username` instead of `email`.
   - Keep all other logic: password check, context-based auth, token generation.
4. **Backend Response**: Returns tokens and user data.

### Email Verification Removal
- Remove `sendVerificationEmail` from signup route.
- Remove `verifyEmail` middleware and `verifyEmailValidation` from routes.
- Set `isEmailVerified: true` by default for new users.
- Remove email verification page/flow from frontend.

### Password Recovery
- `forgotPassword`: Modify to accept `username` instead of (or in addition to) `email`.
- `resetPassword`: Modify to look up user by `username` instead of `email`.
- Accounts without email will need alternative recovery (e.g., username-based recovery or support-assisted recovery).

### JWT & Passport Changes
- Passport JWT strategy: Still finds user by `email` from payload, but now email may be optional/missing for new accounts.
- **Solution**: Modify strategy to also accept `username` as lookup key, or always store email (set from username or make optional).

### Context-Based Authentication
- `addContextData`: Still stores context data; `email` field can be optional/set to empty string or derived value.
- `verifyContextData`: Still works; comparison logic unchanged.
- `SuspiciousLogin` model: Still stores `email` field; may need to handle cases where user has no email.

---

## 4. Files That Need Changes

| File Path | Current Responsibility | Proposed Modification | Reason |
|---|---|---|---|
| `server/models/user.model.js` | Email is `required: true`, `unique: true` | Make `email` optional (`required: false`, remove `unique: true`) | Allow accounts without email; username remains unique |
| `server/controllers/auth.controller.js` | `addContextData` stores email; `verifyContextData` uses email | Make `email` optional in UserContext; handle cases where email is empty/undefined | Context data still works without email |
| `server/controllers/user.controller.js` | `signin` finds user by email; `forgotPassword` finds by email; `resetPassword` validates by email | Change `signin` to find by `username`; modify `forgotPassword` and `resetPassword` to support username lookup | Enable signin with username; password recovery without email |
| `server/routes/user.route.js` | Signup route includes `sendVerificationEmail`; signin route includes `sendLoginVerificationEmail` | Remove `sendVerificationEmail` from signup; modify signin to not require email verification before signin; update routes to use username in signin | Remove email verification requirement; username-based signin |
| `server/middlewares/users/verifyEmail.js` | `sendVerificationEmail` sends verification code; `verifyEmail` validates code | Mark as unused/removed from routes; keep file for potential future use | Email verification no longer part of signup flow |
| `server/middlewares/users/verifyLogin.js` | `sendLoginVerificationEmail` sends suspicious login email; `verifyLogin` verifies it | Keep functional but modify to not require email if user has none; or adapt to use username | Suspicious login detection should still work |
| `server/middlewares/users/usersValidator.js` | `addUserValidator` validates email format and uniqueness | Remove email validation rules; keep username validation | Signup no longer requires email |
| `server/config/passport.js` | Finds user by `jwt_payload.email` | Modify to also accept `username` as fallback lookup key | JWT tokens may carry username instead of email |
| `client/src/pages/SignUp.jsx` | Form has name, username, email, password fields | Remove email field; update form layout | User only needs username + password |
| `client/src/pages/SignIn.jsx` | Form has email, password fields | Replace email field with username field | User signs in with username + password |
| `client/src/redux/actions/authActions.js` | `signUpAction` navigates to `/auth/verify` with email state; passes email to dispatch | Remove `/auth/verify` navigation; remove email parameter passing | No email verification after signup |
| `client/src/redux/api/authAPI.js` | `signUp` sends formData with email; `signIn` sends formData with email | Remove email from signUp formData; change signIn to send `username` instead of `email` | Frontend API calls match new backend |
| `client/src/pages/VerifyEmail.jsx` | Email verification page | Remove or repurpose | No email verification needed |
| `client/src/pages/ForgotPassword.jsx` | Password reset via email | Modify to accept username or keep email as optional | Password recovery needs adjustment |
| `client/src/pages/ResetPassword.jsx` | Password reset form with email+token | Modify to work with username-based lookup | Password recovery flow |
| `client/src/redux/api/utils.js` | API configuration | May need adjustment if API endpoints change | Minor |

---

## 5. Database Implications

### User Schema Changes
- **`email` field**: Change from `required: true, unique: true` to `required: false, unique: false` (or keep unique but allow null/empty).
- **Impact on existing accounts**: 
  - All existing users have email addresses; their records remain compatible.
  - New accounts can be created without email.
  - `isEmailVerified` can be set to `true` by default for new accounts.
- **Username**: Remains `required: true, unique: true` - unchanged.
- **`isEmailVerified`**: Set to `true` by default for new accounts since verification is no longer required.

### Email Model
- The `Email` model stores verification codes. It will still be used for:
  - Password reset (`forgotPassword`/`resetPassword` flow) - may still have entries for existing accounts.
  - Can be kept for existing accounts; new accounts won't create EmailVerification records during signup.

### Context Model
- `UserContext` stores `email` field. For new accounts without email, this field can be empty string or omitted.
- `SuspiciousLogin` stores `email` field. May need to handle null/empty values.

### Token Model
- `Token` model stores `user`, `refreshToken`, `accessToken`. Unchanged - still references user by `_id`.

---

## 6. Security Considerations

### Password Security
- **Unchanged**: Bcrypt hashing still used for passwords.
- **Unchanged**: Minimum password length validation still applied.
- **Unchanged**: JWT access tokens (6h) and refresh tokens (7d) still generated.

### Username Validation
- **Preserved**: Username uniqueness, format (`[a-z0-9_]+`), length (3-20 chars) all remain.
- **Enhanced**: Username becomes the primary identifier for authentication.

### JWT Authentication
- **Changed**: Tokens will now carry `username` instead of (or in addition to) `email` in the payload.
- **Risk**: Passport JWT strategy currently looks up user by `email`. Must be updated to also accept `username`.
- **Refresh Tokens**: Still validated against `Token` model; the `email` in refresh payload comparison may need to change to `username`.

### Context-Based Authentication
- **Preserved**: Suspicious login detection, device blocking, trusted device checks all still work.
- **Minor Change**: Context data storage may have empty email; comparison logic should handle this gracefully.
- **Blocked Devices**: Still tracked via `SuspiciousLogin` model; blocking works independent of email.

### Suspicious Login Detection
- **Preserved**: The full context verification flow remains intact.
- **Change**: `sendLoginVerificationEmail` uses `req.user.email`; must handle case where user has no email address. May need to fallback or store verification differently.

### Backward Compatibility
- **Existing users**: All existing accounts have email; they remain fully functional.
- **New users**: Can register with username+password only; email is optional.
- **Migration**: No data migration needed; existing emails remain, new accounts may omit email.

---

## 7. Password Recovery Options

### Current Email-Based Flow Limitations
1. **`forgotPassword`**: Requires email to look up user. If account has no email, lookup fails.
2. **`resetPassword`**: Validates `EmailVerification` record by email+token. If no email, verification fails.
3. **Passport JWT**: Relies on `email` in payload for user lookup.

### Options for Password Recovery Without Email

**Option A: Username-Based Password Recovery**
- Modify `forgotPassword` to accept `username` instead of `email`.
- User provides username → system looks up user by username → sends reset link (via alternative method or support ticket).
- Modify `resetPassword` to validate token against user found by username.
- **Trade-off**: Simpler UX; still requires some contact method. If username is enough identifier, recovery works entirely.

**Option B: Support-Assisted Recovery**
- Remove automated password recovery for accounts without email.
- User must contact support to verify identity and reset password.
- **Trade-off**: More secure but poorer UX; increases support load.

**Option C: Secondary Contact Method**
- Allow users to provide a phone number or secondary username/contact identifier.
- Recovery flow uses secondary identifier instead of email.
- **Trade-off**: Requires adding new field to user model; more complex but better UX than support-assisted.

**Option D: Token-Based Recovery Without Lookup**
- User provides username + token (no email needed).
- System validates token against `EmailVerification` or new `PasswordResetToken` model.
- **Trade-off**: Requires secure token generation and distribution mechanism.

### Recommended Approach
Given the scope of changes, **Option A (Username-Based Recovery)** is the most reasonable:
- Modify `forgotPassword` to look up user by `username` first, fall back to `email` for existing accounts.
- Modify `resetPassword` to accept `username` + `token` + `newPassword`.
- For accounts without email, the username is the unique identifier and recovery works.
- Maintain backward compatibility: existing accounts with email still use email-based recovery.

**Trade-offs to approve**:
- **Pros**: Username is already unique and validated; users familiar with using username for signin will find recovery intuitive; backward compatible with existing email-based recovery.
- **Cons**: If username is compromised, attacker could initiate password reset; may need additional security measures (captcha, rate limiting).

---

## 8. Testing Plan

### Signup Tests
1. **Valid signup with username + password only** (no email): Should succeed, create user with `isEmailVerified: true` by default.
2. **Valid signup with username, password, and email**: Should still work for existing users who provide email.
3. **Duplicate username**: Should return "This username is already taken".
4. **Invalid username format** (e.g., uppercase, spaces): Should return validation error.
5. **Password too short** (< 6 chars): Should return validation error.
6. **Avatar upload**: Should still work and preserve existing avatar functionality.

### Signin Tests
1. **Signin with username + valid password**: Should succeed, return tokens.
2. **Signin with invalid password**: Should return "Invalid credentials".
3. **Signin with non-existent username**: Should return "Invalid credentials" (no email enumeration).
4. **Signin with blocked device**: Should return device blocked error.
5. **Signin with suspicious context**: Should return suspicious login verification required.

### Authentication Tests
1. **JWT access token validation**: Token with username in payload should authenticate successfully.
2. **JWT refresh token validation**: Should renew access token.
3. **Protected routes**: Should work with new token format.
4. **Context-based auth**: Should still detect suspicious context and block/devices.

### Password Recovery Tests
1. **Forgot password with username** (account without email): Should look up by username and send recovery.
2. **Forgot password with email** (existing account): Should continue to work as before.
3. **Reset password with valid token**: Should succeed.
4. **Reset password with expired token**: Should fail with "invalid or expired reset link".
5. **Reset password with invalid token**: Should fail.

### Negative Tests
1. **Signup with duplicate email** (if email provided): May still conflict if unique constraint kept; need to handle.
2. **Signup with duplicate username**: Should fail.
3. **Signin with correct username but wrong password**: Should fail gracefully.
4. **Access protected route without token**: Should return 401.

---

## 9. Implementation Sequence

### Phase 1: Backend Model & Validator Changes
1. **Modify `server/models/user.model.js`**: Make `email` field optional (`required: false`, remove `unique: true`).
2. **Modify `server/middlewares/users/usersValidator.js`**: Remove email validation rules; keep username validation.
3. **Test**: Run existing unit tests to ensure no regressions.

### Phase 2: Auth Controller & Signin Changes
4. **Modify `server/controllers/user.controller.js` `signin`**: Change user lookup from `email` to `username`.
5. **Modify `signin`**: Remove `isEmailVerified` check or make it conditional (skip for new flow).
6. **Test**: Verify signin with username + password works.

### Phase 3: Route Changes
7. **Modify `server/routes/user.route.js`**: 
   - Remove `sendVerificationEmail` from signup route.
   - Modify signin route to not include `sendLoginVerificationEmail` as immediate middleware (or adapt it).
8. **Test**: Verify signup and signin API endpoints behave correctly.

### Phase 4: Passport JWT Strategy
9. **Modify `server/config/passport.js`**: Update JWT strategy to look up user by `username` in addition to (or instead of) `email`.
10. **Test**: Verify JWT authentication works with new strategy.

### Phase 5: Frontend Changes
11. **Modify `client/src/pages/SignUp.jsx`**: Remove email field; update form layout and submission.
12. **Modify `client/src/pages/SignIn.jsx`**: Replace email field with username field; update form submission.
13. **Modify `client/src/redux/actions/authActions.js`**: 
    - Remove `/auth/verify` navigation from `signUpAction`.
    - Remove email parameter passing.
14. **Modify `client/src/redux/api/authAPI.js`**: 
    - `signUp`: Remove email from formData.
    - `signIn`: Send `username` instead of `email`.
15. **Test**: Verify frontend forms submit correctly.

### Phase 6: Email Verification Removal
16. **Modify `server/middlewares/users/verifyEmail.js`**: Can be left as-is or marked as deprecated; remove references from routes.
17. **Modify `server/routes/context-auth.route.js`**: Remove `verifyEmailValidation`, `verifyEmail`, and `addContextData` references if no longer needed, or keep for context data without email.
18. **Test**: Verify no email verification pages/interrupts during signup/signin.

### Phase 7: Password Recovery Changes
19. **Modify `server/controllers/user.controller.js` `forgotPassword`**: Accept `username` as lookup identifier.
20. **Modify `server/controllers/user.controller.js` `resetPassword`**: Accept `username` + `token`; look up user by username.
21. **Modify `client/src/pages/ForgotPassword.jsx`**: Change to accept username instead of email.
22. **Modify `client/src/pages/ResetPassword.jsx`**: Adapt to work with username-based token validation.
23. **Test**: Verify password recovery works for both email and username-based accounts.

### Phase 8: Full Integration Testing
24. **End-to-end tests**: Signup → immediate signin → protected route access → token refresh.
25. **Regression tests**: Ensure existing users with email accounts still work.
26. **Security tests**: Suspicious login detection, device blocking, context verification.

### Phase 9: Documentation & Deployment
27. Update any inline comments or documentation referencing email requirements.
28. Deploy to staging; verify all functionality.
29. Monitor logs for any issues with the new flow.

---

## Summary of Changes by Category

### Removed (Email Verification)
- `sendVerificationEmail` middleware call from signup route
- `verifyEmail` middleware and validation from routes
- `verifyEmailValidation` from context-auth routes
- `/auth/verify` navigation after signup
- Email verification page/flow

### Modified (Username-Based)
- User model: email optional
- Signup validator: no email validation
- Signin: lookup by username instead of email
- Passport JWT: lookup by username
- Frontend forms: username instead of email
- Password recovery: username-supported

### Preserved (Security Features)
- bcrypt password hashing
- JWT access/refresh tokens
- Username uniqueness and format validation
- Context-based authentication
- Suspicious login detection and device blocking
- Avatar uploads
- Protected routes
- Logout functionality