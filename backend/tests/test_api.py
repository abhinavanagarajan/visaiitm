from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_read_main():
    response = client.get("/api/v1/compliance/openapi.json") # endpoint checks
    assert response.status_code == 200

def test_scan_transaction_pii():
    payload = {
        "id": "123",
        "content": "My email is test@example.com"
    }
    response = client.post("/api/v1/compliance/scan-transaction", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert not data["is_compliant"]
    assert "EMAIL" in data["alerts"][0]

def test_scan_transaction_clean():
    payload = {
        "id": "124",
        "content": "Hello world"
    }
    response = client.post("/api/v1/compliance/scan-transaction", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["is_compliant"]
