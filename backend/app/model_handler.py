import joblib
import pandas as pd
import numpy as np
import os
import logging
import json

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class ModelHandler:
    def __init__(self, 
                 model_path=r'C:\Users\HP\AI2026\S3id\models\best_model.pkl', 
                 scaler_path=r'C:\Users\HP\AI2026\S3id\models\scaler.pkl', 
                 features_path=r'C:\Users\HP\AI2026\S3id\models\selected_features.pkl',
                 encoder_path=r'C:\Users\HP\AI2026\S3id\models\label_encoder.pkl',
                 metadata_path=r'C:\Users\HP\AI2026\S3id\models\metadata.json'):
        self.model_path = model_path
        self.scaler_path = scaler_path
        self.features_path = features_path
        self.encoder_path = encoder_path
        self.metadata_path = metadata_path
        
        self.model = None
        self.scaler = None
        self.features = None
        self.encoder = None
        self.metadata = {}
        
        self.load_model()

    def load_model(self):
        try:
            if os.path.exists(self.model_path):
                self.model = joblib.load(self.model_path)
                logger.info("Modèle chargé")

            if os.path.exists(self.scaler_path):
                self.scaler = joblib.load(self.scaler_path)
                logger.info("Scaler chargé")
                
            if os.path.exists(self.features_path):
                self.features = joblib.load(self.features_path)
                logger.info(f"Features chargées: {len(self.features)} colonnes")
            else:
                # Fallback sur les colonnes standards CIC-IDS2017
                self.features = ['Destination Port', 'Flow Duration', 'Total Fwd Packets', 'Total Backward Packets', 'Total Length of Fwd Packets', 'Total Length of Bwd Packets', 'Fwd Packet Length Max', 'Fwd Packet Length Min', 'Fwd Packet Length Mean', 'Fwd Packet Length Std', 'Bwd Packet Length Max', 'Bwd Packet Length Min', 'Bwd Packet Length Mean', 'Bwd Packet Length Std', 'Flow Bytes/s', 'Flow Packets/s', 'Flow IAT Mean', 'Flow IAT Std', 'Flow IAT Max', 'Flow IAT Min', 'Fwd IAT Total', 'Fwd IAT Mean', 'Fwd IAT Std', 'Fwd IAT Max', 'Fwd IAT Min', 'Bwd IAT Total', 'Bwd IAT Mean', 'Bwd IAT Std', 'Bwd IAT Max', 'Bwd IAT Min', 'Fwd PSH Flags', 'Bwd PSH Flags', 'Fwd URG Flags', 'Bwd URG Flags', 'Fwd Header Length', 'Bwd Header Length', 'Fwd Packets/s', 'Bwd Packets/s', 'Min Packet Length', 'Max Packet Length', 'Packet Length Mean', 'Packet Length Std', 'Packet Length Variance', 'FIN Flag Count', 'SYN Flag Count', 'RST Flag Count', 'PSH Flag Count', 'ACK Flag Count', 'URG Flag Count', 'CWE Flag Count', 'ECE Flag Count', 'Down/Up Ratio', 'Average Packet Size', 'Avg Fwd Segment Size', 'Avg Bwd Segment Size', 'Fwd Header Length', 'Fwd Avg Bytes/Bulk', 'Fwd Avg Packets/Bulk', 'Fwd Avg Bulk Rate', 'Bwd Avg Bytes/Bulk', 'Bwd Avg Packets/Bulk', 'Bwd Avg Bulk Rate', 'Subflow Fwd Packets', 'Subflow Fwd Bytes', 'Subflow Bwd Packets', 'Subflow Bwd Bytes', 'Init_Win_bytes_forward', 'Init_Win_bytes_backward', 'act_data_pkt_fwd', 'min_seg_size_forward', 'Active Mean', 'Active Std', 'Active Max', 'Active Min', 'Idle Mean', 'Idle Std', 'Idle Max', 'Idle Min']
                logger.warning("Fichier features absent, utilisation de la liste standard.")
            
            if os.path.exists(self.encoder_path):
                self.encoder = joblib.load(self.encoder_path)
                logger.info("Label Encoder chargé")

            if os.path.exists(self.metadata_path):
                with open(self.metadata_path, 'r') as f:
                    self.metadata = json.load(f)
                logger.info("Metadata chargées")
        except Exception as e:
            logger.error(f"Erreur chargement : {str(e)}")

    def predict(self, data: pd.DataFrame):
        if self.model is None or self.scaler is None:
            return {"error": "Composants IA manquants dans C:\\Users\\HP\\AI2026\\S3id\\models\\"}
        
        try:
            # Aligner les colonnes exactement comme dans votre app.py
            X = data.copy()
            for f in self.features:
                if f not in X.columns:
                    X[f] = 0.0
            X = X[self.features]
            X.replace([np.inf, -np.inf], np.nan, inplace=True)
            X.fillna(0, inplace=True)
            
            # Prédiction
            X_scaled = self.scaler.transform(X)
            predictions = self.model.predict(X_scaled)
            probabilities = self.model.predict_proba(X_scaled) if hasattr(self.model, "predict_proba") else None
            
            results = []
            for i, pred in enumerate(predictions):
                label_name = str(pred)
                if self.encoder:
                    try:
                        label_name = self.encoder.inverse_transform([pred])[0]
                    except:
                        label_name = 'ATTACK' if pred == 1 else 'NORMAL'
                else:
                    label_name = 'ATTACK' if pred == 1 else 'NORMAL'

                # Calculer la confiance comme dans votre app.py
                prob = float(probabilities[i][1]) if probabilities is not None else 1.0
                confidence = prob if pred == 1 else 1-prob

                results.append({
                    "prediction": int(pred),
                    "label": label_name,
                    "probability": round(confidence, 4)
                })
            
            return results
        except Exception as e:
            return {"error": str(e)}

    def get_status(self):
        return {
            "model_loaded": self.model is not None,
            "scaler_loaded": self.scaler is not None,
            "features_count": len(self.features) if self.features else 0,
            "best_model_name": self.metadata.get('best_model', 'Inconnu'),
            "f1_score": self.metadata.get('f1_score', 0)
        }
