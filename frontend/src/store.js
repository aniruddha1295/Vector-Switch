// store.js

// createWithEqualityFn (not plain create): consumers pass a custom equality
// fn — useStore(selector, shallow) in ui.js/submit.js — which zustand v5
// removes from create()-made hooks; the traditional variant supports it
// without the deprecation warning.
import { createWithEqualityFn } from "zustand/traditional";
import { persist } from "zustand/middleware";
import {
    addEdge,
    applyNodeChanges,
    applyEdgeChanges,
    MarkerType,
  } from 'reactflow';

export const useStore = createWithEqualityFn(persist((set, get) => ({
    nodes: [],
    edges: [],
    getNodeID: (type) => {
        const newIDs = {...get().nodeIDs};
        if (newIDs[type] === undefined) {
            newIDs[type] = 0;
        }
        newIDs[type] += 1;
        set({nodeIDs: newIDs});
        return `${type}-${newIDs[type]}`;
    },
    addNode: (node) => {
        set({
            nodes: [...get().nodes, node]
        });
    },
    onNodesChange: (changes) => {
      set({
        nodes: applyNodeChanges(changes, get().nodes),
      });
    },
    onEdgesChange: (changes) => {
      set({
        edges: applyEdgeChanges(changes, get().edges),
      });
    },
    onConnect: (connection) => {
      set({
        edges: addEdge({...connection, type: 'smoothstep', animated: true, markerEnd: {type: MarkerType.Arrow, height: '20px', width: '20px'}}, get().edges),
      });
    },
    updateNodeField: (nodeId, fieldName, fieldValue) => {
      set({
        nodes: get().nodes.map((node) =>
          node.id === nodeId
            ? { ...node, data: { ...node.data, [fieldName]: fieldValue } }
            : node
        ),
      });
    },
  }), {
    name: 'pipeline-sketchpad',
    // Persist the pipeline across page reloads. nodeIDs (the per-type ID
    // counters) MUST be included: restoring nodes without the counters would
    // make the next added node reuse an existing id (e.g. a second
    // "customInput-1") and corrupt the canvas.
    partialize: (state) => ({
      nodes: state.nodes,
      edges: state.edges,
      nodeIDs: state.nodeIDs,
    }),
  }));
