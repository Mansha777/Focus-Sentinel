// content.js

let STUDY_MODE = false;

// ====== CHECK IF SERVER IS RUNNING ======
async function checkStudyMode() {
    try {
        const res = await fetch("http://127.0.0.1:5000/status");
        const data = await res.json();

        // FIX: correct field
        STUDY_MODE = (data.mode === "focus");

    } catch (err) {
        STUDY_MODE = false; // server off = free mode
    }
}

// ====== SEND DATA ======
function sendPageData() {
    fetch("http://127.0.0.1:5000/log", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            url: window.location.href,
            title: document.title
        })
    });
}

// ====== PAGE TYPE ======
function getPageType() {
    const url = window.location.href;

    if (url.includes("/shorts")) return "shorts";
    if (url.includes("/watch")) return "video";
    if (url.includes("/results")) return "search";
    if (url === "https://www.youtube.com/" || url === "https://www.youtube.com") return "home";

    return "other";
}

// ====== KEYWORD CHECK ======
function isStudyContent() {
    const title = document.title.toLowerCase();
    const keywords = ["lecture", "course", "tutorial", "class", "study"];

    return keywords.some(k => title.includes(k));
}

// ====== UI MODIFICATIONS ======
function cleanHomepage() {
    const grid = document.querySelector("ytd-rich-grid-renderer");

    if (grid && !document.getElementById("clean-mode-banner")) {
        grid.innerHTML = `
            <div id="clean-mode-banner" style="
                display:flex;
                justify-content:center;
                align-items:center;
                height:80vh;
                font-size:22px;
                text-align:center;
                color:white;
            ">
                <div>
                    <p>🔍 Use search to find what you need</p>
                </div>
            </div>
        `;
    }
}

function removeSidebar() {
    const sidebar = document.querySelector("ytd-watch-next-secondary-results-renderer");
    if (sidebar) sidebar.innerHTML = "";
}

// ====== NOTIFICATION ======
function showNotification() {
    if (Notification.permission === "granted") {
        new Notification("⚠️ Stay focused!", {
            body: "This doesn't look like study content"
        });
    }
}

// ====== MAIN LOGIC ======
async function runBot() {
    await checkStudyMode();

    const type = getPageType();

    // ❌ DO NOTHING if NOT in study mode
    if (!STUDY_MODE) {
        return;
    }

    // ✅ ONLY clean homepage in study mode
    if (type === "home") {
        cleanHomepage();
        return;
    }

    // Block shorts in study mode
    if (type === "shorts") {
        window.location.href = "https://www.youtube.com/";
        return;
    }

    // Video page logic
    if (type === "video") {
        removeSidebar();

        if (!isStudyContent()) {
            showNotification();
        }
    }
}

// ====== INITIAL ======
sendPageData();
runBot();

// ====== SPA HANDLING ======
let lastUrl = location.href;

new MutationObserver(() => {
    if (location.href !== lastUrl) {
        lastUrl = location.href;

        sendPageData();
        runBot();
    }
}).observe(document, { subtree: true, childList: true });

// ====== LOOP ======
setInterval(runBot, 3000);