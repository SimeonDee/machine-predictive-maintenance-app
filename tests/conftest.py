import sys
import os

# backend/main.py uses `from database import ...` (not `from backend.database`)
# so we need backend/ on sys.path for that import to resolve.
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))
