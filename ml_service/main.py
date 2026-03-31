"""
ml_service/main.py
------------------
FastAPI microservice for NLP-based emotion detection.
Uses transformers (BERT) when available, falls back to TextBlob + keywords.

Install:
    pip install fastapi uvicorn transformers torch textblob
Run:
    uvicorn main:app --port 8001 --reload
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import re, os

app = FastAPI(title="Emotion Detection ML Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Try loading transformer model ───────────────────────────────────────────
TRANSFORMER_AVAILABLE = False
classifier = None

try:
    from transformers import pipeline
    # bhadresh-savani/bert-base-uncased-emotion is a BERT model fine-tuned on
    # GoEmotions and returns: sadness, joy, love, anger, fear, surprise
    classifier = pipeline(
        "text-classification",
        model="bhadresh-savani/bert-base-uncased-emotion",
        return_all_scores=True,
        device=-1,   # CPU; change to 0 for GPU
    )
    TRANSFORMER_AVAILABLE = True
    print("✅ Transformer model loaded: bhadresh-savani/bert-base-uncased-emotion")
except Exception as e:
    print(f"⚠  Transformer not available ({e}). Using keyword fallback.")

# ─── Keyword fallback ─────────────────────────────────────────────────────────
EMOTION_KEYWORDS = {
    "HAPPINESS": ["happy","joy","excited","amazing","wonderful","great","love","fantastic",
                  "excellent","brilliant","awesome","delighted","glad","cheerful","thrilled"],
    "SADNESS":   ["sad","unhappy","depressed","crying","tears","grief","sorrow","heartbroken",
                  "miserable","lonely","devastated","disappointed","hopeless"],
    "ANGER":     ["angry","furious","rage","mad","hate","outraged","infuriated","irritated",
                  "annoyed","frustrated","hostile","livid","enraged"],
    "FEAR":      ["scared","afraid","terrified","fearful","anxious","worried","nervous",
                  "panic","dread","horror","frightened"],
    "SURPRISE":  ["surprised","shocked","astonished","amazed","unexpected","unbelievable",
                  "wow","omg","whoa","incredible","stunning"],
    "DISGUST":   ["disgusting","gross","revolting","horrible","awful","terrible","nasty",
                  "vile","repulsive","appalling","yuck","ugh"],
}

POSITIVE_WORDS = {"good":0.7,"great":0.9,"excellent":0.95,"wonderful":0.9,"happy":0.85,
                  "love":0.9,"amazing":0.9,"fantastic":0.92,"awesome":0.88,"perfect":0.95,
                  "best":0.85,"nice":0.7,"beautiful":0.85,"brilliant":0.9}
NEGATIVE_WORDS = {"bad":-0.7,"terrible":-0.9,"awful":-0.85,"horrible":-0.9,"hate":-0.9,
                  "worst":-0.95,"disgusting":-0.85,"angry":-0.8,"sad":-0.75,"fear":-0.75,
                  "scared":-0.8,"pain":-0.7}

# Transformer label → our label mapping
LABEL_MAP = {
    "joy":      "HAPPINESS",
    "love":     "HAPPINESS",
    "sadness":  "SADNESS",
    "anger":    "ANGER",
    "fear":     "FEAR",
    "surprise": "SURPRISE",
}

# ─── Models ──────────────────────────────────────────────────────────────────
class AnalyzeRequest(BaseModel):
    text: str

class AnalyzeResponse(BaseModel):
    emotion: str
    confidence: float
    sentiment_score: float
    sentiment: str
    method: str

# ─── Helpers ─────────────────────────────────────────────────────────────────
def keyword_analyze(text: str) -> dict:
    lower = text.lower()
    scores = {k: 0 for k in EMOTION_KEYWORDS}

    for emotion, keywords in EMOTION_KEYWORDS.items():
        for kw in keywords:
            if kw in lower:
                scores[emotion] += 1

    total = sum(scores.values())
    dominant = max(scores, key=scores.get)
    if scores[dominant] == 0:
        dominant = "NEUTRAL"
        confidence = 0.50
    else:
        confidence = min(0.95, max(0.50, scores[dominant] / max(total, 1)))

    # Sentiment score
    words = re.findall(r"[a-z]+", lower)
    pos = sum(POSITIVE_WORDS.get(w, 0) for w in words)
    neg = sum(NEGATIVE_WORDS.get(w, 0) for w in words)
    count = sum(1 for w in words if w in POSITIVE_WORDS or w in NEGATIVE_WORDS)
    sentiment_score = (pos + neg) / count if count else 0.0

    return dict(
        emotion=dominant,
        confidence=round(confidence, 4),
        sentiment_score=round(sentiment_score, 4),
        sentiment="POSITIVE" if sentiment_score > 0.1 else "NEGATIVE" if sentiment_score < -0.1 else "NEUTRAL",
        method="keyword",
    )


def transformer_analyze(text: str) -> dict:
    results = classifier(text[:512])[0]
    best = max(results, key=lambda x: x["score"])
    emotion = LABEL_MAP.get(best["label"].lower(), "NEUTRAL")
    confidence = round(best["score"], 4)

    # Estimate sentiment from top scores
    joy_score = next((r["score"] for r in results if r["label"].lower() in ("joy","love")), 0)
    neg_score = next((r["score"] for r in results if r["label"].lower() in ("sadness","anger","fear")), 0)
    sentiment_score = round(joy_score - neg_score, 4)

    return dict(
        emotion=emotion,
        confidence=confidence,
        sentiment_score=sentiment_score,
        sentiment="POSITIVE" if sentiment_score > 0.1 else "NEGATIVE" if sentiment_score < -0.1 else "NEUTRAL",
        method="transformer",
    )

# ─── Endpoints ───────────────────────────────────────────────────────────────
@app.post("/analyze", response_model=AnalyzeResponse)
def analyze(req: AnalyzeRequest):
    text = req.text.strip()
    if not text:
        return AnalyzeResponse(emotion="NEUTRAL", confidence=0.5,
                               sentiment_score=0.0, sentiment="NEUTRAL", method="empty")
    if TRANSFORMER_AVAILABLE:
        try:
            return AnalyzeResponse(**transformer_analyze(text))
        except Exception as e:
            print(f"Transformer failed: {e}, falling back to keywords")

    return AnalyzeResponse(**keyword_analyze(text))


@app.get("/health")
def health():
    return {"status": "UP", "model": "transformer" if TRANSFORMER_AVAILABLE else "keyword-fallback"}


@app.get("/")
def root():
    return {"service": "Emotion Detection ML", "version": "1.0.0",
            "model_loaded": TRANSFORMER_AVAILABLE}
