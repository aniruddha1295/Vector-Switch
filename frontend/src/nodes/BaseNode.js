// BaseNode.js
// Shared node abstraction: every node type (existing + new) renders through this
// component, driven entirely by a config object from nodeConfigs.js.
// Styling: whiteboard-sketch theme (ARCHITECTURE.md §7) — paper/ink/marker.

import { memo, useEffect, useRef } from 'react';
import { Handle, Position, useReactFlow, useUpdateNodeInternals } from 'reactflow';
import { X } from 'lucide-react';
import { useStore } from '../store';
import { computeAutosizeDimensions } from './textNodeLogic';

const resolveHandles = (value, data) => {
  const resolved = typeof value === 'function' ? value(data) : value;
  return resolved || [];
};

const resolveDefault = (field, id) =>
  typeof field.default === 'function' ? field.default(id) : field.default;

// Merges raw store data with each field's resolved default for any field not
// yet present in data. Both the rendered <Field> controls and dynamic
// inputs/outputs functions (e.g. the Text node's variable extraction) must see
// this same effective data — otherwise a config's default value (shown to the
// user) can silently diverge from what handle-resolution logic reads.
const resolveEffectiveData = (data, fields, id) => {
  const effective = { ...data };
  fields.forEach((field) => {
    if (effective[field.name] === undefined) {
      effective[field.name] = resolveDefault(field, id);
    }
  });
  return effective;
};

const handleTopPercent = (index, total) => `${((index + 1) / (total + 1)) * 100}%`;

// Ink-outlined circles on the card surface — position stays inline (computed),
// look is token-driven so it follows the light/dark theme.
const handleStyle = {
  width: 11,
  height: 11,
  background: 'rgb(var(--card))',
  border: '2px solid rgb(var(--ink))',
};

const fieldControlClasses =
  'w-full border-[1.5px] border-ink rounded-md bg-card px-2 py-1 text-sm font-body text-ink ' +
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-marker-blue focus-visible:ring-offset-1';

const Field = ({ id, field, data, updateNodeField }) => {
  const value = data?.[field.name] ?? '';
  const onChange = (e) => updateNodeField(id, field.name, e.target.value);
  const textareaRef = useRef(null);
  const controlId = `${id}-${field.name}`;

  // Autosize: any textarea-type field grows/shrinks to fit its content.
  // Generic to BaseNode rather than Text-node-specific, so any future
  // textarea field gets this for free.
  useEffect(() => {
    if (field.type === 'textarea' && textareaRef.current) {
      const { width, height } = computeAutosizeDimensions(textareaRef.current);
      textareaRef.current.style.width = `${width}px`;
      textareaRef.current.style.height = `${height}px`;
    }
  }, [field.type, value]);

  let control;
  if (field.type === 'select') {
    control = (
      <select id={controlId} value={value} onChange={onChange} className={`${fieldControlClasses} cursor-pointer`}>
        {field.options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    );
  } else if (field.type === 'textarea') {
    control = (
      <textarea
        id={controlId}
        ref={textareaRef}
        value={value}
        onChange={onChange}
        className={`${fieldControlClasses} resize-none nodrag`}
      />
    );
  } else {
    control = <input id={controlId} type="text" value={value} onChange={onChange} className={fieldControlClasses} />;
  }

  return (
    <label htmlFor={controlId} className="block">
      <span className="mb-0.5 block text-xs font-semibold text-pencil">{field.label}</span>
      {control}
    </label>
  );
};

const BaseNodeImpl = ({ id, data, config }) => {
  // Narrow selector: only updateNodeField itself, not the full nodes array —
  // keeps this component from re-subscribing to unrelated node changes.
  const updateNodeField = useStore((state) => state.updateNodeField);
  const updateNodeInternals = useUpdateNodeInternals();
  // deleteElements (vs. a bare remove-change) also cleans up any edges
  // connected to this node, so the store never holds dangling edges.
  const { deleteElements } = useReactFlow();

  const effectiveData = resolveEffectiveData(data, config.fields, id);
  const inputs = resolveHandles(config.inputs, effectiveData);
  const outputs = resolveHandles(config.outputs, effectiveData);

  const handleKey = [
    ...inputs.map((h) => `in:${h.id}`),
    ...outputs.map((h) => `out:${h.id}`),
  ].join('|');
  const prevHandleKeyRef = useRef(null);

  useEffect(() => {
    if (prevHandleKeyRef.current !== null && prevHandleKeyRef.current !== handleKey) {
      updateNodeInternals(id);
    }
    prevHandleKeyRef.current = handleKey;
  }, [handleKey, id, updateNodeInternals]);

  const Icon = config.icon;

  return (
    <div className="sketch-border min-w-[210px] border-2 border-ink bg-card px-3 pb-3 pt-2 shadow-cutout">
      {inputs.map((handle, i) => (
        <Handle
          key={handle.id}
          type="target"
          position={Position.Left}
          id={`${id}-${handle.id}`}
          style={{ ...handleStyle, top: handleTopPercent(i, inputs.length) }}
        />
      ))}

      <div className="mb-2 flex items-center gap-1.5 border-b-2 border-dashed border-ink/20 pb-1.5">
        {Icon && <Icon size={16} strokeWidth={2.2} className="text-ink" aria-hidden="true" />}
        <span className="font-sketch text-sm font-bold text-ink">{config.title}</span>
        <button
          type="button"
          aria-label={`Delete ${config.title} node`}
          title="Delete node"
          onClick={(e) => {
            e.stopPropagation();
            deleteElements({ nodes: [{ id }] });
          }}
          className="ml-auto -mr-1 rounded p-0.5 text-pencil transition-colors hover:bg-marker-red/15 hover:text-marker-red focus:outline-none focus-visible:ring-2 focus-visible:ring-marker-blue"
        >
          <X size={14} strokeWidth={2.4} aria-hidden="true" />
        </button>
      </div>
      {config.description && <div className="mb-2 text-xs text-pencil">{config.description}</div>}

      <div className="flex flex-col gap-2">
        {config.fields.map((field) => (
          <Field key={field.name} id={id} field={field} data={effectiveData} updateNodeField={updateNodeField} />
        ))}
      </div>

      {outputs.map((handle, i) => (
        <Handle
          key={handle.id}
          type="source"
          position={Position.Right}
          id={`${id}-${handle.id}`}
          style={{ ...handleStyle, top: handleTopPercent(i, outputs.length) }}
        />
      ))}
    </div>
  );
};

// Memoized so editing one node's field doesn't re-render every node on the canvas.
export const BaseNode = memo(BaseNodeImpl);
