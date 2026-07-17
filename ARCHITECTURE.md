# VectorShift Frontend Technical Assessment — Architecture

This document is the authoritative design reference for this project. It documents locked decisions. Implementation agents should treat every decision below as final unless explicitly told otherwise — do not re-litigate them.

---

## 1. Project Context

**Assessment goal:** Complete a take-home frontend technical assessment (interview step 1) for VectorShift. The deliverable is a working pipeline-builder app (React Flow canvas of nodes) plus a FastAPI backend endpoint that analyzes the submitted graph. The functional requirements below (Parts 1-4) come from `INSTRUCTIONS.md`; the deadline, recording deliverable, and grading criteria below come from the candidate's separate communication with VectorShift recruiting (not present in `INSTRUCTIONS.md`) and are recorded here for planning purposes only.

**Deadline:** 11:59pm IST this upcoming Sunday.

**Deliverable:**
- Working code (frontend + backend).
- A screen recording walking through: functionality, design, and a brief code discussion.

**Graded on:**
- Task completion (all 4 required parts working end-to-end).
- Code architecture (the abstraction quality, reuse, clarity).
- Design (visual polish/unified styling).

**HARD CONSTRAINT — required tech stack (do not deviate):**
- Frontend: JavaScript/React, using the existing Create React App (react-scripts) setup, reactflow `^11.8.3`, and zustand for state.
- Backend: Python/FastAPI.
- **No framework swaps.** Do not introduce Next.js, Vue, Flask, Django, or any other framework. Do not eject CRA.

**Source of truth for requirements:** `P:/VectorShift/frontend_technical_assessment/INSTRUCTIONS.md`, which defines exactly 4 required parts:

1. **Node Abstraction** — `/frontend/src/nodes` has 4 duplicated node types (input, output, llm, text). Build a shared abstraction that speeds up creating new nodes and applying styles across nodes. Then build 5 NEW nodes (freely chosen purpose) using only that abstraction to demonstrate it.
2. **Styling** — no significant styling currently exists; style all components into an appealing, unified design. Any React libs allowed.
3. **Text Node Logic** — the Text node's text input must (a) grow the node's width/height as the user types more text, and (b) parse `{{validJsVariableName}}` tokens out of the text and dynamically create a corresponding Handle on the LEFT side of the node for each variable, staying in sync as text changes.
4. **Backend Integration** — `frontend/src/submit.js` must POST the current nodes+edges to the backend's `/pipelines/parse` endpoint when the submit button is clicked. `backend/main.py`'s `/pipelines/parse` must compute `num_nodes`, `num_edges`, and check whether nodes+edges form a directed acyclic graph (DAG), returning EXACTLY the flat JSON shape `{num_nodes: int, num_edges: int, is_dag: bool}` — no wrapping envelope. On response, show a user-friendly alert/toast with those 3 values.

---

## 2. Current Codebase Issues

These are documented so implementation agents understand *why* certain refactors are happening — they are not optional cleanup, they are required fixes bundled into the Part 1 / Part 2 / Part 4 work.

| # | Issue | Location | Fix bundled into |
|---|-------|----------|-------------------|
| 1 | 4 near-identical hand-rolled node components: inline style box (width 200, height 80, border 1px solid black), header span, `Handle` components from reactflow with id pattern `nodeId + '-' + fieldName`, per-field state via `useState` seeded from `data.field`, with local `onChange` handlers. | `inputNode.js`, `outputNode.js`, `llmNode.js`, `textNode.js` | Part 1 (BaseNode abstraction) |
| 2 | **BUG:** None of the 4 nodes call the store's `updateNodeField` — all field edits are local React state only, never written back to `store.nodes[].data`. Must be fixed since Part 4 needs to POST real node data. | all 4 node files | Part 1 (every field's `onChange` routes through `updateNodeField`) |
| 3 | **BUG:** `outputNode.js` has a mislabeled `<option>` — displays "Image" but its `value` is `"Text"` (copy-paste bug from `inputNode.js`). | `outputNode.js` | Part 1 refactor |
| 4 | **BUG:** `ui.js` has an inline style width value of `'100wv'` — invalid CSS, typo for `'100vw'`. | `ui.js` | Part 2 (styling pass) |
| 5 | `store.js` (zustand store: `nodes`, `edges`, `getNodeID(type)`, `addNode(node)`, `onNodesChange`, `onEdgesChange`, `onConnect`, `updateNodeField(nodeId, fieldName, fieldValue)`) — `updateNodeField` exists but is currently **unused** anywhere in the app. | `store.js` | Part 1 |
| 6 | `toolbar.js` hardcodes 4 `DraggableNode` entries (type + label props); `ui.js` hardcodes a `nodeTypes` map of `{customInput: InputNode, llm: LLMNode, customOutput: OutputNode, text: TextNode}`. Both should derive from a single node-type config registry so adding a node type is a one-place edit. | `toolbar.js`, `ui.js` | Part 1 (registry) |
| 7 | `submit.js` is currently a static button with no `onClick`, no store read, no fetch call — fully unimplemented. | `submit.js` | Part 4 |
| 8 | `/pipelines/parse` is currently a GET route with a `Form(...)` param, always returns `{'status': 'parsed'}` — no real logic. No CORS middleware (blocks calls from `localhost:3000`). No `requirements.txt` exists in `/backend` at all. | `backend/main.py` | Part 4 |
| 9 | `frontend/package.json` is missing an explicit `zustand` dependency entry even though it's used throughout and present in `package-lock.json`. | `frontend/package.json` | Housekeeping (step 11) |

