import os, sys
from fastapi.testclient import TestClient

CURRENT_DIR = os.path.dirname(__file__)
APP_PATH = os.path.abspath(os.path.join(CURRENT_DIR, '..', 'app'))
if APP_PATH not in sys.path:
    sys.path.insert(0, APP_PATH)

from main import app  # noqa: E402

client = TestClient(app)


def test_aqi_calculate():
    resp = client.get('/aqi/calculate', params={'pm25': 23.5})
    assert resp.status_code == 200
    data = resp.json()
    assert 'aqi' in data and 'category' in data
    assert data['pm25'] == 23.5


def test_simulate_endpoint_generates_readings():
    resp = client.post('/simulate', params={'count': 2})
    assert resp.status_code == 200
    data = resp.json()
    assert data['readings_generated'] == 2
    assert data['status'] == 'success'


def test_latest_structure():
    resp = client.get('/latest')
    assert resp.status_code == 200
    data = resp.json()
    required_keys = ['timestamp','latitude','longitude','pm2_5','co2','temperature','humidity','aqi','aqi_category','health_advice','source']
    for k in required_keys:
        assert k in data
