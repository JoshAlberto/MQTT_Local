#!/bin/sh
set -e

HOST="${MQTT_HOST:-mosquitto}"
PORT="${MQTT_PORT:-1883}"

echo "Waiting for MQTT broker at ${HOST}:${PORT}..."
# Espera a que el broker acepte conexiones
until mosquitto_pub -h "$HOST" -p "$PORT" -t "__healthcheck" -m "ok" -q 0 2>/dev/null; do
  sleep 1
done

echo "Publishing retained seed data..."

# Ejemplos (cambia parkingId/spotId a lo que quieras)
mosquitto_pub -h "$HOST" -p "$PORT" -t "parking/p1/spots/A-01/state" -m '{"occupied":false,"ts":"2025-12-18T00:00:00Z","deviceId":"Dev-001"}' -q 1 -r
mosquitto_pub -h "$HOST" -p "$PORT" -t "parking/p1/spots/A-02/state" -m '{"occupied":true,"ts":"2025-12-18T00:00:00Z","deviceId":"Dev-002"}'  -q 1 -r
mosquitto_pub -h "$HOST" -p "$PORT" -t "parking/p1/spots/A-03/state" -m '{"occupied":false,"ts":"2025-12-18T00:00:00Z","deviceId":"Dev-003"}' -q 1 -r

echo "Seed done."
