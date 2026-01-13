import React from 'react';
import { HelpCircle, BookOpen, MessageCircle } from 'lucide-react';

const About = () => {
    return (
        <div className="main-content">
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold' }}>Guide & Documentation</h1>
                <p style={{ color: 'var(--text-muted)' }}>Learn how to manage your Smart Aquarium</p>
            </header>

            <div className="grid">
                <section className="glass-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem' }}>
                        <HelpCircle color="var(--primary)" />
                        <h2 style={{ fontSize: '1.25rem' }}>How to use this App</h2>
                    </div>
                    <ul style={listStyle}>
                        <li><strong>Dashboard:</strong> View historical Trends of your water quality.</li>
                        <li><strong>Sensors:</strong> Watch real-time data and check if the pump is running.</li>
                        <li><strong>Reports:</strong> Check weekly or monthly performance summaries.</li>
                    </ul>
                </section>

                <section className="glass-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem' }}>
                        <BookOpen color="var(--primary)" />
                        <h2 style={{ fontSize: '1.25rem' }}>Water Quality Guide</h2>
                    </div>
                    <div style={{ marginBottom: '1rem' }}>
                        <h4 style={{ color: 'var(--primary)' }}>pH Balance</h4>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Most freshwater fish thrive between 6.8 and 7.6 pH.</p>
                    </div>
                    <div>
                        <h4 style={{ color: 'var(--primary)' }}>Temperature</h4>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Keep your aquarium between 24°C and 27°C for tropical fish.</p>
                    </div>
                </section>

                <section className="glass-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem' }}>
                        <MessageCircle color="var(--primary)" />
                        <h2 style={{ fontSize: '1.25rem' }}>Support</h2>
                    </div>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                        Need help with your Edge Gateway or IoT sensors?
                    </p>
                    <button style={btnStyle}>Contact Edge Support</button>
                </section>
            </div>
        </div>
    );
};

const listStyle = {
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    color: 'var(--text-muted)',
    fontSize: '0.925rem'
};

const btnStyle = {
    width: '100%',
    padding: '12px',
    backgroundColor: 'var(--primary)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontWeight: 'bold',
    cursor: 'pointer'
};

export default About;
