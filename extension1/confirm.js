document.addEventListener("DOMContentLoaded", () => {

    const backBtn = document.getElementById("backBtn");
    const continueBtn = document.getElementById("continueBtn");

    backBtn.addEventListener("click", () => {
        history.back();
    });

    continueBtn.addEventListener("click", () => {
        window.location.href = "https://www.youtube.com";
    });

});