import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
import joblib
import os

# Liste simplifiée des colonnes CIC-IDS2017 (78 au total normalement)
# On en utilise une partie pour la démo
features = [
    'Destination Port', 'Flow Duration', 'Total Fwd Packets', 'Total Backward Packets',
    'Total Length of Fwd Packets', 'Total Length of Bwd Packets', 'Fwd Packet Length Max',
    'Fwd Packet Length Min', 'Fwd Packet Length Mean', 'Fwd Packet Length Std',
    'Bwd Packet Length Max', 'Bwd Packet Length Min', 'Bwd Packet Length Mean',
    'Bwd Packet Length Std', 'Flow Bytes/s', 'Flow Packets/s', 'Flow IAT Mean',
    'Flow IAT Std', 'Flow IAT Max', 'Flow IAT Min'
]

def generate_mock_model():
    print("Génération d'un modèle factice...")
    
    # Créer des données aléatoires
    X = np.random.rand(100, len(features))
    # Labels: 0 pour BENIGN, 1 pour ATTACK
    y = np.random.randint(0, 2, 100)
    
    # Entraînement rapide d'un RF
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    model = RandomForestClassifier(n_estimators=10)
    model.fit(X_scaled, y)
    
    # Sauvegarde
    os.makedirs('backend/models', exist_ok=True)
    joblib.dump(model, 'backend/models/model.pkl')
    joblib.dump(scaler, 'backend/models/scaler.pkl')
    
    # Sauvegarder la liste des colonnes pour le preprocessing
    joblib.dump(features, 'backend/models/features.pkl')
    
    print("Modèle et scaler sauvegardés dans backend/models/")

if __name__ == "__main__":
    generate_mock_model()
