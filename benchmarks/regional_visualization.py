
import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path

# Project file paths
BASE_DIR = Path(__file__).resolve().parent
CSV_FILE = BASE_DIR / "regional_benchmark_results.csv"

# Load benchmark data
df = pd.read_csv(CSV_FILE)

# Keep successful requests only
df = df[df["status"] == "SUCCESS"]

if df.empty:
    print("No successful benchmark data found.")
    raise SystemExit

latencies = df["latency_ms"]

# 1. Request-wise Latency Graph
plt.figure(figsize=(10, 5))

plt.plot(
    df["request_number"],
    latencies,
    linewidth=1
)

plt.title("EdgePulse - Regional Benchmark Latency")
plt.xlabel("Request Number")
plt.ylabel("Latency (ms)")
plt.grid(True, alpha=0.3)

plt.tight_layout()
plt.savefig(BASE_DIR / "regional_latency_trend.png", dpi=300)
plt.close()


# 2. Latency Distribution Histogram
plt.figure(figsize=(8, 5))

plt.hist(
    latencies,
    bins=15,
    edgecolor="black"
)

plt.title("EdgePulse - Regional Latency Distribution")
plt.xlabel("Latency (ms)")
plt.ylabel("Number of Requests")
plt.grid(axis="y", alpha=0.3)

plt.tight_layout()
plt.savefig(BASE_DIR / "regional_latency_distribution.png", dpi=300)
plt.close()


# Summary
print("\n========== REGIONAL VISUALIZATION ==========")
print("Total successful requests:", len(df))
print("Average latency:", round(latencies.mean(), 3), "ms")
print("Median latency:", round(latencies.median(), 3), "ms")
print("Minimum latency:", round(latencies.min(), 3), "ms")
print("Maximum latency:", round(latencies.max(), 3), "ms")

print("\nGraphs saved successfully:")
print("1. regional_latency_trend.png")
print("2. regional_latency_distribution.png")
