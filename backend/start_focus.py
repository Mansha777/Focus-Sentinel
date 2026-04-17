import json
import sys

task = sys.argv[1]

with open("data/current_task.json", "w") as f:
    json.dump({
        "task": task,
        "mode": "focus"
    }, f, indent=2)

print(f"Focus mode started: {task}")