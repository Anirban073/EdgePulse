
from datetime import datetime, timezone

from sqlalchemy import DateTime, Float, Integer, String, JSON
from sqlalchemy.orm import Mapped, mapped_column

from core.database import Base


class RegionalSimulation(Base):
    __tablename__ = "regional_simulations"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    region_id: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True
    )

    total_junctions: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    regional_traffic_status: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    total_vehicles: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    total_queue_length: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    average_speed_kmph: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    emergency_junctions: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0
    )

    junction_details: Mapped[list] = mapped_column(
        JSON,
        nullable=False
    )

    processing_time_ms: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )
