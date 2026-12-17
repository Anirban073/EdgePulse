# EdgePulse
### An Edge Computing Based Intelligent Smart Traffic Management & Performance Benchmarking System

## Overview

EdgePulse is an intelligent traffic management prototype built around Edge, Fog, and Cloud computing architecture.

The system processes traffic information at different computing layers and evaluates their performance using latency, throughput, reliability, and workload benchmarking.

Its primary objective is to explore how distributed computing architectures can support responsive and scalable traffic management systems.

## Key Features

- Edge, Fog, and Cloud processing nodes.
- Traffic congestion analysis.
- Emergency vehicle priority simulation.
- Regional traffic analysis across multiple junctions.
- PostgreSQL-based regional simulation history.
- Live node health monitoring.
- Performance benchmarking and comparison.
- Load, stress, and sustained-load testing.
- Network latency simulation.
- Interactive React dashboard.

## System Architecture

```text
              React Dashboard
                     |
              FastAPI Backend
                     |
       +-------------+-------------+
       |             |             |
   EDGE NODE     FOG GATEWAY    CLOUD NODE
   Port 8001      Port 8002      Port 8003
       |             |
       |        Regional Analysis
       |             |
       |         PostgreSQL
       |
   Traffic Processing
```

The current prototype runs the three backend nodes locally. Distributed deployment across separate machines is planned as future work.

## Technology Stack

| Component | Technology |
|---|---|
| Backend | Python, FastAPI |
| Frontend | React, Vite |
| Styling | Tailwind CSS |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Data Analysis | Pandas |
| Visualization | Matplotlib, Recharts |
| API Communication | REST, HTTP |
| Server | Uvicorn |

## Project Structure

```text
EdgePulse/
â”œâ”€â”€ benchmarks/
â”‚   â”œâ”€â”€ benchmark.py
â”‚   â”œâ”€â”€ comparative_analysis.py
â”‚   â”œâ”€â”€ comparative_visualization.py
â”‚   â”œâ”€â”€ load_test.py
â”‚   â”œâ”€â”€ stress_test.py
â”‚   â”œâ”€â”€ sustained_load_test.py
â”‚   â”œâ”€â”€ regional_benchmark.py
â”‚   â”œâ”€â”€ emergency_benchmark.py
â”‚   â”œâ”€â”€ network_failure_test.py
â”‚   â”œâ”€â”€ final_analysis.py
â”‚   â””â”€â”€ final_benchmark_report.txt
â”‚
â”œâ”€â”€ cloud_node/
â”œâ”€â”€ edge_node/
â”œâ”€â”€ fog_gateway/
â”œâ”€â”€ core/
â”œâ”€â”€ simulator/
â”œâ”€â”€ dashboard/
â”œâ”€â”€ docs/
â”‚
â”œâ”€â”€ create_tables.py
â”œâ”€â”€ requirements.txt
â””â”€â”€ README.md
```

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/Anirban073/EdgePulse.git
cd EdgePulse
```

### 2. Create a virtual environment

```bash
python -m venv venv
```

### 3. Activate the environment

Windows:

```cmd
venv\Scripts\activate
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure PostgreSQL

Create a PostgreSQL database named:

```text
edgepulse_db
```

Create a `.env` file in the project root:

```env
DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/edgepulse_db
```

Replace `YOUR_PASSWORD` with your local PostgreSQL password.

### 6. Create database tables

```bash
python create_tables.py
```

## Running the Application

Open separate terminals from the project root.

### EDGE Node

```bash
uvicorn edge_node.main:app --host 127.0.0.1 --port 8001 --reload
```

### FOG Gateway

```bash
uvicorn fog_gateway.main:app --host 127.0.0.1 --port 8002 --reload
```

### CLOUD Node

```bash
uvicorn cloud_node.main:app --host 127.0.0.1 --port 8003 --reload
```

### React Dashboard

Open another terminal:

```bash
cd dashboard
npm install
npm run dev
```

Open:

```text
http://localhost:5173
```

## API Endpoints

| Node | Endpoint | Purpose |
|---|---|---|
| EDGE | `/health` | Node health |
| EDGE | `/process` | Traffic processing |
| FOG | `/health` | Gateway health |
| FOG | `/process` | Traffic processing |
| FOG | `/process/regional` | Regional traffic analysis |
| FOG | `/regional/history` | Retrieve saved regional history |
| CLOUD | `/health` | Node health |
| CLOUD | `/process` | Cloud traffic processing |

Swagger API documentation:

```text
http://127.0.0.1:8001/docs
http://127.0.0.1:8002/docs
http://127.0.0.1:8003/docs
```

## Performance Benchmarking

EdgePulse includes multiple benchmarking modules:

1. Basic Benchmark
2. Comparative Analysis
3. Emergency Benchmark
4. Regional Benchmark
5. Load Testing
6. Stress Testing
7. Network Latency Simulation
8. Sustained Load Testing

Run the final analysis:

```bash
python benchmarks/final_analysis.py
```

Generated reports:

```text
benchmarks/final_benchmark_summary.csv
benchmarks/final_benchmark_report.txt
```

Comparative visualization:

```bash
python benchmarks/comparative_analysis.py
python benchmarks/comparative_visualization.py
```

## Evaluation Metrics

- Average Response Latency
- Median Response Latency
- P95 and P99 Tail Latency
- Throughput (Requests/Second)
- Request Success Rate
- Response Correctness
- Regional Processing Performance

## Current Benchmark Status

The latest final analysis processed:

- 8 benchmark categories
- 66 benchmark scenarios

Detailed results are available in the generated benchmark CSV and TXT reports.

## Limitations

- Current EDGE, FOG, and CLOUD nodes run on one laptop.
- Network delay testing uses simulated delay.
- Current testing does not represent geographically distributed deployment.
- Traffic inputs are simulated rather than collected from live road sensors.
- Physical traffic signal hardware control is not implemented.

## Future Scope

- Distributed deployment across multiple computers.
- Secure communication between remote computing nodes.
- Real-time traffic data integration.
- Computer vision-based vehicle detection.
- Advanced emergency vehicle detection.
- Intelligent load balancing.
- Fault tolerance and node recovery.
- Real-world traffic dataset evaluation.

## Project Goal

To investigate how Edge, Fog, and Cloud computing can contribute to intelligent traffic management through responsive processing, regional coordination, and measurable performance evaluation.

---

**EdgePulse â€” Smarter Traffic Management Through Edge Computing.**
