from datetime import datetime, timezone

from inference import detect
from simulator import generate_for_node
from state import (
    MQTT_STALE_AFTER_SECONDS,
    NODES,
    get_latest_sensor_entry,
    get_source_mode,
    set_latest_data,
    update_sensor_values,
)


def _parse_timestamp(timestamp):
    if not timestamp:
        return None

    normalized = timestamp.replace("Z", "+00:00")
    try:
        return datetime.fromisoformat(normalized)
    except ValueError:
        return None


def _is_fresh(entry):
    if not entry or entry.get("source") != "mqtt":
        return False

    event_time = _parse_timestamp(entry.get("timestamp"))
    if not event_time:
        return False

    age = datetime.now(timezone.utc) - event_time.astimezone(timezone.utc)
    return age.total_seconds() <= MQTT_STALE_AFTER_SECONDS


def _resolve_values(node):
    source_mode = get_source_mode()
    live_entry = get_latest_sensor_entry(node)

    if source_mode == "mqtt":
        if not _is_fresh(live_entry):
            raise RuntimeError(
                f"Source mode is mqtt but no fresh MQTT data is available for {node}"
            )
        return live_entry["values"], "mqtt", live_entry["timestamp"]

    if source_mode == "hybrid" and _is_fresh(live_entry):
        return live_entry["values"], "mqtt", live_entry["timestamp"]

    values = generate_for_node(node)
    update_sensor_values(node, values, source="simulation")
    simulated_entry = get_latest_sensor_entry(node)
    return values, "simulation", simulated_entry["timestamp"]


def build_node_payload(node):
    values, source, timestamp = _resolve_values(node)
    payload = {
        "values": values,
        "source": source,
        "timestamp": timestamp,
        **detect(node, values),
    }
    set_latest_data(node, payload)
    return payload


def build_full_snapshot():
    return {node: build_node_payload(node) for node in NODES}
