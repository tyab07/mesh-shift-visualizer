import React from 'react';

/**
 * MeshGrid
 * ---------------------------------------------------------------------------
 * Renders a sqrt(p) x sqrt(p) grid of nodes. Each cell shows:
 *   - its fixed node index  (top-left)
 *   - the data currently stored at that node
 *
 * The component is purely presentational; animation is orchestrated in App.
 *
 * Props:
 *   grid         : 2D number[][] - current data in each cell
 *   side         : sqrt(p)
 *   activeRow    : row index highlighted during Stage 1 animation
 *   activeCol    : col index highlighted during Stage 2 animation
 *   rowShiftAmt  : s = q mod sqrt(p)  (used for arrow direction)
 *   colShiftAmt  : t = floor(q/sqrt(p))
 *   phase        : 'idle' | 'initial' | 'row' | 'column' | 'done'
 *   title        : label above the grid
 * ---------------------------------------------------------------------------
 */
function MeshGrid({
  grid,
  side,
  activeRow = -1,
  activeCol = -1,
  rowShiftAmt = 0,
  colShiftAmt = 0,
  phase = 'idle',
  title = 'Mesh Grid',
}) {
  if (!grid || grid.length === 0) {
    return (
      <section className="panel mesh-panel">
        <h2 className="panel-title">{title}</h2>
        <div className="empty-state">
          Configure <code>p</code> and <code>q</code>, then press
          &nbsp;<strong>Start Simulation</strong>.
        </div>
      </section>
    );
  }

  // Dynamically size cells so that small meshes look big and large ones stay
  // on-screen. Clamp between 48px and 96px.
  const cellPx = Math.max(48, Math.min(96, Math.round(420 / side)));

  return (
    <section className="panel mesh-panel">
      <h2 className="panel-title">{title}</h2>

      <div
        className={`mesh-grid phase-${phase}`}
        style={{
          gridTemplateColumns: `repeat(${side}, ${cellPx}px)`,
          gridTemplateRows: `repeat(${side}, ${cellPx}px)`,
        }}
      >
        {grid.map((row, r) =>
          row.map((val, c) => {
            const isActive =
              (phase === 'row' && r === activeRow) ||
              (phase === 'column' && c === activeCol);

            let arrow = null;
            if (phase === 'row' && r === activeRow && rowShiftAmt > 0) {
              arrow = '→';
            } else if (
              phase === 'column' &&
              c === activeCol &&
              colShiftAmt > 0
            ) {
              arrow = '↓';
            }

            return (
              <div
                key={`${r}-${c}`}
                className={`cell ${isActive ? 'cell-active' : ''}`}
              >
                <span className="cell-index">
                  {r * side + c}
                </span>
                <span className="cell-value">{val}</span>
                {arrow && <span className="cell-arrow">{arrow}</span>}
              </div>
            );
          })
        )}
      </div>

      <div className="legend">
        <span className="legend-item">
          <span className="legend-swatch swatch-idx" /> Node index
        </span>
        <span className="legend-item">
          <span className="legend-swatch swatch-val" /> Data value
        </span>
        <span className="legend-item">
          <span className="legend-swatch swatch-active" /> Active during shift
        </span>
      </div>
    </section>
  );
}

export default MeshGrid;
