
import requests
import time
import csv
import os
import statistics

# Edge, Fog and Cloud API endpoints
NODES = {
    "EDGE": "http://127.0.0.1:8001/process",
    "FOG": "http://127.0.0.1:8002/process",
    "CLOUD": "http://127.0.0.1:8003/process"
}

# Simulated round-trip network delays (milliseconds)
NETWORK_DELAYS = [0, 10, 25, 50, 100]

TOTAL_REQUESTS = 50

PAYLOAD = {
    "intersection_id": "JUNCTION_01",
    "vehicle_count": 35,
    "queue_length": 18,
    "avg_speed_kmph": 20,
    "emergency_vehicle": False
}


def test_node(node_name, url, simulated_delay):

    latencies = []
    successful = 0
    failed = 0

    print(
        f"\nTesting {node_name} | "
        f"Simulated delay: {simulated_delay} ms"
    )

    for i in range(TOTAL_REQUESTS):

        try:
            start_time = time.perf_counter()

            # Simulate half the delay in each direction
            time.sleep(simulated_delay / 2000)

            response = requests.post(
                url,
                json=PAYLOAD,
                timeout=10
            )

            time.sleep(simulated_delay / 2000)

            end_time = time.perf_counter()

            if response.status_code == 200:
                successful += 1
                latency = (end_time - start_time) * 1000
                latencies.append(latency)
            else:
                failed += 1

        except requests.RequestException:
            failed += 1

    if latencies:
        avg_latency = statistics.mean(latencies)
        median_latency = statistics.median(latencies)

        estimated_app_latency = max(
            0,
            avg_latency - simulated_delay
        )
    else:
        avg_latency = 0
        median_latency = 0
        estimated_app_latency = 0

    print(f"Successful: {successful}")
    print(f"Failed: {failed}")
    print(f"Average total latency: {avg_latency:.3f} ms")

    return {
        "node": node_name,
        "simulated_network_delay_ms": simulated_delay,
        "total_requests": TOTAL_REQUESTS,
        "successful_requests": successful,
        "failed_requests": failed,
        "success_rate_percent": (
            successful / TOTAL_REQUESTS
        ) * 100,
        "average_total_latency_ms": avg_latency,
        "median_total_latency_ms": median_latency,
        "estimated_app_latency_ms": estimated_app_latency
    }


def main():

    results = []

    for delay in NETWORK_DELAYS:

        print("\n" + "=" * 55)
        print(f"NETWORK DELAY: {delay} ms")
        print("=" * 55)

        for node_name, url in NODES.items():

            result = test_node(
                node_name,
                url,
                delay
            )

            results.append(result)

    output_file = os.path.join(
        os.path.dirname(__file__),
        "network_latency_results.csv"
    )

    with open(output_file, "w", newline="") as file:

        writer = csv.DictWriter(
            file,
            fieldnames=results[0].keys()
        )

        writer.writeheader()
        writer.writerows(results)

    print("\n" + "=" * 55)
    print("NETWORK LATENCY SIMULATION COMPLETED")
    print("=" * 55)

    print(f"Results saved to: {output_file}")


if __name__ == "__main__":
    main()
