import React, { useState, useEffect } from 'react';
import { validateInputs } from '../utils/shiftLogic.js';

/**
 * ControlPanel
 * ---------------------------------------------------------------------------
 * Collects p and q from the user, validates them, and exposes the
 * simulation controls (Start, Reset, Play/Pause, Speed).
 * ---------------------------------------------------------------------------
 */
function ControlPanel({
  p, setP,
  q, setQ,
  onStart,
  onReset,
  isPlaying,
  onTogglePlay,
  speed,
  setSpeed,
  hasSimulation,
  phase,
}) {
  const [error, setError] = useState('');

  // Re-validate whenever p or q changes so the user gets instant feedback.
  useEffect(() => {
    try {
      validateInputs(Number(p), Number(q));
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, [p, q]);

  const handleStart = () => {
    try {
      validateInputs(Number(p), Number(q));
      setError('');
      onStart();
    } catch (e) {
      setError(e.message);
    }
  };

  const perfectSquares = [4, 9, 16, 25, 36, 49, 64];

  return (
    <section className="panel control-panel">
      <h2 className="panel-title">Control Panel</h2>

      <div className="control-grid">
        <div className="field">
          <label htmlFor="p-input">Mesh size&nbsp;<code>p</code></label>
          <input
            id="p-input"
            type="number"
            min="4"
            max="64"
            value={p}
            onChange={(e) => setP(e.target.value)}
            disabled={hasSimulation && phase !== 'idle'}
          />
          <div className="chip-row">
            {perfectSquares.map((n) => (
              <button
                key={n}
                type="button"
                className={`chip ${Number(p) === n ? 'chip-active' : ''}`}
                onClick={() => setP(String(n))}
                disabled={hasSimulation && phase !== 'idle'}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label htmlFor="q-input">Shift amount&nbsp;<code>q</code></label>
          <input
            id="q-input"
            type="number"
            min="1"
            max={Math.max(1, Number(p) - 1)}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            disabled={hasSimulation && phase !== 'idle'}
          />
          <small className="hint">
            Must satisfy&nbsp;<code>1 &le; q &lt; p</code>
          </small>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      <div className="btn-row">
        <button
          className="btn btn-primary"
          onClick={handleStart}
          disabled={!!error}
        >
          Start Simulation
        </button>
        <button
          className="btn btn-secondary"
          onClick={onTogglePlay}
          disabled={!hasSimulation}
        >
          {isPlaying ? 'Pause' : 'Play'}
        </button>
        <button className="btn btn-ghost" onClick={onReset}>
          Reset
        </button>
      </div>

      <div className="field speed-field">
        <label htmlFor="speed">
          Animation speed: <strong>{speed} ms</strong> per step
        </label>
        <input
          id="speed"
          type="range"
          min="200"
          max="1500"
          step="50"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
        />
      </div>
    </section>
  );
}

export default ControlPanel;
