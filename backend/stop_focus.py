

import json

with open("data/current_task.json", "w") as f:
    json.dump({
        "task": None,
        "mode": "free"
    }, f, indent=2)

print("Focus mode stopped")