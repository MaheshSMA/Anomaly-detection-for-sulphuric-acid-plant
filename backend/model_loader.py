import os
import random

import numpy as np
import torch

from model import Autoencoder

BASE_DIR = os.path.dirname(__file__)
MODEL_DIR = os.path.join(BASE_DIR, "model")


CALIBRATION_SAMPLES = 1500


PROFILE_SAMPLERS = {
    "furnace": {
        "normal": lambda: [
            random.uniform(100, 130),
            random.uniform(330, 360),
            random.uniform(2, 2.5),
        ],
        "drift": lambda: [
            random.uniform(100, 130),
            random.uniform(330, 360) + 50,
            random.uniform(2, 2.5),
        ],
        "spike": lambda: [
            random.uniform(100, 130),
            random.uniform(330, 360) + 120,
            random.uniform(2, 2.5),
        ],
    },
    "converter": {
        "normal": lambda: [
            random.uniform(380, 420),
            random.uniform(2.5, 3),
            random.uniform(340, 370),
            random.uniform(2.2, 2.6),
        ],
        "drift": lambda: [
            random.uniform(380, 420) + 60,
            random.uniform(2.5, 3) + 1,
            random.uniform(340, 370),
            random.uniform(2.2, 2.6),
        ],
        "spike": lambda: [
            random.uniform(380, 420) + 150,
            random.uniform(2.5, 3),
            random.uniform(340, 370),
            random.uniform(2.2, 2.6),
        ],
    },
    "absorption": {
        "normal": lambda: [
            random.uniform(70, 90),
            random.uniform(80, 100),
            random.uniform(1, 1.5),
            random.uniform(400, 450),
            random.uniform(2.5, 3.2),
            random.uniform(90, 100),
            random.uniform(90, 110),
            random.uniform(1.2, 1.8),
        ],
        "drift": lambda: [
            random.uniform(70, 90),
            random.uniform(80, 100),
            random.uniform(1, 1.5),
            random.uniform(400, 450) + 70,
            random.uniform(2.5, 3.2),
            random.uniform(90, 100),
            random.uniform(90, 110),
            random.uniform(1.2, 1.8) + 1,
        ],
        "spike": lambda: [
            random.uniform(70, 90),
            random.uniform(80, 100),
            random.uniform(1, 1.5),
            random.uniform(400, 450) + 150,
            random.uniform(2.5, 3.2),
            random.uniform(90, 100),
            random.uniform(90, 110),
            random.uniform(1.2, 1.8),
        ],
    },
}


def load_model(name, input_dim):

    model = Autoencoder(input_dim)

    model.load_state_dict(
        torch.load(os.path.join(MODEL_DIR, f"{name}.pth"))
    )

    model.eval()

    return model


def score_values(model, mean, std, values):
    normalized = (np.array(values) - mean) / std
    x = torch.tensor(np.expand_dims(normalized, axis=0), dtype=torch.float32)

    with torch.no_grad():
        output = model(x)
        return torch.mean((x - output) ** 2).item()


def _sample_scores(model, mean, std, sampler):
    return np.array(
        [score_values(model, mean, std, sampler()) for _ in range(CALIBRATION_SAMPLES)]
    )


def calibrate_thresholds(name, model, mean, std):
    samplers = PROFILE_SAMPLERS[name]

    normal_scores = _sample_scores(model, mean, std, samplers["normal"])
    drift_scores = _sample_scores(model, mean, std, samplers["drift"])
    spike_scores = _sample_scores(model, mean, std, samplers["spike"])

    normal_ceiling = float(np.percentile(normal_scores, 99.5))
    drift_floor = float(np.percentile(drift_scores, 5))
    spike_floor = float(np.percentile(spike_scores, 5))

    warning_threshold = (normal_ceiling + drift_floor) / 2
    critical_threshold = (drift_floor + spike_floor) / 2

    return {
        "warning_threshold": warning_threshold,
        "critical_threshold": max(critical_threshold, warning_threshold * 1.25),
        "calibration": {
            "normal_p995": normal_ceiling,
            "drift_p05": drift_floor,
            "spike_p05": spike_floor,
        },
    }

def build_model_config(name, input_dim):
    model = load_model(name, input_dim)
    mean = np.load(os.path.join(MODEL_DIR, f"{name}_mean.npy"))
    std = np.load(os.path.join(MODEL_DIR, f"{name}_std.npy"))

    return {
        "model": model,
        "mean": mean,
        "std": std,
        **calibrate_thresholds(name, model, mean, std),
    }


models = {
    "furnace": build_model_config("furnace", 3),
    "converter": build_model_config("converter", 4),
    "absorption": build_model_config("absorption", 8),
}
