import random

modes = {
    "furnace": "normal",
    "converter": "normal",
    "absorption": "normal"
}


def generate_furnace():

    values = [
        random.uniform(100,130),
        random.uniform(330,360),
        random.uniform(2,2.5)
    ]

    if modes["furnace"] == "drift":
        values[1] += 50

    if modes["furnace"] == "spike":
        values[1] += 120

    return values


def generate_converter():

    values = [
        random.uniform(380,420),
        random.uniform(2.5,3),
        random.uniform(340,370),
        random.uniform(2.2,2.6)
    ]

    if modes["converter"] == "drift":
        values[0] += 60
        values[1] += 1

    if modes["converter"] == "spike":
        values[0] += 150

    return values


def generate_absorption():

    values = [
        random.uniform(70,90),
        random.uniform(80,100),
        random.uniform(1,1.5),

        random.uniform(400,450),
        random.uniform(2.5,3.2),

        random.uniform(90,100),
        random.uniform(90,110),
        random.uniform(1.2,1.8)
    ]

    if modes["absorption"] == "drift":
        values[3] += 70
        values[7] += 1

    if modes["absorption"] == "spike":
        values[3] += 150

    return values


def generate_for_node(node):
    generators = {
        "furnace": generate_furnace,
        "converter": generate_converter,
        "absorption": generate_absorption,
    }

    if node not in generators:
        raise ValueError(f"Unknown node: {node}")

    return generators[node]()
