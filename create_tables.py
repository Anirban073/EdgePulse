
from core.database import engine, Base
from core.models import RegionalSimulation

Base.metadata.create_all(bind=engine)

print("EdgePulse database tables created successfully!")

print("Created table:")
print("- regional_simulations")
