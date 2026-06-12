from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from simulator import (
    generate_furnace,
    generate_converter,
    generate_absorption,
    modes
)

from inference import detect
from state import latest_data

app = FastAPI()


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

    furnace = generate_furnace()
    converter = generate_converter()
    absorption = generate_absorption()

    latest_data["furnace"] = {
        "values": furnace,
        **detect("furnace", furnace)
    }

    latest_data["converter"] = {
        "values": converter,
        **detect("converter", converter)
    }

    latest_data["absorption"] = {
        "values": absorption,
        **detect("absorption", absorption)
    }

    return latest_data


# ---------------- CONTROL ----------------

@app.post("/inject/{node}/{mode}")
def inject(node: str, mode: str):

    modes[node] = mode

    return {
        "node": node,
        "mode": mode
    }


#uvicorn main:app --reload