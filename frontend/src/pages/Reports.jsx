import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { AlertTriangle, Clock, Activity, Loader2 } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Reports = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [period, setPeriod] = useState('week');

    const fetchStats = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${API_URL}/api/reports/stats?period=${period}`);
            if (res.data.success) {
                setStats(res.data.data);
            }
        } catch (err) {
            console.error('Error fetching stats:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, [period]);

    return (
        <div className="main-content">
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold' }}>Analytics & Reports</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Historical performance and anomaly detection</p>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                        onClick={() => setPeriod('week')}
                        style={periodBtnStyle(period === 'week')}
                    >
                        Last Week
                    </button>
                    <button
                        onClick={() => setPeriod('month')}
                        style={periodBtnStyle(period === 'month')}
                    >
                        Last Month
                    </button>
                </div>
            </header>

            {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '100px' }}>
                    <Loader2 size={40} className="spin-slow" color="var(--primary)" />
                </div>
            ) : (
                <>
                    <div className="grid">
                        <StatCard
                            title="Average pH"
                            value={stats?.avgPh || '0'}
                            icon={<Activity size={20} color="var(--primary)" />}
                        />
                        <StatCard
                            title="Anomaly Count"
                            value={stats?.anomalies || '0'}
                            icon={<AlertTriangle size={20} color="var(--danger)" />}
                            trend="Pollution alerts"
                        />
                        <StatCard
                            title="System Uptime"
                            value={stats?.totalReadings || '0'}
                            icon={<Clock size={20} color="var(--success)" />}
                            unit=" samples"
                        />
                    </div>

                    <div className="glass-card" style={{ marginTop: '2rem' }}>
                        <h3 style={{ marginBottom: '1.5rem' }}>Aggregated Sensor Averages</h3>
                        <div style={{ height: '300px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={[
                                    { name: 'pH', value: stats?.avgPh },
                                    { name: 'Temp', value: stats?.avgTemp },
                                    { name: 'Turbidity', value: stats?.avgTurb * 10 } // Scale for visibility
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
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

const StatCard = ({ title, value, icon, trend, unit = "" }) => (
    <div className="glass-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', marginBottom: '12px' }}>
            {icon}
            <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>{title}</span>
        </div>
        <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
            {value}<span style={{ fontSize: '0.875rem', fontWeight: 'normal', color: 'var(--text-muted)' }}>{unit}</span>
        </div>
        {trend && <div style={{ fontSize: '0.75rem', color: 'var(--danger)', marginTop: '4px' }}>{trend}</div>}
    </div>
);

const periodBtnStyle = (active) => ({
    padding: '8px 16px',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.1)',
    backgroundColor: active ? 'var(--primary)' : 'var(--bg-card)',
    color: active ? '#fff' : 'var(--text-muted)',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'all 0.2s'
});

export default Reports;
