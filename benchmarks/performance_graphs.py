
import pandas as pd
import matplotlib.pyplot as plt

# Load benchmark data
df = pd.read_csv("benchmarks/benchmark_results.csv")

# Keep successful requests
successful = df[df["status"] == "SUCCESS"].copy()

nodes = ["EDGE", "FOG", "CLOUD"]

# Calculate request count and transferred payload
summary = successful.groupby("node").agg(
    Requests=("status", "count"),
    Request_Bytes=("request_bytes", "sum"),
    Response_Bytes=("response_bytes", "sum")
)

# Maintain fixed node order
summary = summary.reindex(nodes)

# Calculate measurement duration from timestamps
times = {}

for node in nodes:

    node_data = successful[
        successful["node"] == node
    ].copy()

    node_data["timestamp"] = pd.to_datetime(
        node_data["timestamp"]
    )

    duration = (
        node_data["timestamp"].max()
        - node_data["timestamp"].min()
    ).total_seconds()

    times[node] = duration

# Calculate throughput
summary["Throughput"] = [
    summary.loc[node, "Requests"] / times[node]
    if times[node] > 0 else 0
    for node in nodes
]

# Calculate total HTTP payload bytes
summary["Total_Bytes"] = (
    summary["Request_Bytes"] +
    summary["Response_Bytes"]
)

# Calculate payload transfer rate
summary["Bandwidth_KBps"] = [
    summary.loc[node, "Total_Bytes"] / times[node] / 1024
    if times[node] > 0 else 0
    for node in nodes
]

# Display results
print("\n========== PERFORMANCE SUMMARY ==========")
print(summary.round(3))

# -------------------------------
# Graph 1: Throughput
# -------------------------------

plt.figure(figsize=(8, 5))

summary["Throughput"].plot(
    kind="bar",
    tick_label=nodes
)

plt.title("Throughput Comparison")
plt.xlabel("Processing Node")
plt.ylabel("Requests per Second")
plt.xticks(rotation=0)
plt.grid(axis="y", alpha=0.3)
plt.tight_layout()

plt.savefig(
    "benchmarks/throughput.png",
    dpi=300
)

plt.close()

# -------------------------------
# Graph 2: Bandwidth
# -------------------------------

plt.figure(figsize=(8, 5))

summary["Bandwidth_KBps"].plot(
    kind="bar",
    tick_label=nodes
)

plt.title("HTTP Payload Transfer Rate")
plt.xlabel("Processing Node")
plt.ylabel("KB per Second")
plt.xticks(rotation=0)
plt.grid(axis="y", alpha=0.3)
plt.tight_layout()

plt.savefig(
    "benchmarks/bandwidth.png",
    dpi=300
)

plt.close()

print("\nBoth graphs saved successfully!")

print("\nGenerated files:")
print("1. benchmarks/throughput.png")
print("2. benchmarks/bandwidth.png")
