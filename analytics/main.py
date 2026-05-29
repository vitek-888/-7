"""
Trader Analytics Python Service
Provides: technical indicators, ML trader scoring, Twitter NLP sentiment
"""
import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import numpy as np
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Trader Analytics Python Service", version="1.0.0")

# ─── Models ───────────────────────────────────────────────────────────────────

class PriceData(BaseModel):
    prices: List[float]
    period: int = 14

class TraderData(BaseModel):
    roi_30d: float
    win_rate: float
    aum: float
    followers_count: int
    trades_count: int
    avg_hold_hours: float

class TweetData(BaseModel):
    text: str
    username: str

class BatchTweetsRequest(BaseModel):
    tweets: List[TweetData]

# ─── Technical Indicators ─────────────────────────────────────────────────────

def compute_rsi(prices: list, period: int = 14) -> float:
    if len(prices) < period + 1:
        return 50.0
    closes = np.array(prices)
    deltas = np.diff(closes)
    gains = np.where(deltas > 0, deltas, 0)
    losses = np.where(deltas < 0, -deltas, 0)
    avg_gain = np.mean(gains[-period:])
    avg_loss = np.mean(losses[-period:])
    if avg_loss == 0:
        return 100.0
    rs = avg_gain / avg_loss
    return round(100 - (100 / (1 + rs)), 2)

def compute_macd(prices: list):
    if len(prices) < 26:
        return {"macd": 0, "signal": 0, "histogram": 0, "trend": "neutral"}
    closes = np.array(prices, dtype=float)
    ema12 = float(np.convolve(closes, np.ones(12)/12, 'valid')[-1])
    ema26 = float(np.convolve(closes, np.ones(26)/26, 'valid')[-1])
    macd_val = ema12 - ema26
    signal = macd_val * 0.9  # simplified
    histogram = macd_val - signal
    trend = "bullish" if macd_val > 0 else "bearish"
    return {"macd": round(macd_val, 4), "signal": round(signal, 4), "histogram": round(histogram, 4), "trend": trend}

def compute_bollinger(prices: list, period: int = 20, std_mult: float = 2.0):
    if len(prices) < period:
        return {"upper": 0, "middle": 0, "lower": 0, "squeeze": False}
    window = np.array(prices[-period:])
    middle = float(np.mean(window))
    std = float(np.std(window))
    return {
        "upper": round(middle + std_mult * std, 4),
        "middle": round(middle, 4),
        "lower": round(middle - std_mult * std, 4),
        "squeeze": std / middle < 0.02
    }

# ─── ML Trader Scoring ────────────────────────────────────────────────────────

def score_trader(trader: TraderData) -> dict:
    """
    Composite trader score (0-100) based on:
    - ROI (30d): 35% weight
    - Win rate: 30% weight
    - AUM: 15% weight
    - Follower engagement: 10% weight
    - Trade frequency: 10% weight
    """
    roi_score = min(100, max(0, trader.roi_30d / 2))  # 200% ROI → 100 score
    win_score = min(100, max(0, (trader.win_rate - 40) * 1.67))  # 40-100% win rate
    aum_score = min(100, np.log1p(trader.aum) / np.log1p(10_000_000) * 100)
    follow_score = min(100, np.log1p(trader.followers_count) / np.log1p(500_000) * 100)
    freq_score = min(100, (trader.trades_count / 500) * 100)

    final = (
        roi_score * 0.35 +
        win_score * 0.30 +
        aum_score * 0.15 +
        follow_score * 0.10 +
        freq_score * 0.10
    )

    tier = "Elite" if final >= 90 else "Expert" if final >= 75 else "Advanced" if final >= 60 else "Intermediate"
    risk = "Low" if trader.avg_hold_hours > 48 else "Medium" if trader.avg_hold_hours > 8 else "High"

    return {
        "score": round(final, 1),
        "tier": tier,
        "risk_profile": risk,
        "breakdown": {
            "roi_component": round(roi_score * 0.35, 1),
            "win_rate_component": round(win_score * 0.30, 1),
            "aum_component": round(aum_score * 0.15, 1),
            "followers_component": round(follow_score * 0.10, 1),
            "frequency_component": round(freq_score * 0.10, 1)
        }
    }

# ─── NLP Sentiment Analysis ───────────────────────────────────────────────────

