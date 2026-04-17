document.addEventListener("DOMContentLoaded", function () {

    const btn = document.getElementById("goBackBtn");

    if (btn) {
        btn.addEventListener("click", function () {
            console.log("Button clicked");

            window.location.href = "https://www.google.com";
        });
    } else {
        console.log("Button not found");
    }

});