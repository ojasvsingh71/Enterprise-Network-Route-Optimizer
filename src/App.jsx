import { useEffect, useState } from 'react';
import { ReactFlowProvider } from 'reactflow';
import { Waypoints, GraduationCap, Radio, RadioTower } from 'lucide-react';
import NetworkCanvas from './components/NetworkCanvas';
import ControlSidebar from './components/ControlSidebar';
import ServiceNowModal from './components/ServiceNowModal';
import useNetworkTopology from './hooks/useNetworkTopology';
import useShortestPath from './hooks/useShortestPath';
import useServiceNowRequest from './hooks/useServiceNowRequest';

/**
 * @component App
 * @module NetworkOptimizer
 * @description Top-level layout for the Enterprise Network Route
 * Optimizer & ITSM Provisioner. Composes the topology-editing canvas,
 * the routing/ServiceNow control sidebar, and the response modal, and
 * wires the three domain hooks (`useNetworkTopology`, `useShortestPath`,
 * `useServiceNowRequest`) together without embedding any business
 * logic directly in the view layer.
 * @author Ojasv Singh
 */

function buildChangeRequestPayload({ sourceId, targetId, result, linkData }) {
  return {
    short_description: `Deploy optimized route ${sourceId} -> ${targetId} (OSPF metric update)`,
    category: 'Network',
    subcategory: 'Routing',
    approval: 'Requested',
    configuration_item: 'Core-WAN-Fabric',
    routing_path: result.path.join(' -> '),
    total_metric: result.distance,
    links_used: result.pathEdgeIds.map((edgeId) => {
      const link = linkData.find((candidate) => candidate.id === edgeId);
      return link ? `${link.source}-${link.target} (cost ${link.cost})` : edgeId;
    }),
    priority: '3 - Moderate',
    risk: 'Low',
    requested_by: 'Network Operations',
    justification: 'Applying Dijkstra shortest-path result to reduce end-to-end routing metric.',
  };
}

export default function App() {
  const topology = useNetworkTopology();
  const [sourceId, setSourceId] = useState('R1');
  const [targetId, setTargetId] = useState('R3');

  const { result, calculate } = useShortestPath(topology.linkData, sourceId, targetId);
  const serviceNow = useServiceNowRequest();

  // Keep the selected endpoints valid whenever nodes are added or
  // removed from the canvas (e.g. after Clear Canvas or a deletion
  // that happens to remove the currently selected source/destination).
  useEffect(() => {
    const availableIds = topology.nodes.map((node) => node.id);
    if (availableIds.length === 0) return;

    if (!availableIds.includes(sourceId)) {
      setSourceId(availableIds[0]);
    }
    if (!availableIds.includes(targetId)) {
      setTargetId(availableIds[1] ?? availableIds[0]);
    }
  }, [topology.nodes, sourceId, targetId]);

  const handleTriggerChangeRequest = async () => {
    if (!result || !result.reachable) return;
    const payload = buildChangeRequestPayload({ sourceId, targetId, result, linkData: topology.linkData });
    await serviceNow.trigger(payload);
  };

  const routers = topology.nodes.map((node) => ({ id: node.id }));

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#070c17] text-slate-100">
      <header className="flex shrink-0 items-center justify-between border-b border-slate-800 bg-[#0a1120] px-5 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400 to-emerald-400">
            <Waypoints size={18} className="text-[#0a1120]" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-sm font-bold leading-tight text-slate-100">
              Enterprise Network Route Optimizer &amp; ITSM Provisioner
            </h1>
            <p className="font-mono text-[11px] leading-tight text-slate-500">
              Dynamic Topology Builder × Dijkstra Engine × ServiceNow Change Management
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div
            className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 sm:flex ${
              serviceNow.config.mode === 'live'
                ? 'border-red-400/30 bg-red-400/10'
                : 'border-emerald-400/30 bg-emerald-400/10'
            }`}
          >
            {serviceNow.config.mode === 'live' ? (
              <RadioTower size={12} className="text-red-400" />
            ) : (
              <Radio size={12} className="text-emerald-400" />
            )}
            <span
              className={`font-mono text-[10px] uppercase tracking-widest ${
                serviceNow.config.mode === 'live' ? 'text-red-300' : 'text-emerald-300'
              }`}
            >
              {serviceNow.config.mode === 'live' ? 'Live Mode' : 'Demo Mode'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-500">
            <GraduationCap size={15} />
            <span className="font-mono text-[11px]">IT304P — Project Internship</span>
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <ControlSidebar
          routers={routers}
          sourceId={sourceId}
          targetId={targetId}
          onSourceChange={setSourceId}
          onTargetChange={setTargetId}
          onCalculate={calculate}
          result={result}
          config={serviceNow.config}
          onConfigChange={serviceNow.updateConfig}
          onTriggerChangeRequest={handleTriggerChangeRequest}
          isSubmitting={serviceNow.isSubmitting}
        />

        <main className="relative min-w-0 flex-1">
          <ReactFlowProvider>
            <NetworkCanvas
              nodes={topology.nodes}
              linkData={topology.linkData}
              sourceId={sourceId}
              targetId={targetId}
              pathNodeIds={result?.reachable ? result.path : []}
              pathEdgeIds={result?.reachable ? result.pathEdgeIds : []}
              onNodesChange={topology.onNodesChange}
              onConnect={topology.onConnect}
              addRouterNode={topology.addRouterNode}
              deleteSelectedNodes={topology.deleteSelectedNodes}
              updateLinkCost={topology.updateLinkCost}
              deleteLink={topology.deleteLink}
              deleteLinks={topology.deleteLinks}
              loadDefaultTopology={topology.loadDefaultTopology}
              clearCanvas={topology.clearCanvas}
            />
          </ReactFlowProvider>
        </main>
      </div>

      <ServiceNowModal isOpen={serviceNow.isModalOpen} onClose={serviceNow.closeModal} result={serviceNow.lastResult} />
    </div>
  );
}
