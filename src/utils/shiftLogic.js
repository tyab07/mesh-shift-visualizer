/**
 * shiftLogic.js
 * ---------------------------------------------------------------------------
 * Pure functions that compute the states of a 2-stage circular q-shift on a
 * sqrt(p) x sqrt(p) mesh of p nodes.
 *
 *  Stage 1 (Row Shift)    : every node shifts data within its row by
 *                           (q mod sqrt(p)) positions to the right.
 *  Stage 2 (Column Shift) : every node shifts data within its column by
 *                           floor(q / sqrt(p)) positions downward.
 *
 * The module is intentionally framework-free so it can be unit-tested in
 * isolation and reused from any React component.
 * ---------------------------------------------------------------------------
 */

/**
 * Return true when n is a perfect square (and >= 1).
 */
export function isPerfectSquare(n) {
  if (!Number.isInteger(n) || n < 1) return false;
  const r = Math.round(Math.sqrt(n));
  return r * r === n;
}

/**
 * Validate p and q. Throws an Error with a user-friendly message on failure.
 */
export function validateInputs(p, q) {
  if (!Number.isInteger(p) || p < 4 || p > 64) {
    throw new Error('p must be an integer between 4 and 64.');
  }
  if (!isPerfectSquare(p)) {
    throw new Error('p must be a perfect square (4, 9, 16, 25, 36, 49, 64).');
  }
  if (!Number.isInteger(q) || q < 1 || q >= p) {
    throw new Error('q must be an integer with 1 <= q < p.');
  }
}

/**
 * Build the initial grid where grid[r][c] = r * side + c.
 * Returned as a 2D array of integers.
 */
export function buildInitialGrid(p) {
  const side = Math.sqrt(p);
  const grid = [];
  for (let r = 0; r < side; r++) {
    const row = [];
    for (let c = 0; c < side; c++) row.push(r * side + c);
    grid.push(row);
  }
  return grid;
}

/**
 * Perform an in-row circular right shift by s on every row.
 * Returns a brand new 2D array (the input is untouched).
 */
export function rowShift(grid, s) {
  const side = grid.length;
  const shiftAmt = ((s % side) + side) % side;
  const out = [];
  for (let r = 0; r < side; r++) {
    const row = new Array(side);
    for (let c = 0; c < side; c++) {
      // destination column = (c + shiftAmt) mod side
      row[(c + shiftAmt) % side] = grid[r][c];
    }
    out.push(row);
  }
  return out;
}

/**
 * Perform an in-column circular downward shift by t on every column.
 * Returns a brand new 2D array.
 */
export function columnShift(grid, t) {
  const side = grid.length;
  const shiftAmt = ((t % side) + side) % side;
  const out = Array.from({ length: side }, () => new Array(side));
  for (let c = 0; c < side; c++) {
    for (let r = 0; r < side; r++) {
      // destination row = (r + shiftAmt) mod side
      out[(r + shiftAmt) % side][c] = grid[r][c];
    }
  }
  return out;
}

/**
 * Compute every grid state needed by the UI:
 *   - initial       : the starting grid
 *   - afterRow      : grid after Stage 1
 *   - afterColumn   : grid after Stage 2 (final)
 *   - rowShiftAmt   : q mod sqrt(p)
 *   - colShiftAmt   : floor(q / sqrt(p))
 *   - side          : sqrt(p)
 */
export function computeShiftStates(p, q) {
  validateInputs(p, q);
  const side = Math.sqrt(p);
  const rowShiftAmt = q % side;
  const colShiftAmt = Math.floor(q / side);

  const initial = buildInitialGrid(p);
  const afterRow = rowShift(initial, rowShiftAmt);
  const afterColumn = columnShift(afterRow, colShiftAmt);

  return {
    side,
    rowShiftAmt,
    colShiftAmt,
    initial,
    afterRow,
    afterColumn,
  };
}

/**
 * Cost models for the complexity panel.
 *
 * Ring (1-D) circular shift : min(q, p - q) communication steps.
 * 2-D Mesh shift            : (q mod sqrt(p)) + floor(q / sqrt(p)) steps.
 */
export function computeComplexity(p, q) {
  validateInputs(p, q);
  const side = Math.sqrt(p);
  const rowShiftAmt = q % side;
  const colShiftAmt = Math.floor(q / side);
  const ringSteps = Math.min(q, p - q);
  const meshSteps = rowShiftAmt + colShiftAmt;
  let winner;
  if (meshSteps < ringSteps) winner = 'mesh';
  else if (meshSteps > ringSteps) winner = 'ring';
  else winner = 'tie';
  return { ringSteps, meshSteps, rowShiftAmt, colShiftAmt, side, winner };
}
