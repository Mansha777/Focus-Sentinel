from datetime import datetime 
from collections import defaultdict

log_file = "activity_log.txt"

records = []

with open (log_file, "r", encoding="utf-8") as f:
    for line in f:
        parts = line.strip().split(" -> ")
        time_str = parts[0]
        url = parts[1]

        time_obj = datetime.strptime(time_str, "%H:%M:%S")

        records.append((time_obj, url))

time_spent = defaultdict(int)

for i in range (len(records)-1):
    current_time, current_url = records[i]
    next_time, _= records[i+1]

    seconds = (next_time - current_time).seconds
    time_spent[current_url] += seconds 

print("\nTime spent per site: \n")

for site, seconds in time_spent.items():
    minutes = round(seconds/ 60 , 2)
    print(f"{site} -> {minutes} minutes")
