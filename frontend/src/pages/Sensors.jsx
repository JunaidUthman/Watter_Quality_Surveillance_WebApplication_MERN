import React from 'react';
import { Droplet, Thermometer, Wind, Power } from 'lucide-react';

const Sensors = ({ lastReading }) => {
    // Demo data if no reading exists yet
    const data = lastReading || {
        ph: 7.0,
        temperature: 25,
        turbidity: 0.5,
        status: 'SAINE',
        pumpState: 'OFF'
    };

    const getPhColor = (val) => {
        if (val < 6.5 || val > 8.5) return 'var(--danger)';
        if (val < 6.8 || val > 8.2) return 'var(--warning)';
        return 'var(--success)';
    };

    const getTempColor = (val) => {
        if (val < 20 || val > 30) return 'var(--danger)';
        return 'var(--success)';
    };

    const getTurbColor = (val) => {
        if (val > 2.0) return 'var(--danger)';
        return 'var(--success)';
    };

    return (
        <div className="main-content">
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold' }}>Real-time Monitoring</h1>
                <p style={{ color: 'var(--text-muted)' }}>Live telemetry from Edge Gateway (Node-RED)</p>
            </header>

            <div className="grid">
                <SensorCard
                    title="pH Level"
                    value={data.ph}
                    unit=""
                    icon={<Droplet size={24} />}
                    color={getPhColor(data.ph)}
                />
                <SensorCard
                    title="Temperature"
                    value={data.temperature}
                    unit="°C"
                    icon={<Thermometer size={24} />}
                    color={getTempColor(data.temperature)}
                />
                <SensorCard
                    title="Turbidity"
                    value={data.turbidity}
                    unit=" NTU"
                    icon={<Wind size={24} />}
                    color={getTurbColor(data.turbidity)}
                />
            </div>

            <div className="glass-card" style={{ marginTop: '2rem' }}>
                <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    Actuators Controls
                </h3>

                <div style={actuatorGrid}>
                    <div style={actuatorItem}>
                        <div style={iconContainer(data.pumpState === 'ON')}>
                            <Power
                                size={32}
                                className={data.pumpState === 'ON' ? 'spin-slow' : ''}
                                color={data.pumpState === 'ON' ? 'var(--primary)' : 'var(--text-muted)'}
                            />
                        </div>
                        <div style={{ marginLeft: '1.5rem' }}>
                            <h4 style={{ fontSize: '1.125rem' }}>Filtration Pump</h4>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                State: <span style={{ color: data.pumpState === 'ON' ? 'var(--success)' : 'var(--text-muted)', fontWeight: 'bold' }}>
                                    {data.pumpState}
                                </span>
                            </p>
                        </div>
                    </div>

                    <div style={statusBox(data.status)}>
                        <div style={{ fontWeight: 'bold' }}>Water Status</div>
                        <div style={{ fontSize: '2rem', marginTop: '4px' }}>{data.status}</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const SensorCard = ({ title, value, unit, icon, color }) => (
    <div className="glass-card" style={{ borderLeft: `4px solid ${color}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.875rem', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.05em' }}>{title}</span>
            {icon}
        </div>
        <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>
            {value}<span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>{unit}</span>
        </div>
    </div>
);

const actuatorGrid = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '2rem',
    alignItems: 'center',
};

const actuatorItem = {
    display: 'flex',
    alignItems: 'center',
};

const iconContainer = (isActive) => ({
    width: '64px',
    height: '64px',
    borderRadius: '1rem',
    backgroundColor: isActive ? 'rgba(0, 210, 255, 0.1)' : 'rgba(255, 255, 255, 0.05)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
});

const statusBox = (status) => ({
    padding: '1.5rem',
    borderRadius: '1rem',
    textAlign: 'center',
    backgroundColor: status === 'SAINE' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
    color: status === 'SAINE' ? 'var(--success)' : 'var(--danger)',
    border: `1px solid ${status === 'SAINE' ? 'var(--success)' : 'var(--danger)'}`,
});

export default Sensors;
