import React, { Suspense, useEffect, useRef, useState, useCallback } from 'react'
import { createRoot } from 'react-dom/client'
import { Canvas } from '@react-three/fiber'
import Scene from './Scene.jsx'
import Footer from './Footer.jsx'
import { defaults, presets, depthPresets, allLayers, layerLabels } from './config.js'
import './style.css'

function Choice({ title, items, active, choose }) {
  return <section>
    <h2>{title}</h2>
    <div className="choices" role="group" aria-label={title}>
      {items.map(name => <button key={name} aria-pressed={active === name} onClick={() => choose(name)}>{name}</button>)}
    </div>
  </section>
}
function Switch({ checked, onClick, children }) {
  return <button className="switch" role="switch" aria-checked={checked} onClick={onClick}>
    <span>{children}</span><i aria-hidden="true" />
  </button>
}

class RenderBoundary extends React.Component {
  constructor(props) { super(props); this.state = { failed: false } }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed ? <div role="alert" className="render-message">The 3D scene could not load. Try a browser with WebGL 2 and hardware acceleration enabled, then reload.</div> : this.props.children
  }
}
function App() {
  const [density, setDensity] = useState(defaults.density)
  const [depth, setDepth] = useState(defaults.depth)
  const [view, setView] = useState({ name: 'Full' })
  const [mode, setMode] = useState('Orbit')
  const [autoRotate, setAutoRotate] = useState(false)
  const [visible, setVisible] = useState({ ...allLayers })
  const [hidden, hide] = useState(false)
  const [counts, setCounts] = useState(null)
  const api = useRef(null)
  const changeView = useCallback(name => setView(old => old.name === name ? old : { name }), [])
  const selectView = name => setView({ name })
  const ready = counts !== null
  useEffect(() => {
    function keys(e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('button,input,select,canvas,a')) return
      if (e.key.toLowerCase() === 'h') hide(h => !h)
      if (e.key === 'Escape') hide(false)
      if (e.key.toLowerCase() === 'r') selectView('Full')
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [])
  function reset() {
    setAutoRotate(false)
    selectView('Full')
  }
  function resetAll() {
    setDensity(defaults.density); setDepth(defaults.depth); setVisible({ ...allLayers })
    setMode('Orbit'); reset()
  }
  return <main className={hidden ? 'controls-hidden' : ''}>
    <div className="stage">
      <div className="viewport">
        <RenderBoundary>
          <Canvas orthographic camera={{ position: [0, 0, 22], near: .01, far: 65 }}
            frameloop="demand" dpr={[1, 2]}
            gl={{ antialias: true, preserveDrawingBuffer: true, alpha: false }}
            fallback={<div className="render-message">This viewer requires WebGL 2.</div>}>
            <Suspense fallback={null}>
              <Scene {...{ density, depth, visible, view, mode, autoRotate, api, onCounts: setCounts, onViewChange: changeView }} />
            </Suspense>
          </Canvas>
        </RenderBoundary>
      </div>
      {!ready && <div className="loading" role="status">Preparing equations…</div>}
      <div className="stage-actions" aria-label="View actions">
        <button aria-expanded={!hidden} aria-controls="tree-controls" onClick={() => hide(!hidden)}>{hidden ? 'Show controls' : 'Hide controls'}</button>
        <button disabled={!ready} onClick={() => api.current?.zoom(.8)} aria-label="Zoom in">+</button>
        <button disabled={!ready} onClick={() => api.current?.zoom(1.25)} aria-label="Zoom out">−</button>
        <button disabled={!ready} onClick={reset} aria-label="Reset view">Reset</button>
      </div>
      <div className="gesture-hint">{mode === 'Orbit' ? 'Drag to orbit' : 'Drag to pan'} <span>·</span> Scroll or pinch to zoom</div>
    </div>
    <aside id="tree-controls" hidden={hidden}>
      <header>
        <div className="brand">LUNA v LAB</div>
        <h1>Equation Tree</h1>
        <p className="subtitle">How many equations can you recognize?</p>
      </header>
      <Choice title="View" items={['Full', 'Branch', 'Detail']} active={view.name} choose={name => { setAutoRotate(false); selectView(name) }} />
      <Choice title="Drag mode" items={['Orbit', 'Pan']} active={mode} choose={setMode} />
      <Choice title="Density" items={Object.keys(presets)} active={density} choose={setDensity} />
      <Choice title="Close-up depth" items={Object.keys(depthPresets)} active={depth} choose={setDepth} />
      <Switch checked={autoRotate} onClick={() => { setAutoRotate(!autoRotate); if (!autoRotate) changeView('Custom') }}>Auto-rotate</Switch>
      <section className="layers">
        <h2>Layers</h2>
        {Object.entries(layerLabels).map(([key, name]) => <Switch key={key} checked={visible[key]}
          onClick={() => setVisible(old => ({ ...old, [key]: !old[key] }))}>{name}</Switch>)}
      </section>
      <button className="reset-all" onClick={resetAll}>Restore defaults</button>
      <Footer />
    </aside>
  </main>
}
createRoot(document.getElementById('root')).render(<App />)
