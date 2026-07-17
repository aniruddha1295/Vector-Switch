# VectorShift Pipeline Builder

A React Flow pipeline builder with a FastAPI analysis backend, styled as a hand-drawn "whiteboard sketch" — because sketching a pipeline should feel like sketching on a whiteboard.

## Quick Start

Both servers must be running for Submit to work (the frontend POSTs to the backend).

**Backend** (runs on `http://localhost:8000`):

```
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

**Frontend** (runs on `http://localhost:3000`):

```
cd frontend
npm i
npm start
```

Drag nodes from the toolbar onto the canvas, connect them, and click **Submit** to get the node/edge count and DAG check.

## Running the Tests

18 unit tests cover the pure logic (DAG detection + counting, variable extraction).

**Backend** (from `backend/`):

```
python -m pytest
```

**Frontend** (from `frontend/`):

```
npx react-scripts test --watchAll=false
```

(or interactively: `npm test`)

## The Four Assessment Parts

### Part 1 — Node Abstraction

Every node renders through a single config-driven `BaseNode` component; `nodeConfigs.js` is the registry with one config object per node type (title, icon, fields, input/output handles). All 9 node types — the 4 originals plus Math, Filter, Timer, HTTP Request, and Note — are ~2-line wrappers around `BaseNode`. The toolbar iterates the registry, and `ui.js` consumes the `nodeComponents.js` map keyed by the same registry keys, so adding a new node type is one config entry, one 2-line wrapper, and a one-line registration in `nodeComponents.js` — no edits to `toolbar.js` or `ui.js`.

### Part 2 — Styling

A hand-drawn whiteboard-sketch theme built with Tailwind: warm paper canvas with a pencil dot grid, ink borders with a wobbly hand-drawn `border-radius`, hard offset "paper cutout" shadows (no blur, no glassmorphism), and marker-color accents (yellow/red/blue/green). Typography is Shantell Sans for headings and Nunito for body text, both self-hosted via `@fontsource`; node icons come from `lucide-react`. Fields have real associated labels and visible focus rings, and ink-on-paper contrast meets WCAG AA.

### Part 3 — Text Node Logic

The Text node's textarea autosizes (grows *and* shrinks) with its content. Typing `{{variableName}}` (letters, digits, `_` and `$`, not starting with a digit) creates a live target handle on the node's left side — handles are deduplicated, invalid identifiers are ignored, and the handle list re-syncs with React Flow via `useUpdateNodeInternals` whenever it changes, so existing edges stay attached when handle positions shift.

### Part 4 — Backend Integration

`submit.js` POSTs the current `{nodes, edges}` to `POST /pipelines/parse`, which returns exactly `{num_nodes, num_edges, is_dag}`. DAG detection is a white/gray/black DFS cycle check (O(V+E)), written as a pure, pytest-tested function that handles empty graphs, self-loops, disconnected components, and dangling edge endpoints. CORS is enabled for `localhost:3000`. Results (and fetch/network errors) surface in a custom accessible modal — focus trap, Escape to close, `aria-modal` — instead of `window.alert()`.

## Architecture Highlights

- **Registry-driven wiring:** `nodeConfigs.js` drives the nodes and the toolbar (which iterates the registry), while `ui.js` consumes the `nodeComponents.js` map keyed by the same registry keys.
- **Store-backed field state:** every field edit routes through the zustand store's `updateNodeField`, so submitted pipelines carry real data. Narrow selectors plus `React.memo` mean editing one node's field never re-renders the rest of the canvas.
- **Pure logic, separated:** `pipeline_logic.py` and `textNodeLogic.js` have no framework dependencies, which is what makes the 18 unit tests fast and direct.
- **Effective-data resolution:** `BaseNode` resolves field defaults into one canonical data object used by both rendered fields and dynamic handle computation, so displayed defaults and handle logic can never diverge.

## Project Structure

```
backend/
  main.py               # FastAPI app: CORS + POST /pipelines/parse
  pipeline_logic.py     # pure functions: is_dag (DFS), count_nodes_edges
  schemas.py            # Pydantic request/response models
  test_pipeline.py      # 9 pytest cases for the graph logic
frontend/src/
  nodes/
    BaseNode.js         # the shared node abstraction (fields, handles, autosize)
    nodeConfigs.js      # the registry: one config per node type (9 entries)
    nodeComponents.js   # maps registry keys to wrapper components
    textNodeLogic.js    # {{variable}} extraction + autosize helpers (+ 9 Jest tests)
    *Node.js            # 9 thin wrappers (input, output, llm, text, math, ...)
  components/
    ResultModal.js      # accessible result/error modal
  store.js              # zustand store (nodes, edges, updateNodeField)
  toolbar.js            # draggable node list, derived from the registry
  ui.js                 # React Flow canvas, nodeTypes from the nodeComponents.js map
  submit.js             # reads the store, POSTs to the backend, opens the modal
```

## Tech Stack

- **Frontend:** React 18 (Create React App), reactflow 11, zustand, Tailwind CSS, lucide-react, @fontsource (Shantell Sans, Nunito), Jest (unit tests for pure logic)
- **Backend:** Python, FastAPI, Uvicorn, Pydantic, pytest
