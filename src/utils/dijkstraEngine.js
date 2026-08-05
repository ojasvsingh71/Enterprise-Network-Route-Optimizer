/**
 * @module DijkstraEngine
 * @description Pure, framework-agnostic implementation of Dijkstra's
 * shortest-path algorithm over an undirected weighted graph. Models
 * link-state route selection the way OSPF selects the lowest-cost path
 * between two routers, where each link's weight represents a composite
 * routing metric (bandwidth / delay).
 * @author Ojasv Singh
 */

/**
 * @typedef {Object} GraphLink
 * @property {string} id     Unique link identifier
 * @property {string} source Node id on one end of the link
 * @property {string} target Node id on the other end of the link
 * @property {number} cost   Routing metric / weight of the link
 */

/**
 * @typedef {Object} ShortestPathResult
 * @property {boolean} reachable                  Whether the destination was reached
 * @property {string[]} path                      Ordered node ids, source -> ... -> target
 * @property {string[]} pathEdgeIds                Ordered link ids used by the optimal path
 * @property {number} distance                     Total accumulated cost of the optimal path
 * @property {Record<string, number>} distances    Final shortest distance to every reachable node
 */

/**
 * Builds an undirected adjacency list from a flat link array.
 *
 * @param {GraphLink[]} links
 * @returns {{
 *   adjacency: Record<string, Array<{ neighbor: string, cost: number, edgeId: string }>>,
 *   nodeIds: Set<string>
 * }}
 */
function buildAdjacencyList(links) {
  const nodeIds = new Set();
  links.forEach(({ source, target }) => {
    nodeIds.add(source);
    nodeIds.add(target);
  });

  const adjacency = {};
  nodeIds.forEach((id) => {
    adjacency[id] = [];
  });

  links.forEach(({ id, source, target, cost }) => {
    adjacency[source].push({ neighbor: target, cost, edgeId: id });
    adjacency[target].push({ neighbor: source, cost, edgeId: id });
  });

  return { adjacency, nodeIds };
}

/**
 * Selects the unvisited node with the smallest tentative distance.
 *
 * Implemented as a linear scan rather than a binary heap. This keeps
 * the module dependency-free and is more than adequate for the router
 * topologies (tens of nodes) this application targets; a heap-backed
 * priority queue would only pay off at a much larger graph scale.
 *
 * @param {Set<string>} unvisited
 * @param {Record<string, number>} distances
 * @returns {string|null}
 */
function pickClosestUnvisitedNode(unvisited, distances) {
  let closest = null;
  let closestDistance = Infinity;

  unvisited.forEach((nodeId) => {
    if (distances[nodeId] < closestDistance) {
      closestDistance = distances[nodeId];
      closest = nodeId;
    }
  });

  return closest;
}

/**
 * Reconstructs the shortest path (node ids and the link ids that
 * connect them) by walking the `previousNode`/`previousEdge` maps
 * backwards from the target to the source.
 *
 * @param {string} targetId
 * @param {Record<string, string>} previousNode
 * @param {Record<string, string>} previousEdge
 * @returns {{ path: string[], pathEdgeIds: string[] }}
 */
function reconstructPath(targetId, previousNode, previousEdge) {
  const path = [];
  const pathEdgeIds = [];
  let node = targetId;

  while (node !== undefined) {
    path.unshift(node);
    if (previousEdge[node] !== undefined) {
      pathEdgeIds.unshift(previousEdge[node]);
    }
    node = previousNode[node];
  }

  return { path, pathEdgeIds };
}

/**
 * Computes the lowest-cost path between two nodes in a weighted,
 * undirected graph using Dijkstra's algorithm.
 *
 * @param {GraphLink[]} links     Every link currently on the canvas
 * @param {string} sourceId       Id of the source router
 * @param {string} targetId       Id of the destination router
 * @returns {ShortestPathResult}
 */
export function computeShortestPath(links, sourceId, targetId) {
  const { adjacency, nodeIds } = buildAdjacencyList(links);

  // Guarantee source/target are present even if they happen to be
  // isolated (no links), so the result always reports "unreachable"
  // rather than throwing on a missing adjacency entry.
  nodeIds.add(sourceId);
  nodeIds.add(targetId);
  if (!adjacency[sourceId]) adjacency[sourceId] = [];
  if (!adjacency[targetId]) adjacency[targetId] = [];

  const distances = {};
  const previousNode = {};
  const previousEdge = {};
  const visited = new Set();
  const unvisited = new Set(nodeIds);

  nodeIds.forEach((id) => {
    distances[id] = Infinity;
  });
  distances[sourceId] = 0;

  while (unvisited.size > 0) {
    const current = pickClosestUnvisitedNode(unvisited, distances);

    // Every remaining node is unreachable from the source.
    if (current === null) break;

    unvisited.delete(current);
    visited.add(current);

    if (current === targetId) break;

    adjacency[current].forEach(({ neighbor, cost, edgeId }) => {
      if (visited.has(neighbor)) return;
      const candidateDistance = distances[current] + cost;
      if (candidateDistance < distances[neighbor]) {
        distances[neighbor] = candidateDistance;
        previousNode[neighbor] = current;
        previousEdge[neighbor] = edgeId;
      }
    });
  }

  if (distances[targetId] === Infinity) {
    return { reachable: false, path: [], pathEdgeIds: [], distance: Infinity, distances };
  }

  const { path, pathEdgeIds } = reconstructPath(targetId, previousNode, previousEdge);

  return {
    reachable: true,
    path,
    pathEdgeIds,
    distance: distances[targetId],
    distances,
  };
}

export default computeShortestPath;
