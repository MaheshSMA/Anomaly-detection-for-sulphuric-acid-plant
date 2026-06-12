# ESP32 Integration Guide

This project now supports three backend data modes:

- `simulation`: backend always uses the existing Python simulator
- `mqtt`: backend only uses live MQTT payloads from ESP32 nodes
- `hybrid`: backend prefers live MQTT data and falls back to simulation if boards are offline



## Backend setup


1. Install backend dependencies from `backend/requirement.txt`.
2. Copy `backend/.env.example` to `backend/.env` or export the variables in your shell.
3. Start an MQTT broker such as Mosquitto on the same network.
4. Set:


```env
DATA_SOURCE_MODE=hybrid
MQTT_ENABLED=true
MQTT_BROKER_HOST=192.168.1.100
MQTT_BROKER_PORT=1883
MQTT_TOPIC_ROOT=plant
```


5. Start the API from `backend/` with:

```bash
uvicorn main:app --reload
```

## MQTT payload contract

Each ESP32 publishes JSON to one topic:

- `plant/furnace/telemetry`
- `plant/converter/telemetry`
- `plant/absorption/telemetry`

Each node also listens for demo control commands on:

- `plant/furnace/control`
- `plant/converter/control`
- `plant/absorption/control`

Payload format:

```json
{
  "node": "furnace",
  "values": [110.2, 342.1, 2.3]
}
```

The `values` array length must match the model input:

- `furnace`: 3 values
- `converter`: 4 values
- `absorption`: 8 values

## ESP32 sketches

Ready-to-load sketches are included here:

- [esp32/furnace_node/furnace_node.ino](/home/madhav/Documents/codehemangstyle/Anomaly-detection-for-sulphuric-acid-plant/esp32/furnace_node/furnace_node.ino)
- [esp32/converter_node/converter_node.ino](/home/madhav/Documents/codehemangstyle/Anomaly-detection-for-sulphuric-acid-plant/esp32/converter_node/converter_node.ino)
- [esp32/absorption_node/absorption_node.ino](/home/madhav/Documents/codehemangstyle/Anomaly-detection-for-sulphuric-acid-plant/esp32/absorption_node/absorption_node.ino)


Before flashing:

1. Replace `YOUR_WIFI_NAME` and `YOUR_WIFI_PASSWORD`
2. Set `MQTT_HOST` to the broker machine IP
3. Install Arduino libraries `PubSubClient` and `ArduinoJson`
4. Select the correct ESP32 board in Arduino IDE


## Current demo behavior

The ESP32 sketches simulate plant telemetry locally on the board, so you can switch from pure Python simulation to board-based simulation later without retraining the models. When MQTT is enabled, `POST /inject/{node}/{mode}` will also publish the selected mode to the matching ESP32 control topic.

## Useful API endpoints

- `GET /data`: returns node telemetry, anomaly result, and system source status
- `GET /source`: returns current source configuration
- `POST /source/simulation`
- `POST /source/mqtt`
- `POST /source/hybrid`
- `POST /inject/{node}/{mode}` for Python-side simulator demo control
