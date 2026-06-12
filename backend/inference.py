import torch
import numpy as np

from model_loader import models


def detect(node, values):

    config = models[node]

    values = np.array(values)

    x = (values - config["mean"]) / config["std"]

    x = torch.tensor(np.expand_dims(x, axis=0), dtype=torch.float32)

    with torch.no_grad():

        output = config["model"](x)

        loss = torch.mean((x - output) ** 2).item()

    anomaly = loss > config["threshold"]

    if not anomaly:

        return {
            "anomaly": False,
            "severity": "normal",
            "score": loss,
            "explanation": "System operating normally"
        }

    severity = "warning"

    if loss > config["threshold"] * 3:
        severity = "critical"

    return {
        "anomaly": True,
        "severity": severity,
        "score": loss,
        "explanation": generate_explanation(node, values)
    }


def generate_explanation(node, values):

    if node == "furnace":
        return "Combustion instability detected"

    if node == "converter":
        return "SO2 conversion anomaly detected"

    if node == "absorption":
        return "Absorption imbalance detected"

    return "Unknown anomaly"
