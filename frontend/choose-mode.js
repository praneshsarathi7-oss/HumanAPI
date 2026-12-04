"use strict";

function loadChoiceAccount() {
    try {
        const account = JSON.parse(sessionStorage.getItem("humanApiAccount") || "null");
        return account && account.id ? account : null;
    } catch (error) {
        console.error("Account information could not be loaded.", error);
        return null;
    }
}

function initializeModeChoice() {
    const account = loadChoiceAccount();
    if (!account) {
        window.location.replace("index.html");
        return;
    }

    document.querySelectorAll("[data-dashboard-mode-choice]").forEach(button => {
        button.addEventListener("click", () => {
            const mode = button.dataset.dashboardModeChoice;
            if (mode !== "requester" && mode !== "helper") return;

            try {
                localStorage.setItem(`humanApiDashboardMode:${account.id}`, mode);
            } catch (error) {
                console.warn("Dashboard choice could not be saved.", error);
            }

            window.location.href = `dashboard.html?mode=${mode}`;
        });
    });
}

document.addEventListener("DOMContentLoaded", initializeModeChoice);
