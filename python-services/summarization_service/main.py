from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import os

app = FastAPI()

class SummarizeRequest(BaseModel):
    text: str

@app.post("/summarize")
async def summarize(request: SummarizeRequest):
    try:
        text = request.text
        if not text:
            raise HTTPException(status_code=400, detail="Text is required")

        # Dummy summarization logic for MVP
        # In a real app, this would call an LLM (OpenAI, Vertex AI, etc.)
        
        summary = f"Summary of the report: {text[:100]}..."
        
        # Simple keyword extraction as "key insights"
        keywords = ["Normal", "Abnormal", "High", "Low", "Positive", "Negative"]
        found_keywords = [word for word in keywords if word.lower() in text.lower()]
        
        return {
            "summary": summary,
            "key_insights": {
                "keywords_found": found_keywords,
                "note": "Automated summary based on extracted text."
            }
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health():
    return {"status": "ok"}
