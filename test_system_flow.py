import requests
import time
import json

BASE_URL = "http://localhost:8000"

def test_flow():
    print("Starting verification tests...")
    
    # 1. Check stats
    try:
        resp = requests.get(f"{BASE_URL}/stats")
        print(f"Stats check: {resp.status_code} - {resp.json()}")
    except Exception as e:
        print(f"Stats check failed (is backend running?): {e}")
        return

    # Note: We can't easily test the WebSocket flow here without a WS client, 
    # but we can test the Justification API which is the core new endpoint.
    
    # Let's simulate what the backend does when it sees a spike.
    # We'll manually check if we can submit a justification for a dummy ID.
    # Since the backend usually populates this from the real-time stream, 
    # we'd need to wait for a spike or mock the state.
    
    print("\nTesting Justification API with a non-existent ID (Expected Error)...")
    resp = requests.post(f"{BASE_URL}/api/justification", json={
        "transaction_id": "NON_EXISTENT",
        "reason": "I bought a diamond ring."
    })
    print(f"Justification Response: {resp.json()}")

    print("\nVerification script finished. Manual verification on the frontend is recommended to see the live 10x spikes.")

if __name__ == "__main__":
    test_flow()
