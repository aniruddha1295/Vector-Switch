// textNode.js
// Structural refactor only (Part 1). Dynamic {{variable}} handles and autosize
// are added in the Text Node Logic task (Part 3) via nodeConfigs.text.inputs.

import { BaseNode } from './BaseNode';
import { nodeConfigs } from './nodeConfigs';

export const TextNode = ({ id, data }) => (
  <BaseNode id={id} data={data} config={nodeConfigs.text} />
);
