import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, BarChart, Bar } from 'recharts';
import { RefreshCw, Zap, Activity, Thermometer, Wind } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Dashboard = ({ isConnected, lastReading }) => {
    const [history, setHistory] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [historyRes, statsRes] = await Promise.all([
                axios.get(`${API_URL}/api/sensors/history`),
                axios.get(`${API_URL}/api/reports/stats?period=week`)
            ]);

            if (historyRes.data.success) {
                // Reverse to show oldest to newest in chart
                setHistory(historyRes.data.data.reverse());
            }
            if (statsRes.data.success) {
                setStats(statsRes.data.data);
            }
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Real-time update logic
    useEffect(() => {
        if (lastReading) {
            setHistory(prev => {
                const newHistory = [...prev, lastReading];
                // Limit to last 50 readings to keep chart clean
                return newHistory.length > 50 ? newHistory.slice(1) : newHistory;
            });

            // Optionally update mean stats locally or just let the dashboard refresh button handle it
            // For now, we update the history so the line chart moves in real-time
        }
    }, [lastReading]);

    return (
        <div className="main-content">
            <header style={headerStyle}>
                <div>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold' }}>System Overview</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Welcome back to your Smart Aqua Dashboard</p>
                </div>

                <div style={statusBadgeStyle(isConnected)}>
                    <Zap size={14} className={isConnected ? 'pulse' : ''} />
                    {isConnected ? 'LIVE' : 'OFFLINE'}
                </div>
            </header>

            {/* Quick Stats Cards */}
            <div className="grid" style={{ marginTop: '2rem' }}>
                <StatCard
                    title="Mean pH"
                    value={stats?.avgPh?.toFixed(2) || '0.00'}
                    icon={<Activity size={20} color="var(--primary)" />}
                    unit=""
                />
                <StatCard
                    title="Mean Temp"
                    value={stats?.avgTemp?.toFixed(2) || '0.00'}
                    icon={<Thermometer size={20} color="#f43f5e" />}
                    unit="°C"
                />
                <StatCard
                    title="Mean Turbidity"
                    value={stats?.avgTurb?.toFixed(2) || '0.00'}
                    icon={<Wind size={20} color="var(--warning)" />}
                    unit=" NTU"
                />
            </div>

            {/* Side-by-Side Charts Container */}
            <div style={chartsGridStyle}>
                {/* Line Chart */}
                <div className="glass-card" style={{ height: '450px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.125rem' }}>Real-time History (pH & Temp)</h3>
                        <button onClick={fetchData} style={refreshBtnStyle}>
                            <RefreshCw size={16} />
                        </button>
                    </div>

                    {loading ? (
                        <div style={centerStyle}>Loading history...</div>
                    ) : (
                        <ResponsiveContainer width="100%" height="90%">
                            <LineChart data={history}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                <XAxis
                                    dataKey="timestamp"
                                    tickFormatter={(val) => new Date(val).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                    stroke="#64748b"
                                    fontSize={10}
                                />
                                <YAxis stroke="#64748b" fontSize={12} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                                    itemStyle={{ fontSize: '12px' }}
                                    labelStyle={{ marginBottom: '4px', borderBottom: '1px solid #334155' }}
                                />
                                <Legend verticalAlign="top" height={36} />
                                <Line
                                    name="pH Level"
                                    type="monotone"
                                    dataKey="ph"
                                    stroke="var(--primary)"
                                    strokeWidth={3}
                                    dot={false}
                                    isAnimationActive={false} // Faster real-time response
                                />
                                <Line
                                    name="Temperature (°C)"
                                    type="monotone"
                                    dataKey="temperature"
                                    stroke="#f43f5e"
                                    strokeWidth={3}
                                    dot={false}
                                    isAnimationActive={false}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    )}
                </div>

                {/* Aggregated Bar Chart */}
                <div className="glass-card" style={{ height: '450px' }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>Statistical Comparison (Weekly)</h3>
                    <div style={{ height: '90%' }}>
                        {loading ? (
                            <div style={centerStyle}>Loading analytics...</div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={[
                                    { name: 'pH', value: stats?.avgPh },
                                    { name: 'Temp', value: stats?.avgTemp },
                                    { name: 'Turbidity', value: stats?.avgTurb ? stats.avgTurb * 10 : null }
                                ]}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                    <XAxis dataKey="name" stroke="#64748b" />
                                    <YAxis stroke="#64748b" />
                                    <Tooltip
                                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }}
                                    />
                                    <Bar dataKey="value" fill="var(--primary)" radius={[4, 4, 0, 0]} barSize={60} />
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ title, value, icon, unit = "" }) => (
    <div className="glass-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', marginBottom: '12px' }}>
            {icon}
            <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>{title}</span>
        </div>
        <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
            {value}<span style={{ fontSize: '0.875rem', fontWeight: 'normal', color: 'var(--text-muted)' }}>{unit}</span>
        </div>
    </div>
);

const chartsGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
    gap: '2rem',
    marginTop: '2rem',
};

const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
};

const statusBadgeStyle = (connected) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 12px',
    borderRadius: '99px',
    fontSize: '12px',
    fontWeight: 'bold',
    backgroundColor: connected ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
    color: connected ? 'var(--success)' : 'var(--danger)',
    border: `1px solid ${connected ? 'var(--success)' : 'var(--danger)'}`,
});

const refreshBtnStyle = {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    padding: '4px',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
};

const centerStyle = {
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--text-muted)',
};

export default Dashboard;
