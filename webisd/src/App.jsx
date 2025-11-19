import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Settings, Speaker, Activity, Box } from 'lucide-react';
import { DEFAULT_DRIVER } from './engine/driver';
import { calculateClosedBoxResponse, calculateVentedBoxResponse } from './engine/acoustics';

function App() {
  // State
  const [driver, setDriver] = useState(DEFAULT_DRIVER);
  const [box, setBox] = useState({
    type: 'vented', // 'closed' or 'vented'
    volume: 50,     // Liters
    tuning: 40,     // Hz (for vented)
    ql: 7           // Leakage loss
  });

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

  // Calculation
  const graphData = useMemo(() => {
    const data = [];
    // Generate log-spaced frequencies from 10Hz to 1000Hz
    // 100 points
    const startFreq = 10;
    const endFreq = 1000;
    const points = 100;

    for (let i = 0; i < points; i++) {
      // Logarithmic scale: f = start * (end/start)^(i/points)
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

      data.push({
        f: parseFloat(f.toFixed(1)),
        db: parseFloat(db.toFixed(2))
      });
    }
    return data;
  }, [driver, box]);

  return (
    <div className="app-container" style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{
        height: '60px',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 var(--space-md)',
        backgroundColor: 'var(--bg-panel)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
          <Activity size={24} color="var(--accent-primary)" />
          <h1 style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.02em' }}>WebISD</h1>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* Sidebar (Controls) */}
        <aside style={{
          width: '400px',
          borderRight: '1px solid var(--border-subtle)',
          backgroundColor: 'var(--bg-panel)',
          overflowY: 'auto',
          padding: 'var(--space-lg)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-xl)'
        }}>
          <div>
            <h2 style={{
              fontSize: '0.875rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--accent-primary)',
              marginBottom: 'var(--space-md)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
              fontWeight: 600
            }}>
              <Speaker size={18} /> Driver Parameters
            </h2>

            <div className="input-group" style={{ marginBottom: 'var(--space-lg)' }}>
              <label className="input-label">Model Name</label>
              <input
                type="text"
                name="name"
                className="input-field"
                value={driver.name}
                onChange={handleDriverChange}
                style={{ fontSize: '1rem', fontWeight: 500 }}
              />
            </div>

            {/* General / Fundamental */}
            <div style={{ marginBottom: 'var(--space-lg)', padding: 'var(--space-md)', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)' }}>
              <h3 style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-md)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border-subtle)', paddingBottom: 'var(--space-xs)' }}>Fundamental</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-md)' }}>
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
                <div className="input-group">
                  <label className="input-label">Qms</label>
                  <input type="number" name="qms" className="input-field" value={driver.qms || ''} onChange={handleDriverChange} step="0.01" />
                </div>
                <div className="input-group">
                  <label className="input-label">Znom <span style={{ opacity: 0.5 }}>(Ω)</span></label>
                  <input type="number" name="znom" className="input-field" value={driver.znom || ''} onChange={handleDriverChange} />
                </div>
              </div>
            </div>

            {/* Electromechanical */}
            <div style={{ marginBottom: 'var(--space-lg)', padding: 'var(--space-md)', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)' }}>
              <h3 style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-md)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border-subtle)', paddingBottom: 'var(--space-xs)' }}>Electromechanical</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-md)' }}>
                <div className="input-group">
                  <label className="input-label">Re <span style={{ opacity: 0.5 }}>(Ω)</span></label>
                  <input type="number" name="re" className="input-field" value={driver.re || ''} onChange={handleDriverChange} step="0.1" />
                </div>
                <div className="input-group">
                  <label className="input-label">Le <span style={{ opacity: 0.5 }}>(mH)</span></label>
                  <input type="number" name="le" className="input-field" value={driver.le || ''} onChange={handleDriverChange} step="0.1" />
                </div>
                <div className="input-group">
                  <label className="input-label">Bl <span style={{ opacity: 0.5 }}>(Tm)</span></label>
                  <input type="number" name="bl" className="input-field" value={driver.bl || ''} onChange={handleDriverChange} step="0.1" />
                </div>
                <div className="input-group">
                  <label className="input-label">Mms <span style={{ opacity: 0.5 }}>(g)</span></label>
                  <input type="number" name="mms" className="input-field" value={driver.mms || ''} onChange={handleDriverChange} step="0.1" />
                </div>
                <div className="input-group">
                  <label className="input-label">Cms <span style={{ opacity: 0.5 }}>(mm/N)</span></label>
                  <input type="number" name="cms" className="input-field" value={driver.cms || ''} onChange={handleDriverChange} step="0.01" />
                </div>
                <div className="input-group">
                  <label className="input-label">Rms <span style={{ opacity: 0.5 }}>(kg/s)</span></label>
                  <input type="number" name="rms" className="input-field" value={driver.rms || ''} onChange={handleDriverChange} step="0.1" />
                </div>
              </div>
            </div>

            {/* Physical */}
            <div style={{ padding: 'var(--space-md)', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)' }}>
              <h3 style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-md)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border-subtle)', paddingBottom: 'var(--space-xs)' }}>Physical</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-md)' }}>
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
            </div>
          </div>

          <div>
            <h2 style={{
              fontSize: '0.875rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--accent-primary)',
              marginBottom: 'var(--space-md)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
              fontWeight: 600
            }}>
              <Box size={18} /> Box Design
            </h2>

            <div style={{ padding: 'var(--space-md)', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)' }}>
              <div className="input-group" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="input-label">Type</label>
                <select name="type" className="input-field" value={box.type} onChange={handleBoxChange}>
                  <option value="closed">Closed (Sealed)</option>
                  <option value="vented">Vented (Ported)</option>
                </select>
              </div>

              <div className="input-group" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="input-label">Volume (Liters)</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                  <input type="number" name="volume" className="input-field" value={box.volume} onChange={handleBoxChange} style={{ width: '80px' }} />
                  <input
                    type="range"
                    name="volume"
                    min="1"
                    max="200"
                    value={box.volume}
                    onChange={handleBoxChange}
                    style={{ flex: 1 }}
                  />
                </div>
              </div>

              {box.type === 'vented' && (
                <div className="input-group">
                  <label className="input-label">Tuning Freq (Hz)</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                    <input type="number" name="tuning" className="input-field" value={box.tuning} onChange={handleBoxChange} style={{ width: '80px' }} />
                    <input
                      type="range"
                      name="tuning"
                      min="10"
                      max="100"
                      value={box.tuning}
                      onChange={handleBoxChange}
                      style={{ flex: 1 }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Graph Area */}
        <section style={{ flex: 1, padding: 'var(--space-md)', display: 'flex', flexDirection: 'column' }}>
          <div className="glass-panel" style={{ flex: 1, borderRadius: 'var(--radius-lg)', padding: 'var(--space-md)', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ marginBottom: 'var(--space-md)', color: 'var(--text-secondary)' }}>Transfer Function Magnitude</h3>

            <div style={{ flex: 1, minHeight: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={graphData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                  <XAxis
                    dataKey="f"
                    type="number"
                    domain={[10, 1000]}
                    scale="log"
                    allowDataOverflow
                    stroke="var(--text-muted)"
                    tickFormatter={(tick) => tick}
                    ticks={[10, 20, 50, 100, 200, 500, 1000]}
                  />
                  <YAxis
                    domain={[-24, 6]}
                    stroke="var(--text-muted)"
                    label={{ value: 'dB', angle: -90, position: 'insideLeft', fill: 'var(--text-muted)' }}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                    itemStyle={{ color: 'var(--text-primary)' }}
                    labelFormatter={(f) => `${f} Hz`}
                    formatter={(value) => [`${value} dB`, 'Magnitude']}
                  />
                  <ReferenceLine y={-3} stroke="var(--text-secondary)" strokeDasharray="3 3" />
                  <Line
                    type="monotone"
                    dataKey="db"
                    stroke="var(--accent-primary)"
                    dot={false}
                    strokeWidth={3}
                    activeDot={{ r: 6, fill: 'var(--accent-primary)', stroke: 'var(--bg-app)', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}

export default App;
