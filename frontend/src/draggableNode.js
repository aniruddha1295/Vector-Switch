// draggableNode.js

export const DraggableNode = ({ type, label, icon: Icon }) => {
    const onDragStart = (event, nodeType) => {
      const appData = { nodeType }
      event.target.style.cursor = 'grabbing';
      event.dataTransfer.setData('application/reactflow', JSON.stringify(appData));
      event.dataTransfer.effectAllowed = 'move';
    };

    return (
      <div
        className={`${type} sketch-border-2 flex cursor-grab items-center gap-1.5 border-2 border-ink bg-card px-3 py-2 shadow-cutout-sm transition-transform hover:-translate-y-0.5 hover:bg-marker-yellow/40 active:translate-y-0`}
        onDragStart={(event) => onDragStart(event, type)}
        onDragEnd={(event) => (event.target.style.cursor = 'grab')}
        draggable
      >
          {Icon && <Icon size={15} strokeWidth={2.2} className="text-ink" aria-hidden="true" />}
          <span className="font-sketch text-sm font-medium text-ink">{label}</span>
      </div>
    );
  };
