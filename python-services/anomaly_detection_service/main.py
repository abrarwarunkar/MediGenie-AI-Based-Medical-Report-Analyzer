from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import re

app = FastAPI()

class Metric(BaseModel):
    name: str
    value: str
    unit: Optional[str] = None

class DetectRequest(BaseModel):
    text: str
    metrics: Optional[List[Metric]] = []

@app.post("/detect")
async def detect(request: DetectRequest):
    try:
        text = request.text
        
        # Dummy anomaly detection logic
        risk_level = "low"
        flags = []

        # Simple heuristic: check for "High" or "Abnormal" in text
        if "high" in text.lower() or "abnormal" in text.lower():
            risk_level = "medium"
            flags.append("Text contains keywords indicating potential issues.")

        if "critical" in text.lower():
            risk_level = "high"
            flags.append("Critical keyword found.")

        # Check metrics if provided (dummy logic)
        for metric in request.metrics:
            try:
                val = float(metric.value)
                if val > 100: # Arbitrary threshold for demo
                    risk_level = "high"
                    flags.append(f"{metric.name} is unusually high ({val})")
            except ValueError:
                pass

        return {
            "risk_level": risk_level,
            "flags": flags
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health():
    return {"status": "ok"}