---

## 3. File/Folder Structure

Target structure (additions/changes only — files not listed are left in place):

```
frontend/
  src/
    nodes/
      BaseNode.js          # shared node abstraction (renders box, header, handles, fields)
      nodeConfigs.js        # one config object per node type — the registry (9 entries total)
      textNodeLogic.js       # variable-extraction regex + autosize helpers, used by text node's config
      inputNode.js           # refactored to a thin wrapper around BaseNode + its config
      outputNode.js          # refactored (also fixes the Image/Text mislabel bug)
      llmNode.js              # refactored
      textNode.js              # refactored + Part 3 dynamic-handle logic wired in
      mathNode.js, filterNode.js, timerNode.js, httpRequestNode.js, noteNode.js  # 5 new thin wrappers
      nodeComponents.js      # pairs each nodeConfigs key to its wrapper component (see §5) — ui.js's nodeTypes map
    components/
      ResultModal.js         # custom Tailwind toast/modal, replaces window.alert()
    store.js                  # unchanged API, now actually wired up via updateNodeField
    toolbar.js                # derives DraggableNode list from nodeConfigs registry
    ui.js                     # derives nodeTypes map from nodeConfigs registry; fixes '100wv' bug
    submit.js                 # implemented: reads store, POSTs to backend, opens ResultModal
  tailwind.config.js
  postcss.config.js
  package.json               # add explicit zustand dependency

backend/
  main.py                    # /pipelines/parse becomes POST, real DAG/count logic, CORS middleware
  schemas.py                 # Pydantic models: NodeModel, EdgeModel, PipelineRequest, PipelineResponse
  requirements.txt           # fastapi, uvicorn
```

---

## 4. BaseNode Abstraction

### 4.1 Contract

`BaseNode` is the single shared component every node type renders through. It receives props:

```js
<BaseNode id={id} data={data} config={config} />
```

Where `config` has this shape:

```ts
type FieldConfig = {
  name: string;                 // key into data — value read as data[name]
  type: 'text' | 'select' | 'textarea';
  label: string;                // label shown above/beside the field
  options?: { value: string, label: string }[]; // required when type === 'select'
  default?: string | ((id: string) => string); // fallback used when data[name] is undefined
};

type HandleConfig = { id: string, label?: string };

type NodeConfig = {
  title: string;
  description?: string;         // optional static subtitle rendered below the title (e.g. llm's "This is a LLM.")
  icon?: React.ComponentType;   // optional lucide-react icon rendered in the node header (added with the whiteboard-sketch theme, §7)
  fields: FieldConfig[];
  inputs: HandleConfig[] | ((data: object) => HandleConfig[]);
  outputs: HandleConfig[] | ((data: object) => HandleConfig[]);
};
```

`description` exists specifically to preserve the original `llmNode.js`'s static `"This is a LLM."` subtitle text without inventing a fake `field` for content that isn't user-editable — it is rendered by `BaseNode` conditionally (`{config.description && <div>{config.description}</div>}`) and is not wired to `updateNodeField` since it's not editable data.

