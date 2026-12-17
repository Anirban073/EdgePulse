
import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
CSV_FILE = BASE_DIR / "load_test_results.csv"

df = pd.read_csv(CSV_FILE)

if df.empty:
    print("No load test data found.")
    raise SystemExit

nodes = ["EDGE", "FOG", "CLOUD"]

# 1. Average Latency vs Concurrent Users
plt.figure(figsize=(9, 5))

for node in nodes:

    node_data = df[df["node"] == node].sort_values("concurrent_users")

    plt.plot(
        node_data["concurrent_users"],
        node_data["average_latency_ms"],
        marker="o",
        linewidth=2,
        label=node
    )

plt.title("EdgePulse - Average Latency vs Concurrent Users")
plt.xlabel("Concurrent Users")
plt.ylabel("Average Latency (ms)")
plt.xticks(sorted(df["concurrent_users"].unique()))
plt.legend()
plt.grid(True, alpha=0.3)

plt.tight_layout()
plt.savefig(BASE_DIR / "load_average_latency.png", dpi=300)
plt.close()


# 2. Throughput vs Concurrent Users
plt.figure(figsize=(9, 5))

for node in nodes:

    node_data = df[df["node"] == node].sort_values("concurrent_users")

    plt.plot(
        node_data["concurrent_users"],
        node_data["throughput_req_sec"],
        marker="o",
        linewidth=2,
        label=node
    )

plt.title("EdgePulse - Throughput vs Concurrent Users")
plt.xlabel("Concurrent Users")
plt.ylabel("Throughput (Requests/Second)")
plt.xticks(sorted(df["concurrent_users"].unique()))
plt.legend()
plt.grid(True, alpha=0.3)

plt.tight_layout()
plt.savefig(BASE_DIR / "load_throughput.png", dpi=300)
plt.close()


# 3. P95 Latency vs Concurrent Users
plt.figure(figsize=(9, 5))

for node in nodes:

    node_data = df[df["node"] == node].sort_values("concurrent_users")

    plt.plot(
        node_data["concurrent_users"],
        node_data["p95_latency_ms"],
        marker="o",
        linewidth=2,
        label=node
    )

plt.title("EdgePulse - P95 Latency vs Concurrent Users")
plt.xlabel("Concurrent Users")
plt.ylabel("P95 Latency (ms)")
plt.xticks(sorted(df["concurrent_users"].unique()))
plt.legend()
plt.grid(True, alpha=0.3)

plt.tight_layout()
plt.savefig(BASE_DIR / "load_p95_latency.png", dpi=300)
plt.close()


# 4. Success Rate vs Concurrent Users
plt.figure(figsize=(9, 5))

for node in nodes:

    node_data = df[df["node"] == node].sort_values("concurrent_users")

    plt.plot(
        node_data["concurrent_users"],
        node_data["success_rate"],
        marker="o",
        linewidth=2,
        label=node
    )

plt.title("EdgePulse - Success Rate vs Concurrent Users")
plt.xlabel("Concurrent Users")
plt.ylabel("Success Rate (%)")
plt.xticks(sorted(df["concurrent_users"].unique()))
plt.ylim(0, 105)
plt.legend()
plt.grid(True, alpha=0.3)

plt.tight_layout()
plt.savefig(BASE_DIR / "load_success_rate.png", dpi=300)
plt.close()


print("\n========== LOAD TEST VISUALIZATION ==========")

print(df[[
    "node",
    "concurrent_users",
    "average_latency_ms",
    "throughput_req_sec",
    "p95_latency_ms",
    "success_rate"
]].to_string(index=False))

print("\n4 graphs saved successfully:")
print("1. load_average_latency.png")
print("2. load_throughput.png")
print("3. load_p95_latency.png")
print("4. load_success_rate.png")
