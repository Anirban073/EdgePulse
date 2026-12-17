
from fastapi import FastAPI, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List
from time import perf_counter

from sqlalchemy.orm import Session

from core.traffic_logic import analyze_traffic
from core.database import get_db
from core.models import RegionalSimulation


app = FastAPI(
    title="EdgePulse - Fog Gateway",
    description="Regional traffic monitoring and database integration",
    version="2.0"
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


class RegionalTrafficData(BaseModel):
    region_id: str
    junctions: List[TrafficData] = Field(min_length=1)


@app.get("/")
def home():
    return {
        "message": "EdgePulse Fog Gateway is running",
        "node": "FOG"
    }


@app.post("/process")
def process_traffic(data: TrafficData):
    start_time = perf_counter()

    result = analyze_traffic(data)

    processing_time = (perf_counter() - start_time) * 1000

    return {
        "node": "FOG",
        "intersection_id": data.intersection_id,
        "result": result,
        "processing_time_ms": round(processing_time, 4)
    }


@app.post("/process/regional")
def process_regional_traffic(
    data: RegionalTrafficData,
    db: Session = Depends(get_db)
):
    start_time = perf_counter()

    junction_results = []

    total_vehicles = 0
    total_queue = 0
    total_speed = 0
    emergency_count = 0

    for junction in data.junctions:
        result = analyze_traffic(junction)

        junction_results.append({
            "intersection_id": junction.intersection_id,
            "result": result
        })

        total_vehicles += junction.vehicle_count
        total_queue += junction.queue_length
        total_speed += junction.avg_speed_kmph

        if junction.emergency_vehicle:
            emergency_count += 1

    junction_count = len(data.junctions)

    average_speed = total_speed / junction_count

    if emergency_count > 0:
        regional_status = "EMERGENCY DETECTED"
    elif total_queue >= 50 or total_vehicles >= 100:
        regional_status = "HIGH REGIONAL CONGESTION"
    elif total_queue >= 25 or total_vehicles >= 50:
        regional_status = "MODERATE REGIONAL CONGESTION"
    else:
        regional_status = "LOW REGIONAL TRAFFIC"

    processing_time = (perf_counter() - start_time) * 1000
    processing_time = round(processing_time, 4)

    record = RegionalSimulation(
        region_id=data.region_id,
        total_junctions=junction_count,
        regional_traffic_status=regional_status,
        total_vehicles=total_vehicles,
        total_queue_length=total_queue,
        average_speed_kmph=round(average_speed, 2),
        emergency_junctions=emergency_count,
        junction_details=junction_results,
        processing_time_ms=processing_time
    )

    try:
        db.add(record)
        db.commit()
        db.refresh(record)

    except Exception as error:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Database save failed: {str(error)}"
        )

    return {
        "node": "FOG",
        "id": record.id,
        "saved_to_database": True,
        "region_id": record.region_id,
        "total_junctions": record.total_junctions,
        "regional_traffic_status": record.regional_traffic_status,
        "total_vehicles": record.total_vehicles,
        "total_queue_length": record.total_queue_length,
        "average_speed_kmph": record.average_speed_kmph,
        "emergency_junctions": record.emergency_junctions,
        "junction_details": record.junction_details,
        "processing_time_ms": record.processing_time_ms,
        "created_at": record.created_at.isoformat()
    }


@app.get("/regional/history")
def get_regional_history(
    region_id: str = Query(default="REGION_01"),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db)
):
    records = (
        db.query(RegionalSimulation)
        .filter(RegionalSimulation.region_id == region_id)
        .order_by(RegionalSimulation.created_at.desc())
        .limit(limit)
        .all()
    )

    return {
        "region_id": region_id,
        "total_records": len(records),
        "history": [
            {
                "id": record.id,
                "region_id": record.region_id,
                "total_junctions": record.total_junctions,
                "regional_traffic_status": record.regional_traffic_status,
                "total_vehicles": record.total_vehicles,
                "total_queue_length": record.total_queue_length,
                "average_speed_kmph": record.average_speed_kmph,
                "emergency_junctions": record.emergency_junctions,
                "junction_details": record.junction_details,
                "processing_time_ms": record.processing_time_ms,
                "created_at": record.created_at.isoformat()
            }
            for record in records
        ]
    }


@app.get("/health")
def fog_health():
    return {
        "node": "FOG",
        "status": "online",
        "port": 8002,
        "database": "connected"
    }
