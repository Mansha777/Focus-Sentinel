import json

def load_current_task():
    with open("data/current_task.json", "r") as f:
        return json.load(f)

def check_deviation(activity, task):
    website = activity.get("website", "")
    allowed = task.get("allowed_websites", [])

    if website is None:
        return False

    website = website.lower()

    for site in allowed:
        if site.lower() in website:
            return False  # ✅ FOCUSED

    return True  # ❌ DISTRACTED