import React, { useState, useMemo, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Settings, Speaker, Activity, Box, ChevronDown, ChevronRight, Maximize2, Info, Zap, Sliders, Save, FolderOpen, Trash2, Plus } from 'lucide-react';
import { DEFAULT_DRIVER } from './engine/driver';
import { calculateClosedBoxResponse, calculateVentedBoxResponse } from './engine/acoustics';
import { getSavedDrivers, saveDriverToStorage, deleteDriverFromStorage } from './engine/storage';
import { DeleteConfirmDialog, SettingsDialog } from './dialogs';

// Collapsible Section Component
const Section = ({ title, icon: Icon, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: 'var(--space-md)' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'var(--space-md)',
          background: 'transparent',
          border: 'none',
          color: 'var(--text-primary)',
          cursor: 'pointer',
          borderBottom: isOpen ? '1px solid var(--border-subtle)' : 'none'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
          <Icon size={16} color="var(--accent-primary)" />
          <span style={{ fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{title}</span>
        </div>
        {isOpen ? <ChevronDown size={16} color="var(--text-secondary)" /> : <ChevronRight size={16} color="var(--text-secondary)" />}
      </button>

      {isOpen && (
        <div style={{ padding: 'var(--space-md)', backgroundColor: 'rgba(0,0,0,0.2)' }}>
          {children}
        </div>
      )}
    </div>
  );
};

function App() {
  // State
  const [driver, setDriver] = useState(DEFAULT_DRIVER);
  const [box, setBox] = useState({
    type: 'vented',        // 'closed' or 'vented'
    enclosureShape: 'box', // 'box' or 'cylinder'
    volume: 50,            // Liters
    tuning: 40,            // Hz (for vented)
    portShape: 'rectangle',// 'rectangle' or 'cylinder'
    ql: 7                  // Leakage loss
  });
  const [savedDrivers, setSavedDrivers] = useState([]);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showLoadDialog, setShowLoadDialog] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [driverToDelete, setDriverToDelete] = useState(null);
  const [showSettings, setShowSettings] = useState(false);

  // Load saved drivers on mount
  useEffect(() => {
    setSavedDrivers(getSavedDrivers());
  }, []);

  // Handlers
  const handleDriverChange = (e) => {
    const { name, value } = e.target;
    setDriver(prev => ({
      ...prev,
      [name]: name === 'name' ? value : parseFloat(value) || 0
    }));
  };

  const handleBoxChange = (e) => {
    const { name, value } = e.target;
    setBox(prev => ({
      ...prev,
      [name]: name === 'type' ? value : parseFloat(value) || 0
    }));
  };

  const handleSaveDriver = () => {
    const updated = saveDriverToStorage(driver);
    setSavedDrivers(updated);
    setShowSaveDialog(false);
  };

  const handleLoadDriver = (savedDriver) => {
    setDriver(savedDriver);
    setShowLoadDialog(false);
  };

  const handleDeleteDriver = (name) => {
    setDriverToDelete(name);
    setShowDeleteConfirm(true);
  };

  const confirmDeleteDriver = () => {
    if (driverToDelete) {
      const updated = deleteDriverFromStorage(driverToDelete);
      setSavedDrivers(updated);
      setDriverToDelete(null);
    }
    setShowDeleteConfirm(false);
  };

  const handleNewDriver = () => {
    setDriver({ ...DEFAULT_DRIVER, name: 'New Driver ' + new Date().getTime() });
  };

  // Calculation
  const { data: graphData, stats } = useMemo(() => {
    const data = [];
    const startFreq = 10;
    const endFreq = 1000;
    const points = 200; // Higher resolution

    let maxDb = -Infinity;
    let f3 = null;
    let lastDb = -Infinity;

    for (let i = 0; i < points; i++) {
      const f = startFreq * Math.pow(endFreq / startFreq, i / (points - 1));
      let db = 0;

      if (box.type === 'closed') {
        db = calculateClosedBoxResponse(f, {
          fs: driver.fs,
          qts: driver.qts,
          vas: driver.vas,
          vBox: box.volume
        });
      } else {
        db = calculateVentedBoxResponse(f, {
          fs: driver.fs,
          qts: driver.qts,
          vas: driver.vas,
          vBox: box.volume,
          fb: box.tuning,
          ql: box.ql
        });
      }

      // Track stats
      if (db > maxDb) maxDb = db;

      // Rough F3 approximation
      if (lastDb > -3 && db <= -3) {
        f3 = f;
      }
      lastDb = db;

      data.push({
        f: parseFloat(f.toFixed(1)),
        db: parseFloat(db.toFixed(2))
      });
    }

    return {
      data,
      stats: {
        f3: f3 ? f3.toFixed(1) : 'N/A',
        peak: maxDb.toFixed(1)
      }
    };
  }, [driver, box]);

  return (
    <div className="app-container" style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{
        height: '56px',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 var(--space-lg)',
        backgroundColor: 'var(--bg-panel)',
        zIndex: 10
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
          <div style={{
            width: '32px', height: '32px',
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-hover))',
            borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 10px var(--accent-glow)'
          }}>
            <Activity size={20} color="white" />
          </div>
          <h1 style={{ fontSize: '1.1rem', fontWeight: 700, letterSpacing: '-0.02em' }}>WebISD <span style={{ opacity: 0.4, fontWeight: 400 }}>Pro</span></h1>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
          <button
            className="btn"
            onClick={handleNewDriver}
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-xs)'
            }}
          >
            <Plus size={16} /> New
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setShowSaveDialog(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-xs)'
            }}
          >
            <Save size={16} /> Save
          </button>
          <button
            className="btn"
            onClick={() => setShowLoadDialog(true)}
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-xs)'
            }}
          >
            <FolderOpen size={16} /> Load
          </button>
          <button className="btn" onClick={() => setShowSettings(true)} style={{ color: 'var(--text-secondary)' }}><Settings size={18} /></button>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* Sidebar (Controls) */}
        <aside style={{
          width: '380px',
          borderRight: '1px solid var(--border-subtle)',
          backgroundColor: 'var(--bg-panel)',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
        }}>
          <div style={{ padding: 'var(--space-lg)' }}>

            {/* Driver Section */}
            <div style={{ marginBottom: 'var(--space-xl)' }}>
              <div className="section-header" style={{ color: 'var(--accent-purple)' }}>
                <Speaker size={14} style={{ color: 'var(--accent-purple)' }} /> Driver Configuration
              </div>

              <div className="input-group" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="input-label">Model Name</label>
                <input
                  type="text"
                  name="name"
                  className="input-field"
                  value={driver.name}
                  onChange={handleDriverChange}
                  style={{ fontWeight: 600, color: 'var(--accent-primary)' }}
                />
              </div>

              <Section title="Thiele/Small Parameters" icon={Sliders} defaultOpen={true}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                  <div className="input-group">
                    <label className="input-label">Fs <span style={{ opacity: 0.5 }}>(Hz)</span></label>
                    <input type="number" name="fs" className="input-field" value={driver.fs} onChange={handleDriverChange} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Vas <span style={{ opacity: 0.5 }}>(L)</span></label>
                    <input type="number" name="vas" className="input-field" value={driver.vas} onChange={handleDriverChange} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Qts</label>
                    <input type="number" name="qts" className="input-field" value={driver.qts} onChange={handleDriverChange} step="0.01" />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Qes</label>
                    <input type="number" name="qes" className="input-field" value={driver.qes || ''} onChange={handleDriverChange} step="0.01" />
                  </div>
                </div>
              </Section>

              <Section title="Advanced Parameters" icon={Zap}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                  <div className="input-group">
                    <label className="input-label">Qms</label>
                    <input type="number" name="qms" className="input-field" value={driver.qms || ''} onChange={handleDriverChange} step="0.01" />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Znom <span style={{ opacity: 0.5 }}>(Ω)</span></label>
                    <input type="number" name="znom" className="input-field" value={driver.znom || ''} onChange={handleDriverChange} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Re <span style={{ opacity: 0.5 }}>(Ω)</span></label>
                    <input type="number" name="re" className="input-field" value={driver.re || ''} onChange={handleDriverChange} step="0.1" />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Sd <span style={{ opacity: 0.5 }}>(cm²)</span></label>
                    <input type="number" name="sd" className="input-field" value={driver.sd || ''} onChange={handleDriverChange} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Xmax <span style={{ opacity: 0.5 }}>(mm)</span></label>
                    <input type="number" name="xmax" className="input-field" value={driver.xmax || ''} onChange={handleDriverChange} step="0.1" />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Pe <span style={{ opacity: 0.5 }}>(W)</span></label>
                    <input type="number" name="pe" className="input-field" value={driver.pe || ''} onChange={handleDriverChange} />
                  </div>
                </div>
              </Section>
            </div>

            {/* Box Section */}
            <div>
              <div className="section-header" style={{ color: 'var(--accent-orange)' }}>
                <Box size={14} style={{ color: 'var(--accent-orange)' }} /> Enclosure Design
              </div>

              <div className="card">
                <div className="input-group" style={{ marginBottom: 'var(--space-md)' }}>
                  <label className="input-label">Enclosure Type</label>
                  <select name="type" className="input-field" value={box.type} onChange={handleBoxChange}>
                    <option value="closed">Closed (Sealed)</option>
                    <option value="vented">Vented (Ported)</option>
                  </select>
                </div>

                <div className="input-group" style={{ marginBottom: 'var(--space-md)' }}>
                  <label className="input-label">Enclosure Shape</label>
                  <select name="enclosureShape" className="input-field" value={box.enclosureShape} onChange={handleBoxChange}>
                    <option value="box">Box (Rectangular)</option>
                    <option value="cylinder">Cylinder</option>
                  </select>
                </div>

                <div className="input-group" style={{ marginBottom: 'var(--space-md)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <label className="input-label">Volume</label>
                    <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontFamily: 'JetBrains Mono' }}>{box.volume} L</span>
                  </div>
                  <input
                    type="range"
                    name="volume"
                    min="1"
                    max="200"
                    value={box.volume}
                    onChange={handleBoxChange}
                  />
                </div>

                {box.type === 'vented' && (
                  <>
                    <div className="input-group" style={{ marginBottom: 'var(--space-md)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <label className="input-label">Tuning Frequency</label>
                        <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontFamily: 'JetBrains Mono' }}>{box.tuning} Hz</span>
                      </div>
                      <input
                        type="range"
                        name="tuning"
                        min="10"
                        max="100"
                        value={box.tuning}
                        onChange={handleBoxChange}
                      />
                    </div>

                    <div className="input-group">
                      <label className="input-label">Port Shape</label>
                      <select name="portShape" className="input-field" value={box.portShape} onChange={handleBoxChange}>
                        <option value="rectangle">Rectangle</option>
                        <option value="cylinder">Cylinder</option>
                      </select>
                    </div>
                  </>
                )}
              </div>
            </div>

          </div>
        </aside>

        {/* Graph Area */}
        <section style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>

          {/* Graph Toolbar */}
          <div style={{
            height: '48px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 var(--space-md)',
            backgroundColor: 'rgba(0,0,0,0.2)'
          }}>
            <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>TRANSFER FUNCTION MAGNITUDE</span>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
              <button className="btn" style={{ padding: '4px 8px', fontSize: '0.75rem', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
                <Maximize2 size={14} style={{ marginRight: 6 }} /> Fullscreen
              </button>
            </div>
          </div>

          {/* Chart Container */}
          <div style={{ flex: 1, padding: 'var(--space-md)', position: 'relative' }}>
            <div className="glass-panel" style={{ width: '100%', height: '100%', borderRadius: 'var(--radius-lg)', padding: 'var(--space-md) var(--space-md) 0 var(--space-md)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={graphData} margin={{ top: 20, right: 30, bottom: 20, left: 10 }}>
                  <defs>
                    <linearGradient id="colorDb" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis
                    dataKey="f"
                    type="number"
                    domain={[10, 1000]}
                    scale="log"
                    allowDataOverflow
                    stroke="var(--text-muted)"
                    tickFormatter={(tick) => tick}
                    ticks={[10, 20, 50, 100, 200, 500, 1000]}
                    tick={{ fontSize: 11, fontFamily: 'JetBrains Mono' }}
                    tickLine={false}
                    axisLine={false}
                    dy={10}
                  />
                  <YAxis
                    domain={[-24, 6]}
                    stroke="var(--text-muted)"
                    label={{ value: 'dB', angle: -90, position: 'insideLeft', fill: 'var(--text-muted)', style: { textAnchor: 'middle', fontSize: 11 } }}
                    tick={{ fontSize: 11, fontFamily: 'JetBrains Mono' }}
                    tickLine={false}
                    axisLine={false}
                    dx={-10}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(9, 9, 11, 0.95)',
                      borderColor: 'var(--border-subtle)',
                      borderRadius: '8px',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
                      color: 'var(--text-primary)',
                      fontSize: '0.8rem'
                    }}
                    itemStyle={{ color: 'var(--accent-primary)' }}
                    labelFormatter={(f) => <span style={{ color: 'var(--text-secondary)', fontFamily: 'JetBrains Mono' }}>{f} Hz</span>}
                    formatter={(value) => [<span style={{ fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'JetBrains Mono' }}>{value} dB</span>, 'Magnitude']}
                    cursor={{ stroke: 'var(--text-muted)', strokeWidth: 1, strokeDasharray: '4 4' }}
                  />
                  <ReferenceLine y={-3} stroke="var(--text-muted)" strokeDasharray="3 3" strokeOpacity={0.5} label={{ position: 'right', value: '-3dB', fill: 'var(--text-muted)', fontSize: 10 }} />
                  <ReferenceLine y={0} stroke="var(--text-primary)" strokeOpacity={0.2} />

                  <Area
                    type="monotone"
                    dataKey="db"
                    stroke="var(--accent-primary)"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 6, fill: 'var(--accent-primary)', stroke: 'var(--bg-app)', strokeWidth: 3 }}
                    style={{ filter: 'drop-shadow(0 0 8px var(--accent-glow))' }}
                    fill="url(#colorDb)"
                    fillOpacity={1}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Quick Stats Overlay */}
            <div style={{
              position: 'absolute',
              top: 'var(--space-lg)',
              right: 'var(--space-lg)',
              display: 'flex',
              gap: 'var(--space-md)'
            }}>
              <div className="glass-panel" style={{ padding: '8px 16px', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', alignItems: 'center', borderColor: 'rgba(168, 85, 247, 0.3)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>F3</span>
                <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-purple)', fontFamily: 'JetBrains Mono' }}>{stats.f3} <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Hz</span></span>
              </div>
              <div className="glass-panel" style={{ padding: '8px 16px', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', alignItems: 'center', borderColor: 'rgba(16, 185, 129, 0.3)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Peak</span>
                <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-green)', fontFamily: 'JetBrains Mono' }}>{stats.peak} <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>dB</span></span>
              </div>
            </div>

          </div>
        </section>

      </main>

      {/* Save Dialog */}
      {showSaveDialog && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }} onClick={() => setShowSaveDialog(false)}>
          <div className="glass-panel" style={{
            width: '400px',
            padding: 'var(--space-xl)',
            borderRadius: 'var(--radius-lg)'
          }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 'var(--space-md)', color: 'var(--text-primary)' }}>
              Save Driver Configuration
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)' }}>
              This will save <strong style={{ color: 'var(--accent-primary)' }}>{driver.name}</strong> to your browser's local storage.
            </p>
            <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'flex-end' }}>
              <button
                className="btn"
                onClick={() => setShowSaveDialog(false)}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              >
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleSaveDriver}>
                <Save size={16} style={{ marginRight: 6 }} /> Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Load Dialog */}
      {showLoadDialog && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }} onClick={() => setShowLoadDialog(false)}>
          <div className="glass-panel" style={{
            width: '500px',
            maxHeight: '600px',
            padding: 'var(--space-xl)',
            borderRadius: 'var(--radius-lg)',
            display: 'flex',
            flexDirection: 'column'
          }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 'var(--space-md)', color: 'var(--text-primary)' }}>
              Load Driver Configuration
            </h2>

            {savedDrivers.length === 0 ? (
              <div style={{
                padding: 'var(--space-xl)',
                textAlign: 'center',
                color: 'var(--text-secondary)',
                fontSize: '0.875rem'
              }}>
                <Speaker size={48} style={{ opacity: 0.3, margin: '0 auto var(--space-md)' }} />
                <p>No saved drivers yet.</p>
                <p style={{ marginTop: 'var(--space-xs)' }}>Configure a driver and click Save to get started.</p>
              </div>
            ) : (
              <div style={{
                flex: 1,
                overflowY: 'auto',
                marginBottom: 'var(--space-lg)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-sm)'
              }}>
                {savedDrivers.map((savedDriver, idx) => (
                  <div
                    key={idx}
                    className="card"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                      transition: 'all var(--transition-fast)'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent-primary)'}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-subtle)'}
                  >
                    <div onClick={() => handleLoadDriver(savedDriver)} style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                        {savedDriver.name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'JetBrains Mono' }}>
                        Fs: {savedDriver.fs}Hz • Qts: {savedDriver.qts} • Vas: {savedDriver.vas}L
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteDriver(savedDriver.name);
                      }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        padding: 'var(--space-sm)',
                        borderRadius: 'var(--radius-sm)',
                        transition: 'all var(--transition-fast)'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#ef4444';
                        e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = 'var(--text-muted)';
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'flex-end' }}>
              <button
                className="btn"
                onClick={() => setShowLoadDialog(false)}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        show={showDeleteConfirm}
        driverName={driverToDelete}
        onConfirm={confirmDeleteDriver}
        onCancel={() => setShowDeleteConfirm(false)}
      />

      {/* Settings Dialog */}
      <SettingsDialog
        show={showSettings}
        savedDriversCount={savedDrivers.length}
        onClose={() => setShowSettings(false)}
      />
    </div>
  );
}

export default App;
