
def analyze_traffic(data):
    vehicle_count = data.vehicle_count
    queue_length = data.queue_length
    avg_speed = data.avg_speed_kmph
    emergency = data.emergency_vehicle

    if emergency:
        signal = "GREEN"
        status = "EMERGENCY PRIORITY"

    elif queue_length >= 20 or vehicle_count >= 40:
        signal = "GREEN"
        status = "HIGH CONGESTION"

    elif queue_length >= 10 or vehicle_count >= 20:
        signal = "GREEN"
        status = "MODERATE CONGESTION"

    else:
        signal = "GREEN"
        status = "LOW TRAFFIC"

    if not emergency and status == "LOW TRAFFIC":
        signal = "RED"

    return {
        "traffic_status": status,
        "recommended_signal": signal,
        "vehicle_count": vehicle_count,
        "queue_length": queue_length,
        "average_speed": avg_speed,
        "emergency_priority": emergency
    }
