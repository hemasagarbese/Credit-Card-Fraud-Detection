import asyncio
import json
import random
import datetime
import pandas as pd
import joblib
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path

app = FastAPI()

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load artifacts
BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "best_model.pkl"
SCALER_PATH = BASE_DIR / "scaler.pkl"
LE_PATH = BASE_DIR / "label_encoders.pkl"
IMPUTER_PATH = BASE_DIR / "age_imputer.pkl"
DATA_PATH = BASE_DIR / "credit.csv"

print("Loading ML artifacts...")
model = joblib.load(MODEL_PATH)
scaler = joblib.load(SCALER_PATH)
le_dict = joblib.load(LE_PATH)
imputer = joblib.load(IMPUTER_PATH)
df_sample = pd.read_csv(DATA_PATH)
print(f"Dataset loaded: {len(df_sample)} rows, columns: {df_sample.columns.tolist()}")

# New state for workflow
pending_justifications = {}  # tx_id -> tx_data
account_history = {}  # account_number -> {"total_fraud_count": 0, "unresolved_fraud_count": 0}

# Features dropped before prediction (must match train_model.py)
DROP_COLS = ['AcountNumber', 'CVV', 'Customer_City_Address', 'Outcome']

# ── Endpoints ──────────────────────────────────────────────────────────────────

@app.get("/models")
async def get_available_models():
    return {"models": ["random_forest"], "current": "random_forest"}


@app.get("/stats")
async def get_stats():
    total = len(df_sample)
    fraud = int(df_sample['Outcome'].eq(1).sum())
    return {
        "total_transactions": total,
        "fraud_count": fraud,
        "fraud_rate": float(round((fraud / total) * 100, 2)) if total > 0 else 0.0
    }


@app.get("/history")
async def get_history():
    """Return first 200 records formatted for the Analytics table."""
    subset = df_sample.head(200).copy()
    records = []
    for i, row in subset.iterrows():
        random.seed(i)  # stable randomness per row
        date = (datetime.datetime.now() - datetime.timedelta(days=random.randint(1, 30))).strftime("%Y-%m-%d")
        time_str = f"{random.randint(9, 21):02d}:{random.randint(0, 59):02d}"
        status = "Verified" if row['Outcome'] == 0 else "Fraudulent"
        risk = random.randint(1, 40) if row['Outcome'] == 0 else random.randint(75, 99)

        records.append({
            "id": f"TX-{1000 + int(i)}",
            "accountNumber": str(row.get('AcountNumber', '')),
            "cvv": str(row.get('CVV', '')),
            "customerAge": int(row.get('CustomerAge', 0)) if pd.notna(row.get('CustomerAge')) else 0,
            "gender": str(row.get('Gender', '')),
            "maritalStatus": str(row.get('Marital Status', 'Unknown')),
            "cardColour": str(row.get('CardColour', '')),
            "cardType": str(row.get('CardType', '')),
            "domain": str(row.get('Domain', '')),
            "amount": float(row.get('Amount', 0)),
            "averageSpending": float(row.get('AverageIncomeExpendicture', 0)),
            "customerCity": str(row.get('Customer_City_Address', 'Unknown')),
            "date": date,
            "time": time_str,
            "status": status,
            "risk": str(risk)
        })
    return records


# FIX: endpoint renamed from /api/justification → /justification
# because Vite proxy rewrites /api/* → /* before forwarding to this backend.
@app.post("/justification")
async def submit_justification(payload: dict):
    tx_id = payload.get("transaction_id")
    reason = payload.get("reason")

    if not tx_id or not reason:
        return {"status": "error", "message": "Missing transaction_id or reason"}

    if tx_id in pending_justifications:
        pending_justifications.pop(tx_id)
        return {
            "status": "success",
            "message": f"Transaction {tx_id} marked as GENUINE. Reason: {reason}"
        }

    # Transaction may have already timed out / expired — still accept gracefully
    return {
        "status": "success",
        "message": f"Justification recorded for {tx_id}."
    }


# ── Preprocessing ──────────────────────────────────────────────────────────────

