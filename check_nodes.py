
import requests
from datetime import datetime

NODES = {
    "EDGE": "http://127.0.0.1:8001/health",
    "FOG": "http://127.0.0.1:8002/health",
    "CLOUD": "http://127.0.0.1:8003/health",
}

print("\n========== EDGEPULSE NODE HEALTH ==========")
print("Time:", datetime.now())
print("-------------------------------------------")

for name, url in NODES.items():
    try:
        response = requests.get(url, timeout=3)

        if response.status_code == 200:
            print(f"[ONLINE]  {name}")
            print("Response:", response.json())
        else:
            print(f"[WARNING] {name} - HTTP {response.status_code}")

    except requests.RequestException as error:
        print(f"[OFFLINE] {name} - {error}")

print("-------------------------------------------")
