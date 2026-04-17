from flask import Flask, request
from flask_cors import CORS
from datetime import datetime, date
import json
import os
from urllib.parse import urlparse

try:
    from notifier import send_warning
except:
    def send_warning(domain, task, count):
        print("Notifier skipped")

app = Flask(__name__)
CORS(app)


def load_json(path, default):
    if not os.path.exists(path):
        return default
    try:
        with open(path, "r") as f:
            return json.load(f)
    except:
        return default


def is_site_allowed(domain, allowed_list):
    domain = domain.lower()
    for site in allowed_list:
        site = site.lower()
        if domain == site or domain.endswith("." + site):
            return True
    return False


@app.route("/status", methods=["GET"])
def get_status():
    state = load_json("data/current_task.json", {"mode": "idle", "task": None})

    # ===== TIMER =====
    if state.get("mode") == "focus" and state.get("start_time"):
        start_time = datetime.fromisoformat(state["start_time"])
        elapsed = (datetime.now() - start_time).seconds
        state["elapsed"] = elapsed

    # ===== DISTRACTION COUNT =====
    stats = load_json("data/daily_stats.json", {
        "date": str(date.today()),
        "distractions_today": 0
    })

    if stats.get("date") == str(date.today()):
        state["distractions"] = stats.get("distractions_today", 0)
    else:
        state["distractions"] = 0

    return state


@app.route("/start", methods=["POST"])
def start_focus():
    data = request.get_json(silent=True)
    task = data.get("task") if data else None

    state = {
        "mode": "focus",
        "task": task,
        "start_time": datetime.now().isoformat()
    }

    os.makedirs("data", exist_ok=True)

    with open("data/current_task.json", "w") as f:
        json.dump(state, f, indent=4)

    print("FOCUS STARTED:", task)

    return {"status": "started"}


@app.route("/stop", methods=["POST"])
def stop_focus():
    state = {
        "mode": "idle",
        "task": None
    }

    with open("data/current_task.json", "w") as f:
        json.dump(state, f, indent=4)

    print("FOCUS STOPPED")

    return {"status": "stopped"}


@app.route("/log", methods=["POST"])
def log_url():
    print("REQUEST RECEIVED")

    data = request.get_json(silent=True)

    if not data or "url" not in data:
        print("Invalid request:", data)
        return {"status": "error", "message": "No URL received"}, 400

    url = data["url"]
    title = data.get("title", "")
    domain = urlparse(url).netloc

    print("TITLE:", title)

    time_now = datetime.now().strftime("%H:%M:%S")
    log_entry = f"{time_now} -> {url}"
    print(log_entry)

    os.makedirs("data", exist_ok=True)

    with open("data/activity_log.txt", "a", encoding="utf-8") as f:
        f.write(log_entry + "\n")

    state = load_json("data/current_task.json", {"mode": "idle", "task": None})
    mode = state.get("mode")
    task = state.get("task")

    level = "allowed"
    count = 0

    if mode == "focus" and task:
        tasks = load_json("data/tasks.json", {})
        task_data = tasks.get(task, {})

        allowed_sites = task_data.get("allowed_sites", [])
        allowed_keywords = task_data.get("allowed_keywords", [])

        is_allowed = False

        if is_site_allowed(domain, allowed_sites) and "youtube.com" not in domain:
            is_allowed = True

        if "youtube.com" in domain:
            if url in ["https://www.youtube.com/", "https://www.youtube.com"]:
                is_allowed = True

            elif "/shorts" in url:
                is_allowed = False

            elif "/results" in url:
                for keyword in allowed_keywords:
                    if keyword.lower() in title.lower() or keyword.lower() in url.lower():
                        is_allowed = True
                        break

            elif "/watch" in url:
                for keyword in allowed_keywords:
                    if keyword.lower() in title.lower():
                        is_allowed = True
                        break

            else:
                is_allowed = False

        if not is_allowed:
            for keyword in allowed_keywords:
                if keyword.lower() in title.lower():
                    is_allowed = True
                    break

        if not is_allowed:
            print("DISTRACTION:", domain)

            stats = load_json("data/daily_stats.json", {
                "date": str(date.today()),
                "distractions_today": 0
            })

            today = str(date.today())

            if stats.get("date") != today:
                stats = {
                    "date": today,
                    "distractions_today": 0
                }

            stats["distractions_today"] += 1
            count = stats["distractions_today"]

            with open("data/daily_stats.json", "w") as f:
                json.dump(stats, f, indent=4)

            print("Distractions today:", count)

            if count <= 2:
                level = "gentle"
            elif count <= 5:
                level = "strong"
            elif count <= 8:
                level = "confirm"
            else:
                level = "block"

            print("LEVEL:", level)

            try:
                send_warning(domain, task, count)
            except Exception as e:
                print("Notifier error:", e)

        else:
            print("FOCUSED:", domain)

    return {
        "status": "ok",
        "level": level,
        "count": count
    }


if __name__ == "__main__":
    print("SERVER STARTED")
    app.run(host="0.0.0.0", port=5000)