`FieldConfig.default` exists to preserve per-node default values that existed in the original hand-rolled components (e.g. Input/Output node names auto-derived from the node's id, dropdown defaults like `'Add'` for Math's operation or `'GET'` for HTTP Request's method) without hardcoding them into `BaseNode` itself. It may be a static string or a function of the node's `id` (used by `customInput.inputName`/`customOutput.outputName` to derive `input_1`/`output_1`-style names). `BaseNode`'s `resolveEffectiveData(data, fields, id)` resolves every field's default up front into one canonical "effective data" object, used identically by both the rendered `Field` controls and any data-dependent `inputs`/`outputs` function — this is what fixes a defaulting bug found during live browser testing (see `DEVELOPMENT_LOG.md`, "Task 3 (continued)"): a field's default must be visible to handle-resolution logic, not just to its own rendered control, or the two can silently diverge.

- **`inputs` / `outputs`** may be a static array OR a function of `data` that returns such an array. The function form means the handle list is recomputed dynamically on every render from current node data. This function form exists **specifically** for the Text node's dynamic variable handles (Part 3) — no other node needs it; all other node types use static arrays.

### 4.2 Rendering behavior

- Renders the outer box, a header/title bar showing `config.title`.
- Renders one `Handle` (from reactflow) per entry in the resolved `inputs` array (all `Position.Left`, `type="target"`) and one per entry in the resolved `outputs` array (all `Position.Right`, `type="source"`).
- Handles are auto-spaced by index/count using: `top% = (i + 1) / (n + 1) * 100`, where `i` is the zero-based index and `n` is the total count of handles on that side. This replaces the current `llmNode.js`'s hand-computed one-third/two-thirds fractions.
- Handle `id` follows the existing pattern: `${id}-${handle.id}` (preserves compatibility with existing edge wiring conventions already used in the codebase).
- **Fields:** every entry in `config.fields` renders through one generic `switch` on `field.type` (`'text'` → `<input type="text">`, `'select'` → `<select>` populated from `field.options`, `'textarea'` → `<textarea>`). Each field's current value is read as `data[field.name]`, with a fallback default (e.g. `data[field.name] ?? ''`) so uncontrolled-input warnings don't occur. Every field's `onChange` calls `store.updateNodeField(id, field.name, value)` — **this is what fixes the store-desync bug** (Issue #2 in Section 2): field edits are now written back to `store.nodes[].data` instead of staying in local component state.

### 4.3 Dynamic handle re-sync requirement

When `inputs` or `outputs` is a function, `BaseNode` recomputes the handle list from `data` on every render. Whenever the **computed handle id list changes** (i.e. the array of resolved handle ids differs from the previous render — added/removed variables), `BaseNode` must call reactflow's `useUpdateNodeInternals(id)`. Without this call, reactflow caches handle positions internally and existing edges/connection points will visually desync from the new handle positions (edges appear to originate from the wrong spot, or new handles are not connectable) even though the DOM has updated. This is detailed further in Section 6.

### 4.4 Concrete example: Input node config

This is exactly how the existing `inputNode.js` maps onto the config schema (static inputs/outputs, two fields: name and type selector):

```js
// nodeConfigs.js (excerpt)
export const nodeConfigs = {
  customInput: {
    title: 'Input',
    fields: [
      { name: 'inputName', type: 'text', label: 'Name' },
      {
        name: 'inputType',
        type: 'select',
        label: 'Type',
        options: [
          { value: 'Text', label: 'Text' },
          { value: 'File', label: 'File' },
        ],
      },
    ],
    inputs: [],                                  // Input node has no target handles
    outputs: [{ id: 'value', label: 'Value' }],   // one source handle on the right
  },
  // ... customOutput, llm, text, and 5 new node entries follow the same shape
};
```

```js
// inputNode.js (refactored, thin wrapper)
import BaseNode from './BaseNode';
import { nodeConfigs } from './nodeConfigs';

export const InputNode = ({ id, data }) => (
  <BaseNode id={id} data={data} config={nodeConfigs.customInput} />
);
```

Rendered result: a box titled "Input", a text field bound to `data.inputName` (writes via `updateNodeField(id, 'inputName', value)`), a select field bound to `data.inputType` (writes via `updateNodeField(id, 'inputType', value)`), zero left handles, one right handle at `top: 50%` (since `n=1`, `(0+1)/(1+1)*100 = 50`).

This same pattern (config object + thin wrapper component) applies identically to `customOutput`, `llm`, `text`, and all 5 new node types — the wrapper file's only job is to import `BaseNode` and pass the matching config key.

---

## 5. Node Config Registry Pattern

`frontend/src/nodes/nodeConfigs.js` exports **one config object per node type**, keyed by the node's `type` string as used elsewhere in the app (e.g. `customInput`, `customOutput`, `llm`, `text`, plus 5 new keys for the new nodes). All 9 entries live in this single file — this is the registry.

**How `ui.js` derives from it:**
- `ui.js`'s `nodeTypes` map (passed to reactflow's `<ReactFlow nodeTypes={...} />`) is built by iterating `Object.keys(nodeConfigs)` and mapping each key to its corresponding thin wrapper component (e.g. via a parallel `nodeComponents` map of `{ customInput: InputNode, ... }`, or by having each wrapper component registered alongside its config). The net effect: adding a 10th node type means adding one entry to `nodeConfigs.js` and one wrapper file — `ui.js` itself does not need a manual edit to its `nodeTypes` object literal.

