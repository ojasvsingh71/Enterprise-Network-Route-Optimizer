import { useCallback, useEffect, useState } from 'react';
import { computeShortestPath } from '../utils/dijkstraEngine';

/**
 * @module useShortestPath
 * @description Bridges the pure `dijkstraEngine` utility to React state.
 * Exposes the last computed result plus a `calculate` trigger, and
 * automatically invalidates stale results whenever the topology or the
 * selected endpoints change so the canvas never highlights a path that
 * no longer matches the current graph.
 * @author Ojasv Singh
 */

/**
 * @param {Array<{ id: string, source: string, target: string, cost: number }>} linkData
 * @param {string} sourceId
 * @param {string} targetId
 */
export default function useShortestPath(linkData, sourceId, targetId) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    setResult(null);
  }, [linkData, sourceId, targetId]);

  const calculate = useCallback(() => {
    if (!sourceId || !targetId || sourceId === targetId) return null;
    const computed = computeShortestPath(linkData, sourceId, targetId);
    setResult(computed);
    return computed;
  }, [linkData, sourceId, targetId]);

  const reset = useCallback(() => setResult(null), []);

  return { result, calculate, reset };
}