def preprocess_transaction(tx_dict: dict):
    """Preprocess a raw CSV row dict and return (prediction, probability, ratio)."""
    df = pd.DataFrame([tx_dict])

    # FIX: guard against division by zero
    avg_exp = tx_dict.get('AverageIncomeExpendicture', 0)
    if avg_exp and avg_exp != 0:
        ratio = float(tx_dict['Amount']) / float(avg_exp)
    else:
        ratio = 0.0
    df['Amount_Ratio'] = ratio

    # Impute CustomerAge
    df['CustomerAge'] = imputer.transform(df[['CustomerAge']])

    # Drop columns not used in training
    current_drop = [c for c in DROP_COLS if c in df.columns]
    df_proc = df.drop(columns=current_drop)

    # Label encode categorical columns — handle unseen values gracefully
    for col, le in le_dict.items():
        if col in df_proc.columns:
            df_proc[col] = df_proc[col].apply(
                lambda x: le.transform([str(x)])[0] if str(x) in le.classes_ else 0
            )

    # Predict (model was trained on unscaled data — Random Forest doesn't need scaling)
    pred = int(model.predict(df_proc)[0])
    prob = float(model.predict_proba(df_proc)[0][1])

    return pred, prob, ratio


# ── WebSocket ──────────────────────────────────────────────────────────────────

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    print("WebSocket client connected")
    try:
        while True:
            sample = df_sample.sample(1).iloc[0].to_dict()
            tx_id = str(sample.get('AcountNumber', random.randint(100000, 999999)))
            acc_num = sample.get('AcountNumber')

            try:
                pred, prob, ratio = preprocess_transaction(sample)
            except Exception as e:
                print(f"Preprocessing error: {e}")
                await asyncio.sleep(2)
                continue

            # Workflow logic
            SPIKE_THRESHOLD = 10.0
            is_spike = ratio >= SPIKE_THRESHOLD
            is_fraud = (pred == 1) or is_spike
            status = "Verified"

            if is_fraud:
                status = "Fraudulent"
                if is_spike:
                    status = "Pending Justification"
                    pending_justifications[tx_id] = sample

                if acc_num not in account_history:
                    account_history[acc_num] = {"total_fraud_count": 0, "unresolved_fraud_count": 0}

                account_history[acc_num]["total_fraud_count"] += 1
                account_history[acc_num]["unresolved_fraud_count"] += 1

            # Multi-level escalation
            total_count = account_history.get(acc_num, {}).get("total_fraud_count", 0)
            tier_msg = ""
            tier_status = "Clear"

            if 1 <= total_count <= 2:
                tier_msg = "Reminder: Please review your recent account activity."
                tier_status = "Reminder"
            elif 3 <= total_count <= 5:
                tier_msg = "WARNING: Multiple fraudulent activities detected. Your account is under surveillance."
                tier_status = "Warning"
            elif total_count >= 6:
                tier_msg = "URGENT: Cyber Crime detected. Bank has informed the Police for legal action."
                tier_status = "Police Notified"

            is_escalated = account_history.get(acc_num, {}).get("unresolved_fraud_count", 0) > 3

            result = {
                "transaction": {
                    "id": tx_id,
                    "account": str(acc_num),
                    "amount": float(sample.get('Amount', 0)),
                    "age": int(sample.get('CustomerAge', 0)) if pd.notna(sample.get('CustomerAge')) else 0,
                    "gender": str(sample.get('Gender', 'Unknown')),
                    "card_type": str(sample.get('CardType', 'Unknown')),
                    "domain": str(sample.get('Domain', 'Unknown')),
                    "average_spending": float(sample.get('AverageIncomeExpendicture', 0)),
                    "date": (datetime.datetime.now() - datetime.timedelta(days=random.randint(1, 30))).strftime("%Y-%m-%d"),
                    "time": datetime.datetime.now().strftime("%H:%M")
                },
                "prediction": pred,
                "probability": prob,
                "ratio": ratio,
                "is_fraud": is_fraud,
                "is_spike": is_spike,
                "status": "Escalated" if is_escalated else status,
                "is_escalated": is_escalated,
                "tier_msg": tier_msg,
                "tier_status": tier_status
            }

            await websocket.send_json(result)
            await asyncio.sleep(2)

    except WebSocketDisconnect:
        print("WebSocket client disconnected")
    except Exception as e:
        print(f"WebSocket error: {e}")
        try:
            await websocket.close()
        except Exception:
            pass


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
