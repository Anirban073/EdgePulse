
import pandas as pd
from pathlib import Path
from datetime import datetime

# ==========================================
# EDGEPULSE FINAL BENCHMARK ANALYSIS
# ==========================================

BASE_DIR = Path(__file__).resolve().parent

OUTPUT_CSV = BASE_DIR / "final_benchmark_summary.csv"
OUTPUT_TXT = BASE_DIR / "final_benchmark_report.txt"

results = []


def safe_number(value):
    """Convert a value to float safely."""
    try:
        if pd.isna(value):
            return None
        return float(value)
    except (TypeError, ValueError):
        return None


def add_result(
    benchmark,
    scenario,
    total,
    success,
    avg=None,
    median=None,
    p95=None,
    p99=None,
    throughput=None,
    correctness=None
):

    total = int(total)
    success = int(success)

    results.append({
        "benchmark": benchmark,
        "scenario": scenario,
        "total_requests": total,
        "successful_requests": success,
        "failed_requests": total - success,
        "success_rate_percent": round(
            success / total * 100, 2
        ) if total else 0,

        "average_latency_ms": (
            round(safe_number(avg), 3)
            if safe_number(avg) is not None else None
        ),

        "median_latency_ms": (
            round(safe_number(median), 3)
            if safe_number(median) is not None else None
        ),

        "p95_latency_ms": (
            round(safe_number(p95), 3)
            if safe_number(p95) is not None else None
        ),

        "p99_latency_ms": (
            round(safe_number(p99), 3)
            if safe_number(p99) is not None else None
        ),

        "throughput_req_per_sec": (
            round(safe_number(throughput), 3)
            if safe_number(throughput) is not None else None
        ),

        "correctness_percent": (
            round(safe_number(correctness), 2)
            if safe_number(correctness) is not None else None
        )
    })


def load_csv(filename):

    file_path = BASE_DIR / filename

    if not file_path.exists():
        print(f"WARNING: Missing file: {filename}")
        return None

    try:
        return pd.read_csv(file_path)
    except Exception as error:
        print(f"WARNING: Could not read {filename}: {error}")
        return None


def analyze_raw(
    filename,
    benchmark,
    group_column,
    latency_column,
    status_column="status",
    correctness_column=None
):

    df = load_csv(filename)

    if df is None or df.empty:
        return

    required = [latency_column]

    if group_column:
        required.append(group_column)

    missing = [col for col in required if col not in df.columns]

    if missing:
        print(f"WARNING: {filename} missing columns: {missing}")
        return

    grouped = (
        df.groupby(group_column, dropna=False)
        if group_column else [("ALL", df)]
    )

    for key, data in grouped:

        latency = pd.to_numeric(
            data[latency_column],
            errors="coerce"
        ).dropna()

        total = len(data)

        if status_column and status_column in data.columns:
            success_mask = (
                data[status_column]
                .astype(str)
                .str.upper()
                .eq("SUCCESS")
            )
        else:
            success_mask = pd.Series(
                True, index=data.index
            )

        success = int(success_mask.sum())

        correctness = None

        if correctness_column and correctness_column in data.columns:

            correct_values = (
                data.loc[success_mask, correctness_column]
                .astype(str)
                .str.lower()
                .isin(["true", "1"])
            )

            correctness = (
                correct_values.sum() / success * 100
                if success else 0
            )

        # Use successful request latencies for performance metrics
        successful_latency = pd.to_numeric(
            data.loc[success_mask, latency_column],
            errors="coerce"
        ).dropna()

        add_result(
            benchmark=benchmark,
            scenario=str(key),
            total=total,
            success=success,
            avg=successful_latency.mean(),
            median=successful_latency.median(),
            p95=successful_latency.quantile(0.95),
            p99=successful_latency.quantile(0.99),
            correctness=correctness
        )


