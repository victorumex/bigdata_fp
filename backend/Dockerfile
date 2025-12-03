FROM python:3.10-slim

WORKDIR /app
# Instal dependensi sistem
RUN apt-get update && apt-get install -y build-essential && rm -rf /var/lib/apt/lists/*

# Instal library khusus Backend
RUN pip install --no-cache-dir fastapi uvicorn pymongo pandas python-multipart requests

# PENTING: Copy folder processing dari root
COPY processing /app/processing

# Copy kode backend
COPY backend/main.py .

# Jalankan server FastAPI dengan Uvicorn
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]