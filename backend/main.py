"""MiMo Mood Mirror — Daily Mood Journal + AI Analysis"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

from database.db import init_db
from routers import journal, stats

app = FastAPI(
    title="MiMo Mood Mirror",
    description="AI-Powered Mood Journal with MiMo V2.5",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(journal.router, prefix="/api", tags=["Journal"])
app.include_router(stats.router, prefix="/api", tags=["Stats"])


@app.on_event("startup")
async def startup():
    init_db()


@app.get("/")
async def root():
    return {"status": "ok", "app": "MiMo Mood Mirror", "version": "1.0.0"}


@app.get("/api/health")
async def health():
    return {"status": "healthy"}