def analyze_precomputed(
    filename,
    benchmark,
    group_columns,
    total_col,
    success_col,
    avg_col,
    median_col,
    p95_col,
    p99_col,
    throughput_col,
    correctness_col=None
):

    df = load_csv(filename)

    if df is None or df.empty:
        return

    required = (
        group_columns
        + [total_col, success_col]
    )

    missing = [col for col in required if col not in df.columns]

    if missing:
        print(f"WARNING: {filename} missing columns: {missing}")
        return

    for _, row in df.iterrows():

        scenario = " | ".join(
            f"{col}={row[col]}"
            for col in group_columns
        )

        correctness = (
            row.get(correctness_col)
            if correctness_col else None
        )

        add_result(
            benchmark=benchmark,
            scenario=scenario,
            total=row[total_col],
            success=row[success_col],
            avg=row.get(avg_col),
            median=row.get(median_col),
            p95=row.get(p95_col),
            p99=row.get(p99_col),
            throughput=row.get(throughput_col),
            correctness=correctness
        )


print("=" * 70)
print("EDGEPULSE FINAL BENCHMARK ANALYSIS")
print("=" * 70)


# 1. Basic Benchmark
analyze_raw(
    "benchmark_results.csv",
    "Basic Benchmark",
    "node",
    "latency_ms"
)


# 2. Comparative Analysis
analyze_precomputed(
    "comparative_summary.csv",
    "Comparative Analysis",
    ["node"],
    "total_requests",
    "successful",
    "average_latency_ms",
    "median_latency_ms",
    "p95_latency_ms",
    "p99_latency_ms",
    "throughput_req_sec",
    "correctness"
)


# 3. Emergency Benchmark
analyze_raw(
    "emergency_benchmark_results.csv",
    "Emergency Benchmark",
    "traffic_type",
    "latency_ms",
    correctness_column="response_correct"
)


# 4. Regional Benchmark
analyze_raw(
    "regional_benchmark_results.csv",
    "Regional Benchmark",
    None,
    "latency_ms"
)


# 5. Load Test
analyze_precomputed(
    "load_test_results.csv",
    "Load Test",
    ["node", "concurrent_users"],
    "total_requests",
    "successful_requests",
    "average_latency_ms",
    "median_latency_ms",
    "p95_latency_ms",
    "p99_latency_ms",
    "throughput_req_sec",
    "correctness"
)


# 6. Stress Test
analyze_precomputed(
    "stress_test_results.csv",
    "Stress Test",
    ["node", "concurrent_users"],
    "total_requests",
    "successful_requests",
    "average_latency_ms",
    "median_latency_ms",
    "p95_latency_ms",
    None,
    "throughput_req_per_sec"
)


# 7. Network Latency Simulation
network = load_csv("network_latency_results.csv")

if network is not None and not network.empty:

    required = [
        "node",
        "simulated_network_delay_ms",
        "total_requests",
        "successful_requests",
        "average_total_latency_ms",
        "median_total_latency_ms"
    ]

    if all(col in network.columns for col in required):

        for _, row in network.iterrows():

            scenario = (
                f"node={row['node']} | "
                f"simulated_delay_ms="
                f"{row['simulated_network_delay_ms']}"
            )

            add_result(
                benchmark="Network Latency Simulation",
                scenario=scenario,
                total=row["total_requests"],
                success=row["successful_requests"],
                avg=row["average_total_latency_ms"],
                median=row["median_total_latency_ms"]
            )

    else:
        print("WARNING: Network latency CSV has missing columns.")


# 8. Sustained Load
analyze_precomputed(
    "sustained_load_results.csv",
    "Sustained Load Test",
    ["node", "concurrent_workers"],
    "total_requests",
    "successful_requests",
    "average_latency_ms",
    "median_latency_ms",
    "p95_latency_ms",
    "p99_latency_ms",
    "throughput_req_per_sec"
)


# ==========================================
# FINAL DATAFRAME
# ==========================================

summary = pd.DataFrame(results)

if summary.empty:
    print("\nNo benchmark results could be processed.")
    raise SystemExit(1)

summary.to_csv(OUTPUT_CSV, index=False)


