
import pandas as pd
import matplotlib.pyplot as plt

# Read benchmark data
df = pd.read_csv("benchmarks/benchmark_results.csv")

# Keep successful requests only
successful = df[df["status"] == "SUCCESS"]

# Node names
nodes = ["EDGE", "FOG", "CLOUD"]

# Collect latency values
latency_data = [
    successful[successful["node"] == node]["latency_ms"]
    for node in nodes
]

# Create Box Plot
plt.figure(figsize=(9, 5))

plt.boxplot(latency_data, tick_labels=nodes)

plt.title("Latency Distribution Across Nodes")
plt.xlabel("Processing Node")
plt.ylabel("Latency (ms)")

plt.grid(axis="y", alpha=0.3)
plt.tight_layout()

# Save graph
plt.savefig(
    "benchmarks/latency_distribution.png",
    dpi=300
)

plt.show()

print("Box Plot generated successfully!")
