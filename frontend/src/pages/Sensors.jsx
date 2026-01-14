import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Settings, Cpu, ToggleRight, CheckCircle2, AlertCircle, Loader2, Thermometer, Droplet, Wind, Zap } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Sensors = () => {
    const [sensors, setSensors] = useState([]);
    const [actuators, setActuators] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [sensorRes, actuatorRes] = await Promise.all([
                axios.get(`${API_URL}/api/sensors`),
                axios.get(`${API_URL}/api/actuators`)
            ]);

            if (sensorRes.data.success) setSensors(sensorRes.data.data);
            if (actuatorRes.data.success) setActuators(actuatorRes.data.data);
        } catch (err) {
            console.error('Error fetching hardware health:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const getFuncIcon = (func) => {
        switch (func.toLowerCase()) {
            case 'ph': return <Droplet size={18} color="var(--primary)" />;
            case 'temperature': return <Thermometer size={18} color="#f43f5e" />;
            case 'turbidity': return <Wind size={18} color="var(--warning)" />;
            case 'tds': return <Zap size={18} color="#a855f7" />;
            case 'water_pump': return <ToggleRight size={18} color="var(--primary)" />;
            default: return <Cpu size={18} />;
        }
    };

    return (
        <div className="main-content">
            <header style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold' }}>Hardware Health</h1>
                <p style={{ color: 'var(--text-muted)' }}>Monitor and manage the status of all aquarium components</p>
            </header>

            {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '100px' }}>
                    <Loader2 size={40} className="spin-slow" color="var(--primary)" />
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>

                    {/* Sensors Table */}
                    <section>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
                            <div className="icon-box"><Cpu size={20} color="var(--primary)" /></div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>System Sensors</h2>
                        </div>
                        <div className="glass-card" style={{ padding: '0' }}>
                            <table className="health-table">
                                <thead>
                                    <tr>
                                        <th>Device Name</th>
                                        <th>Functionality</th>
                                        <th>Status</th>
                                        <th>Last Check</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sensors.map((sensor) => (
                                        <tr key={sensor._id}>
                                            <td style={{ fontWeight: '600' }}>{sensor.name}</td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {getFuncIcon(sensor.functionality)}
                                                    <span style={{ textTransform: 'capitalize' }}>{sensor.functionality}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`status-badge ${sensor.status === 'working' ? 'status-working' : 'status-broken'}`}>
                                                    {sensor.status === 'working' ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                                                    {sensor.status}
                                                </span>
                                            </td>
                                            <td style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>Today, 2:45 PM</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Actuators Table */}
                    <section>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
                            <div className="icon-box"><Settings size={20} color="var(--primary)" /></div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>System Actuators</h2>
                        </div>
                        <div className="glass-card" style={{ padding: '0' }}>
                            <table className="health-table">
                                <thead>
                                    <tr>
                                        <th>Device Name</th>
                                        <th>Functionality</th>
                                        <th>Status</th>
                                        <th>Last Operation</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {actuators.map((actuator) => (
                                        <tr key={actuator._id}>
                                            <td style={{ fontWeight: '600' }}>{actuator.name}</td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {getFuncIcon(actuator.functionality)}
                                                    <span style={{ textTransform: 'capitalize' }}>{actuator.functionality.replace('_', ' ')}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`status-badge ${actuator.status === 'working' ? 'status-working' : 'status-broken'}`}>
                                                    {actuator.status === 'working' ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                                                    {actuator.status}
                                                </span>
                                            </td>
                                            <td style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>10 mins ago</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                </div>
            )}
        </div>
    );
};

export default Sensors;
