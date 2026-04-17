from plyer import notification

def send_warning(site, task, count):
    try:
        notification.notify(
            title="⚠ Focus Sentinel",
            message=f"{site} is not allowed during {task}\nDistractions today: {count}",
            timeout=5
        )
    except Exception as e:
        print("NOTIFICATION FAILED:", e)