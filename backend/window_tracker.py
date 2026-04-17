import win32gui
import win32process
import psutil
import time
from datetime import datetime

from intent_engine import load_current_task, check_deviation
from notifier import send_notification


def get_active_window():
    hwnd = win32gui.GetForegroundWindow()
    window_title = win32gui.GetWindowText(hwnd)

    _, pid = win32process.GetWindowThreadProcessId(hwnd)

    try:
        process = psutil.Process(pid)
        process_name = process.name()
    except:
        process_name = "Unknown"

    return process_name, window_title


previous_website = None
already_alerted = False


while True:
    app, title = get_active_window()

    website = None

    # Only care about browser (Chrome for now)
    if "Chrome" in title:
        website = title.split(" - ")[0]

    # Only trigger when website changes (clean behavior)
    if website != previous_website:

        current_time = datetime.now().strftime("%H:%M:%S")
        print(f"{current_time} → {title}")

        # 🔽 Intent Engine Connection
        activity = {
            "website": website
        }

        task = load_current_task()
        is_distracted = check_deviation(activity, task)

        # 🔔 Notification Logic (no spam)
        if is_distracted and not already_alerted:
            send_notification("⚠ You are distracted!")
            already_alerted = True

        elif not is_distracted:
            already_alerted = False

        previous_website = website

    time.sleep(1)