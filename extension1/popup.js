console.log("POPUP JS LOADED");

// ===== INIT =====
window.onload = function () {
    console.log("DOM LOADED");

    const startBtn = document.getElementById("startBtn");
    const stopBtn = document.getElementById("stopBtn");

    startBtn.addEventListener("click", startFocus);
    stopBtn.addEventListener("click", stopFocus);

    updateUI();
};

// ===== START =====
function startFocus() {
    const task = document.getElementById("task").value;

    fetch("http://127.0.0.1:5000/start", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ task })
    })
    .then(res => res.json())
    .then(() => {
        updateUI();
    });
}

// ===== STOP =====
function stopFocus() {
    fetch("http://127.0.0.1:5000/stop", {
        method: "POST"
    })
    .then(() => {
        document.getElementById("timer").innerText = "⏱ 00:00";
        document.getElementById("count").innerText = "🔥 0 distractions";
        document.getElementById("startBtn").disabled = false;
    });
}

// ===== MAIN UI UPDATE =====
function updateUI() {
    fetch("http://127.0.0.1:5000/status")
        .then(res => res.json())
        .then(data => {

            console.log("STATUS:", data);

            // ===== TASK =====
            if (data.task) {
                document.getElementById("task").value = data.task;
            }

            // ===== TIMER =====
            if (data.mode === "focus" && data.elapsed !== undefined) {
                let seconds = data.elapsed;

                let mins = String(Math.floor(seconds / 60)).padStart(2, '0');
                let secs = String(seconds % 60).padStart(2, '0');

                document.getElementById("timer").innerText = `⏱ ${mins}:${secs}`;
            } else {
                document.getElementById("timer").innerText = "⏱ 00:00";
            }

            // ===== DISTRACTIONS =====
            document.getElementById("count").innerText =
                `🔥 ${data.distractions || 0} distractions`;

            // ===== BUTTON STATE =====
            if (data.mode === "focus") {
                document.getElementById("startBtn").disabled = true;
            } else {
                document.getElementById("startBtn").disabled = false;
            }
        })
        .catch(err => {
            console.log("Status fetch failed", err);
        });
}

// ===== LOOP =====
setInterval(updateUI, 1000);