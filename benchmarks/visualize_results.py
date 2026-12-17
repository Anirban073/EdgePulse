
import pandas as pd
import matplotlib.pyplot as plt

CSV_FILE = "benchmarks/benchmark_results.csv"

df = pd.read_csv(CSV_FILE)

# Keep only successful requests
successful = df[df["status"] == "SUCCESS"].copy()

nodes = ["EDGE", "FOG", "CLOUD"]

# Calculate metrics from actual CSV measurements
summary = successful.groupby("node")["latency_ms"].agg(
    Average="mean",
    Median="median",
    P95=lambda x: x.quantile(0.95),
    P99=lambda x: x.quantile(0.99)
).reindex(nodes)

print("\nLatency Summary (ms)")
print(summary.round(4))

# Graph 1: Average latency
plt.figure(figsize=(8, 5))
summary["Average"].plot(kind="bar")

plt.title("Average HTTP Round-Trip Latency")
plt.xlabel("Processing Node")
plt.ylabel("Latency (ms)")
plt.xticks(rotation=0)
plt.tight_layout()
plt.savefig("benchmarks/average_latency.png", dpi=300)
plt.show()

# Graph 2: Latency distribution
plt.figure(figsize=(8, 5))

latency_data = [
    successful[successful["node"] == node]["latency_ms"]
    for node in nodes
]

plt.boxplot(latency_data, tick_labels=nodes)

plt.title("Latency Distribution Across Nodes")
plt.xlabel("Processing Node")
plt.ylabel("Latency (ms)")
plt.tight_layout()
plt.savefig("benchmarks/latency_distribution.png", dpi=300)
plt.show()

print("\nGraphs saved successfully!")
