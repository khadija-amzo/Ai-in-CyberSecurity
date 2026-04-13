from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import router as api_router
import uvicorn

app = FastAPI(
    title="AI Cyber IDS API",
    description="API pour le système de détection d'intrusion basé sur CIC-IDS2017",
    version="1.0.0"
)

# Configuration CORS pour React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # À restreindre en production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Inclusion des routes
app.include_router(api_router, prefix="/api")

@app.get("/")
async def root():
    return {"message": "Bienvenue sur l'API AI-Cyber IDS. Consultez /docs pour la documentation."}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
