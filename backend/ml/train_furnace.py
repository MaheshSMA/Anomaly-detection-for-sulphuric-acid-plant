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
    sulphur = np.random.uniform(100, 130)
    o2_temp = np.random.uniform(330, 360)
    o2_pressure = np.random.uniform(2, 2.5)
    data.append([sulphur, o2_temp, o2_pressure])

data = np.array(data)

# ---------------- NORMALIZATION ----------------
mean = data.mean(axis=0)
std = data.std(axis=0)

np.save(os.path.join(SAVE_DIR, "furnace_mean.npy"), mean)
np.save(os.path.join(SAVE_DIR, "furnace_std.npy"), std)

data = (data - mean) / std
data = torch.tensor(data, dtype=torch.float32)

# ---------------- MODEL ----------------
model = Autoencoder(input_dim=3)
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
        print(f"Furnace Epoch {epoch}, Loss: {loss.item()}")

# ---------------- SAVE ----------------
torch.save(model.state_dict(), os.path.join(SAVE_DIR, "furnace.pth"))