# EdgePulse — Research Methodology

## 1. Research Objective

The primary objective of EdgePulse is to investigate the performance characteristics of Edge, Fog, and Cloud computing layers in an intelligent traffic management prototype.

The study evaluates request processing latency, throughput, reliability, and response correctness under controlled workloads.

## 2. Research Approach

The project follows an experimental software prototyping approach.

A traffic simulation module generates input data, which is processed through separate EDGE, FOG, and CLOUD API services.

The system collects performance measurements and generates comparative reports.

## 3. Experimental Environment

The current experimental environment consists of:

- Python-based FastAPI services.
- React and Vite dashboard.
- PostgreSQL database.
- SQLAlchemy ORM.
- Pandas for benchmark analysis.
- Matplotlib for performance visualization.

All three processing nodes currently execute on a single laptop through localhost endpoints.

## 4. Input Parameters

The traffic processing experiments use the following parameters:

| Parameter | Description |
|---|---|
| Vehicle Count | Number of vehicles |
| Queue Length | Number of queued vehicles |
| Average Speed | Average vehicle speed |
| Emergency Status | Emergency vehicle presence |
| Junction ID | Traffic intersection identifier |

## 5. Benchmark Categories

The experimental framework includes eight categories.

### 5.1 Basic Benchmark

Measures request processing performance for individual processing nodes.

### 5.2 Comparative Analysis

Compares EDGE, FOG, and CLOUD using identical traffic inputs.

### 5.3 Emergency Benchmark

Evaluates normal and emergency traffic processing scenarios.

### 5.4 Regional Benchmark

Evaluates regional traffic analysis involving multiple junctions.

### 5.5 Load Test

Measures system performance under different concurrent workload levels.

### 5.6 Stress Test

Evaluates system behavior under increased request pressure.

### 5.7 Network Latency Simulation

Studies the effect of artificially introduced client-side network delays.

### 5.8 Sustained Load Test

Evaluates system performance over repeated workload intervals.

## 6. Performance Metrics

### Average Latency

The average response time of successful requests.

### Median Latency

The middle value of the successful request latency distribution.

### P95 Latency

The latency threshold below which 95% of successful requests complete.

### P99 Latency

The latency threshold below which 99% of successful requests complete.

### Throughput

The number of successful requests processed per second.

### Success Rate

The percentage of requests completed successfully.

### Response Correctness

The percentage of successful responses matching the expected output for a defined test scenario.

## 7. Data Collection and Analysis

Benchmark results are stored in CSV files.

Pandas is used to process and summarize the collected measurements.

Matplotlib and dashboard chart components are used to visualize the results.

The final analysis generates:

- `final_benchmark_summary.csv`
- `final_benchmark_report.txt`

The latest analysis contains eight benchmark categories and 66 scenarios.

## 8. Experimental Limitations

The following limitations apply to the current experiments:

1. All processing nodes execute on one laptop.
2. Network latency is artificially simulated.
3. Traffic inputs are generated through software simulation.
4. No physical traffic sensors are integrated.
5. No physical traffic signal controller is connected.
6. Results depend on the local hardware and software environment.

## 9. Future Experimental Work

Future experiments will investigate:

- Deployment across independent computers.
- Real network latency and bandwidth.
- Remote node availability and recovery.
- Distributed workload handling.
- Real traffic datasets.
- Computer vision-based vehicle detection.

## 10. Research Conclusion

The EdgePulse prototype provides an experimental environment for evaluating different computing layers in an intelligent traffic management application.

Its modular architecture and benchmark framework provide a foundation for future evaluation under independent distributed nodes and real network conditions.
