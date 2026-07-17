// toolbar.js

import { PencilRuler } from 'lucide-react';
import { DraggableNode } from './draggableNode';
import { ThemeToggle } from './components/ThemeToggle';
import { nodeConfigs } from './nodes/nodeConfigs';

export const PipelineToolbar = () => {

    return (
        <div className="border-b-2 border-dashed border-ink/25 bg-paper px-4 py-3">
            <div className="mb-2 flex items-center gap-2">
                <PencilRuler size={18} strokeWidth={2.2} className="text-ink" aria-hidden="true" />
                <h1 className="font-sketch text-lg font-bold text-ink">Pipeline Sketchpad</h1>
                <span className="ml-1 font-body text-xs text-pencil">drag a node onto the board</span>
                <ThemeToggle />
            </div>
            <div className="flex flex-wrap gap-2.5">
                {Object.entries(nodeConfigs).map(([type, config]) => (
                    <DraggableNode key={type} type={type} label={config.title} icon={config.icon} />
                ))}
            </div>
        </div>
    );
};
