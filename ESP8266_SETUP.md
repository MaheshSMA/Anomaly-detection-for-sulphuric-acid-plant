# ESP8266 Integration Guide

This project now supports three backend data modes:

- `simulation`: backend always uses the existing Python simulator
- `mqtt`: backend only uses live MQTT payloads from ESP8266 nodes
- `hybrid`: backend prefers live MQTT data and falls back to simulation if boards are offline



## Backend setup


1. Install backend dependencies from `backend/requirement.txt`.
2. Update `backend/.env` or export the variables in your shell.
3. Start an MQTT broker such as Mosquitto on the same network.
4. Set:


```env
DATA_SOURCE_MODE=hybrid
MQTT_ENABLED=true
MQTT_BROKER_HOST=10.124.130.146
MQTT_BROKER_PORT=1883
MQTT_TOPIC_ROOT=plant
```


5. Start the API from `backend/` with:

```bash
uvicorn main:app --reload
```

The backend now reads `backend/.env` automatically on startup.

## MQTT payload contract

Each ESP8266 publishes JSON to one topic:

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

## ESP8266 sketches

Ready-to-load sketches are included here.
They still live under the existing `esp32/` folder in this repo:

- [esp32/furnace_node/furnace_node.ino](/home/madhav/Documents/codehemangstyle/Anomaly-detection-for-sulphuric-acid-plant/esp32/furnace_node/furnace_node.ino)
- [esp32/converter_node/converter_node.ino](/home/madhav/Documents/codehemangstyle/Anomaly-detection-for-sulphuric-acid-plant/esp32/converter_node/converter_node.ino)
- [esp32/absorption_node/absorption_node.ino](/home/madhav/Documents/codehemangstyle/Anomaly-detection-for-sulphuric-acid-plant/esp32/absorption_node/absorption_node.ino)


Before flashing:

1. Replace `YOUR_WIFI_NAME` and `YOUR_WIFI_PASSWORD`
2. Set `MQTT_HOST` to the broker machine IP, currently `10.124.130.146` on this machine
3. Install Arduino libraries `PubSubClient` and `ArduinoJson`
4. In Arduino IDE, open `Sketch` -> `Include Library` -> `Manage Libraries...`
5. Search for `PubSubClient` and install the library by Nick O'Leary
6. Search for `ArduinoJson` and install a current release by Benoit Blanchon
7. If the ESP8266 board package is missing, open `Tools` -> `Board` -> `Boards Manager...`, search `esp8266`, and install `esp8266 by ESP8266 Community`
8. Restart Arduino IDE if it still cannot find the headers after installation
9. Select the correct ESP8266 board in Arduino IDE


## Current demo behavior

The ESP8266 sketches simulate plant telemetry locally on the board, so you can switch from pure Python simulation to board-based simulation later without retraining the models. When MQTT is enabled, `POST /inject/{node}/{mode}` will also publish the selected mode to the matching ESP8266 control topic.

## Useful API endpoints

- `GET /data`: returns node telemetry, anomaly result, and system source status
- `GET /source`: returns current source configuration
- `POST /source/simulation`
- `POST /source/mqtt`
- `POST /source/hybrid`
- `POST /inject/{node}/{mode}` for Python-side simulator demo control
