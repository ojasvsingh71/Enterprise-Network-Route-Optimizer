import { useEffect, useState } from 'react';
import { BaseEdge, EdgeLabelRenderer, getStraightPath } from 'reactflow';
import { X } from 'lucide-react';

/**
 * @component CostEdge
 * @description A network link rendered as a straight line with an
 * inline, editable cost chip at its midpoint. The chip doubles as the
 * link's delete control, so an operator can retarget a metric or
 * remove a link without leaving the canvas.
 * @author Ojasv Singh
 */
export default function CostEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  style,
  markerEnd,
  data,
  selected,
}) {
  const [edgePath, labelX, labelY] = getStraightPath({ sourceX, sourceY, targetX, targetY });
  const [draft, setDraft] = useState(data?.cost ?? 1);
  const isHighlighted = Boolean(data?.isHighlighted);

  // Keeps the input in sync when the cost changes from outside this
  // chip — e.g. the sidebar's cost editor, or a topology reset.
  useEffect(() => {
    setDraft(data?.cost ?? 1);
  }, [data?.cost]);

  const commitCost = () => {
    const parsed = Number(draft);
    if (Number.isFinite(parsed) && parsed > 0) {
      data?.onCostChange?.(id, Math.round(parsed));
    } else {
      setDraft(data?.cost ?? 1);
    }
  };

  let chipClass = 'border-slate-700 bg-[#0b1220] text-slate-300';
  if (isHighlighted) chipClass = 'border-emerald-400 bg-[#0b1220] text-emerald-300';
  else if (selected) chipClass = 'border-fuchsia-400 bg-[#0b1220] text-fuchsia-300';

  return (
    <>
      <BaseEdge id={id} path={edgePath} style={style} markerEnd={markerEnd} />
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            pointerEvents: 'all',
          }}
          className={`nodrag nopan flex items-center gap-1 rounded-full border px-1.5 py-0.5 shadow-md ${chipClass}`}
        >
          <input
            type="number"
            min={1}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commitCost}
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.currentTarget.blur();
            }}
            onClick={(event) => event.stopPropagation()}
            className="w-9 border-none bg-transparent text-center font-mono text-[11px] font-bold outline-none"
            aria-label={`Cost for link ${id}`}
          />
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              data?.onDelete?.(id);
            }}
            className="rounded-full p-0.5 text-slate-500 transition-colors hover:bg-red-500/20 hover:text-red-400"
            aria-label="Delete link"
          >
            <X size={10} strokeWidth={3} />
          </button>
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
