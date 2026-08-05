/**
 * @module DefaultTopology
 * @description Canonical 6-router demo topology (R1–R6) used to quickly
 * repopulate the canvas for presentations. Arranged as a balanced
 * hexagonal ring with three cross-fabric diagonal links, so multiple
 * candidate paths always exist between any two routers.
 * @author Ojasv Singh
 */

/** @type {Array<{ id: string, position: { x: number, y: number } }>} */
export const DEFAULT_ROUTERS = [
  { id: 'R1', position: { x: 340, y: 20 } },
  { id: 'R2', position: { x: 600, y: 140 } },
  { id: 'R3', position: { x: 600, y: 340 } },
  { id: 'R4', position: { x: 340, y: 460 } },
  { id: 'R5', position: { x: 80, y: 340 } },
  { id: 'R6', position: { x: 80, y: 140 } },
];

/** @type {Array<{ id: string, source: string, target: string, cost: number }>} */
export const DEFAULT_LINKS = [
  { id: 'e-r1-r2', source: 'R1', target: 'R2', cost: 4 },
  { id: 'e-r2-r3', source: 'R2', target: 'R3', cost: 6 },
  { id: 'e-r3-r4', source: 'R3', target: 'R4', cost: 3 },
  { id: 'e-r4-r5', source: 'R4', target: 'R5', cost: 5 },
  { id: 'e-r5-r6', source: 'R5', target: 'R6', cost: 2 },
  { id: 'e-r6-r1', source: 'R6', target: 'R1', cost: 7 },
  { id: 'e-r1-r4', source: 'R1', target: 'R4', cost: 9 },
  { id: 'e-r2-r5', source: 'R2', target: 'R5', cost: 8 },
  { id: 'e-r3-r6', source: 'R3', target: 'R6', cost: 10 },
];
