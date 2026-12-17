
import pandas as pd
import matplotlib.pyplot as plt
import os

BASE_DIR = os.path.dirname(__file__)

CSV_FILE = os.path.join(
    BASE_DIR,
    "network_latency_results.csv"
)

df = pd.read_csv(CSV_FILE)

# Graph 1: Total Latency
plt.figure(figsize=(10, 6))

for node in df["node"].unique():
    node_data = df[df["node"] == node]

    plt.plot(
        node_data["simulated_network_delay_ms"],
        node_data["average_total_latency_ms"],
        marker="o",
        linewidth=2,
        label=node
    )

plt.title("Impact of Network Delay on Edge-Fog-Cloud Latency")
plt.xlabel("Simulated Network Delay (ms)")
plt.ylabel("Average Total Latency (ms)")
plt.legend()
plt.grid(True)
plt.tight_layout()

plt.savefig(
    os.path.join(BASE_DIR, "network_latency_comparison.png"),
    dpi=300
)

plt.close()


# Graph 2: Estimated Application Latency
plt.figure(figsize=(10, 6))

for node in df["node"].unique():
    node_data = df[df["node"] == node]

    plt.plot(
        node_data["simulated_network_delay_ms"],
        node_data["estimated_app_latency_ms"],
        marker="s",
        linewidth=2,
        label=node
    )

plt.title("Estimated Application Latency under Network Delay")
plt.xlabel("Simulated Network Delay (ms)")
plt.ylabel("Estimated Application Latency (ms)")
plt.legend()
plt.grid(True)
plt.tight_layout()

plt.savefig(
    os.path.join(BASE_DIR, "estimated_application_latency.png"),
    dpi=300
)

plt.close()

print("\nBoth graphs generated successfully!")
print("1. network_latency_comparison.png")
print("2. estimated_application_latency.png")
