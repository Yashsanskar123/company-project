from fastapi import FastAPI
from app.routes.sentiment import router as sentiment_router

app = FastAPI(title="ML Service")

app.include_router(sentiment_router)
