// nodeConfigs.js
// Single registry: one config object per node type. toolbar.js and ui.js both
// derive their lists from this file instead of hardcoding per-node JSX.

import {
  LogIn,
  LogOut,
  Sparkles,
  Type,
  Calculator,
  Filter,
  Timer,
  Globe,
  StickyNote,
} from 'lucide-react';

import { extractVariables } from './textNodeLogic';

export const nodeConfigs = {
  customInput: {
    icon: LogIn,
    title: 'Input',
    fields: [
      {
        name: 'inputName',
        type: 'text',
        label: 'Name',
        default: (id) => id.replace('customInput-', 'input_'),
      },
      {
        name: 'inputType',
        type: 'select',
        label: 'Type',
        default: 'Text',
        options: [
          { value: 'Text', label: 'Text' },
          { value: 'File', label: 'File' },
        ],
      },
    ],
    inputs: [],
    outputs: [{ id: 'value', label: 'Value' }],
  },

  customOutput: {
    icon: LogOut,
    title: 'Output',
    fields: [
      {
        name: 'outputName',
        type: 'text',
        label: 'Name',
        default: (id) => id.replace('customOutput-', 'output_'),
      },
      {
        name: 'outputType',
        type: 'select',
        label: 'Type',
        default: 'Text',
        options: [
          { value: 'Text', label: 'Text' },
          { value: 'Image', label: 'Image' },
        ],
      },
    ],
    inputs: [{ id: 'value', label: 'Value' }],
    outputs: [],
  },

  llm: {
    icon: Sparkles,
    title: 'LLM',
    description: 'This is a LLM.',
    fields: [],
    inputs: [
      { id: 'system', label: 'System' },
      { id: 'prompt', label: 'Prompt' },
    ],
    outputs: [{ id: 'response', label: 'Response' }],
  },

  text: {
    icon: Type,
    title: 'Text',
    fields: [{ name: 'text', type: 'textarea', label: 'Text', default: '{{input}}' }],
    // Dynamic: one target handle per unique {{variable}} found in data.text.
    inputs: (data) => extractVariables(data?.text).map((name) => ({ id: name, label: name })),
    outputs: [{ id: 'output', label: 'Output' }],
  },

  math: {
    icon: Calculator,
    title: 'Math',
    fields: [
      {
        name: 'operation',
        type: 'select',
        label: 'Operation',
        default: 'Add',
        options: [
          { value: 'Add', label: 'Add' },
          { value: 'Subtract', label: 'Subtract' },
          { value: 'Multiply', label: 'Multiply' },
          { value: 'Divide', label: 'Divide' },
        ],
      },
    ],
    inputs: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
    ],
    outputs: [{ id: 'result', label: 'Result' }],
  },

  filter: {
    icon: Filter,
    title: 'Filter',
    fields: [
      { name: 'condition', type: 'text', label: 'Condition' },
      {
        name: 'mode',
        type: 'select',
        label: 'Mode',
        default: 'Include',
        options: [
          { value: 'Include', label: 'Include' },
          { value: 'Exclude', label: 'Exclude' },
        ],
      },
    ],
    inputs: [{ id: 'input', label: 'Input' }],
    outputs: [
      { id: 'pass', label: 'Pass' },
      { id: 'fail', label: 'Fail' },
    ],
  },

  timer: {
    icon: Timer,
    title: 'Timer',
    fields: [
      { name: 'duration', type: 'text', label: 'Duration', default: '1' },
      {
        name: 'unit',
        type: 'select',
        label: 'Unit',
        default: 's',
        options: [
          { value: 'ms', label: 'ms' },
          { value: 's', label: 's' },
          { value: 'min', label: 'min' },
        ],
      },
    ],
    inputs: [{ id: 'trigger', label: 'Trigger' }],
    outputs: [{ id: 'done', label: 'Done' }],
  },

  httpRequest: {
    icon: Globe,
    title: 'HTTP Request',
    fields: [
      { name: 'url', type: 'text', label: 'URL' },
      {
        name: 'method',
        type: 'select',
        label: 'Method',
        default: 'GET',
        options: [
          { value: 'GET', label: 'GET' },
          { value: 'POST', label: 'POST' },
          { value: 'PUT', label: 'PUT' },
          { value: 'DELETE', label: 'DELETE' },
        ],
      },
    ],
    inputs: [{ id: 'body', label: 'Body' }],
    outputs: [{ id: 'response', label: 'Response' }],
  },

  note: {
    icon: StickyNote,
    title: 'Note',
    fields: [{ name: 'content', type: 'textarea', label: 'Content' }],
    inputs: [],
    outputs: [],
  },
};
