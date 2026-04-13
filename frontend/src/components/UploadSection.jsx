import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';
import axios from 'axios';

const UploadSection = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError(null);
    setResults(null);
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post('http://localhost:8000/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResults(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Erreur lors de l'analyse du fichier.");
    }
    setLoading(false);
  };

  return (
    <div className="animate-fade-in">
      <h1>Analyse de Trafic (CSV)</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        Chargez un fichier au format CIC-IDS2017 pour une analyse groupée.
      </p>

      <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div 
          className="file-upload-zone"
          onClick={() => document.getElementById('fileInput').click()}
        >
          <input 
            type="file" 
            id="fileInput" 
            hidden 
            accept=".csv"
            onChange={handleFileChange} 
          />
          <Upload size={48} color="var(--accent-primary)" style={{ marginBottom: '1rem' }} />
          {file ? (
            <div>
              <p style={{ fontWeight: 600 }}>{file.name}</p>
              <p style={{ fontSize: '0.875rem', opacity: 0.6 }}>{(file.size / 1024).toFixed(2)} KB</p>
            </div>
          ) : (
            <div>
              <p style={{ fontWeight: 600 }}>Cliquez ou glissez un fichier CSV ici</p>
              <p style={{ fontSize: '0.875rem', opacity: 0.6 }}>Format supporté : dataset CIC-IDS2017</p>
            </div>
          )}
        </div>

        <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center' }}>
          <button 
            className="btn btn-primary" 
            disabled={!file || loading}
            onClick={handleUpload}
            style={{ width: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            {loading ? <Loader2 className="animate-spin" /> : <FileText size={18} />}
            {loading ? 'Analyse...' : 'Lancer l\'analyse'}
          </button>
        </div>

        {error && (
          <div style={{ marginTop: '1rem', color: 'var(--danger)', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}
      </div>

      {results && (
        <div className="animate-fade-in" style={{ marginTop: '2rem' }}>
          <div className="dashboard-grid">
            <div className="card" style={{ borderLeft: '4px solid var(--accent-primary)' }}>
              <h3>Résultats de l'Analyse</h3>
              <div style={{ display: 'flex', gap: '2rem', marginTop: '1rem' }}>
                <div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Total Lignes</p>
                  <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>{results.total_samples}</p>
                </div>
                <div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Attaques</p>
                  <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--danger)' }}>{results.attacks_detected}</p>
                </div>
                <div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Sain</p>
                  <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--success)' }}>{results.benign_count}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card" style={{ marginTop: '1.5rem', padding: 0, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ background: 'rgba(255,255,255,0.05)' }}>
                <tr>
                  <th style={{ padding: '1rem' }}>Séquence</th>
                  <th style={{ padding: '1rem' }}>Verdict</th>
                  <th style={{ padding: '1rem' }}>Confiance</th>
                  <th style={{ padding: '1rem' }}>Statut</th>
                </tr>
              </thead>
              <tbody>
                {results.results.map((res, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}># {idx + 1}</td>
                    <td style={{ padding: '1rem', fontWeight: 600 }}>{res.label}</td>
                    <td style={{ padding: '1rem' }}>{(res.probability * 100).toFixed(1)}%</td>
                    <td style={{ padding: '1rem' }}>
                      <span className={`status-badge ${res.label === 'ATTACK' ? 'status-attack' : 'status-normal'}`}>
                        {res.label === 'ATTACK' ? 'RISQUE' : 'SÉCURISÉ'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {results.total_samples > 100 && (
              <p style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                Affichage des 100 premières lignes sur {results.total_samples}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadSection;
