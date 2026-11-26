# Graph Not Found - Diagnosis Report

## 1. Knowledge Graph File Status ✅
- **Path**: `C:\Users\lenovo\Desktop\SocialEcho\.ua\knowledge-graph.json`
- **Exists**: Yes
- **File size**: 249,430 bytes
- **Valid JSON**: Yes (contains nodes array with proper structure)

## 2. Dashboard Graph-Loading Implementation
The dashboard uses `graphFileCandidates()` in `vite.config.ts` (lines 25-35):

```typescript
function graphFileCandidates(fileName: string): string[] {
  const graphDir = process.env.GRAPH_DIR;
  const roots = [
    ...(graphDir ? [graphDir] : []),
    process.cwd(),
    path.resolve(process.cwd(), "../../.."),
  ];
  return roots.flatMap((root) =>
    UA_DIR_CANDIDATES.map((dir) => path.resolve(root, dir, fileName)),
  );
}
```

Where `UA_DIR_CANDIDATES = [".understand-anything", ".ua"]` (line 23).

**The function searches for the graph in this order:**

| # | Search Path | Status |
|---|------------|--------|
| 1 | `GRAPH_DIR/.understand-anything/knowledge-graph.json` | Not checked (GRAPH_DIR not set) |
| 2 | `GRAPH_DIR/.ua/knowledge-graph.json` | Not checked (GRAPH_DIR not set) |
| 3 | `cwd/.understand-anything/knowledge-graph.json` | ❌ Not found |
| 4 | `cwd/.ua/knowledge-graph.json` | ❌ Not found |
| 5 | `cwd/../../../.understand-anything/knowledge-graph.json` | ❌ Not found |
| 6 | `cwd/../../../.ua/knowledge-graph.json` | ❌ Not found |

## 3. Actual Graph Location vs Search Paths

| Path | Exists |
|------|--------|
| `C:\Users\lenovo\Desktop\SocialEcho\.ua\knowledge-graph.json` | ✅ Yes |
| `C:\Users\lenovo\Desktop\SocialEcho\.understand-anything\knowledge-graph.json` | ❌ No |
| `C:\Users\lenovo\.understand-anything\repo\understand-anything-plugin\packages\dashboard\.ua\knowledge-graph.json` | ❌ No |
| `C:\Users\lenovo\.understand-anything\repo\.ua\knowledge-graph.json` | ❌ No |

**The actual graph is at `C:\Users\lenovo\Desktop\SocialEcho\.ua\knowledge-graph.json`, but the dashboard searches relative to its own working directory.**

## 4. Working Directory Analysis

- **Dashboard launch directory**: `C:\Users\lenovo\.understand-anything\repo\understand-anything-plugin\packages\dashboard`
- `process.cwd()` = the above directory
- `path.resolve(process.cwd(), "../../..")` = `C:\Users\lenovo\.understand-anything\repo`

Neither of these locations contains the knowledge graph.

## 5. Root Cause

**Incorrect working directory / graph path mismatch.**

The dashboard was launched from its own package directory (`packages\dashboard`), but the knowledge graph was generated for the `SocialEcho` project located at `C:\Users\lenovo\Desktop\SocialEcho`. The graph file-finding logic only looks in directories relative to `process.cwd()`, which is the dashboard package directory, not the project directory.

## 6. Safest Fix (without modifying source files)

**Set `GRAPH_DIR` environment variable to the project root before starting the dashboard.**

```powershell
$env:GRAPH_DIR = 'C:\Users\lenovo\Desktop\SocialEcho'
```

This will make the dashboard's `graphFileCandidates()` function check `GRAPH_DIR/.ua/knowledge-graph.json` first, which is where the graph actually exists.

**Alternative fix**: Launch the dashboard from `C:\Users\lenovo\Desktop\SocialEcho` as the working directory, but this may not be appropriate if the dashboard code expects to be in its own package directory.

**Cannot**: Modify `vite.config.ts` or any source files. Cannot rerun the analysis. Cannot delete/overwrite `.ua` files.

## Recommended Action

Set `GRAPH_DIR=C:\Users\lenovo\Desktop\SocialEcho` before restarting the dashboard. This is the minimal-change fix that doesn't require source modifications or graph regeneration.