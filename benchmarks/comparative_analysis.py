
import requests
import time
import csv
import statistics
from datetime import datetime
from pathlib import Path
from math import ceil

# ==========================================
# EDGEPULSE COMPARATIVE BENCHMARK
# ==========================================

NODES = {
    "EDGE": "http://127.0.0.1:8001/process",
    "FOG": "http://127.0.0.1:8002/process",
    "CLOUD": "http://127.0.0.1:8003/process"
}

TOTAL_REQUESTS = 100
WARMUP_REQUESTS = 5
REQUEST_TIMEOUT = 5

BASE_DIR = Path(__file__).resolve().parent

CSV_FILE = BASE_DIR / "comparative_analysis_results.csv"
SUMMARY_FILE = BASE_DIR / "comparative_summary.csv"

traffic_data = {
    "intersection_id": "COMPARISON_JUNCTION",
    "vehicle_count": 45,
    "queue_length": 25,
    "avg_speed_kmph": 12,
    "emergency_vehicle": False
}


def percentile(values, percent):
    """Calculate percentile using nearest-rank method."""
    if not values:
        return 0

    ordered = sorted(values)
    index = max(0, ceil((percent / 100) * len(ordered)) - 1)

    return ordered[index]


def benchmark_node(name, url):

    latencies = []
    success_count = 0
    failure_count = 0
    correct_count = 0
    records = []

    print(f"\n========== {name} BENCHMARK ==========")

    # Warm-up requests
    for _ in range(WARMUP_REQUESTS):
        try:
            requests.post(
                url,
                json=traffic_data,
                timeout=REQUEST_TIMEOUT
            )
        except requests.RequestException:
            pass

    benchmark_start = time.perf_counter()

    for i in range(1, TOTAL_REQUESTS + 1):

        request_start = time.perf_counter()

        status = "FAILED"
        response_correct = False
        http_status = ""
        error_message = ""

        try:
            response = requests.post(
                url,
                json=traffic_data,
                timeout=REQUEST_TIMEOUT
            )

            http_status = response.status_code
            response.raise_for_status()

            data = response.json()
            result = data["result"]

            response_correct = (
                result["traffic_status"] == "HIGH CONGESTION"
                and result["recommended_signal"] == "GREEN"
            )

            status = "SUCCESS"

            success_count += 1
            if response_correct:
                correct_count += 1

        except requests.RequestException as error:
            error_message = str(error)

        except (KeyError, ValueError, TypeError) as error:
            error_message = str(error)

        latency = (time.perf_counter() - request_start) * 1000

        # Record every request, including failures
        latencies.append(latency)

        if status == "FAILED":
            failure_count += 1

        records.append([
            name,
            i,
            round(latency, 4),
            status,
            http_status,
            response_correct,
            error_message,
            datetime.now().isoformat()
        ])

        if i % 20 == 0:
            print(f"Completed: {i}/{TOTAL_REQUESTS}")

    total_time = time.perf_counter() - benchmark_start

    successful_latencies = [
        row[2] for row in records
        if row[3] == "SUCCESS"
    ]

    if successful_latencies:

        avg_latency = statistics.mean(successful_latencies)
        median_latency = statistics.median(successful_latencies)

        min_latency = min(successful_latencies)
        max_latency = max(successful_latencies)

        p95 = percentile(successful_latencies, 95)
        p99 = percentile(successful_latencies, 99)

        correctness = (
            correct_count / success_count * 100
            if success_count else 0
        )

    else:

        avg_latency = 0
        median_latency = 0
        min_latency = 0
        max_latency = 0
        p95 = 0
        p99 = 0
        correctness = 0

    throughput = (
        success_count / total_time
        if total_time > 0 else 0
    )

    success_rate = success_count / TOTAL_REQUESTS * 100

    summary = {
        "node": name,
        "total_requests": TOTAL_REQUESTS,
        "successful": success_count,
        "failed": failure_count,
        "success_rate": round(success_rate, 2),
        "correctness": round(correctness, 2),
        "average_latency_ms": round(avg_latency, 3),
        "median_latency_ms": round(median_latency, 3),
        "min_latency_ms": round(min_latency, 3),
        "max_latency_ms": round(max_latency, 3),
        "p95_latency_ms": round(p95, 3),
        "p99_latency_ms": round(p99, 3),
        "throughput_req_sec": round(throughput, 2),
        "total_time_sec": round(total_time, 3)
    }

    print("\nResults:")
    for key, value in summary.items():
        print(f"{key}: {value}")

    return summary, records


def main():

    print("========== EDGEPULSE COMPARATIVE ANALYSIS ==========")
    print(f"Requests per node: {TOTAL_REQUESTS}")

    all_summaries = []
    all_records = []

    for node_name, url in NODES.items():

        summary, records = benchmark_node(node_name, url)

        all_summaries.append(summary)
        all_records.extend(records)

    # Save summary CSV
    with open(SUMMARY_FILE, "w", newline="", encoding="utf-8") as file:

        writer = csv.DictWriter(
            file,
            fieldnames=all_summaries[0].keys()
        )

        writer.writeheader()
        writer.writerows(all_summaries)

    # Save raw request CSV
    with open(CSV_FILE, "w", newline="", encoding="utf-8") as file:

        writer = csv.writer(file)

        writer.writerow([
            "node",
            "request_number",
            "latency_ms",
            "status",
            "http_status",
            "response_correct",
            "error_message",
            "timestamp"
        ])

        writer.writerows(all_records)

    print("\n========== FINAL COMPARISON ==========")

    for item in all_summaries:

        print(
            item["node"],
            "| Average Latency:",
            item["average_latency_ms"],
            "ms | P95:",
            item["p95_latency_ms"],
            "ms | Throughput:",
            item["throughput_req_sec"],
            "req/s | Success:",
            item["success_rate"],
            "%"
        )

    print("\nFiles saved:")
    print(SUMMARY_FILE)
    print(CSV_FILE)


if __name__ == "__main__":
    main()
