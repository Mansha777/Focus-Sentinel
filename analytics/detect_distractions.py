import json 
from urllib.parse import urlparse
from datetime import datetime

log_file = "activity_log.txt"

with open("tasks.json") as f:
    tasks = json.load(f)

current_task = "Study"

allowed = tasks[current_task]["allowed_sites"]

with open(log_file, "r", encoding = "utf-8") as f:
    for line in f:
        time_str, url = line.strip().split(" -> ")

        domain = urlparse(url).netloc

        if domain not in allowed:
            print(f"{time_str}⚠ Distraction detected: {domain} ")
        else: 
            print(f"{time_str}  ✔ Allowed: {domain}")