**How `toolbar.js` derives from it:**
- `toolbar.js`'s hardcoded list of 4 `<DraggableNode type=... label=... />` elements is replaced by mapping over `Object.entries(nodeConfigs)` and rendering `<DraggableNode type={key} label={config.title} />` for each entry. This means the toolbar automatically shows all 9 node types (4 existing + 5 new) once each has a `nodeConfigs` entry, with no per-node JSX in `toolbar.js`.

**Net effect:** adding a new node type is a one-place edit to `nodeConfigs.js` (plus creating its one thin wrapper file) — `toolbar.js` and `ui.js` require no changes.

---

## 6. Text Node Logic (Part 3)

The Text node (`textNode.js`) is the one node type whose config uses the **function form** of `inputs` (Section 4.1/4.3). Its supporting logic lives in `frontend/src/nodes/textNodeLogic.js`.

### 6.1 Autosize (width/height grows with content)

- The textarea autosizes as content grows via `scrollHeight` recalculation on `change`/input: on every keystroke, read `textareaRef.current.scrollHeight` (after resetting height to `auto` or a minimum first, to allow shrinking too) and set the element's height to match; width can be handled similarly by measuring content width or by using a `ch`-based heuristic on longest line length.
- This sizing state is kept as **local component layout state** (e.g. `useState` for `{ width, height }` inside the Text node wrapper, or CSS applied directly to the textarea/box ref), **not store state** — it is pure UI/layout concern, not pipeline data, so it does not go through `updateNodeField`.
- The node's outer box dimensions are driven by this local layout state so the box visually grows to match the textarea.

### 6.2 Variable extraction

- Regex matches double-curly-brace-wrapped valid JS identifiers, run against `data.text`:

```js
const VARIABLE_REGEX = /\{\{\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*\}\}/g;
```

  - Start character: letter, underscore, or dollar sign (`[A-Za-z_$]`).
  - Subsequent characters: alphanumeric, underscore, or dollar sign (`[A-Za-z0-9_$]*`).
  - Optional whitespace allowed inside the braces around the identifier (`\s*` on both sides).
- Matches are extracted, the captured group (variable name) is collected, and the resulting list is **deduplicated** (e.g. via `[...new Set(matches)]`) before being turned into handles.

### 6.3 Dynamic handle mechanism

- The deduplicated variable name list is mapped to `HandleConfig` objects and used as the **`inputs`** function in the text node's `nodeConfigs` entry:

```js
// nodeConfigs.js (excerpt)
text: {
  title: 'Text',
  fields: [{ name: 'text', type: 'textarea', label: 'Text' }],
  inputs: (data) => extractVariables(data.text).map((name) => ({ id: name, label: name })),
  outputs: [{ id: 'output', label: 'Output' }],
},
```

- These are rendered as **target** handles (`type="target"`) on the **LEFT** side (`Position.Left`) of the node — i.e. they are inputs to the Text node, one per unique `{{variable}}` reference found in its text.
- As specified in Section 4.3: `BaseNode` recomputes this `inputs(data)` call on every render. It tracks the previous render's resolved handle id list and, whenever it differs (a variable was added or removed from the text), calls `useUpdateNodeInternals(id)` (imported from `reactflow`) **after** the DOM update. This is required because reactflow internally caches each node's handle bounding-box positions for edge routing/connection validation; without calling `useUpdateNodeInternals`, newly added handles are not properly connectable and existing edges attached to handles whose position shifted (because handle count changed, altering the `(i+1)/(n+1)` spacing of all handles on that side) will render at stale coordinates, visually detached from the actual handle DOM element.

---

## 7. Styling (Part 2)

**Decision:** Tailwind CSS.

**How it's added:** `tailwindcss` + `postcss` + `autoprefixer` as dev dependencies, plus `tailwind.config.js` and `postcss.config.js` at the `frontend/` root. This works under CRA (react-scripts) via PostCSS integration — **no eject required**, consistent with the hard tech-stack constraint in Section 1.

**Rationale:** The app has many structurally-similar components (9 node types, toolbar, canvas, modal) that need one consistent visual language — spacing, color, radius, typography. Utility classes let that consistency be expressed directly in JSX while iterating fast under the deadline, without needing a separate CSS-in-JS or stylesheet layer per component.

