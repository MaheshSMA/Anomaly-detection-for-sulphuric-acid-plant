import torch
import numpy as np
import os

from model import Autoencoder

BASE_DIR = os.path.dirname(__file__)
MODEL_DIR = os.path.join(BASE_DIR, "model")


def load_model(name, input_dim):

    model = Autoencoder(input_dim)

    model.load_state_dict(
        torch.load(os.path.join(MODEL_DIR, f"{name}.pth"))
    )

    model.eval()

    return model


models = {

    "furnace": {
        "model": load_model("furnace", 3),
        "mean": np.load(os.path.join(MODEL_DIR, "furnace_mean.npy")),
        "std": np.load(os.path.join(MODEL_DIR, "furnace_std.npy")),
        "threshold": 0.05
    },

    "converter": {
        "model": load_model("converter", 4),
        "mean": np.load(os.path.join(MODEL_DIR, "converter_mean.npy")),
        "std": np.load(os.path.join(MODEL_DIR, "converter_std.npy")),
        "threshold": 0.05
    },

    "absorption": {
        "model": load_model("absorption", 8),
        "mean": np.load(os.path.join(MODEL_DIR, "absorption_mean.npy")),
        "std": np.load(os.path.join(MODEL_DIR, "absorption_std.npy")),
        "threshold": 0.05
    }

}