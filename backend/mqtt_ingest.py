import json
import os
from datetime import datetime, timezone

from env_loader import load_backend_env
from state import NODES, set_mqtt_connected, set_mqtt_enabled, update_sensor_values


load_backend_env()

try:
    import paho.mqtt.client as mqtt
except ImportError:  # pragma: no cover - optional runtime dependency
    mqtt = None


MQTT_ENABLED = os.getenv("MQTT_ENABLED", "false").strip().lower() == "true"
MQTT_BROKER_HOST = os.getenv("MQTT_BROKER_HOST", "127.0.0.1")
MQTT_BROKER_PORT = int(os.getenv("MQTT_BROKER_PORT", "1883"))
MQTT_CLIENT_ID = os.getenv("MQTT_CLIENT_ID", "sulphuric-acid-backend")
MQTT_TOPIC_ROOT = os.getenv("MQTT_TOPIC_ROOT", "plant")
MQTT_USERNAME = os.getenv("MQTT_USERNAME")
MQTT_PASSWORD = os.getenv("MQTT_PASSWORD")
MQTT_KEEPALIVE = int(os.getenv("MQTT_KEEPALIVE", "60"))
mqtt_runtime_client = None


def _expected_topic(node):
    return f"{MQTT_TOPIC_ROOT}/{node}/telemetry"


def _control_topic(node):
    return f"{MQTT_TOPIC_ROOT}/{node}/control"


def _utc_now_iso():
    return datetime.now(timezone.utc).isoformat()


def _coerce_values(node, values):
    if not isinstance(values, list):
        raise ValueError("Payload field 'values' must be a list")

    if len(values) != NODES[node]:
        raise ValueError(
            f"Expected {NODES[node]} values for {node}, got {len(values)}"
        )

    return [float(value) for value in values]


def _handle_payload(topic, payload_bytes):
    payload = json.loads(payload_bytes.decode("utf-8"))
    node = payload.get("node")

    if node not in NODES:
        raise ValueError(f"Unknown node in payload: {node}")

    if topic != _expected_topic(node):
        raise ValueError(f"Unexpected topic for {node}: {topic}")

    values = _coerce_values(node, payload.get("values"))
    timestamp = payload.get("timestamp") or _utc_now_iso()
    update_sensor_values(node, values, source="mqtt", timestamp=timestamp)


def _on_connect(client, userdata, flags, reason_code, properties=None):
    set_mqtt_connected(True)
    print(f"[MQTT] Connected to broker {MQTT_BROKER_HOST}:{MQTT_BROKER_PORT}")
    for node in NODES:
        client.subscribe(_expected_topic(node))


def _on_disconnect(client, userdata, disconnect_flags, reason_code, properties=None):
    set_mqtt_connected(False)
    print("[MQTT] Disconnected from broker")


def _on_message(client, userdata, message):
    try:
        _handle_payload(message.topic, message.payload)
        print(f"[MQTT] Accepted telemetry on {message.topic}")
    except Exception as exc:  # pragma: no cover - best effort logging
        print(f"[MQTT] Ignored message on {message.topic}: {exc}")


def start_mqtt_listener():
    global mqtt_runtime_client

    set_mqtt_enabled(MQTT_ENABLED)

    if not MQTT_ENABLED:
        return None

    if mqtt is None:
        print("[MQTT] MQTT enabled but paho-mqtt is not installed.")
        return None

    client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id=MQTT_CLIENT_ID)

    if MQTT_USERNAME:
        client.username_pw_set(MQTT_USERNAME, MQTT_PASSWORD)

    client.on_connect = _on_connect
    client.on_disconnect = _on_disconnect
    client.on_message = _on_message

    try:
        client.connect(MQTT_BROKER_HOST, MQTT_BROKER_PORT, MQTT_KEEPALIVE)
    except Exception as exc:  # pragma: no cover - depends on broker availability
        print(f"[MQTT] Could not connect to broker {MQTT_BROKER_HOST}:{MQTT_BROKER_PORT}: {exc}")
        return None

    mqtt_runtime_client = client
    client.loop_start()
    return client


def publish_control_mode(node, mode):
    if mqtt_runtime_client is None or not mqtt_runtime_client.is_connected():
        return False

    payload = json.dumps({
        "node": node,
        "mode": mode,
    })
    mqtt_runtime_client.publish(_control_topic(node), payload)
    return True
