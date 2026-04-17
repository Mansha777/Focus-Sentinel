// ===== Prevent duplicate triggers =====
let lastUrl = "";

// ===== Send URL + TITLE to backend =====
async function sendURL(url, tabId, title) {

    if (url === lastUrl) return;
    lastUrl = url;

    try {
        const res = await fetch("http://127.0.0.1:5000/log", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                url: url,
                title: title || ""   // 🔥 NEW: send title
            })
        });

        const data = await res.json();

        console.log("URL sent:", url);
        console.log("Title:", title);
        console.log("Level:", data.level);
        console.log("Count:", data.count);

        // ===== 🔴 BLOCK LOGIC =====
        if (data.level === "block") {

            chrome.tabs.update(tabId, {
                url: chrome.runtime.getURL("blocked.html")
            });

            return;
        }

        // ===== 🔔 NOTIFICATION LOGIC =====
        if (data.level !== "allowed") {

            let notifTitle = "⚠ Focus Sentinel";
            let message = "";

            if (data.level === "gentle") {
                message = "Stay focused. This site is not related to your task.";
            } 
            else if (data.level === "strong") {
                message = `You're getting distracted (${data.count} times). Get back to work.`;
            } 
            else if (data.level === "confirm") {

                chrome.tabs.update(tabId, {
                    url: chrome.runtime.getURL("confirm.html")
                });

                return;
            }

            chrome.notifications.create(Date.now().toString(), {
                type: "basic",
                iconUrl: "icon.png",
                title: notifTitle,
                message: message,
                requireInteraction: true
            }, function(id) {
                console.log("Notification ID:", id);

                if (chrome.runtime.lastError) {
                    console.error("Notification error:", chrome.runtime.lastError);
                }
            });
        }

    } catch (error) {
        console.log("❌ Python server not reachable");
        console.error(error);
    }
}


// ===== When user switches tabs =====
chrome.tabs.onActivated.addListener(async (activeInfo) => {
    try {
        let tab = await chrome.tabs.get(activeInfo.tabId);

        if (tab.url && tab.url.startsWith("http")) {
            console.log("Active URL:", tab.url);
            sendURL(tab.url, activeInfo.tabId, tab.title); // 🔥 PASS TITLE
        }

    } catch (err) {
        console.error("Tab activation error:", err);
    }
});


// ===== When page loads / updates =====
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {

    if (changeInfo.status === "complete" && tab.url && tab.url.startsWith("http")) {
        console.log("Updated URL:", tab.url);
       // sendURL(tab.url, tabId, tab.title); // 🔥 PASS TITLE
    }

});