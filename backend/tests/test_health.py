import os
import sys
from fastapi.testclient import TestClient

# Ensure package path is available regardless of pytest working directory
CURRENT_DIR = os.path.dirname(__file__)
APP_PATH = os.path.abspath(os.path.join(CURRENT_DIR, '..', 'app'))
if APP_PATH not in sys.path:
    sys.path.insert(0, APP_PATH)

from main import app

client = TestClient(app)


def test_health_ok():
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert "status" in data
    assert "uptime_seconds" in data


def test_latest_default_location():
    resp = client.get("/latest")
    assert resp.status_code == 200
    data = resp.json()
    # Basic shape checks
    for key in ["pm2_5", "co2", "temperature", "humidity", "aqi", "aqi_category", "timestamp"]:
        assert key in data
    assert data["pm2_5"] >= 0
    assert 0 <= data["aqi"] <= 500
