# MQTT_Local
This repository contains the **local MQTT infrastructure** for a smart parking system.

It is designed to simulate real parking sensors and provide a solid, scalable foundation for a **real-time web-based parking application**, even before physical devices are available.

The project uses **MQTT with retained messages** to represent the current state of parking spots and allows any consumer (backend, UI, analytics) to immediately receive the latest state.

---

## 🎯 Goals

- Develop the parking platform **without real sensors**
- Use **MQTT as the real-time backbone**
- Keep configuration **data-driven** (Excel as source of truth)
- Enable smooth transition to real hardware in the future
- Follow a **production-ready architecture** from day one

---

## 🧠 High-Level Architecture
+----------------------+
| Excel Configuration |
| (Source of Truth) |
+----------+-----------+
|
| One-shot seed
v
+-----------------------------+
| Node.js Publisher (Docker) |
| - Reads Excel |
| - Publishes retained MQTT |
+-------------+---------------+
|
| MQTT (QoS 1, Retained)
v
+-----------------------------+
| MQTT Broker (Mosquitto) |
| - Local (Docker) |
| - Persistent storage |
+-------------+---------------+
|
| Subscribe
v
+-----------------------------+
| Backend (future step) |
| - MQTT subscriber |
| - REST API (snapshot) |
| - WebSocket (real-time) |
+-------------+---------------+
|
| HTTP / WS
v
+-----------------------------+
| Web Application |
| - Parking map |
| - Live occupancy updates |
+-----------------------------+

---

## 📦 What This Repository Includes

- ✅ Local **Mosquitto MQTT broker** running in Docker
- ✅ Persistent storage for retained messages
- ✅ Excel-based configuration (devices, spots, initial state)
- ✅ Node.js publisher that seeds MQTT from Excel
- ✅ Clear MQTT topic conventions
- ❌ No hardcoded parking logic
- ❌ No real sensors required

---

## 📁 Project Structure
.
├── docker-compose.yml
├── mosquitto/
│ └── mosquitto.conf
├── publisher/
│ ├── parking_config.xlsx
│ ├── publish_from_excel.js
│ └── package.json
└── README.md

---

## 🧾 Excel as Source of Truth

The Excel file (`parking_config.xlsx`) defines **all static data**.

### Sheets overview

#### `Devices`
Maps physical (or simulated) devices to parking spots.

| Column | Description |
|-----|------------|
| device_id | Unique sensor identifier |
| device_type | Sensor model/type |
| parking_id | Parking identifier |
| spot_id | Assigned parking spot |
| active | true / false |
| install_date | Installation date |
| notes | Human notes |

---

#### `Spots`
Logical parking layout used by the UI.

| Column | Description |
|-----|------------|
| parking_id | Parking identifier |
| spot_id | Spot identifier |
| zone | Zone/group |
| floor | Floor level |
| x / y | Coordinates for map rendering |
| lat / lon | Optional GPS |
| enabled | true / false |
| type | standard / EV / disabled |

---

#### `MQTT_Topics`
Defines MQTT conventions (documentation-only).

---

#### `Initial_State`
Initial parking spot state used to seed MQTT retained messages.

| Column | Description |
|-----|------------|
| parking_id | Parking identifier |
| spot_id | Spot identifier |
| occupied | true / false |
| device_id | seed or real device |
| ts | ISO timestamp |

> ⚠️ All booleans **must use lowercase `true / false`** to avoid ambiguity.

---

## 📡 MQTT Details

### Broker
- **Mosquitto**
- Runs locally in Docker
- Port: `1883`
- Anonymous access (development only)
- Persistence enabled

### Topics

### Payload example
```json
{
  "occupied": false,
  "ts": "2025-01-01T00:00:00Z",
  "deviceId": "seed"
}

