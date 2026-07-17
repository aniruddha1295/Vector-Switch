// noteNode.js

import { BaseNode } from './BaseNode';
import { nodeConfigs } from './nodeConfigs';

export const NoteNode = ({ id, data }) => (
  <BaseNode id={id} data={data} config={nodeConfigs.note} />
);
