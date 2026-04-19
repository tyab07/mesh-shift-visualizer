import React, { useState, useEffect, useRef, useCallback } from 'react';
import ControlPanel from './components/ControlPanel.jsx';
import MeshGrid from './components/MeshGrid.jsx';
import ComplexityPanel from './components/ComplexityPanel.jsx';
import SimulationSteps from './components/SimulationSteps.jsx';
import {
  computeShiftStates,
  computeComplexity,
  rowShift,
  columnShift,
  buildInitialGrid,
} from './utils/shiftLogic.js';

/**
 * App
 * ---------------------------------------------------------------------------
 * Top-level component. Responsibilities:
 *   1. Hold user inputs (p, q) and simulation state.
 *   2. Orchestrate the animated row-by-row / column-by-column shifts.
 *   3. Feed all child components the data they need.
 *
 * Animation model:
 *   - phase 'initial' : show starting grid
 *   - phase 'row'     : highlight one row at a time, then apply row shift
 *   - phase 'column'  : highlight one column at a time, then apply col shift
 *   - phase 'done'    : final grid rendered, simulation paused
 * ---------------------------------------------------------------------------
 */
export default function App() {
  const [p, setP] = useState('16');
  const [q, setQ] = useState('5');

  // Pre-computed snapshots (initial/afterRow/afterColumn) for side-panels.
  const [states, setStates] = useState(null);
  const [complexity, setComplexity] = useState(null);

  // Live grid shown in the big animated MeshGrid.
  const [liveGrid, setLiveGrid] = useState(null);
  const [activeRow, setActiveRow] = useState(-1);
  const [activeCol, setActiveCol] = useState(-1);
  const [phase, setPhase] = useState('idle'); // idle | initial | row | column | done

  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(700);

  // Refs so the animation loop can read the latest values without re-subscribing.
  const isPlayingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);
  useEffect(() => { speedRef.current = speed; }, [speed]);

  // A cancellation token for in-flight animations.
  const animationIdRef = useRef(0);

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // Wait until `isPlaying` becomes true again (or the animation is cancelled).
  const waitWhilePaused = async (token) => {
    while (!isPlayingRef.current && animationIdRef.current === token) {
      await sleep(60);
    }
  };

  const runAnimation = useCallback(
    async (pVal, qVal) => {
      // Bump the token so any previous animation stops mutating state.
      animationIdRef.current += 1;
      const token = animationIdRef.current;

      const pre = computeShiftStates(pVal, qVal);
      setStates(pre);
      setComplexity(computeComplexity(pVal, qVal));

      const side = pre.side;

      // Start from the initial grid.
      setLiveGrid(pre.initial);
      setActiveRow(-1);
      setActiveCol(-1);
      setPhase('initial');
      setIsPlaying(true);

      await sleep(speedRef.current);
      if (animationIdRef.current !== token) return;

      // --- Stage 1: row shift, one row highlighted at a time ---------------
      setPhase('row');
      for (let r = 0; r < side; r++) {
        if (animationIdRef.current !== token) return;
        await waitWhilePaused(token);
        if (animationIdRef.current !== token) return;
        setActiveRow(r);
        await sleep(speedRef.current);
      }
      setActiveRow(-1);
      setLiveGrid(pre.afterRow);
      await sleep(Math.min(speedRef.current, 500));
      if (animationIdRef.current !== token) return;

      // --- Stage 2: column shift, one column highlighted at a time ---------
      setPhase('column');
      for (let c = 0; c < side; c++) {
        if (animationIdRef.current !== token) return;
        await waitWhilePaused(token);
        if (animationIdRef.current !== token) return;
        setActiveCol(c);
        await sleep(speedRef.current);
      }
      setActiveCol(-1);
      setLiveGrid(pre.afterColumn);

      setPhase('done');
      setIsPlaying(false);
    },
    []
  );

  const handleStart = () => {
    const pVal = Number(p);
    const qVal = Number(q);
    runAnimation(pVal, qVal);
  };

  const handleReset = () => {
    animationIdRef.current += 1; // cancel in-flight animation
    setStates(null);
    setComplexity(null);
    setLiveGrid(null);
    setActiveRow(-1);
    setActiveCol(-1);
    setPhase('idle');
    setIsPlaying(false);
  };

  const handleTogglePlay = () => {
    if (phase === 'done' || phase === 'idle') return;
    setIsPlaying((prev) => !prev);
  };

  // Convenience: side & shift amounts for the live MeshGrid title.
  const side = states ? states.side : Math.round(Math.sqrt(Number(p) || 1));
  const liveTitle =
    phase === 'idle'
      ? 'Mesh Grid'
      : phase === 'initial'
      ? 'Mesh Grid — Initial State'
      : phase === 'row'
      ? 'Mesh Grid — Stage 1: Row Shift'
      : phase === 'column'
      ? 'Mesh Grid — Stage 2: Column Shift'
      : 'Mesh Grid — Final State';

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>
          <span className="logo-dot" />
          Mesh Circular Shift Visualizer
        </h1>
        <p className="subtitle">
          Simulate a circular <code>q</code>-shift on a √p&times;√p mesh using a
          two-stage <strong>row&nbsp;+&nbsp;column</strong> algorithm.
        </p>
      </header>

      <main className="grid-layout">
        <ControlPanel
          p={p}
          setP={setP}
          q={q}
          setQ={setQ}
          onStart={handleStart}
          onReset={handleReset}
          isPlaying={isPlaying}
          onTogglePlay={handleTogglePlay}
          speed={speed}
          setSpeed={setSpeed}
          hasSimulation={!!states}
          phase={phase}
        />

        <MeshGrid
          grid={liveGrid}
          side={side}
          activeRow={activeRow}
          activeCol={activeCol}
          rowShiftAmt={states ? states.rowShiftAmt : 0}
          colShiftAmt={states ? states.colShiftAmt : 0}
          phase={phase}
          title={liveTitle}
        />

        <SimulationSteps states={states} />

        <ComplexityPanel
          p={Number(p)}
          q={Number(q)}
          complexity={complexity}
        />
      </main>

      <footer className="app-footer">
        <span>
          Built with React + Vite &middot; Deployable on Vercel
        </span>
      </footer>
    </div>
  );
}
