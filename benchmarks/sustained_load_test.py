
import requests
import time
import csv
import os
import statistics
from concurrent.futures import ThreadPoolExecutor, as_completed

NODES = {
    "EDGE": "http://127.0.0.1:8001/process",
    "FOG": "http://127.0.0.1:8002/process",
    "CLOUD": "http://127.0.0.1:8003/process"
}

CONCURRENCY_LEVELS = [10, 25, 50, 100, 150]

TEST_DURATION_SECONDS = 30

PAYLOAD = {
    "intersection_id": "SUSTAINED_TEST_01",
    "vehicle_count": 45,
    "queue_length": 25,
    "avg_speed_kmph": 12,
    "emergency_vehicle": False
}


def worker(url, deadline):

    latencies = []
    successful = 0
    failed = 0

    with requests.Session() as session:

        while time.perf_counter() < deadline:

            start = time.perf_counter()

            try:
                response = session.post(
                    url,
                    json=PAYLOAD,
                    timeout=10
                )

                latency = (
                    time.perf_counter() - start
                ) * 1000

                if response.status_code == 200:
                    successful += 1
                    latencies.append(latency)
                else:
                    failed += 1

            except requests.RequestException:
                failed += 1

    return latencies, successful, failed


def percentile(values, percent):

    if not values:
        return 0

    sorted_values = sorted(values)

    index = max(
        0,
        int((percent / 100) * len(sorted_values)) - 1
    )

    return sorted_values[index]


def run_test(node_name, url, users):

    print("\n" + "=" * 60)
    print(f"NODE: {node_name}")
    print(f"Concurrent workers: {users}")
    print(f"Duration: {TEST_DURATION_SECONDS} seconds")
    print("=" * 60)

    # Warm-up request
    try:
        response = requests.post(
            url,
            json=PAYLOAD,
            timeout=10
        )

        if response.status_code != 200:
            print("Warm-up failed. Skipping this test.")
            return None

    except requests.RequestException:
        print("Server unavailable. Skipping this test.")
        return None

    all_latencies = []
    successful = 0
    failed = 0

    start_time = time.perf_counter()
    deadline = start_time + TEST_DURATION_SECONDS

    with ThreadPoolExecutor(max_workers=users) as executor:

        futures = [
            executor.submit(worker, url, deadline)
            for _ in range(users)
        ]

        for future in as_completed(futures):

            latencies, success, errors = future.result()

            all_latencies.extend(latencies)
            successful += success
            failed += errors

    total_time = time.perf_counter() - start_time
    total_requests = successful + failed

    if all_latencies:

        avg_latency = statistics.mean(all_latencies)
        median_latency = statistics.median(all_latencies)

        p95_latency = percentile(all_latencies, 95)
        p99_latency = percentile(all_latencies, 99)

    else:
        avg_latency = 0
        median_latency = 0
        p95_latency = 0
        p99_latency = 0

    throughput = (
        successful / total_time
        if total_time > 0 else 0
    )

    success_rate = (
        successful / total_requests * 100
        if total_requests > 0 else 0
    )

    print(f"Total requests: {total_requests}")
    print(f"Successful: {successful}")
    print(f"Failed: {failed}")
    print(f"Success rate: {success_rate:.2f}%")
    print(f"Average latency: {avg_latency:.3f} ms")
    print(f"Median latency: {median_latency:.3f} ms")
    print(f"P95 latency: {p95_latency:.3f} ms")
    print(f"P99 latency: {p99_latency:.3f} ms")
    print(f"Throughput: {throughput:.2f} req/sec")
    print(f"Actual duration: {total_time:.2f} sec")

    return {
        "node": node_name,
        "concurrent_workers": users,
        "test_duration_sec": round(total_time, 3),
        "total_requests": total_requests,
        "successful_requests": successful,
        "failed_requests": failed,
        "success_rate_percent": round(success_rate, 3),
        "average_latency_ms": round(avg_latency, 3),
        "median_latency_ms": round(median_latency, 3),
        "p95_latency_ms": round(p95_latency, 3),
        "p99_latency_ms": round(p99_latency, 3),
        "throughput_req_per_sec": round(throughput, 3)
    }


def main():

    results = []

    print("=" * 60)
    print("EDGEPULSE SUSTAINED LOAD TEST")
    print("=" * 60)

    # Verify all servers before starting
    for node_name, url in NODES.items():

        try:
            requests.get(
                url.replace("/process", "/docs"),
                timeout=5
            )
        except requests.RequestException:
            print(f"ERROR: {node_name} server is unavailable.")
            print("Start all three servers before testing.")
            return

    for node_name, url in NODES.items():

        for users in CONCURRENCY_LEVELS:

            result = run_test(
                node_name,
                url,
                users
            )

            if result is not None:
                results.append(result)

    if not results:
        print("No test results generated.")
        return

    output_file = os.path.join(
        os.path.dirname(__file__),
        "sustained_load_results.csv"
    )

    with open(output_file, "w", newline="") as file:

        writer = csv.DictWriter(
            file,
            fieldnames=results[0].keys()
        )

        writer.writeheader()
        writer.writerows(results)

    print("\n" + "=" * 60)
    print("SUSTAINED LOAD TEST COMPLETED")
    print("=" * 60)

    print(f"Total scenarios: {len(results)}")
    print(f"Results saved to: {output_file}")


if __name__ == "__main__":
    main()
