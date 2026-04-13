from fastapi import APIRouter, UploadFile, File, HTTPException
import pandas as pd
import io
from app.model_handler import ModelHandler
import logging

router = APIRouter()
model_handler = ModelHandler()
logger = logging.getLogger(__name__)

@router.get("/status")
async def get_status():
    return model_handler.get_status()

@router.post("/predict")
async def predict_sample(data: dict):
    """
    Prédiction sur un dictionnaire de données (une seule ligne).
    """
    df = pd.DataFrame([data])
    result = model_handler.predict(df)
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    return result[0]

@router.post("/upload")
async def upload_csv(file: UploadFile = File(...)):
    """
    Analyse de fichier CSV batch.
    """
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Seuls les fichiers CSV sont acceptés.")
    
    try:
        content = await file.read()
        df = pd.read_csv(io.BytesIO(content))
        
        # Vérifier si les colonnes nécessaires sont présentes
        missing = [col for col in model_handler.features if col not in df.columns]
        if missing:
            logger.warning(f"Colonnes manquantes: {missing}")
            # On peut soit error, soit essayer de matcher par index ou autre.
            # Ici on va lever une erreur pour la sécurité des données.
            raise HTTPException(status_code=400, detail=f"Colonnes manquantes dans le CSV: {missing}")
            
        results = model_handler.predict(df)
        
        if isinstance(results, dict) and "error" in results:
             raise HTTPException(status_code=400, detail=results["error"])
             
        # Statistiques pour le frontend
        attacks_count = sum(1 for r in results if r["label"] == "ATTACK")
        total = len(results)
        
        return {
            "total_samples": total,
            "attacks_detected": attacks_count,
            "benign_count": total - attacks_count,
            "results": results[:100]  # Limiter le retour pour l'UI si le fichier est gros
        }
    except Exception as e:
        logger.error(f"Erreur lors du traitement de l'upload: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/simulate")
async def simulate_attack():
    """
    Génère une donnée d'attaque fictive pour tester l'alerte.
    """
    # Création d'une ligne avec des valeurs fictives
    status = model_handler.get_status()
    if not status["model_loaded"]:
        raise HTTPException(status_code=400, detail="Modèle non chargé. Vérifiez les chemins dans model_handler.py")

    mock_data = {feat: 0.9 for feat in model_handler.features}
    df = pd.DataFrame([mock_data])
    result = model_handler.predict(df)
    
    if isinstance(result, dict) and "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
        
    return {
        "simulation_data": mock_data,
        "result": result[0]
    }
