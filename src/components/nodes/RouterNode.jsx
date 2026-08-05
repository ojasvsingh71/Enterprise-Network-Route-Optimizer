import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Router } from 'lucide-react';

/**
 * @component RouterNode
 * @description Visual representation of a single router on the canvas.
 * Four cardinal handles are placed at the edges of the node so that
 * operators can drag a connection from any side. The handles are
 * invisible at rest and show a glowing dot on hover, giving a clear
 * affordance for link creation without cluttering the default view.
 * @author Ojasv Singh
 */

const handleBase = {
  width: 10,
  height: 10,
  minWidth: 10,
  minHeight: 10,
  borderRadius: '50%',
  border: '2px solid #38BDF8',
  background: '#0f1830',
  opacity: 0,
  transition: 'opacity 0.15s ease, box-shadow 0.15s ease',
  cursor: 'crosshair',
  zIndex: 10,
};

const handleStyle = {
  top: handleBase,
  right: handleBase,
  bottom: handleBase,
  left: handleBase,
};

function RouterNode({ data, selected }) {
  const { label, isSource, isTarget, onPath } = data;

  let ringClass = 'border-slate-700';
  let glowClass = '';
  let iconClass = 'text-slate-400';
  let tagText = 'router';
  let tagClass = 'text-slate-500';

  if (onPath) {
    ringClass = 'border-emerald-400';
    glowClass = 'shadow-[0_0_26px_rgba(52,211,153,0.5)]';
    iconClass = 'text-emerald-300';
    tagText = isSource ? 'source' : isTarget ? 'dest' : 'in-path';
    tagClass = 'text-emerald-400';
  } else if (isSource) {
    ringClass = 'border-sky-400';
    glowClass = 'shadow-[0_0_18px_rgba(56,189,248,0.4)]';
    iconClass = 'text-sky-300';
    tagText = 'source';
    tagClass = 'text-sky-400';
  } else if (isTarget) {
    ringClass = 'border-amber-400';
    glowClass = 'shadow-[0_0_18px_rgba(251,191,36,0.4)]';
    iconClass = 'text-amber-300';
    tagText = 'dest';
    tagClass = 'text-amber-400';
  }

  return (
    <div
      className={`router-node relative flex h-[84px] w-[104px] flex-col items-center justify-center gap-1 rounded-2xl border-2 bg-[#0f1830] ${ringClass} ${glowClass} ${
        selected ? 'ring-2 ring-fuchsia-400/70' : ''
      } transition-all duration-300`}
    >
      {/* Four directional handles — visible on hover via CSS in index.css */}
      <Handle
        type="source"
        position={Position.Top}
        id="top"
        style={{ ...handleBase, top: -6, left: '50%', transform: 'translateX(-50%)' }}
        className="router-handle"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        style={{ ...handleBase, right: -6, top: '50%', transform: 'translateY(-50%)' }}
        className="router-handle"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="bottom"
        style={{ ...handleBase, bottom: -6, left: '50%', transform: 'translateX(-50%)' }}
        className="router-handle"
      />
      <Handle
        type="source"
        position={Position.Left}
        id="left"
        style={{ ...handleBase, left: -6, top: '50%', transform: 'translateY(-50%)' }}
        className="router-handle"
      />

      {/* Also add target handles at the same positions so connections can land anywhere */}
      <Handle
        type="target"
        position={Position.Top}
        id="top-target"
        style={{ ...handleBase, top: -6, left: '50%', transform: 'translateX(-50%)', opacity: 0, pointerEvents: 'none' }}
      />
      <Handle
        type="target"
        position={Position.Right}
        id="right-target"
        style={{ ...handleBase, right: -6, top: '50%', transform: 'translateY(-50%)', opacity: 0, pointerEvents: 'none' }}
      />
      <Handle
        type="target"
        position={Position.Bottom}
        id="bottom-target"
        style={{ ...handleBase, bottom: -6, left: '50%', transform: 'translateX(-50%)', opacity: 0, pointerEvents: 'none' }}
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left-target"
        style={{ ...handleBase, left: -6, top: '50%', transform: 'translateY(-50%)', opacity: 0, pointerEvents: 'none' }}
      />

      <span
        className={`absolute right-2.5 top-2.5 h-2 w-2 rounded-full ${
          onPath ? 'animate-pulse bg-emerald-400' : 'bg-slate-600'
        }`}
      />

      <Router size={20} strokeWidth={2} className={iconClass} />
      <span className="font-mono text-sm font-bold tracking-wide text-slate-100">{label}</span>
      <span className={`font-mono text-[9px] uppercase tracking-widest ${tagClass}`}>{tagText}</span>
    </div>
  );
}

export default memo(RouterNode);
