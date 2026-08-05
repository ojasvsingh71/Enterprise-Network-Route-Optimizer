import { useMemo, useState, useCallback } from 'react';
import ReactFlow, { Background, BackgroundVariant, Controls, MiniMap, Panel } from 'reactflow';
import 'reactflow/dist/style.css';
import { Plus, RotateCcw, Trash2, Eraser } from 'lucide-react';
import RouterNode from './nodes/RouterNode';
import CostEdge from './edges/CostEdge';
import EdgeEditorPanel from './edges/EdgeEditorPanel';

/**
 * @component NetworkCanvas
 * @description Interactive React Flow surface for building and editing
 * a network topology: dragging in new router nodes, drawing links
 * between them, editing link cost inline, and highlighting the
 * currently computed shortest path. All state mutation is delegated
 * upward via props — this component owns no topology state itself.
 *
 * Edge-editor integration
 * ────────────────────────
 * Clicking an edge sets `selectedEdge` in local state, which drives
 * the slide-up EdgeEditorPanel. The panel deselects itself on close or
 * after delete. We also call `unselectEdge` to deselect in React Flow
 * so visual state stays consistent.
 *
 * Handle connectivity fix
 * ────────────────────────
 * RouterNode now exposes four cardinal source handles (top/right/bottom/left).
 * The `onConnect` normalises those back to the plain source/target IDs
 * so the rest of the data model (which only cares about router IDs) is
 * unchanged.
 * @author Ojasv Singh
 */

const nodeTypes = { router: RouterNode };
const edgeTypes = { cost: CostEdge };

export default function NetworkCanvas({
  nodes,
  linkData,
  sourceId,
  targetId,
  pathNodeIds = [],
  pathEdgeIds = [],
  onNodesChange,
  onConnect,
  addRouterNode,
  deleteSelectedNodes,
  updateLinkCost,
  deleteLink,
  deleteLinks,
  loadDefaultTopology,
  clearCanvas,
}) {
  const [selectedEdgeId, setSelectedEdgeId] = useState(null);

  const flowNodes = useMemo(
    () =>
      nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          isSource: node.id === sourceId,
          isTarget: node.id === targetId,
          onPath: pathNodeIds.includes(node.id),
        },
      })),
    [nodes, sourceId, targetId, pathNodeIds]
  );

  const flowEdges = useMemo(
    () =>
      linkData.map((link) => {
        const isHighlighted = pathEdgeIds.includes(link.id);
        const isSelected = link.id === selectedEdgeId;
        return {
          id: link.id,
          source: link.source,
          target: link.target,
          type: 'cost',
          animated: isHighlighted,
          selected: isSelected,
          style: {
            stroke: isHighlighted ? '#34D399' : isSelected ? '#C084FC' : '#334155',
            strokeWidth: isHighlighted ? 4 : isSelected ? 3 : 2,
          },
          zIndex: isHighlighted ? 10 : isSelected ? 8 : 1,
          data: {
            cost: link.cost,
            isHighlighted,
            onCostChange: updateLinkCost,
            onDelete: deleteLink,
          },
        };
      }),
    [linkData, pathEdgeIds, selectedEdgeId, updateLinkCost, deleteLink]
  );

  const selectedEdge = useMemo(
    () => flowEdges.find((e) => e.id === selectedEdgeId) ?? null,
    [flowEdges, selectedEdgeId]
  );

  const handleEdgesDelete = useCallback(
    (removedEdges) => {
      deleteLinks(removedEdges.map((edge) => edge.id));
      setSelectedEdgeId(null);
    },
    [deleteLinks]
  );

  const handleEdgeClick = useCallback((_event, edge) => {
    setSelectedEdgeId((prev) => (prev === edge.id ? null : edge.id));
  }, []);

  const handlePaneClick = useCallback(() => {
    setSelectedEdgeId(null);
  }, []);

  const handleEdgePanelDelete = useCallback(
    (edgeId) => {
      deleteLink(edgeId);
      setSelectedEdgeId(null);
    },
    [deleteLink]
  );

  return (
    <div className="relative h-full w-full">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onConnect={onConnect}
        onEdgesDelete={handleEdgesDelete}
        onEdgeClick={handleEdgeClick}
        onPaneClick={handlePaneClick}
        deleteKeyCode={['Backspace', 'Delete']}
        fitView
        fitViewOptions={{ padding: 0.28 }}
        minZoom={0.3}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
        connectionLineStyle={{ stroke: '#38BDF8', strokeWidth: 2, strokeDasharray: '5 4' }}
        connectionLineType="straight"
      >
        <Background variant={BackgroundVariant.Dots} gap={22} size={1} color="#1E293B" />

        <Controls className="!bottom-4 !left-4 !overflow-hidden !rounded-xl !border !border-slate-700 !bg-[#101a2c] [&>button]:!border-b-slate-700 [&>button]:!bg-[#101a2c] [&>button]:!fill-slate-300 [&>button]:!text-slate-300 [&>button:hover]:!bg-[#182238]" />

        <MiniMap
          className="!rounded-xl !border !border-slate-700"
          maskColor="rgba(11,18,32,0.75)"
          nodeColor={(node) =>
            node.data?.onPath ? '#34D399' : node.data?.isSource ? '#38BDF8' : node.data?.isTarget ? '#FBBF24' : '#334155'
          }
          style={{ background: '#0B1220' }}
        />

        <Panel position="top-left">
          <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-[#0e1728]/90 p-2 backdrop-blur">
            <button
              type="button"
              onClick={addRouterNode}
              className="flex items-center gap-1.5 rounded-lg border border-sky-400/30 bg-sky-400/10 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wide text-sky-300 transition-colors hover:bg-sky-400/20"
            >
              <Plus size={13} />
              Add Router
            </button>

            <button
              type="button"
              onClick={loadDefaultTopology}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0c1425] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wide text-slate-300 transition-colors hover:border-slate-600"
            >
              <RotateCcw size={13} />
              Load Default (R1–R6)
            </button>

            <button
              type="button"
              onClick={deleteSelectedNodes}
              className="flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wide text-red-300 transition-colors hover:bg-red-500/20"
            >
              <Trash2 size={13} />
              Delete Selected
            </button>

            <button
              type="button"
              onClick={clearCanvas}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0c1425] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wide text-slate-400 transition-colors hover:border-slate-600"
            >
              <Eraser size={13} />
              Clear Canvas
            </button>
          </div>
        </Panel>

        <Panel position="bottom-right">
          <p className="rounded-lg border border-slate-800 bg-[#0e1728]/90 px-3 py-1.5 font-mono text-[10px] text-slate-500 backdrop-blur">
            Hover a router's edge · Drag to connect · Click a link to edit
          </p>
        </Panel>
      </ReactFlow>

      {/* Edge editor slide-up panel */}
      <EdgeEditorPanel
        edge={selectedEdge}
        onCostChange={updateLinkCost}
        onDelete={handleEdgePanelDelete}
        onClose={() => setSelectedEdgeId(null)}
      />
    </div>
  );
}
