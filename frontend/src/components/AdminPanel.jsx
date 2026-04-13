import React, { useState, useEffect } from 'react';
import { Settings, ShieldCheck, Database, FileText, Server, AlertCircle, Terminal } from 'lucide-react';
import axios from 'axios';

const AdminPanel = () => {
  const [status, setStatus] = useState(null);
  const [logs, setLogs] = useState([
    { id: 1, time: '14:20:01', event: 'Système initialisé', level: 'INFO' },
    { id: 2, time: '14:20:05', event: 'Modèle Random Forest chargé (CIC-IDS2017)', level: 'SUCCESS' },
    { id: 3, time: '14:22:15', event: 'Tentative de prédiction réussie', level: 'INFO' },
  ]);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/status');
        setStatus(res.data);
      } catch (err) {
        console.error("Backend offline");
      }
    };
    fetchStatus();
  }, []);

  return (
    <div className="animate-fade-in">
      <h1>Console Administration</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Gestion du modèle IA et paramètres système</p>

      <div className="dashboard-grid">
        {/* Status du modèle */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <Server size={20} color="var(--accent-primary)" />
            <h3 style={{ margin: 0 }}>État du Modèle</h3>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Fichier Modèle</span>
              <span style={{ fontWeight: 600, color: status?.model_loaded ? 'var(--success)' : 'var(--danger)' }}>
                {status?.model_loaded ? 'ACTIF (.pkl)' : 'NON TROUVÉ'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Scaler Normalisation</span>
              <span style={{ fontWeight: 600, color: status?.scaler_loaded ? 'var(--success)' : 'var(--danger)' }}>
                {status?.scaler_loaded ? 'CHARGÉ' : 'MANQUANT'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Features (Entrées)</span>
              <span style={{ fontWeight: 600 }}>{status?.features_count || 0} colonnes</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Type de Modèle</span>
              <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{status?.model_type || 'N/A'}</span>
            </div>
          </div>

          <button className="btn btn-secondary" style={{ width: '100%', marginTop: '1.5rem' }}>
            Remplacer le modèle
          </button>
        </div>

        {/* Logs Système */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <Terminal size={20} color="var(--accent-primary)" />
            <h3 style={{ margin: 0 }}>Journaux d'activités (Logs)</h3>
          </div>
          
          <div style={{ background: '#000', borderRadius: '0.5rem', padding: '1rem', fontFamily: 'monospace', fontSize: '0.875rem', height: '200px', overflowY: 'auto' }}>
            {logs.map(log => (
              <div key={log.id} style={{ marginBottom: '0.5rem', display: 'flex', gap: '1rem' }}>
                <span style={{ color: '#64748b' }}>[{log.time}]</span>
                <span style={{ color: log.level === 'SUCCESS' ? '#22c55e' : log.level === 'ERROR' ? '#ef4444' : '#3b82f6' }}>
                  {log.level}
                </span>
                <span>{log.event}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Configuration Avancée */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
         <h3>Paramètres de Sécurité</h3>
         <div style={{ display: 'flex', gap: '2rem', marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
               <input type="checkbox" defaultChecked />
               <label>Alertes par email si attaque {'>'} 90%</label>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
               <input type="checkbox" defaultChecked />
               <label>Auto-blocage IP suspectes</label>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
               <input type="checkbox" />
               <label>Logs détaillés (Debug)</label>
            </div>
         </div>
      </div>
    </div>
  );
};

export default AdminPanel;
