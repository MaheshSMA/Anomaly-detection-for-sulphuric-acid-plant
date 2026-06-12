import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import numpy as np
import torch
from model import Autoencoder

BASE_DIR = os.path.dirname(__file__)
SAVE_DIR = os.path.join(BASE_DIR, "../model")

# ---------------- DATA ----------------
data = []
for _ in range(3000):
    h2o_vol = np.random.uniform(70, 90)
    h2o_temp = np.random.uniform(80, 100)
    h2o_pressure = np.random.uniform(1.0, 1.5)

    so3_temp = np.random.uniform(400, 450)
    so3_pressure = np.random.uniform(2.5, 3.2)

    h2so4_vol = np.random.uniform(90, 100)
    h2so4_temp = np.random.uniform(90, 110)
    h2so4_pressure = np.random.uniform(1.2, 1.8)

    data.append([
        h2o_vol, h2o_temp, h2o_pressure,
        so3_temp, so3_pressure,
        h2so4_vol, h2so4_temp, h2so4_pressure
    ])

data = np.array(data)

# ---------------- NORMALIZATION ----------------
mean = data.mean(axis=0)
std = data.std(axis=0)

np.save(os.path.join(SAVE_DIR, "absorption_mean.npy"), mean)
np.save(os.path.join(SAVE_DIR, "absorption_std.npy"), std)

data = (data - mean) / std
data = torch.tensor(data, dtype=torch.float32)

# ---------------- MODEL ----------------
model = Autoencoder(input_dim=8)
optimizer = torch.optim.Adam(model.parameters(), lr=0.001)
loss_fn = torch.nn.MSELoss()

# ---------------- TRAIN ----------------
for epoch in range(60):
    output = model(data)
    loss = loss_fn(output, data)

    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

    if epoch % 10 == 0:
        print(f"Absorption Epoch {epoch}, Loss: {loss.item()}")

# ---------------- SAVE ----------------
torch.save(model.state_dict(), os.path.join(SAVE_DIR, "absorption.pth"))