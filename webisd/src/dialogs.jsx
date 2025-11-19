import React from 'react';
import { Trash2, Settings } from 'lucide-react';

export const DeleteConfirmDialog = ({ show, driverName, onConfirm, onCancel }) => {
    if (!show) return null;

    return (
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
        }} onClick={onCancel}>
            <div className="glass-panel" style={{
                width: '400px',
                padding: 'var(--space-xl)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid rgba(239, 68, 68, 0.3)'
            }} onClick={(e) => e.stopPropagation()}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
                    <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '50%',
                        background: 'rgba(239, 68, 68, 0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <Trash2 size={24} color="#ef4444" />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                            Delete Driver?
                        </h2>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>
                            This action cannot be undone
                        </p>
                    </div>
                </div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)' }}>
                    Are you sure you want to delete <strong style={{ color: '#ef4444' }}>{driverName}</strong>? This will permanently remove it from your saved drivers.
                </p>
                <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'flex-end' }}>
                    <button
                        className="btn"
                        onClick={onCancel}
                        style={{
                            background: 'var(--bg-card)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-primary)'
                        }}
                    >
                        Cancel
                    </button>
                    <button
                        className="btn"
                        onClick={onConfirm}
                        style={{
                            background: '#ef4444',
                            color: 'white'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = '#dc2626'}
                        onMouseLeave={(e) => e.currentTarget.style.background = '#ef4444'}
                    >
                        <Trash2 size={16} style={{ marginRight: 6 }} /> Delete
                    </button>
                </div>
            </div>
        </div>
    );
};

export const SettingsDialog = ({ show, savedDriversCount, onClose }) => {
    if (!show) return null;

    return (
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
        }} onClick={onClose}>
            <div className="glass-panel" style={{
                width: '500px',
                padding: 'var(--space-xl)',
                borderRadius: 'var(--radius-lg)'
            }} onClick={(e) => e.stopPropagation()}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
                    <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-purple))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 0 20px var(--accent-glow)'
                    }}>
                        <Settings size={24} color="white" />
                    </div>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        Settings
                    </h2>
                </div>

                <div style={{ marginBottom: 'var(--space-lg)' }}>
                    <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--space-md)' }}>
                        Application Info
                    </h3>
                    <div className="card" style={{ marginBottom: 'var(--space-md)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-sm)' }}>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Version</span>
                            <span style={{ color: 'var(--text-primary)', fontSize: '0.875rem', fontFamily: 'JetBrains Mono' }}>1.0.0</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-sm)' }}>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Theme</span>
                            <span style={{ color: 'var(--accent-primary)', fontSize: '0.875rem', fontFamily: 'JetBrains Mono' }}>Dark Blue</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Saved Drivers</span>
                            <span style={{ color: 'var(--accent-green)', fontSize: '0.875rem', fontFamily: 'JetBrains Mono' }}>{savedDriversCount}</span>
                        </div>
                    </div>

                    <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--space-md)' }}>
                        About
                    </h3>
                    <div className="card">
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                            WebISD is a web-based speaker design tool inspired by WinISD. Design and analyze speaker enclosures with real-time frequency response visualization.
                        </p>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'flex-end' }}>
                    <button
                        className="btn btn-primary"
                        onClick={onClose}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};
