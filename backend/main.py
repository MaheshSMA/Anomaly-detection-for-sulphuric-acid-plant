from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from data_service import build_full_snapshot
from mqtt_ingest import publish_control_mode, start_mqtt_listener
from simulator import modes
from state import get_source_status, set_source_mode


@asynccontextmanager
async def lifespan(app: FastAPI):
    mqtt_client = start_mqtt_listener()
    app.state.mqtt_client = mqtt_client
    try:
        yield
    finally:
        if mqtt_client is not None:
            mqtt_client.loop_stop()
            mqtt_client.disconnect()


app = FastAPI(lifespan=lifespan)


# ---------------- CORS ----------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------- MAIN DATA ----------------

@app.get("/data")
def get_data():
    try:
        snapshot = build_full_snapshot()
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    return {
        **snapshot,
        "system": get_source_status(),
    }


# ---------------- CONTROL ----------------

@app.post("/inject/{node}/{mode}")
def inject(node: str, mode: str):
    if node not in modes:
        raise HTTPException(status_code=404, detail=f"Unknown node: {node}")

    if mode not in {"normal", "drift", "spike"}:
        raise HTTPException(status_code=400, detail=f"Unsupported mode: {mode}")

    modes[node] = mode
    published = publish_control_mode(node, mode)

    return {
        "node": node,
        "mode": mode,
        "mqtt_published": published,
    }


@app.get("/source")
def get_source():
    return get_source_status()


@app.post("/source/{mode}")
def update_source(mode: str):
    try:
        return set_source_mode(mode)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


#uvicorn main:app --reload
