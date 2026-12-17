
import requests
import time

EDGE_URL = "http://127.0.0.1:8001/process"
FOG_URL = "http://127.0.0.1:8002/process"
CLOUD_URL = "http://127.0.0.1:8003/process"

traffic_data = {
    "intersection_id": "JUNCTION_01",
    "vehicle_count": 45,
    "queue_length": 25,
    "avg_speed_kmph": 12,
    "emergency_vehicle": False
}


def test_node(name, url, data):

    try:
        start = time.perf_counter()

        response = requests.post(
            url,
            json=data,
            timeout=3
        )

        latency = (time.perf_counter() - start) * 1000

        response.raise_for_status()

        print(f"\n{name}: SUCCESS")
        print("Latency:", round(latency, 3), "ms")
        print("Response:", response.json())

        return True

    except requests.RequestException as error:

        print(f"\n{name}: FAILED")
        print("Error:", error)

        return False


print("========== NETWORK FAILURE TEST ==========")

print("\n1. Testing EDGE...")
edge_status = test_node(
    "EDGE",
    EDGE_URL,
    traffic_data
)

print("\n2. Testing FOG...")
fog_status = test_node(
    "FOG",
    FOG_URL,
    traffic_data
)

print("\n3. Testing CLOUD...")
cloud_status = test_node(
    "CLOUD",
    CLOUD_URL,
    traffic_data
)


print("\n========== FINAL RESULT ==========")

print("EDGE:", "AVAILABLE" if edge_status else "UNAVAILABLE")
print("FOG:", "AVAILABLE" if fog_status else "UNAVAILABLE")
print("CLOUD:", "AVAILABLE" if cloud_status else "UNAVAILABLE")


if edge_status and fog_status and not cloud_status:
    print("\nSUCCESS: Edge and Fog processed traffic while Cloud was unavailable.")

elif edge_status and not cloud_status:
    print("\nPARTIAL SUCCESS: Edge processed traffic while Cloud was unavailable.")

else:
    print("\nCheck the server status and test output.")
