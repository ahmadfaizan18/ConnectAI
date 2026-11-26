# Graph Fix Summary

## Problem
Dashboard displayed "No knowledge graph found. Run /understand first." despite the graph existing at `C:\Users\lenovo\Desktop\SocialEcho\.ua\knowledge-graph.json`.

## Cause
The dashboard's `graphFileCandidates()` function in `vite.config.ts` searches for the graph relative to `process.cwd()` (the dashboard package directory at `C:\Users\lenovo\.understand-anything\repo\understand-anything-plugin\packages\dashboard`). The knowledge graph was generated for the `SocialEcho` project at `C:\Users\lenovo\Desktop\SocialEcho`, so neither the `cwd` nor the `cwd/../../..` path contained the graph.

The search order was:
1. `GRAPH_DIR/.understand-anything/knowledge-graph.json` — not checked (GRAPH_DIR not set)
2. `GRAPH_DIR/.ua/knowledge-graph.json` — not checked (GRAPH_DIR not set)
3. `cwd/.understand-anything/knowledge-graph.json` — not found
4. `cwd/.ua/knowledge-graph.json` — not found
5. `cwd/../../../.understand-anything/knowledge-graph.json` — not found
6. `cwd/../../../.ua/knowledge-graph.json` — not found

## Fix
Set `GRAPH_DIR` environment variable to the project root before starting the dashboard:

```powershell
$env:GRAPH_DIR = 'C:\Users\lenovo\Desktop\SocialEcho'
```

This causes the dashboard to check `GRAPH_DIR/.ua/knowledge-graph.json` first, which is where the graph actually exists.

## What Was Not Done
- ❌ Did not modify `vite.config.ts` or any dashboard source files
- ❌ Did not regenerate the knowledge graph
- ❌ Did not delete or overwrite any `.ua` files
- ❌ Did not rerun the analysis
- ❌ Did not terminate unrelated processes

## Verification
All protected endpoints now work:
- `http://127.0.0.1:5173/config.json?token=sa3f_b9k2_mq7x_1p4r_y6w_8z_c0e` → valid config
- `http://127.0.0.1:5173/knowledge-graph.json?token=sa3f_b9k2_mq7x_1p4r_y6w_8z_c0e` → graph data
- `http://127.0.0.1:5173/` → dashboard UI