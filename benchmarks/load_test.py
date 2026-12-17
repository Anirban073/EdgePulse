
import requests
import time
import csv
import statistics
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime
from pathlib import Path

NODES = {
    "EDGE": "http://127.0.0.1:8001/process",
    "FOG": "http://127.0.0.1:8002/process",
    "CLOUD": "http://127.0.0.1:8003/process"
}

CONCURRENT_USERS = [10, 25, 50, 100]
REQUESTS_PER_USER = 10

BASE_DIR = Path(__file__).resolve().parent
RESULT_FILE = BASE_DIR / "load_test_results.csv"

traffic_data = {
    "intersection_id": "LOAD_TEST_JUNCTION",
    "vehicle_count": 45,
    "queue_length": 25,
    "avg_speed_kmph": 12,
    "emergency_vehicle": False
}


def send_request(url):

    start = time.perf_counter()

    try:
        response = requests.post(
            url,
            json=traffic_data,
            timeout=15
        )

        latency = (time.perf_counter() - start) * 1000

        response.raise_for_status()

        result = response.json()["result"]

        correct = (
            result["traffic_status"] == "HIGH CONGESTION"
            and result["recommended_signal"] == "GREEN"
        )

        return {
            "success": True,
            "correct": correct,
            "latency": latency
        }

    except (requests.RequestException, KeyError, ValueError):

        return {
            "success": False,
            "correct": False,
            "latency": None
        }


def run_load_test(node, url, users):

    total_requests = users * REQUESTS_PER_USER

    print(
        f"\nTesting {node} with {users} concurrent users..."
    )

    # Warm-up
    for _ in range(5):
        try:
            requests.post(url, json=traffic_data, timeout=5)
        except requests.RequestException:
            pass

    latencies = []
    success_count = 0
    failure_count = 0
    correct_count = 0

    start_time = time.perf_counter()

    with ThreadPoolExecutor(max_workers=users) as executor:

        futures = [
            executor.submit(send_request, url)
            for _ in range(total_requests)
        ]

        for future in as_completed(futures):

            result = future.result()

            if result["success"]:

                success_count += 1
                latencies.append(result["latency"])

                if result["correct"]:
                    correct_count += 1

            else:
                failure_count += 1

    total_time = time.perf_counter() - start_time

    throughput = success_count / total_time

    if latencies:

        avg_latency = statistics.mean(latencies)
        median_latency = statistics.median(latencies)

        sorted_latencies = sorted(latencies)

        p95_index = int(0.95 * (len(sorted_latencies) - 1))
        p99_index = int(0.99 * (len(sorted_latencies) - 1))

        p95 = sorted_latencies[p95_index]
        p99 = sorted_latencies[p99_index]

    else:

        avg_latency = 0
        median_latency = 0
        p95 = 0
        p99 = 0

    success_rate = success_count / total_requests * 100

    correctness = (
        correct_count / success_count * 100
        if success_count else 0
    )

    result = {
        "node": node,
        "concurrent_users": users,
        "total_requests": total_requests,
        "successful_requests": success_count,
        "failed_requests": failure_count,
        "success_rate": round(success_rate, 2),
        "correctness": round(correctness, 2),
        "average_latency_ms": round(avg_latency, 3),
        "median_latency_ms": round(median_latency, 3),
        "p95_latency_ms": round(p95, 3),
        "p99_latency_ms": round(p99, 3),
        "throughput_req_sec": round(throughput, 2),
        "total_time_sec": round(total_time, 3)
    }

    print("Successful:", success_count)
    print("Failed:", failure_count)
    print("Success Rate:", round(success_rate, 2), "%")
    print("Average Latency:", round(avg_latency, 3), "ms")
    print("P95 Latency:", round(p95, 3), "ms")
    print("Throughput:", round(throughput, 2), "req/s")

    return result


print("========== EDGEPULSE LOAD TEST ==========")

all_results = []

for node, url in NODES.items():

    for users in CONCURRENT_USERS:

        result = run_load_test(node, url, users)

        all_results.append(result)


# Save results
with open(RESULT_FILE, "w", newline="") as file:

    writer = csv.DictWriter(
        file,
        fieldnames=all_results[0].keys()
    )

    writer.writeheader()
    writer.writerows(all_results)


print("\n========== LOAD TEST COMPLETED ==========")

print("Total test scenarios:", len(all_results))
print("Results saved to:", RESULT_FILE)
