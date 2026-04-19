import React from 'react';

/**
 * ComplexityPanel
 * ---------------------------------------------------------------------------
 * Visualises the communication cost of two different circular-shift
 * algorithms on a p-node network:
 *
 *   * 1-D Ring : min(q, p - q)
 *   * 2-D Mesh : (q mod sqrt(p)) + floor(q / sqrt(p))
 *
 * A simple CSS-only bar chart compares the two counts; no external chart
 * library is required.
 * ---------------------------------------------------------------------------
 */
function ComplexityPanel({ p, q, complexity }) {
  if (!complexity) {
    return (
      <section className="panel complexity-panel">
        <h2 className="panel-title">Complexity Analysis</h2>
        <div className="empty-state">
          Complexity will appear after you start a simulation.
        </div>
      </section>
    );
  }

  const { ringSteps, meshSteps, rowShiftAmt, colShiftAmt, side, winner } =
    complexity;
  const maxSteps = Math.max(ringSteps, meshSteps, 1);

  const verdict =
    winner === 'mesh'
      ? `Mesh is more efficient (${meshSteps} < ${ringSteps}).`
      : winner === 'ring'
      ? `Ring is more efficient (${ringSteps} < ${meshSteps}).`
      : `Both algorithms use the same number of steps (${meshSteps}).`;

  return (
    <section className="panel complexity-panel">
      <h2 className="panel-title">Complexity Analysis</h2>

      <div className="formula-grid">
        <div className="formula">
          <div className="formula-label">
            √p (mesh side)
          </div>
          <div className="formula-value">{side}</div>
        </div>
        <div className="formula">
          <div className="formula-label">
            Row shift = q mod √p
          </div>
          <div className="formula-value">
            {q} mod {side} = <strong>{rowShiftAmt}</strong>
          </div>
        </div>
        <div className="formula">
          <div className="formula-label">
            Column shift = ⌊q / √p⌋
          </div>
          <div className="formula-value">
            ⌊{q} / {side}⌋ = <strong>{colShiftAmt}</strong>
          </div>
        </div>
        <div className="formula">
          <div className="formula-label">Total mesh steps</div>
          <div className="formula-value">
            {rowShiftAmt} + {colShiftAmt} = <strong>{meshSteps}</strong>
          </div>
        </div>
        <div className="formula">
          <div className="formula-label">
            Ring steps = min(q, p − q)
          </div>
          <div className="formula-value">
            min({q}, {p - q}) = <strong>{ringSteps}</strong>
          </div>
        </div>
      </div>

      <div className="chart">
        <div className="chart-row">
          <span className="chart-label">Ring</span>
          <div className="chart-track">
            <div
              className={`chart-bar ring ${winner === 'ring' ? 'bar-winner' : ''}`}
              style={{ width: `${(ringSteps / maxSteps) * 100}%` }}
            >
              <span className="chart-bar-label">{ringSteps}</span>
            </div>
          </div>
        </div>
        <div className="chart-row">
          <span className="chart-label">Mesh</span>
          <div className="chart-track">
            <div
              className={`chart-bar mesh ${winner === 'mesh' ? 'bar-winner' : ''}`}
              style={{ width: `${(meshSteps / maxSteps) * 100}%` }}
            >
              <span className="chart-bar-label">{meshSteps}</span>
            </div>
          </div>
        </div>
      </div>

      <div className={`verdict verdict-${winner}`}>{verdict}</div>
    </section>
  );
}

export default ComplexityPanel;