**Theme: "Whiteboard sketch" — SUPERSEDES the earlier dark-theme direction (user decision, 2026-07-15).** The originally-locked dark-premium direction was deliberately revised after reference research: VectorShift's current brand chrome turned out to be dark-indigo and their actual in-app editor light/white-card — but the user judged both a dark-indigo theme and a product-faithful clone to read as generic ("looks like an AI-generated theme") and asked for a differentiated direction in the sketchboard/whiteboard space. `INSTRUCTIONS.md` explicitly permits an original design ("free to create your own design from the ground-up"). Chosen direction: an Excalidraw/tldraw-inspired hand-drawn whiteboard aesthetic — conceptually apt, since a pipeline builder *is* a design-sketching surface ("sketching a pipeline on a whiteboard").

**Design tokens:**
- Canvas: warm paper `#FAF8F1`, faint pencil-gray dot grid
- Node cards: white `#FFFFFF`, 2px ink `#1F2328` borders using the hand-drawn wobbly `border-radius` trick (asymmetric two-axis radii in the `255px 15px 225px 15px / 15px 225px 15px 255px` family, varied per element class so cards don't look stamped), hard offset shadow (e.g. `3px 3px 0 rgba(31,35,40,0.85)`) for a paper-cutout look — **no blur shadows, no glassmorphism**
- Ink (primary text & strokes): `#1F2328`; pencil (secondary text/grid): `#6B7280`
- Marker accents: yellow `#FFD84D` (highlight/active), red `#E5484D` (errors), blue `#4C7EF3` (info/focus rings), green `#46A758` (success, e.g. `is_dag: true`)
- Edges: ink-colored pen strokes; handles: small ink-outlined circles on white
- Typography: **Shantell Sans** for headings/node titles (handwritten feel, still legible); **Nunito** for body/fields/labels (rounded, friendly, highly readable). Both free Google Fonts, self-hosted via `@fontsource/*` npm packages — preserves the no-external-font-loading constraint.
- Icons: `lucide-react` (MIT) — one line icon per node type in the node header, consistent stroke width. This adds an optional `icon` component reference to `NodeConfig` (documented in §4.1).

**Custom direction (user requirement):** the goal is a bespoke, differentiated visual result — explicitly NOT the default dark-indigo "AI SaaS" look, and no default Tailwind grays/form-control appearance left unstyled. Legibility beats theming where they conflict: field/body text stays in the readable body font (never the handwritten face), and all ink-on-paper color pairings must hold WCAG AA contrast.

**Dark mode: "chalkboard" variant (user-requested addition, 2026-07-15).** The theme has two modes sharing one token set: whiteboard (light, default) and chalkboard (dark — slate board `#1A1D23`, chalk `#E8E6E0` strokes/text, slightly brightened marker accents). Implementation: all colors resolve through CSS variables declared as raw RGB triplets in `index.css` (`:root` = light, `.dark` = dark), and `tailwind.config.js` uses `darkMode: 'class'` with colors in the `rgb(var(--x) / <alpha-value>)` form so Tailwind opacity modifiers (`border-ink/20` etc.) keep working. Components reference tokens only — flipping the `dark` class on `<html>` re-themes everything, including the ReactFlow chrome (edges, dot grid, controls, minimap), which is styled via token-driven CSS overrides prefixed with `.react-flow` to out-specify ReactFlow's own later-loading stylesheet. One deliberate exception: `ink-static` (`#1F2328`) never flips — it's the text color on solid marker-yellow surfaces (the submit CTA), where chalk-white would fail contrast. The toggle (`components/ThemeToggle.js`, Sun/Moon in the toolbar) persists to `localStorage` and defaults to `prefers-color-scheme`; an inline script in `public/index.html` applies the class before first paint (FOUC guard).

**Bug fix bundled here:** `ui.js`'s invalid `'100wv'` inline style is corrected to `'100vw'` as part of this pass (Section 2, Issue #4). *(Already fixed early, during the Part 1 refactor, since that file was being edited anyway.)*

**Accessibility (part of "design," not a separate task):** every `BaseNode` field must have a visually-associated `<label htmlFor>`/`id` pair (not just placeholder text), interactive elements (fields, toolbar drag handles, submit button, modal close) must be keyboard-focusable with a visible focus ring (Tailwind `focus-visible:` utilities, marker-blue), and ink-on-paper contrast must meet at least WCAG AA for body text. This costs near-zero extra time if applied consistently through `BaseNode`'s generic field renderer rather than per-node.

---

## 8. Result Modal (Part 4 surfacing)

**Decision:** A custom Tailwind-styled toast/modal component at `frontend/src/components/ResultModal.js`, **not** native `window.alert()`.

**Rationale:** Design is explicitly graded (Section 1), and a native `alert()` is visually jarring/blocking and inconsistent with a styled dark-theme app. A custom modal component satisfies the instructions' literal "alert" requirement functionally (it informs the user of the 3 returned values in response to the submit action) while giving control over visual presentation consistent with the rest of the styled UI.

**Behavior:**
- Displays the 3 values returned from `/pipelines/parse`: `num_nodes`, `num_edges`, `is_dag` (formatted user-friendly, e.g. "Your pipeline has 5 nodes and 4 edges. It is a DAG: Yes/No" or similar clear phrasing).
- On fetch failure (network error, non-2xx response), the same modal component shows an **error state** instead of failing silently (see Section 9's error-handling note and Section 1 Part 4).
- Opened/closed via local state in `submit.js` (or a small local state in a parent that wraps both the submit button and the modal) — no need to add modal visibility to the zustand store since it's transient UI state.

---

## 9. Backend (Part 4)

### 9.1 Pydantic models — `backend/schemas.py`

```python
from typing import List, Optional
from pydantic import BaseModel

class NodeModel(BaseModel):
    id: str
    type: Optional[str] = None

class EdgeModel(BaseModel):
    source: str
    target: str

class PipelineRequest(BaseModel):
    nodes: List[NodeModel]
    edges: List[EdgeModel]

class PipelineResponse(BaseModel):
    num_nodes: int
    num_edges: int
    is_dag: bool
```

Notes:
- `NodeModel.type` is optional since only `id` is strictly required for the node-count/edge-count/DAG computation; extra fields sent by the frontend (e.g. `data`, `position`) are ignored by Pydantic by default (not forbidden) since they aren't needed for this computation and the endpoint should not reject a realistic reactflow node payload for having extra keys.
- `EdgeModel` only requires `source` and `target` — the fields needed to build the adjacency list. Extra reactflow edge fields (`id`, `sourceHandle`, `targetHandle`, etc.) are likewise ignored, not rejected.

### 9.2 Endpoint signature — `backend/main.py`

```python
@app.post("/pipelines/parse", response_model=PipelineResponse)
def parse_pipeline(pipeline: PipelineRequest) -> PipelineResponse:
    ...
```

- Changed from GET with a `Form(...)` param to **POST** accepting a **JSON body** (`PipelineRequest`), matching what `submit.js` sends.
- Response must be **exactly** the flat shape `{num_nodes: int, num_edges: int, is_dag: bool}` — no wrapping envelope (e.g. do not return `{"result": {...}}` or `{"data": {...}, "status": "ok"}`). `response_model=PipelineResponse` enforces this shape at the FastAPI layer.

### 9.3 DAG detection algorithm

Standard **O(V + E)** DFS with white/gray/black recursion-stack coloring over the adjacency list built from `edges`:

1. Build adjacency list: `adj[source].append(target)` for each edge. Collect the set of ids to color as the **union** of all `nodes` ids and all edge `source`/`target` ids — not just `nodes` — so a dangling edge endpoint that isn't declared as a node (a malformed pipeline) still gets a `color` entry. Without this union, `color[neighbor]` raises `KeyError` on such an id even though the adjacency dict was defensively built to tolerate it.
2. Initialize all collected ids as **white** (unvisited).
3. For each white node, run DFS:
   - Mark the node **gray** (currently on the recursion stack / in progress).
   - For each neighbor via `adj`:
     - If neighbor is **gray** → a back edge to an ancestor is found → **cycle detected**, graph is not a DAG.
     - If neighbor is **white** → recurse into it.
     - If neighbor is **black** → already fully processed, safe to skip (no cycle through this edge).
   - After all neighbors are processed, mark the node **black** (fully processed, safe).
4. If DFS completes over all nodes with no gray-neighbor hit, `is_dag = True`; otherwise `is_dag = False` as soon as a cycle is detected (short-circuit).

This correctly handles disconnected components (via the "for each white node" outer loop) and self-loops (a node with an edge to itself is immediately a gray→gray hit). It also correctly handles the **empty pipeline** (`nodes=[]`, `edges=[]`): the outer loop has nothing to iterate, no cycle is ever found, so `is_dag = True` — an empty graph is trivially acyclic. This case is explicitly covered by the TDD suite (Section 10c).

### 9.4 CORS requirement

`backend/main.py` must add:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Without this, the browser will block the frontend's fetch POST from `http://localhost:3000` to the backend (Issue #8 in Section 2).

### 9.5 `backend/requirements.txt`

```
fastapi
uvicorn
```

(Pydantic is a transitive dependency of FastAPI and does not need to be pinned separately unless a specific version constraint becomes necessary.)

### 9.6 Frontend submit flow — `frontend/src/submit.js`

- Reads `{ nodes, edges }` from the zustand store via the same `useStore(selector, shallow)` pattern already used in `ui.js`.
- On submit button click: performs a `fetch` POST of JSON `{ nodes, edges }` to `/pipelines/parse` (`Content-Type: application/json`).
- On success: opens `ResultModal` (Section 8) populated with the 3 returned values.
- On fetch failure (network error or non-2xx status): shows an **error state** in the same `ResultModal` rather than failing silently — do not swallow the error or use only a `console.error`.

---

## 10a. Diagrams

### 10a.1 Component & data-flow diagram

```
+------------------------------------------------------------------------+
|                             nodeConfigs.js                             |
|                (registry: 1 config object per node type)               |
+--------------------+--------------------------------+------------------+
                     |                                |
                     v                                v
+--------------------+-------+        +---------------+------------------+
|          toolbar.js        |        |      ui.js (ReactFlow canvas)    |
|   (derives DraggableNode   |        |  +----------------------------+  |
|    list from nodeConfigs)  |        |  |     BaseNode instances     |  |
+----------------------------+        |  | (9 node types via configs) |  |
                                      |  +--------------+-------------+  |
                                      +-----------------|----------------+
                                                        |
                                                        | field edits via updateNodeField
                                                        v
+-------------------------------------------------------+----------------+
|                               store.js (zustand)                       |
|           nodes, edges, updateNodeField, onNodes/EdgesChange/Connect   |
+---------------------------------------+--------------------------------+
                                        |
                                        | reads {nodes, edges}
                                        v
+---------------------------------------+--------------------------------+
|                                    submit.js                           |
+-------------------+------------------------------------+---------------+
                    |                                    |
                    | POST JSON {nodes, edges}           | opens modal
                    v                                    v
+-------------------+----------+        +----------------+---------------+
|        backend/main.py       |        |    components/ResultModal.js   |
|     POST /pipelines/parse    |        |      (success/error states)    |
+-------------------+----------+        +----------------^---------------+
                    |                                    |
                    | returns JSON                        |
                    | {num_nodes, num_edges, is_dag}     |
                    +------------------------------------+
```

### 10a.2 Submit sequence diagram

```
 User          submit.js       zustand store    FastAPI backend     ResultModal
  |                |                 |                 |                 |
  |--click Submit->|                 |                 |                 |
  |                |--read nodes---->|                 |                 |
  |                |<-{nodes, edges}-|                 |                 |
  |                |                 |                 |                 |
  |                |--POST JSON {nodes, edges}-------->|                 |
  |                |                                   |                 |
  |                |                            [DFS DAG check,          |
  |                |                             count nodes/edges]      |
  |                |                                   |                 |
  |                |<-success: response JSON-----------|                 |
  |                |--open(success, values)----------------------------->|
  |                |                                   |                 |
  |                |<-failure (network / non-2xx)------|                 |
  |                |--open(error state)--------------------------------->|
  |                |                                                     |
  |<--display result/error-----------------------------------------------|
  |                |                 |                 |                 |
```

---

## 10b. Performance & Scalability

This is a node-graph editor — the same product category VectorShift itself builds — so re-render discipline is a real architectural concern, not a nice-to-have:

- **Per-node store subscriptions.** `BaseNode` (and any node wrapper) must select only its own node's data from the zustand store (e.g. `useStore(state => state.nodes.find(n => n.id === id)?.data)` or an equivalent narrow selector with `shallow` comparison) rather than subscribing to the full `nodes` array. Without this, editing a single field in one node re-renders every node on the canvas on every keystroke — this gets visibly worse as node count grows and is exactly the kind of regression a graph-editor-focused interviewer would test for by adding many nodes and typing in one.
- **`updateNodeField` must only touch the target node's `data` object** (already true per its existing signature `(nodeId, fieldName, fieldValue)`), and must produce a new `nodes` array via immutable update (map + spread), not mutate in place — required for zustand/React to correctly bail out re-renders of unrelated nodes.
- **`React.memo` on node wrapper components** (or on `BaseNode` itself) so a node only re-renders when its own `data`/`id`/`config` props change, not when sibling nodes or unrelated store slices change.
- **Handle-list diffing (Section 4.3/6.3) must be cheap** — comparing the previous and current resolved handle-id arrays (e.g. via a joined-string or shallow array comparison) before deciding to call `useUpdateNodeInternals`, not recomputing/calling it unconditionally every render.
- **DAG detection stays O(V + E)** (Section 9.3) regardless of pipeline size — no accidental O(V²) via repeated linear scans; the union-of-ids seeding (Section 9.3 step 1) is itself O(V + E), not nested.
- Out of scope for this assessment (per Section 10 below): virtualized rendering for very large graphs (100s+ nodes), server-side pagination of pipeline data — not requested and would be premature for a 9-node-type demo app.

---

## 10c. Testing Strategy — TDD scoped to pure logic

Full TDD across every UI component has poor ROI here (styling/layout output is best verified visually, not asserted against). TDD is applied specifically to the **pure, algorithmic pieces** — write a failing test first, then implement against it:

| Module | Test file | What's tested first |
|---|---|---|
| Backend DAG detection + counting (extracted as a pure function, e.g. `is_dag(nodes, edges) -> bool` and `count_nodes_edges(...)`, called from the `/pipelines/parse` route rather than inlined in the route body) | `backend/test_pipeline.py` (pytest) | Empty pipeline (0 nodes/0 edges → `is_dag: True`), single node no edges, linear chain (DAG), simple cycle, self-loop, disconnected components (one cyclic + one acyclic), dangling edge endpoint (id not in `nodes`) does not crash |
| Frontend variable extraction (`extractVariables(text)` in `textNodeLogic.js`) | `frontend/src/nodes/textNodeLogic.test.js` (Jest, ships with CRA) | Valid identifiers, identifiers starting with `_`/`$`, invalid (starts with digit) ignored, duplicate variable names deduplicated, empty `{{}}` ignored, whitespace inside braces tolerated |
| Handle-list diff check (decides when `useUpdateNodeInternals` fires) | co-located with the above or a small `handleDiff.test.js` | Same list → no re-sync call; added/removed id → re-sync call fires exactly once |

**Why pulled out as pure functions:** `is_dag`/`count_nodes_edges` and `extractVariables` are deliberately written as plain functions with no FastAPI/React dependency, callable directly from tests without spinning up a server or rendering a component — this is what makes TDD on them fast and is itself a code-architecture point worth mentioning in the recording (logic is decoupled from framework glue).

**Not covered by tests (manual verification instead, per Section 10 Non-Goals):** node/canvas visual styling, drag-and-drop interactions, ReactFlow's own connection/rendering behavior.

---

## 10. Non-Goals / Explicit Scope Boundaries

To keep implementation agents from over-building or drifting from the graded requirements, the following are explicitly **out of scope**:

- **Do not add extra unrequested nodes.** Exactly 5 new node types beyond the 4 existing ones (input, output, llm, text) — 9 total. Do not add a 6th, 7th, etc. "for completeness."
- **Do not change the backend response JSON shape.** It must remain exactly `{num_nodes: int, num_edges: int, is_dag: bool}` — no extra keys, no wrapping envelope, no renamed keys, regardless of what feels "more RESTful" or "more informative."
- **Do not swap frameworks or libraries in the required stack.** No Next.js, Vue, Flask, Django, Redux (zustand stays), or replacing reactflow. Any *additional* React UI libraries are allowed only for styling/polish (Part 2 explicitly allows "any React libs" for styling), not as a replacement for the core stack.
- **Do not eject Create React App.** Tailwind must be integrated via the documented PostCSS-based CRA-compatible path (Section 7), not via `react-scripts eject` or migrating the build tooling.
- **Do not move transient UI state into the zustand store unnecessarily.** Text node autosize dimensions (Section 6.1) and ResultModal open/closed state (Section 8) are local component state by design, not store state — do not "clean this up" by centralizing it.
- **Do not add authentication, persistence/database, multi-user, or deployment infrastructure.** This is a take-home assessment scoped to local dev (`localhost:3000` frontend talking to a local FastAPI backend); no such infrastructure is requested or graded.
- **Do not change the existing store API surface** (`getNodeID`, `addNode`, `onNodesChange`, `onEdgesChange`, `onConnect`, `updateNodeField`) beyond wiring `updateNodeField` into actual use — the function signatures documented in Section 2 are assumed stable and used as-is by `BaseNode`.
- **Do not silently swallow backend/network errors** in `submit.js` — an error state must be user-visible via `ResultModal` (Section 9.6), not just logged.
