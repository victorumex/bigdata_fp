FROM python:3.10-slim

WORKDIR /app

# Instal dependensi sistem
RUN apt-get update && \
    apt-get install -y --no-install-recommends build-essential && \
    rm -rf /var/lib/apt/lists/*

# Copy requirements dan instal
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy kode program
COPY main.py .

# Jalankan tanpa buffering agar log muncul di terminal
CMD ["python", "-u", "main.py"]