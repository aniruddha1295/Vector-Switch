// httpRequestNode.js

import { BaseNode } from './BaseNode';
import { nodeConfigs } from './nodeConfigs';

export const HttpRequestNode = ({ id, data }) => (
  <BaseNode id={id} data={data} config={nodeConfigs.httpRequest} />
);
