
import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path

# ==========================================
# EDGEPULSE COMPARATIVE VISUALIZATION
# ==========================================

BASE_DIR = Path(__file__).resolve().parent
CSV_FILE = BASE_DIR / "comparative_summary.csv"

REQUIRED_COLUMNS = [
    "node",
    "average_latency_ms",
    "median_latency_ms",
    "min_latency_ms",
    "max_latency_ms",
    "throughput_req_sec",
    "p95_latency_ms",
    "p99_latency_ms",
    "success_rate",
    "correctness"
]

if not CSV_FILE.exists():
    print("ERROR: Comparative summary CSV not found.")
    print("Run comparative_analysis.py first.")
    raise SystemExit(1)

df = pd.read_csv(CSV_FILE)

if df.empty:
    print("No comparative benchmark data found.")
    raise SystemExit(1)

missing_columns = [
    col for col in REQUIRED_COLUMNS
    if col not in df.columns
]

if missing_columns:
    print("Missing columns:", missing_columns)
    print("Regenerate the CSV using comparative_analysis.py.")
    raise SystemExit(1)

df = df.dropna(subset=["node"])

if df.empty:
    print("No valid node data found.")
    raise SystemExit(1)

nodes = df["node"].astype(str)
x = range(len(nodes))

# Common graph settings
def save_graph(filename):
    plt.tight_layout()
    plt.savefig(
        BASE_DIR / filename,
        dpi=300,
        bbox_inches="tight"
    )
    plt.close()


def add_labels(bars, decimals=2):
    for bar in bars:
        height = bar.get_height()
        plt.annotate(
            f"{height:.{decimals}f}",
            xy=(bar.get_x() + bar.get_width() / 2, height),
            xytext=(0, 4),
            textcoords="offset points",
            ha="center",
            fontsize=8
        )


# 1. Average Latency Comparison
plt.figure(figsize=(9, 5))

bars = plt.bar(
    nodes,
    df["average_latency_ms"],
    edgecolor="black"
)

add_labels(bars, 3)

plt.title("EdgePulse - Average Latency Comparison")
plt.xlabel("Processing Node")
plt.ylabel("Average Latency (ms)")
plt.grid(axis="y", alpha=0.3)

save_graph("comparative_average_latency.png")


# 2. Throughput Comparison
plt.figure(figsize=(9, 5))

bars = plt.bar(
    nodes,
    df["throughput_req_sec"],
    edgecolor="black"
)

add_labels(bars, 2)

plt.title("EdgePulse - Throughput Comparison")
plt.xlabel("Processing Node")
plt.ylabel("Throughput (Requests/Second)")
plt.grid(axis="y", alpha=0.3)

save_graph("comparative_throughput.png")


# 3. Tail Latency Comparison
plt.figure(figsize=(9, 5))

width = 0.35

bars1 = plt.bar(
    [i - width / 2 for i in x],
    df["p95_latency_ms"],
    width,
    label="P95 Latency",
    edgecolor="black"
)

bars2 = plt.bar(
    [i + width / 2 for i in x],
    df["p99_latency_ms"],
    width,
    label="P99 Latency",
    edgecolor="black"
)

add_labels(bars1, 3)
add_labels(bars2, 3)

plt.xticks(list(x), nodes)
plt.title("EdgePulse - Tail Latency Comparison")
plt.xlabel("Processing Node")
plt.ylabel("Latency (ms)")
plt.legend()
plt.grid(axis="y", alpha=0.3)

save_graph("comparative_tail_latency.png")


# 4. Reliability and Correctness
plt.figure(figsize=(9, 5))

bars1 = plt.bar(
    [i - width / 2 for i in x],
    df["success_rate"],
    width,
    label="Success Rate",
    edgecolor="black"
)

bars2 = plt.bar(
    [i + width / 2 for i in x],
    df["correctness"],
    width,
    label="Response Correctness",
    edgecolor="black"
)

add_labels(bars1, 2)
add_labels(bars2, 2)

plt.xticks(list(x), nodes)
plt.title("EdgePulse - Reliability Comparison")
plt.xlabel("Processing Node")
plt.ylabel("Percentage (%)")
plt.ylim(0, 110)
plt.legend()
plt.grid(axis="y", alpha=0.3)

save_graph("comparative_reliability.png")


# 5. Latency Range Comparison
plt.figure(figsize=(9, 5))

width = 0.25

bars1 = plt.bar(
    [i - width for i in x],
    df["min_latency_ms"],
    width,
    label="Minimum",
    edgecolor="black"
)

bars2 = plt.bar(
    list(x),
    df["average_latency_ms"],
    width,
    label="Average",
    edgecolor="black"
)

bars3 = plt.bar(
    [i + width for i in x],
    df["max_latency_ms"],
    width,
    label="Maximum",
    edgecolor="black"
)

plt.xticks(list(x), nodes)
plt.title("EdgePulse - Latency Range Comparison")
plt.xlabel("Processing Node")
plt.ylabel("Latency (ms)")
plt.legend()
plt.grid(axis="y", alpha=0.3)

save_graph("comparative_latency_range.png")


# Final summary
print("\n========== EDGEPULSE COMPARATIVE VISUALIZATION ==========")

display_columns = [
    "node",
    "average_latency_ms",
    "median_latency_ms",
    "p95_latency_ms",
    "p99_latency_ms",
    "throughput_req_sec",
    "success_rate",
    "correctness"
]

print(df[display_columns].to_string(index=False))

print("\n5 graphs saved successfully:")
print("1. comparative_average_latency.png")
print("2. comparative_throughput.png")
print("3. comparative_tail_latency.png")
print("4. comparative_reliability.png")
print("5. comparative_latency_range.png")
