import numpy as np

from model_loader import models, score_values


def detect(node, values):

    config = models[node]

    values = np.array(values)
    loss = score_values(config["model"], config["mean"], config["std"], values)

    anomaly = loss > config["warning_threshold"]

    if not anomaly:

        return {
            "anomaly": False,
            "severity": "normal",
            "score": loss,
            "explanation": "System operating normally"
        }

    severity = "warning"

    if loss > config["critical_threshold"]:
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
