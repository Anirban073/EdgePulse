
import random
from datetime import datetime


def generate_traffic_data(intersection_id="JUNCTION_01"):
    vehicle_count = random.randint(0, 60)
    queue_length = random.randint(0, 30)
    avg_speed = round(random.uniform(5, 60), 2)
    emergency_vehicle = random.random() < 0.05

    return {
        "intersection_id": intersection_id,
        "vehicle_count": vehicle_count,
        "queue_length": queue_length,
        "avg_speed_kmph": avg_speed,
        "emergency_vehicle": emergency_vehicle,
        "timestamp": datetime.now().isoformat()
    }


if __name__ == "__main__":
    for i in range(5):
        data = generate_traffic_data(f"JUNCTION_{i + 1:02d}")
        print(data)
