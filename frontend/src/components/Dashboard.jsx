import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { Shield, AlertTriangle, Activity, Database, Upload, RefreshCw, Play } from 'lucide-react';
import axios from 'axios';

const COLORS = ['#22c55e', '#ef4444', '#f59e0b', '#3b82f6'];

const Dashboard = () => {
  const [stats, setStats] = useState({
    total: 0,
    attacks: 0,
    benign: 0,
    history: []
  });
  const [loading, setLoading] = useState(false);
  const [lastPrediction, setLastPrediction] = useState(null);

  const fetchStatus = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/status');
      // console.log(res.data);
    } catch (err) {
      console.error("Backend offline");
    }
  };

  const handleSimulate = async () => {
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:8000/api/simulate');
      setLastPrediction(res.data.result);
      
      // Mettre à jour les stats localement pour la démo
      setStats(prev => ({
        ...prev,
        total: prev.total + 1,
        attacks: res.data.result.label === 'ATTACK' ? prev.attacks + 1 : prev.attacks,
        benign: res.data.result.label !== 'ATTACK' ? prev.benign + 1 : prev.benign,
        history: [...prev.history, { 
          time: new Date().toLocaleTimeString(), 
          type: res.data.result.label,
          prob: res.data.result.probability 
        }].slice(-10)
      }));
    } catch (err) {
      alert("Erreur lors de la simulation. Vérifiez que le backend tourne.");
    }
    setLoading(false);
  };

  const dataPie = [
    { name: 'Sain', value: stats.benign || 1 },
    { name: 'Attaque', value: stats.attacks || 0 },
  ];

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1>Tableau de Bord Surveillance</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Monitoring du trafic CIC-IDS2017 en temps réel</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-secondary" onClick={fetchStatus}>
            <RefreshCw size={18} style={{ marginRight: '8px' }} /> Actualiser
          </button>
          <button className="btn btn-primary" onClick={handleSimulate} disabled={loading}>
            <Play size={18} style={{ marginRight: '8px' }} /> {loading ? 'Simulation...' : 'Simuler Attaque'}
          </button>
        </div>
      </div>

      {/* Cartes Statétiques */}
      <div className="dashboard-grid">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--accent-primary)' }}>
            <Activity size={24} />
            <span style={{ fontWeight: 600 }}>Trafic Total</span>
          </div>
          <div className="stats-value">{stats.total}</div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Paquets analysés</p>
        </div>

        <div className="card" style={{ borderColor: stats.attacks > 0 ? 'rgba(239, 68, 68, 0.4)' : '' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--danger)' }}>
            <AlertTriangle size={24} />
            <span style={{ fontWeight: 600 }}>Attaques Détectées</span>
          </div>
          <div className="stats-value" style={{ color: 'var(--danger)' }}>{stats.attacks}</div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Menaces bloquées</p>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--success)' }}>
            <Shield size={24} />
            <span style={{ fontWeight: 600 }}>Trafic Sain</span>
          </div>
          <div className="stats-value" style={{ color: 'var(--success)' }}>{stats.benign}</div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Connexions autorisées</p>
        </div>
      </div>

      {/* Alerte Temps Réel */}
      {lastPrediction && (
        <div className={`card alert-card animate-fade-in`} style={{ marginTop: '1.5rem', borderLeftColor: lastPrediction.label === 'ATTACK' ? 'var(--danger)' : 'var(--success)', background: lastPrediction.label === 'ATTACK' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {lastPrediction.label === 'ATTACK' ? <AlertTriangle color="var(--danger)" /> : <Shield color="var(--success)" />}
              <div>
                <h3 style={{ margin: 0 }}>{lastPrediction.label === 'ATTACK' ? 'ALERTE : Intrusion Détectée' : 'Trafic Normal'}</h3>
                <p style={{ margin: 0, fontSize: '0.875rem', opacity: 0.8 }}>
                  Probabilité: {(lastPrediction.probability * 100).toFixed(2)}% | Type: {lastPrediction.label}
                </p>
              </div>
            </div>
            <span className={`status-badge ${lastPrediction.label === 'ATTACK' ? 'status-attack' : 'status-normal'}`}>
              {lastPrediction.label}
            </span>
          </div>
        </div>
      )}

      {/* Graphiques */}
      <div className="dashboard-grid" style={{ marginTop: '1.5rem', gridTemplateColumns: '2fr 1fr' }}>
        <div className="card">
          <h3>Historique des Détections</h3>
          <div style={{ width: '100%', height: 300, marginTop: '1rem' }}>
            <ResponsiveContainer>
              <LineChart data={stats.history}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" stroke="var(--text-secondary)" />
                <YAxis stroke="var(--text-secondary)" />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', border: 'none' }} />
                <Line type="monotone" dataKey="prob" stroke="var(--accent-primary)" strokeWidth={3} dot={{ fill: 'var(--accent-primary)' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3>Distribution</h3>
          <div style={{ width: '100%', height: 300, marginTop: '1rem' }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={dataPie}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {dataPie.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '1rem' }}>
             <div style={{ textAlign: 'center' }}>
                <div style={{ width: 12, height: 12, borderRadius: '50%', background: COLORS[0], display: 'inline-block' }}></div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Normal</div>
             </div>
             <div style={{ textAlign: 'center' }}>
                <div style={{ width: 12, height: 12, borderRadius: '50%', background: COLORS[1], display: 'inline-block' }}></div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Attaque</div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