# ==========================================
# GENERATE FINAL REPORT
# ==========================================

with open(OUTPUT_TXT, "w", encoding="utf-8") as report:

    report.write("EDGEPULSE - FINAL BENCHMARK REPORT\n")
    report.write("=" * 70 + "\n")

    report.write(
        f"Generated: {datetime.now().isoformat()}\n\n"
    )

    report.write("PROJECT OVERVIEW\n")
    report.write("-" * 70 + "\n")

    report.write(
        "EdgePulse is an edge computing based intelligent "
        "smart traffic management and performance benchmarking system.\n\n"
    )

    report.write("BENCHMARK SUMMARY\n")
    report.write("-" * 70 + "\n")

    report.write(
        f"Total benchmark scenarios: {len(summary)}\n"
    )

    report.write(
        f"Benchmark categories: "
        f"{summary['benchmark'].nunique()}\n\n"
    )

    report.write(
        "IMPORTANT: Different benchmark methodologies are "
        "reported separately. Their results should not be "
        "combined into one performance ranking.\n"
    )

    for benchmark in summary["benchmark"].unique():

        report.write("\n" + "=" * 70 + "\n")
        report.write(benchmark.upper() + "\n")
        report.write("=" * 70 + "\n")

        subset = summary[
            summary["benchmark"] == benchmark
        ]

        for _, row in subset.iterrows():

            report.write(
                f"\nScenario: {row['scenario']}\n"
            )

            report.write(
                f"Total requests: {row['total_requests']}\n"
            )

            report.write(
                f"Successful requests: "
                f"{row['successful_requests']}\n"
            )

            report.write(
                f"Failed requests: {row['failed_requests']}\n"
            )

            report.write(
                f"Success rate: "
                f"{row['success_rate_percent']}%\n"
            )

            metrics = [
                ("average_latency_ms", "Average latency", "ms"),
                ("median_latency_ms", "Median latency", "ms"),
                ("p95_latency_ms", "P95 latency", "ms"),
                ("p99_latency_ms", "P99 latency", "ms"),
                ("throughput_req_per_sec", "Throughput", "req/sec"),
                ("correctness_percent", "Correctness", "%")
            ]

            for column, label, unit in metrics:

                value = row[column]

                if pd.notna(value):
                    report.write(
                        f"{label}: {value} {unit}\n"
                    )

    # Methodology and limitations
    report.write("\n" + "=" * 70 + "\n")
    report.write("METHODOLOGY AND LIMITATIONS\n")
    report.write("=" * 70 + "\n")

    report.write(
        "\n1. EDGE, FOG and CLOUD are benchmarked using "
        "the implemented API endpoints.\n"
    )

    report.write(
        "\n2. The current local prototype runs its nodes "
        "on one laptop using localhost endpoints.\n"
    )

    report.write(
        "\n3. Network latency simulation uses artificial "
        "client-side delay and does not represent actual "
        "geographically distributed network measurements.\n"
    )

    report.write(
        "\n4. Load, stress and sustained-load results are "
        "limited to the implemented test duration and "
        "concurrency settings.\n"
    )

    report.write(
        "\n5. Benchmark results depend on the hardware, "
        "software environment, request workload and "
        "execution conditions.\n"
    )

    report.write(
        "\n6. Results from different benchmark categories "
        "should be interpreted independently.\n"
    )

    report.write(
        "\n7. This report does not claim real-world traffic "
        "deployment or physical traffic signal control.\n"
    )

    report.write("\n" + "=" * 70 + "\n")
    report.write("END OF REPORT\n")


# ==========================================
# TERMINAL OUTPUT
# ==========================================

print("\nFINAL ANALYSIS COMPLETED")

print(f"Total scenarios: {len(summary)}")

print(
    f"Benchmark categories: "
    f"{summary['benchmark'].nunique()}"
)

print(f"CSV saved: {OUTPUT_CSV}")
print(f"Report saved: {OUTPUT_TXT}")

print("\nAll available benchmark categories processed.")
