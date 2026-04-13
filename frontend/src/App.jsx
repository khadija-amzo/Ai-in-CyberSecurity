import React, { useState } from 'react';
import { Shield, LayoutDashboard, FileText, Settings, Lock } from 'lucide-react';
import Dashboard from './components/Dashboard';
import UploadSection from './components/UploadSection';
import AdminPanel from './components/AdminPanel';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'upload':
        return <UploadSection />;
      case 'admin':
        return <AdminPanel />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Shield size={32} color="#06b6d4" />
          <span>CYBER-IDS AI</span>
        </div>
        <div className="nav-links">
          <div 
            className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <LayoutDashboard size={18} /> Dashboard
          </div>
          <div 
            className={`nav-link ${activeTab === 'upload' ? 'active' : ''}`}
            onClick={() => setActiveTab('upload')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <FileText size={18} /> Analyse CSV
          </div>
          <div 
            className={`nav-link ${activeTab === 'admin' ? 'active' : ''}`}
            onClick={() => setActiveTab('admin')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Lock size={18} /> Admin
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e' }}></div>
          <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>SYSTEME ACTIF</span>
        </div>
      </nav>

      <main className="main-content">
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {renderContent()}
        </div>
      </main>

      <footer style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.875rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        © 2026 CYBER-IDS AI - Détection d'Intrusion basée sur CIC-IDS2017 & Machine Learning
      </footer>
    </div>
  );
}

export default App;
