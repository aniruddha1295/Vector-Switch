// nodeComponents.js
// Pairs each nodeConfigs key with its thin wrapper component. This is the only
// place a new node type's component needs to be registered — ui.js consumes
// this directly as its ReactFlow nodeTypes map.

import { InputNode } from './inputNode';
import { OutputNode } from './outputNode';
import { LLMNode } from './llmNode';
import { TextNode } from './textNode';
import { MathNode } from './mathNode';
import { FilterNode } from './filterNode';
import { TimerNode } from './timerNode';
import { HttpRequestNode } from './httpRequestNode';
import { NoteNode } from './noteNode';

export const nodeComponents = {
  customInput: InputNode,
  customOutput: OutputNode,
  llm: LLMNode,
  text: TextNode,
  math: MathNode,
  filter: FilterNode,
  timer: TimerNode,
  httpRequest: HttpRequestNode,
  note: NoteNode,
};
