
import requests
import time
import csv
import statistics
from datetime import datetime

FOG_REGIONAL_URL = "http://127.0.0.1:8002/process/regional"

TOTAL_REQUESTS = 100

regional_data = {
    "region_id": "REGION_01",
    "junctions": [
        {
            "intersection_id": "JUNCTION_01",
            "vehicle_count": 45,
            "queue_length": 25,
            "avg_speed_kmph": 12,
            "emergency_vehicle": False
        },
        {
            "intersection_id": "JUNCTION_02",
            "vehicle_count": 30,
            "queue_length": 15,
            "avg_speed_kmph": 20,
            "emergency_vehicle": False
        },
        {
            "intersection_id": "JUNCTION_03",
            "vehicle_count": 10,
            "queue_length": 5,
            "avg_speed_kmph": 35,
            "emergency_vehicle": False
        }
    ]
}

latencies = []
success_count = 0
failure_count = 0

print("========== FOG REGIONAL BENCHMARK ==========")

# Warm-up requests
print("\nRunning warm-up requests...")

for _ in range(5):
    try:
        requests.post(
            FOG_REGIONAL_URL,
            json=regional_data,
            timeout=5
        )
    except requests.RequestException:
        pass

print("Warm-up completed.")

# Actual benchmark
print(f"\nRunning {TOTAL_REQUESTS} requests...")

start_time = time.perf_counter()

for i in range(TOTAL_REQUESTS):

    request_start = time.perf_counter()

    try:
        response = requests.post(
            FOG_REGIONAL_URL,
            json=regional_data,
            timeout=5
        )

        latency = (time.perf_counter() - request_start) * 1000

        response.raise_for_status()

        latencies.append(latency)
        success_count += 1

    except requests.RequestException:
        failure_count += 1

    if (i + 1) % 10 == 0:
        print(f"Completed: {i + 1}/{TOTAL_REQUESTS}")

total_time = time.perf_counter() - start_time

# Calculate metrics
if latencies:

    average_latency = statistics.mean(latencies)
    median_latency = statistics.median(latencies)

    sorted_latencies = sorted(latencies)

    p95_index = int(0.95 * (len(sorted_latencies) - 1))
    p99_index = int(0.99 * (len(sorted_latencies) - 1))

    p95_latency = sorted_latencies[p95_index]
    p99_latency = sorted_latencies[p99_index]

    throughput = success_count / total_time
    success_rate = (success_count / TOTAL_REQUESTS) * 100

    print("\n========== BENCHMARK RESULTS ==========")

    print("Total Requests:", TOTAL_REQUESTS)
    print("Successful Requests:", success_count)
    print("Failed Requests:", failure_count)

    print("Success Rate:", round(success_rate, 2), "%")

    print("Average Latency:", round(average_latency, 3), "ms")
    print("Median Latency:", round(median_latency, 3), "ms")
    print("P95 Latency:", round(p95_latency, 3), "ms")
    print("P99 Latency:", round(p99_latency, 3), "ms")

    print("Total Time:", round(total_time, 3), "seconds")
    print("Throughput:", round(throughput, 2), "requests/second")

    # Save raw benchmark results
    file_path = "benchmarks/regional_benchmark_results.csv"

    with open(file_path, "w", newline="") as file:

        writer = csv.writer(file)

        writer.writerow([
            "request_number",
            "timestamp",
            "latency_ms",
            "status"
        ])

        for i, latency in enumerate(latencies, start=1):
            writer.writerow([
                i,
                datetime.now().isoformat(),
                round(latency, 4),
                "SUCCESS"
            ])

    print("\nResults saved to:", file_path)

else:
    print("\nBenchmark failed. Check whether Fog server is running.")
