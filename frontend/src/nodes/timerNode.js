// timerNode.js

import { BaseNode } from './BaseNode';
import { nodeConfigs } from './nodeConfigs';

export const TimerNode = ({ id, data }) => (
  <BaseNode id={id} data={data} config={nodeConfigs.timer} />
);
