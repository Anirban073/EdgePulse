
import pandas as pd
import matplotlib.pyplot as plt
import os

BASE_DIR = os.path.dirname(__file__)

CSV_FILE = os.path.join(
    BASE_DIR,
    "stress_test_results.csv"
)

df = pd.read_csv(CSV_FILE)

# Graph 1: Average Latency
plt.figure(figsize=(10, 6))

for node in df["node"].unique():
    data = df[df["node"] == node]

    plt.plot(
        data["concurrent_users"],
        data["average_latency_ms"],
        marker="o",
        linewidth=2,
        label=node
    )

plt.title("Stress Test: Average Latency Comparison")
plt.xlabel("Concurrent Workers")
plt.ylabel("Average Latency (ms)")
plt.legend()
plt.grid(True)
plt.tight_layout()

plt.savefig(
    os.path.join(BASE_DIR, "stress_average_latency.png"),
    dpi=300
)
plt.close()


# Graph 2: Throughput
plt.figure(figsize=(10, 6))

for node in df["node"].unique():
    data = df[df["node"] == node]

    plt.plot(
        data["concurrent_users"],
        data["throughput_req_per_sec"],
        marker="s",
        linewidth=2,
        label=node
    )

plt.title("Stress Test: Throughput Comparison")
plt.xlabel("Concurrent Workers")
plt.ylabel("Throughput (Requests/sec)")
plt.legend()
plt.grid(True)
plt.tight_layout()

plt.savefig(
    os.path.join(BASE_DIR, "stress_throughput.png"),
    dpi=300
)
plt.close()


# Graph 3: P95 Latency
plt.figure(figsize=(10, 6))

for node in df["node"].unique():
    data = df[df["node"] == node]

    plt.plot(
        data["concurrent_users"],
        data["p95_latency_ms"],
        marker="^",
        linewidth=2,
        label=node
    )

plt.title("Stress Test: P95 Latency Comparison")
plt.xlabel("Concurrent Workers")
plt.ylabel("P95 Latency (ms)")
plt.legend()
plt.grid(True)
plt.tight_layout()

plt.savefig(
    os.path.join(BASE_DIR, "stress_p95_latency.png"),
    dpi=300
)
plt.close()


# Graph 4: Success Rate
plt.figure(figsize=(10, 6))

for node in df["node"].unique():
    data = df[df["node"] == node]

    plt.plot(
        data["concurrent_users"],
        data["success_rate_percent"],
        marker="D",
        linewidth=2,
        label=node
    )

plt.title("Stress Test: Success Rate Comparison")
plt.xlabel("Concurrent Workers")
plt.ylabel("Success Rate (%)")
plt.ylim(0, 105)
plt.legend()
plt.grid(True)
plt.tight_layout()

plt.savefig(
    os.path.join(BASE_DIR, "stress_success_rate.png"),
    dpi=300
)
plt.close()

print("\nAll stress test graphs generated successfully!")
print("1. stress_average_latency.png")
print("2. stress_throughput.png")
print("3. stress_p95_latency.png")
print("4. stress_success_rate.png")
