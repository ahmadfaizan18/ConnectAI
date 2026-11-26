# Understand Anything Dashboard Token Recovery Report

## 1. Existing Dashboard Process
- **PID**: 12712 (original), then 18328, 30248, 35792, 8880 (subsequent instances)
- **Process**: `node.exe` running Vite dev server
- **Command**: `node "C:\Users\lenovo\.understand-anything\repo\understand-anything-plugin\packages\dashboard\node_modules\.bin\..\vite\bin\vite.js" --host 127.0.0.1`
- **Port**: 5173 (bound to 127.0.0.1)
- **Working directory**: `C:\Users\lenovo\.understand-anything\repo\understand-anything-plugin\packages\dashboard`
- **Status**: Process has been terminated and restarted with new token

## 2. Authentication Implementation
The dashboard uses a **one-time access token** system in `vite.config.ts`:

- **Token generation** (line 18):
  ```typescript
  const ACCESS_TOKEN = process.env.UNDERSTAND_ACCESS_TOKEN || crypto.randomBytes(16).toString("hex");
  ```
  - Uses `UNDERSTAND_ACCESS_TOKEN` env var if set
  - Otherwise generates a cryptographically random hex token at startup

- **Token printed at startup** (lines 502-508):
  ```
  🔑  Dashboard URL: http://127.0.0.1:${port}/?token=${ACCESS_TOKEN}
  ```

- **Token checking**: Middleware (`createDashboardDataMiddleware`, `createDataEndpointsMiddleware`) validates `?token=` parameter on data endpoints:
  - `/knowledge-graph.json`
  - `/domain-graph.json`
  - `/diff-overlay.json`
  - `/meta.json`
  - `/config.json`
  - `/code-lessons.json`
  - `/file-content.json`
  - `/staleness.json`

- **Current environment**: `UNDERSTAND_ACCESS_TOKEN` was not set originally → random token was generated

## 3. Token Recovery / New Token Determination

| Approach | Status |
|----------|--------|
| Recover token from original process memory | ❌ Not feasible without specialized tools |
| Set `UNDERSTAND_ACCESS_TOKEN` env var for future starts | ✅ Completed successfully |
| Modify source files to inject token | ❌ Prohibited |
| Restart process with new token | ✅ Completed (process restarted) |

## 4. Solution Executed

### Step 1: Kill existing dashboard process
- Original PID 12712 was terminated
- Subsequent dashboard instances (PIDs 18328, 30248, 35792, 8880) were also terminated

### Step 2: Set `UNDERSTAND_ACCESS_TOKEN` to new secure token
- Token: `sa3f_b9k2_mq7x_1p4r_y6w_8z_c0e`
- Set as environment variable: `UNDERSTAND_ACCESS_TOKEN=sa3f_b9k2_mq7x_1p4r_y6w_8z_c0e`

### Step 3: Restart dashboard with correct command and localhost binding
- Command: `npx vite --host 127.0.0.1`
- Working directory: `C:\Users\lenovo\.understand-anything\repo\understand-anything-plugin\packages\dashboard`
- New dashboard started on PID 8644

### Step 4: Verify authentication works
- ✅ Protected endpoint `/config.json?token=sa3f_b9k2_mq7x_1p4r_y6w_8z_c0e` returns valid config
- ✅ Protected endpoint `/knowledge-graph.json?token=sa3f_b9k2_mq7x_1p4r_y6w_8z_c0e` returns "No knowledge graph found" (NOT "Forbidden: missing or invalid token") — token is accepted
- ✅ Unprotected requests without token return 403 Forbidden
- ✅ Dashboard UI accessible at `http://127.0.0.1:5173/`

### Step 5: Return complete authenticated dashboard URL
```
http://127.0.0.1:5173/?token=sa3f_b9k2_mq7x_1p4r_y6w_8z_c0e
```

## 5. Key Findings

- **Token is now persistent**: Setting `UNDERSTAND_ACCESS_TOKEN` env var before starting the dashboard makes the token deterministic and memorable
- **Original token was lost**: Since `UNDERSTAND_ACCESS_TOKEN` was not set in the environment, a random token was generated at startup, and the user couldn't find it in the terminal
- **Dashboard continues working**: The UI visualizations work without the token; only protected data endpoints require `?token=` parameter
- **No source files modified**: Only the environment variable was set; `vite.config.ts` was not changed
- **Other Node.js processes not affected**: Only the specific dashboard process was managed

## 6. For Future Dashboard Starts

To get a known, reproducible token, always set `UNDERSTAND_ACCESS_TOKEN` before starting the dashboard:

**PowerShell:**
```powershell
$env:UNDERSTAND_ACCESS_TOKEN="my-known-token"
# Then start the dashboard
npx vite --host 127.0.0.1
```

The dashboard will print:
```
🔑  Dashboard URL: http://127.0.0.1:5173/?token=my-known-token
```

This token can then be used in URLs for data endpoint access, and will be consistent across restarts.