BULLISH_KEYWORDS = {
    "strong": 3, "bull": 3, "moon": 3, "long": 2, "buy": 3, "accumulate": 2,
    "breakout": 2, "target": 1, "upside": 2, "pump": 2, "green": 1, "higher": 1,
    "support": 1, "bounce": 2, "reversal": 1, "ath": 3, "all-time": 2
}
BEARISH_KEYWORDS = {
    "bear": 3, "short": 2, "sell": 3, "dump": 3, "crash": 3, "stop loss": 3,
    "resistance": 1, "downside": 2, "lower": 1, "red": 1, "breakdown": 2,
    "exit": 2, "overbought": 2, "correction": 2, "danger": 2, "warning": 1
}
CRYPTO_ASSETS = ["btc", "eth", "sol", "bnb", "ada", "xrp", "doge", "avax", "link", "matic"]
STOCK_ASSETS = ["aapl", "tsla", "nvda", "msft", "googl", "amzn", "meta", "spy", "qqq"]

def analyze_sentiment(text: str) -> dict:
    text_lower = text.lower()
    bull_score = sum(weight for kw, weight in BULLISH_KEYWORDS.items() if kw in text_lower)
    bear_score = sum(weight for kw, weight in BEARISH_KEYWORDS.items() if kw in text_lower)

    total = bull_score + bear_score
    if total == 0:
        sentiment = "neutral"
        confidence = 50
    elif bull_score > bear_score:
        sentiment = "bullish"
        confidence = min(95, int(50 + (bull_score - bear_score) / total * 50))
    else:
        sentiment = "bearish"
        confidence = min(95, int(50 + (bear_score - bull_score) / total * 50))

    mentioned_assets = [a.upper() for a in CRYPTO_ASSETS + STOCK_ASSETS if a in text_lower]
    mentioned_assets += [a.upper() for a in ["BITCOIN", "ETHEREUM", "SOLANA"] if a.lower() in text_lower]

    return {
        "sentiment": sentiment,
        "confidence": confidence,
        "bull_score": bull_score,
        "bear_score": bear_score,
        "assets_mentioned": list(set(mentioned_assets)),
        "action_signal": _extract_action(text_lower, sentiment)
    }

def _extract_action(text: str, sentiment: str) -> Optional[str]:
    if any(w in text for w in ["buy", "long", "accumulate", "dca"]):
        return "BUY"
    if any(w in text for w in ["sell", "short", "exit", "take profit", "tp"]):
        return "SELL"
    return None

# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok", "service": "trader-analytics-python"}

@app.post("/indicators/rsi")
def get_rsi(data: PriceData):
    return {"rsi": compute_rsi(data.prices, data.period)}

@app.post("/indicators/macd")
def get_macd(data: PriceData):
    return compute_macd(data.prices)

@app.post("/indicators/bollinger")
def get_bollinger(data: PriceData):
    return compute_bollinger(data.prices)

@app.post("/indicators/all")
def get_all_indicators(data: PriceData):
    return {
        "rsi": compute_rsi(data.prices),
        "macd": compute_macd(data.prices),
        "bollinger": compute_bollinger(data.prices),
        "price_count": len(data.prices)
    }

@app.post("/traders/score")
def score_single_trader(trader: TraderData):
    return score_trader(trader)

@app.post("/nlp/sentiment")
def analyze_tweet(tweet: TweetData):
    result = analyze_sentiment(tweet.text)
    return {"username": tweet.username, "text": tweet.text, **result}

@app.post("/nlp/batch")
def analyze_batch(request: BatchTweetsRequest):
    results = []
    for tweet in request.tweets:
        result = analyze_sentiment(tweet.text)
        results.append({"username": tweet.username, "text": tweet.text[:100], **result})

    bullish = sum(1 for r in results if r["sentiment"] == "bullish")
    bearish = sum(1 for r in results if r["sentiment"] == "bearish")
    total = len(results)

    asset_mentions = {}
    for r in results:
        for asset in r.get("assets_mentioned", []):
            asset_mentions[asset] = asset_mentions.get(asset, 0) + 1

    return {
        "results": results,
        "summary": {
            "total": total,
            "bullish": bullish,
            "bearish": bearish,
            "neutral": total - bullish - bearish,
            "bullish_pct": round(bullish / total * 100 if total else 0, 1),
            "bearish_pct": round(bearish / total * 100 if total else 0, 1),
            "top_assets": sorted(asset_mentions.items(), key=lambda x: -x[1])[:5]
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
