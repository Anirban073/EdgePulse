
import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
CSV_FILE = BASE_DIR / "emergency_benchmark_results.csv"

df = pd.read_csv(CSV_FILE)

# Keep successful requests
df = df[df["status"] == "SUCCESS"].copy()

if df.empty:
    print("No successful benchmark data found.")
    raise SystemExit

normal = df[df["traffic_type"] == "NORMAL_TRAFFIC"]
emergency = df[df["traffic_type"] == "EMERGENCY_TRAFFIC"]

if normal.empty or emergency.empty:
    print("Normal or emergency benchmark data is missing.")
    raise SystemExit

# Calculate metrics
normal_avg = normal["latency_ms"].mean()
emergency_avg = emergency["latency_ms"].mean()

normal_correct = normal["response_correct"].astype(str).str.lower().eq("true").mean() * 100
emergency_correct = emergency["response_correct"].astype(str).str.lower().eq("true").mean() * 100

print("\n========== EMERGENCY VISUALIZATION ==========")

print("Normal Average Latency:", round(normal_avg, 3), "ms")
print("Emergency Average Latency:", round(emergency_avg, 3), "ms")

print("Normal Correctness:", round(normal_correct, 2), "%")
print("Emergency Correctness:", round(emergency_correct, 2), "%")


# 1. Average Latency Comparison
plt.figure(figsize=(8, 5))

plt.bar(
    ["Normal Traffic", "Emergency Traffic"],
    [normal_avg, emergency_avg],
    edgecolor="black"
)

plt.title("EdgePulse - Average Latency Comparison")
plt.ylabel("Average Latency (ms)")
plt.grid(axis="y", alpha=0.3)

plt.tight_layout()
plt.savefig(BASE_DIR / "emergency_latency_comparison.png", dpi=300)
plt.close()


# 2. Latency Distribution
plt.figure(figsize=(9, 5))

plt.hist(
    normal["latency_ms"],
    bins=15,
    alpha=0.6,
    label="Normal Traffic",
    edgecolor="black"
)

plt.hist(
    emergency["latency_ms"],
    bins=15,
    alpha=0.6,
    label="Emergency Traffic",
    edgecolor="black"
)

plt.title("EdgePulse - Normal vs Emergency Latency Distribution")
plt.xlabel("Latency (ms)")
plt.ylabel("Number of Requests")
plt.legend()
plt.grid(axis="y", alpha=0.3)

plt.tight_layout()
plt.savefig(BASE_DIR / "emergency_latency_distribution.png", dpi=300)
plt.close()


# 3. Response Correctness Comparison
plt.figure(figsize=(8, 5))

plt.bar(
    ["Normal Traffic", "Emergency Traffic"],
    [normal_correct, emergency_correct],
    edgecolor="black"
)

plt.title("EdgePulse - Response Correctness")
plt.ylabel("Correct Responses (%)")
plt.ylim(0, 105)
plt.grid(axis="y", alpha=0.3)

plt.tight_layout()
plt.savefig(BASE_DIR / "emergency_correctness.png", dpi=300)
plt.close()


print("\nGraphs saved successfully:")
print("1. emergency_latency_comparison.png")
print("2. emergency_latency_distribution.png")
print("3. emergency_correctness.png")
