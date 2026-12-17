
import requests
import time
import csv
import statistics
from datetime import datetime
from pathlib import Path

EDGE_URL = "http://127.0.0.1:8001/process"

TOTAL_REQUESTS = 100

BASE_DIR = Path(__file__).resolve().parent
CSV_FILE = BASE_DIR / "emergency_benchmark_results.csv"

normal_data = {
    "intersection_id": "NORMAL_JUNCTION",
    "vehicle_count": 25,
    "queue_length": 12,
    "avg_speed_kmph": 20,
    "emergency_vehicle": False
}

emergency_data = {
    "intersection_id": "EMERGENCY_JUNCTION",
    "vehicle_count": 25,
    "queue_length": 12,
    "avg_speed_kmph": 20,
    "emergency_vehicle": True
}


def run_benchmark(name, data):

    latencies = []
    success_count = 0
    failure_count = 0
    correct_count = 0

    print(f"\n========== {name} BENCHMARK ==========")

    # Warm-up
    for _ in range(5):
        try:
            requests.post(EDGE_URL, json=data, timeout=5)
        except requests.RequestException:
            pass

    records = []

    for i in range(1, TOTAL_REQUESTS + 1):

        start = time.perf_counter()

        try:
            response = requests.post(
                EDGE_URL,
                json=data,
                timeout=5
            )

            latency = (time.perf_counter() - start) * 1000
            response.raise_for_status()

            result = response.json()["result"]

            expected_status = (
                "EMERGENCY PRIORITY"
                if data["emergency_vehicle"]
                else "MODERATE CONGESTION"
            )

            expected_signal = (
                "GREEN"
                if data["emergency_vehicle"]
                else "GREEN"
            )

            is_correct = (
                result["traffic_status"] == expected_status
                and result["recommended_signal"] == expected_signal
            )

            latencies.append(latency)
            success_count += 1

            if is_correct:
                correct_count += 1

            records.append([
                name,
                i,
                round(latency, 4),
                "SUCCESS",
                is_correct,
                result["traffic_status"],
                result["recommended_signal"],
                datetime.now().isoformat()
            ])

        except (requests.RequestException, KeyError, ValueError) as error:

            failure_count += 1

            records.append([
                name,
                i,
                "",
                "FAILED",
                False,
                "",
                "",
                datetime.now().isoformat()
            ])

        if i % 20 == 0:
            print(f"Completed: {i}/{TOTAL_REQUESTS}")

    if latencies:

        avg_latency = statistics.mean(latencies)
        median_latency = statistics.median(latencies)

        sorted_latencies = sorted(latencies)

        p95_index = int(0.95 * (len(sorted_latencies) - 1))
        p99_index = int(0.99 * (len(sorted_latencies) - 1))

        p95 = sorted_latencies[p95_index]
        p99 = sorted_latencies[p99_index]

        success_rate = success_count / TOTAL_REQUESTS * 100
        correctness_rate = correct_count / success_count * 100

        print("\nResults:")
        print("Total Requests:", TOTAL_REQUESTS)
        print("Successful:", success_count)
        print("Failed:", failure_count)
        print("Success Rate:", round(success_rate, 2), "%")
        print("Correct Responses:", correct_count)
        print("Correctness Rate:", round(correctness_rate, 2), "%")
        print("Average Latency:", round(avg_latency, 3), "ms")
        print("Median Latency:", round(median_latency, 3), "ms")
        print("P95 Latency:", round(p95, 3), "ms")
        print("P99 Latency:", round(p99, 3), "ms")

    else:
        print("No successful requests.")

    return records


print("========== EDGEPULSE EMERGENCY BENCHMARK ==========")

all_records = []

all_records.extend(
    run_benchmark("NORMAL_TRAFFIC", normal_data)
)

all_records.extend(
    run_benchmark("EMERGENCY_TRAFFIC", emergency_data)
)

with open(CSV_FILE, "w", newline="") as file:

    writer = csv.writer(file)

    writer.writerow([
        "traffic_type",
        "request_number",
        "latency_ms",
        "status",
        "response_correct",
        "traffic_status",
        "recommended_signal",
        "timestamp"
    ])

    writer.writerows(all_records)

print("\n========== FINAL RESULT ==========")
print("Benchmark records saved to:", CSV_FILE)
