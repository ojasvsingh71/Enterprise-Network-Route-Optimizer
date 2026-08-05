import { useCallback, useRef, useState } from 'react';
import { applyNodeChanges } from 'reactflow';
import { DEFAULT_ROUTERS, DEFAULT_LINKS } from '../data/defaultTopology';

/**
 * @module useNetworkTopology
 * @description Owns every piece of state required to render and edit
 * the routing canvas: router nodes, link data (source/target/cost),
 * node creation/deletion, link creation/deletion, and cost edits.
 * Keeping this logic in a dedicated hook lets `NetworkCanvas` stay a
 * thin presentational layer and lets `ControlSidebar` reuse the same
 * mutators without either component reaching into the other's state.
 * @author Ojasv Singh
 */

/**
 * @typedef {Object} LinkRecord
 * @property {string} id
 * @property {string} source
 * @property {string} target
 * @property {number} cost
 */

/**
 * Converts a lightweight router descriptor into a React Flow node.
 *
 * @param {{ id: string, position: { x: number, y: number } }} router
 * @returns {Object}
 */
function toFlowNode(router) {
  return {
    id: router.id,
    type: 'router',
    position: router.position,
    data: { label: router.id },
    draggable: true,
  };
}

/**
 * Deterministically scatters newly added nodes across the visible
 * canvas area so they never all stack on the same coordinate.
 *
 * @param {number} sequence
 * @returns {{ x: number, y: number }}
 */
function nextScatterPosition(sequence) {
  return {
    x: 120 + ((sequence * 97) % 520),
    y: 90 + ((sequence * 149) % 380),
  };
}

export default function useNetworkTopology() {
  const [nodes, setNodes] = useState(() => DEFAULT_ROUTERS.map(toFlowNode));
  const [linkData, setLinkData] = useState(() => DEFAULT_LINKS.map((link) => ({ ...link })));

  const nodeSequenceRef = useRef(DEFAULT_ROUTERS.length);
  const linkSequenceRef = useRef(DEFAULT_LINKS.length);

  /**
   * React Flow's canonical change handler — covers drag, select, and
   * remove (Delete key) changes. Removing a node also prunes any link
   * that referenced it, so the graph never holds a dangling edge.
   */
  const onNodesChange = useCallback((changes) => {
    const removedIds = changes.filter((change) => change.type === 'remove').map((change) => change.id);

    if (removedIds.length > 0) {
      setLinkData((links) => links.filter((link) => !removedIds.includes(link.source) && !removedIds.includes(link.target)));
    }

    setNodes((currentNodes) => applyNodeChanges(changes, currentNodes));
  }, []);

  /** Adds a new, unconnected router node to the canvas. */
  const addRouterNode = useCallback(() => {
    nodeSequenceRef.current += 1;
    const id = `R${nodeSequenceRef.current}`;
    const node = toFlowNode({ id, position: nextScatterPosition(nodeSequenceRef.current) });
    setNodes((currentNodes) => [...currentNodes, node]);
    return id;
  }, []);

  /** Removes every currently-selected node, and any links attached to it. */
  const deleteSelectedNodes = useCallback(() => {
    const selectedIds = nodes.filter((node) => node.selected).map((node) => node.id);
    if (selectedIds.length === 0) return;

    setNodes((currentNodes) => currentNodes.filter((node) => !node.selected));
    setLinkData((links) => links.filter((link) => !selectedIds.includes(link.source) && !selectedIds.includes(link.target)));
  }, [nodes]);

  /**
   * React Flow's `onConnect` handler. Ignores self-loops and duplicate
   * links between the same pair of nodes, then registers a new link
   * with a sensible default cost that the operator can edit inline.
   *
   * RouterNode exposes directional handles (top/right/bottom/left) so the
   * raw `source` value may be the node id itself — React Flow already
   * gives us the node ID directly as `source`/`target`, with the chosen
   * handle in `sourceHandle`/`targetHandle`. No stripping is required;
   * we just use the node IDs as-is.
   */
  const onConnect = useCallback((connection) => {
    const { source, target } = connection;
    if (!source || !target || source === target) return;

    setLinkData((links) => {
      const alreadyLinked = links.some(
        (link) =>
          (link.source === source && link.target === target) || (link.source === target && link.target === source)
      );
      if (alreadyLinked) return links;

      linkSequenceRef.current += 1;
      const newLink = {
        id: `e-${source}-${target}-${linkSequenceRef.current}`,
        source,
        target,
        cost: 1,
      };
      return [...links, newLink];
    });
  }, []);

  /** Updates the routing metric of an existing link. */
  const updateLinkCost = useCallback((linkId, newCost) => {
    setLinkData((links) => links.map((link) => (link.id === linkId ? { ...link, cost: newCost } : link)));
  }, []);

  /** Removes a single link by id (used by the inline edge delete button). */
  const deleteLink = useCallback((linkId) => {
    setLinkData((links) => links.filter((link) => link.id !== linkId));
  }, []);

  /** Removes a batch of links (used by React Flow's onEdgesDelete). */
  const deleteLinks = useCallback((linkIds) => {
    setLinkData((links) => links.filter((link) => !linkIds.includes(link.id)));
  }, []);

  /** Resets the canvas back to the default 6-router presentation topology. */
  const loadDefaultTopology = useCallback(() => {
    nodeSequenceRef.current = DEFAULT_ROUTERS.length;
    linkSequenceRef.current = DEFAULT_LINKS.length;
    setNodes(DEFAULT_ROUTERS.map(toFlowNode));
    setLinkData(DEFAULT_LINKS.map((link) => ({ ...link })));
  }, []);

  /** Wipes the canvas completely, for building a topology from scratch. */
  const clearCanvas = useCallback(() => {
    nodeSequenceRef.current = 0;
    linkSequenceRef.current = 0;
    setNodes([]);
    setLinkData([]);
  }, []);

  return {
    nodes,
    linkData,
    onNodesChange,
    onConnect,
    addRouterNode,
    deleteSelectedNodes,
    updateLinkCost,
    deleteLink,
    deleteLinks,
    loadDefaultTopology,
    clearCanvas,
  };
}
