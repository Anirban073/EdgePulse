
import requests
import time
import csv
import json
import statistics
import random
from datetime import datetime

from simulator.traffic_simulator import generate_traffic_data


NODES = {
    "EDGE": "http://127.0.0.1:8001/process",
    "FOG": "http://127.0.0.1:8002/process",
    "CLOUD": "http://127.0.0.1:8003/process"
}

TOTAL_RUNS = 100
CSV_FILE = "benchmarks/benchmark_results.csv"


def benchmark_node(node_name, url, traffic_data):

    request_size = len(
        json.dumps(traffic_data).encode("utf-8")
    )

    start = time.perf_counter()

    try:
        response = requests.post(
            url,
            json=traffic_data,
            timeout=10
        )

        response.raise_for_status()

        end = time.perf_counter()

        return {
            "node": node_name,
            "latency_ms": (end - start) * 1000,
            "request_bytes": request_size,
            "response_bytes": len(response.content),
            "status": "SUCCESS",
            "http_status": response.status_code,
            "error": ""
        }

    except requests.RequestException as error:

        end = time.perf_counter()

        return {
            "node": node_name,
            "latency_ms": (end - start) * 1000,
            "request_bytes": request_size,
            "response_bytes": 0,
            "status": "FAILED",
            "http_status": "",
            "error": str(error)
        }


def main():

    results = []

    node_start = {node: None for node in NODES}
    node_end = {node: None for node in NODES}

    print("Warming up servers...")

    warmup_data = generate_traffic_data()

    for node, url in NODES.items():
        benchmark_node(node, url, warmup_data)

    print("Warm-up completed.")
    print(f"\nStarting {TOTAL_RUNS} rounds...\n")

    for run in range(1, TOTAL_RUNS + 1):

        traffic_data = generate_traffic_data(
            f"JUNCTION_{random.randint(1, 5):02d}"
        )

        node_names = list(NODES.keys())
        shift = (run - 1) % len(node_names)
        node_names = node_names[shift:] + node_names[:shift]

        for node in node_names:

            start = time.perf_counter()

            result = benchmark_node(
                node,
                NODES[node],
                traffic_data
            )

            end = time.perf_counter()

            if node_start[node] is None:
                node_start[node] = start

            node_end[node] = end

            result["run"] = run
            result["timestamp"] = datetime.now().isoformat()
            result["intersection_id"] = traffic_data["intersection_id"]

            results.append(result)

        if run % 10 == 0:
            print(f"Completed {run}/{TOTAL_RUNS}")

    fields = [
        "run", "timestamp", "node", "intersection_id",
        "latency_ms", "request_bytes", "response_bytes",
        "status", "http_status", "error"
    ]

    with open(CSV_FILE, "w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=fields)
        writer.writeheader()
        writer.writerows(results)

    print("\nCSV saved:", CSV_FILE)

    print("\n========== PERFORMANCE SUMMARY ==========")

    for node in NODES:

        node_results = [
            r for r in results if r["node"] == node
        ]

        successful = [
            r for r in node_results if r["status"] == "SUCCESS"
        ]

        count = len(successful)
        duration = node_end[node] - node_start[node]

        print(f"\n{node}")
        print("----------------------------")
        print("Successful requests:", count)
        print("Success rate:", round(count / TOTAL_RUNS * 100, 2), "%")

        if count == 0:
            continue

        latencies = [r["latency_ms"] for r in successful]

        total_bytes = sum(
            r["request_bytes"] + r["response_bytes"]
            for r in successful
        )

        throughput = count / duration
        bandwidth = total_bytes / duration

        print("Average latency:", round(statistics.mean(latencies), 4), "ms")
        print("Throughput:", round(throughput, 2), "requests/sec")
        print("Data transferred:", total_bytes, "bytes")
        print("Data transfer rate:", round(bandwidth / 1024, 2), "KB/sec")


if __name__ == "__main__":
    main()
