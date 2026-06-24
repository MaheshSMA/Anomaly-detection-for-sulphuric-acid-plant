import os
from copy import deepcopy
from datetime import datetime, timezone
from threading import Lock

from env_loader import load_backend_env


load_backend_env()


NODES = {
    "furnace": 3,
    "converter": 4,
    "absorption": 8,
}

DEFAULT_SOURCE_MODE = os.getenv("DATA_SOURCE_MODE", "simulation").strip().lower()
SOURCE_MODE = DEFAULT_SOURCE_MODE if DEFAULT_SOURCE_MODE in {"simulation", "mqtt", "hybrid"} else "simulation"
MQTT_STALE_AFTER_SECONDS = int(os.getenv("MQTT_STALE_AFTER_SECONDS", "15"))

latest_data = {node: None for node in NODES}
latest_sensor_values = {node: None for node in NODES}

source_status = {
    "mode": SOURCE_MODE,
    "mqtt_connected": False,
    "mqtt_enabled": False,
    "last_message_at": None,
    "last_message_node": None,
}

state_lock = Lock()


def utc_now_iso():
    return datetime.now(timezone.utc).isoformat()


def set_source_mode(mode):
    if mode not in {"simulation", "mqtt", "hybrid"}:
        raise ValueError(f"Unsupported source mode: {mode}")

    with state_lock:
        source_status["mode"] = mode

    return get_source_status()


def get_source_mode():
    with state_lock:
        return source_status["mode"]


def set_latest_data(node, payload):
    with state_lock:
        latest_data[node] = payload


def update_sensor_values(node, values, source="simulation", timestamp=None):
    if node not in NODES:
        raise ValueError(f"Unknown node: {node}")

    if len(values) != NODES[node]:
        raise ValueError(
            f"Invalid value count for {node}. Expected {NODES[node]}, got {len(values)}"
        )

    event_time = timestamp or utc_now_iso()

    with state_lock:
        latest_sensor_values[node] = {
            "values": values,
            "source": source,
            "timestamp": event_time,
        }

        if source == "mqtt":
            source_status["last_message_at"] = event_time
            source_status["last_message_node"] = node


def get_latest_sensor_entry(node):
    with state_lock:
        entry = latest_sensor_values.get(node)
        return deepcopy(entry)


def set_mqtt_enabled(enabled):
    with state_lock:
        source_status["mqtt_enabled"] = enabled


def set_mqtt_connected(connected):
    with state_lock:
        source_status["mqtt_connected"] = connected


def get_source_status():
    with state_lock:
        status = deepcopy(source_status)
        live_data = deepcopy(latest_sensor_values)

    status["nodes_with_live_data"] = [
        node for node, payload in live_data.items() if payload is not None
    ]
    return status
