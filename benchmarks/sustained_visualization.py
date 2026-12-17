
import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path

# Project paths
BASE_DIR = Path(__file__).resolve().parent

CSV_FILE = BASE_DIR / "sustained_load_results.csv"

# Load benchmark data
df = pd.read_csv(CSV_FILE)

# Sort data
df["node"] = pd.Categorical(
    df["node"],
    categories=["EDGE", "FOG", "CLOUD"],
    ordered=True
)

df = df.sort_values(["concurrent_workers", "node"])

# Output directory
OUTPUT_DIR = BASE_DIR

# Graph configuration
nodes = ["EDGE", "FOG", "CLOUD"]
metrics = [
    ("average_latency_ms", "Average Latency (ms)",
     "Sustained Average Latency", "sustained_average_latency.png"),

    ("throughput_req_per_sec", "Throughput (requests/sec)",
     "Sustained Throughput", "sustained_throughput.png"),

    ("p95_latency_ms", "P95 Latency (ms)",
     "Sustained P95 Latency", "sustained_p95_latency.png"),

    ("p99_latency_ms", "P99 Latency (ms)",
     "Sustained P99 Latency", "sustained_p99_latency.png"),

    ("success_rate_percent", "Success Rate (%)",
     "Sustained Success Rate", "sustained_success_rate.png")
]

for column, ylabel, title, filename in metrics:

    plt.figure(figsize=(10, 6))

    for node in nodes:
        node_data = df[df["node"] == node]

        plt.plot(
            node_data["concurrent_workers"],
            node_data[column],
            marker="o",
            linewidth=2,
            markersize=7,
            label=node
        )

    plt.title(title, fontsize=15, fontweight="bold")
    plt.xlabel("Concurrent Workers", fontsize=12)
    plt.ylabel(ylabel, fontsize=12)

    plt.xticks([10, 25, 50, 100, 150])
    plt.grid(True, linestyle="--", alpha=0.5)
    plt.legend()
    plt.tight_layout()

    output_path = OUTPUT_DIR / filename
    plt.savefig(output_path, dpi=300)
    plt.close()

    print(f"Graph saved: {output_path.name}")

print("\nAll sustained load graphs generated successfully!")
