# EdgePulse — Technical Documentation

## 1. Introduction

EdgePulse is an Edge Computing Based Intelligent Smart Traffic Management and Performance Benchmarking System.

The project explores a multi-layer computing architecture consisting of Edge, Fog, and Cloud nodes to process traffic information and evaluate system performance.

The prototype combines traffic simulation, regional traffic analysis, database persistence, API-based communication, and performance benchmarking.

## 2. Problem Statement

Traditional centralized traffic processing architectures may introduce additional communication latency when all traffic information must travel to a remote processing system.

EdgePulse explores a distributed processing approach in which traffic information can be analyzed at different computing layers.

The project evaluates the performance characteristics of these layers under controlled workloads.

## 3. System Architecture

### 3.1 Edge Layer

The Edge Node represents the local processing layer.

Responsibilities:
- Receive traffic information.
- Analyze vehicle count and queue length.
- Identify congestion conditions.
- Generate traffic signal recommendations.
- Process emergency vehicle priority information.

### 3.2 Fog Layer

The Fog Gateway represents the regional processing layer.

Responsibilities:
- Receive traffic information from multiple junctions.
- Analyze regional traffic conditions.
- Aggregate vehicle and queue information.
- Identify emergency junctions.
- Calculate regional traffic statistics.
- Store regional simulation records in PostgreSQL.

### 3.3 Cloud Layer

The Cloud Node represents the cloud processing layer.

Responsibilities:
- Provide a separate traffic processing endpoint.
- Participate in comparative performance evaluation.
- Represent centralized processing in the prototype architecture.

## 4. Technology and Implementation

| Layer | Technology |
|---|---|
| Backend APIs | FastAPI |
| Programming Language | Python |
| Frontend | React |
| Build Tool | Vite |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Data Processing | Pandas |
| Graph Generation | Matplotlib |
| Dashboard Charts | Recharts |

## 5. Traffic Processing Logic

The prototype evaluates traffic conditions using:

- Vehicle count
- Queue length
- Average vehicle speed
- Emergency vehicle presence

The implemented traffic logic classifies traffic into:

1. LOW TRAFFIC
2. MODERATE CONGESTION
3. HIGH CONGESTION
4. EMERGENCY PRIORITY

The system generates a recommended traffic signal state based on these conditions.

Note: The current implementation generates software recommendations; it does not directly control physical traffic signals.

## 6. Regional Traffic Analysis

The Fog Gateway processes traffic information from multiple junctions.

Regional metrics include:

- Total junction count
- Total vehicles
- Total queue length
- Average speed
- Emergency junction count
- Regional congestion status
- Processing latency

Regional simulation results are stored in PostgreSQL.

The dashboard retrieves historical records through the regional history API.

## 7. Database Design

### Table: regional_simulations

| Column | Purpose |
|---|---|
| id | Primary key |
| region_id | Region identifier |
| total_junctions | Number of junctions |
| regional_traffic_status | Regional traffic classification |
| total_vehicles | Aggregated vehicle count |
| total_queue_length | Aggregated queue length |
| average_speed_kmph | Average speed |
| emergency_junctions | Emergency junction count |
| junction_details | Junction-level JSON data |
| processing_time_ms | Regional processing time |
| created_at | Record creation timestamp |

## 8. Performance Evaluation Methodology

The prototype includes eight benchmark categories:

1. Basic Benchmark
2. Comparative Analysis
3. Emergency Benchmark
4. Regional Benchmark
5. Load Test
6. Stress Test
7. Network Latency Simulation
8. Sustained Load Test

### Evaluation Metrics

**Average Latency**

Average time required to process successful requests.

**Median Latency**

The middle value of the measured latency distribution.

**P95 Latency**

The latency below which 95% of successful requests complete.

**P99 Latency**

The latency below which 99% of successful requests complete.

**Throughput**

Number of successful requests processed per second.

**Success Rate**

Percentage of requests completed successfully.

**Response Correctness**

Percentage of successful responses matching the expected output for the benchmark scenario.

## 9. Current Experimental Status

The latest final analysis successfully processed:

- 8 benchmark categories.
- 66 benchmark scenarios.
- Comparative benchmark data.
- Load and stress test data.
- Regional and emergency benchmark data.

Detailed experimental results are available in:

- `benchmarks/final_benchmark_summary.csv`
- `benchmarks/final_benchmark_report.txt`

## 10. Experimental Limitations

The current implementation has the following limitations:

1. EDGE, FOG, and CLOUD services currently run on one laptop.
2. Network latency simulation uses artificial client-side delay.
3. Traffic information is generated through simulation.
4. No physical road sensors are integrated.
5. No physical traffic signal controller is connected.
6. Benchmark results represent the current local execution environment.

These limitations must be considered when interpreting experimental results.

## 11. Future Enhancements

- Distributed deployment across independent computers.
- Secure communication between remote nodes.
- Real-time traffic sensor integration.
- Computer vision-based vehicle detection.
- Intelligent load balancing.
- Fault tolerance and node recovery.
- Real-world dataset evaluation.
- Advanced emergency vehicle detection.

## 12. Conclusion

EdgePulse demonstrates a prototype architecture for intelligent traffic processing using Edge, Fog, and Cloud computing concepts.

It combines traffic analysis, regional coordination, persistent data storage, dashboard visualization, and systematic performance evaluation.

The benchmark framework provides a foundation for studying the performance characteristics of different processing layers under controlled workloads.

The next development stage will focus on distributed deployment and evaluation under real network conditions.

---

**Project:** EdgePulse  
**Category:** Edge Computing / Intelligent Transportation Systems  
**Implementation:** Working Software Prototype
