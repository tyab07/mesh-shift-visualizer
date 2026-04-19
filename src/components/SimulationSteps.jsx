import React from 'react';

/**
 * SimulationSteps
 * ---------------------------------------------------------------------------
 * Shows three small, static snapshots of the mesh (Initial, After Stage 1,
 * Final) so the user can verify the transformation at a glance, independent
 * of the animated main grid.
 * ---------------------------------------------------------------------------
 */
function MiniGrid({ grid, side }) {
  const cellPx = Math.max(26, Math.min(44, Math.round(240 / side)));
  return (
    <div
      className="mini-grid"
      style={{
        gridTemplateColumns: `repeat(${side}, ${cellPx}px)`,
        gridTemplateRows: `repeat(${side}, ${cellPx}px)`,
      }}
    >
      {grid.flat().map((v, i) => (
        <div key={i} className="mini-cell">
          {v}
        </div>
      ))}
    </div>
  );
}

function SimulationSteps({ states }) {
  if (!states) {
    return (
      <section className="panel steps-panel">
        <h2 className="panel-title">Simulation Steps</h2>
        <div className="empty-state">
          Start a simulation to see the three snapshots.
        </div>
      </section>
    );
  }

  const { initial, afterRow, afterColumn, side } = states;

  return (
    <section className="panel steps-panel">
      <h2 className="panel-title">Simulation Steps</h2>
      <div className="steps-grid">
        <div className="step-card">
          <div className="step-heading">Initial State</div>
          <MiniGrid grid={initial} side={side} />
        </div>
        <div className="step-arrow">→</div>
        <div className="step-card">
          <div className="step-heading">After Stage 1 (Row Shift)</div>
          <MiniGrid grid={afterRow} side={side} />
        </div>
        <div className="step-arrow">→</div>
        <div className="step-card">
          <div className="step-heading">Final State (Column Shift)</div>
          <MiniGrid grid={afterColumn} side={side} />
        </div>
      </div>
    </section>
  );
}

export default SimulationSteps;
