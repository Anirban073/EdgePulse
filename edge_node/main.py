
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from time import perf_counter

from core.traffic_logic import analyze_traffic
from simulator.traffic_simulator import generate_traffic_data

app = FastAPI(
    title="EdgePulse - Edge Node",
    description="Local intelligent traffic processing",
    version="1.1"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://edge-pulse-ecru.vercel.app"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TrafficData(BaseModel):
    intersection_id: str
    vehicle_count: int = Field(ge=0)
    queue_length: int = Field(ge=0)
    avg_speed_kmph: float = Field(ge=0)
    emergency_vehicle: bool = False


@app.get("/")
def home():
    return {
        "message": "EdgePulse Edge Node is running",
        "node": "EDGE"
    }


@app.post("/process")
def process_traffic(data: TrafficData):
    start_time = perf_counter()

    result = analyze_traffic(data)

    processing_time = (perf_counter() - start_time) * 1000

    return {
        "node": "EDGE",
        "intersection_id": data.intersection_id,
        "input": data.model_dump(),
        "result": result,
        "processing_time_ms": round(processing_time, 4)
    }


@app.post("/simulate")
def simulate_traffic():
    traffic_data = generate_traffic_data()

    data = TrafficData(**traffic_data)

    start_time = perf_counter()
    result = analyze_traffic(data)
    processing_time = (perf_counter() - start_time) * 1000

    return {
        "node": "EDGE",
        "source": "TRAFFIC_SIMULATOR",
        "input": traffic_data,
        "result": result,
        "processing_time_ms": round(processing_time, 4)
    }


@app.get("/health")
def edge_health():
    return {
        "node": "EDGE",
        "status": "online",
        "port": 8001
    }
