"use strict";

/* =========================================================
   HUMAN API — DASHBOARD.JS
   ========================================================= */

const API_BASE = "http://localhost:8000";

const INDIA_STATES = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat",
    "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
    "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
    "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
];

const INDIA_UNION_TERRITORIES = [
    "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi",
    "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
];


/* =========================================================
   USER / ACCOUNT
   ========================================================= */

function getHumanAPIAccount() {
    try {
        const account = sessionStorage.getItem("humanApiAccount");

        if (!account) {
            return null;
        }

        return JSON.parse(account);

    } catch (error) {
        console.error("Account loading error:", error);
        return null;
    }
}


function getUserName() {

    const account = getHumanAPIAccount();

    if (account && account.name) {
        return account.name;
    }

    return "User";
}


function getDashboardLocationKey() {
    const accountId = getHumanAPIAccount()?.id || "current";
    return `humanApiLocation:${accountId}`;
}


function getHelperAvailabilityKey() {
    const accountId = getHumanAPIAccount()?.id || "current";
    return `humanApiHelperOnline:${accountId}`;
}


function setHelperOnlineStatus(isOnline) {
    const button = document.querySelector(".helper-ready-badge");
    if (!button) return;

    const label = button.querySelector(".helper-online-label");
    button.classList.toggle("is-offline", !isOnline);
    button.setAttribute("aria-pressed", String(isOnline));
    button.setAttribute(
        "aria-label",
        isOnline ? "Availability: online. Click to go offline." : "Availability: offline. Click to go online."
    );
    if (label) label.textContent = isOnline ? "Online" : "Offline";
}


function initializeHelperAvailability() {
    const button = document.querySelector(".helper-ready-badge");
    if (!button) return;

    let isOnline = true;
    try {
        const savedStatus = localStorage.getItem(getHelperAvailabilityKey());
        if (savedStatus !== null) isOnline = savedStatus === "true";
    } catch (error) {
        console.warn("Helper availability preference could not be read.", error);
    }

    setHelperOnlineStatus(isOnline);
    button.addEventListener("click", () => {
        isOnline = !isOnline;
        setHelperOnlineStatus(isOnline);
        try {
            localStorage.setItem(getHelperAvailabilityKey(), String(isOnline));
        } catch (error) {
            console.warn("Helper availability preference could not be saved.", error);
        }
    });
}


function getSavedDashboardLocation() {
    try {
        const location = localStorage.getItem(getDashboardLocationKey());
        return location ? JSON.parse(location) : null;
    } catch (error) {
        console.warn("Saved dashboard location could not be read.", error);
        return null;
    }
}


async function updateProfileCompletion(account = getHumanAPIAccount()) {
    if (!account) return;

    let profile = account;
    if (account.id) {
        try {
            const response = await fetch(`${API_BASE}/profile/${encodeURIComponent(account.id)}`, {
                headers: { Accept: "application/json" }
            });
            if (response.ok) {
                const data = await response.json();
                profile = data.user || account;
            }
        } catch (error) {
            console.warn("Profile completion could not load saved profile details.", error);
        }
    }

    const location = getSavedDashboardLocation();
    const completedFields = [
        profile.name || account.name,
        profile.email || account.email,
        profile.phone || account.phone,
        location?.city && location?.state
    ].filter(value => typeof value === "string" ? value.trim().length > 0 : Boolean(value)).length;
    const percentage = Math.round((completedFields / 4) * 100);

    const value = document.getElementById("profileCompletionValue");
    const progress = document.getElementById("profileCompletionProgress");
    const bar = document.getElementById("profileCompletionBar");
    if (value) value.textContent = `${percentage}%`;
    if (progress) progress.setAttribute("aria-valuenow", String(percentage));
    if (bar) bar.style.width = `${percentage}%`;
}


function loadDashboardLocation() {
    const location = getSavedDashboardLocation();
    const label = document.getElementById("locationLabel");
    const button = document.getElementById("locationButton");

    if (label) label.textContent = location ? `${location.city}, ${location.state}` : "Choose location";
    if (button) button.setAttribute("aria-label", location ? `Change location, currently ${location.city}, ${location.state}` : "Choose your location");

    document.querySelectorAll(".location-map-status").forEach(status => {
        status.textContent = location ? "Location saved" : "Location needed";
    });
    const requesterLocation = document.getElementById("requesterLocationSummary");
    if (requesterLocation) requesterLocation.textContent = location ? `${location.city}, ${location.state}` : "Choose location";
    const helperLocation = document.getElementById("helperLocationSummary");
    if (helperLocation) helperLocation.textContent = location ? `${location.city}, ${location.state}` : "Choose location";
    document.querySelectorAll(".location-map-title").forEach(title => {
        title.textContent = location ? `${location.city}, ${location.state}` : "Your neighborhood starts here";
    });
    document.querySelectorAll(".location-map-message").forEach(message => {
        message.textContent = location
            ? "Your location is saved. Nearby map results will appear when available."
            : "Add a location to discover nearby help and requests.";
    });
}


function renderLocationStateList(selectedState = "", searchTerm = "") {
    const list = document.getElementById("locationStateList");
    if (!list) return;

    const query = searchTerm.trim().toLocaleLowerCase();
    list.replaceChildren();

    const groups = [
        ["States", INDIA_STATES],
        ["Union Territories", INDIA_UNION_TERRITORIES]
    ];
    let visibleCount = 0;

    groups.forEach(([groupName, names]) => {
        const matchingNames = names.filter(name => name.toLocaleLowerCase().includes(query));
        if (!matchingNames.length) return;

        const group = document.createElement("section");
        group.className = "location-state-group";
        const heading = document.createElement("h3");
        heading.textContent = groupName;
        group.appendChild(heading);

        matchingNames.forEach(name => {
            const option = document.createElement("button");
            const isSelected = name === selectedState;
            option.type = "button";
            option.className = `location-state-option${isSelected ? " selected" : ""}`;
            option.setAttribute("role", "option");
            option.setAttribute("aria-selected", String(isSelected));
            option.textContent = name;
            option.addEventListener("click", () => selectDashboardState(name));
            group.appendChild(option);
            visibleCount += 1;
        });

        list.appendChild(group);
    });

    if (!visibleCount) {
        const empty = document.createElement("p");
        empty.className = "location-state-empty";
        empty.textContent = "No state or Union Territory matches that search.";
        list.appendChild(empty);
    }
}


function selectDashboardState(stateName) {
    const state = document.getElementById("locationState");
    const search = document.getElementById("locationStateSearch");
    const selectedLabel = document.getElementById("selectedLocationState");
    const error = document.getElementById("locationStateError");

    if (state) state.value = stateName;
    if (search) search.value = "";
    if (selectedLabel) selectedLabel.textContent = `Selected: ${stateName}`;
    if (error) error.hidden = true;
    renderLocationStateList(stateName);
}


function openLocationPicker() {
    const location = getSavedDashboardLocation();
    const state = document.getElementById("locationState");
    const search = document.getElementById("locationStateSearch");
    const city = document.getElementById("locationCity");
    const selectedLabel = document.getElementById("selectedLocationState");
    const dialog = document.getElementById("locationDialog");

    if (state) state.value = location?.state || "";
    if (search) search.value = "";
    if (city) city.value = location?.city || "";
    if (selectedLabel) selectedLabel.textContent = location?.state ? `Selected: ${location.state}` : "No state selected yet";
    renderLocationStateList(location?.state || "");
    if (dialog && !dialog.open) dialog.showModal();
    window.requestAnimationFrame(() => search?.focus());
}


function closeLocationPicker() {
    const dialog = document.getElementById("locationDialog");
    if (dialog?.open) dialog.close();
}


function saveDashboardLocation(event) {
    event.preventDefault();
    const state = document.getElementById("locationState")?.value.trim();
    const city = document.getElementById("locationCity")?.value.trim();
    const form = document.getElementById("locationForm");
    if (!state) {
        const error = document.getElementById("locationStateError");
        if (error) error.hidden = false;
        document.getElementById("locationStateSearch")?.focus();
        return;
    }
    if (!form?.reportValidity() || !city) return;

    try {
        localStorage.setItem(getDashboardLocationKey(), JSON.stringify({ state, city }));
    } catch (error) {
        alert("Your location could not be saved on this device. Please try again.");
        console.error("Dashboard location could not be saved:", error);
        return;
    }

    loadDashboardLocation();
    updateProfileCompletion();
    closeLocationPicker();
}


function loadUserInformation() {
    const account = getHumanAPIAccount();
    const userName = account?.name?.trim() || "User";
    const initial = userName.charAt(0).toUpperCase() || "U";
    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Good morning," : hour < 18 ? "Good afternoon," : "Good evening,";

    const headerName = document.getElementById("userName");
    const welcomeName = document.getElementById("welcomeName");
    const helperWelcomeName = document.getElementById("helperWelcomeName");
    const avatar = document.getElementById("userAvatar");
    const profileSummaryName = document.getElementById("profileSummaryName");
    const profileSummaryAvatar = document.getElementById("profileSummaryAvatar");
    const greetingElement = document.getElementById("dashboardGreeting");

    if (headerName) headerName.textContent = userName;
    if (welcomeName) welcomeName.textContent = userName;
    if (helperWelcomeName) helperWelcomeName.textContent = userName;
    if (avatar) avatar.textContent = initial;
    if (profileSummaryName) profileSummaryName.textContent = userName;
    if (profileSummaryAvatar) profileSummaryAvatar.textContent = initial;
    if (greetingElement) greetingElement.textContent = greeting;
    updateProfileCompletion(account);

    console.log("Human API user loaded:", {
        id: account?.id,
        name: userName,
        phone: account?.phone || ""
    });
}


/* =========================================================
   DASHBOARD NAVIGATION
   ========================================================= */

function dashboardNav(page) {
    const navPages = {
        home: "Dashboard",
        "find-help": "Find Help",
        offers: "Offers (Tasks)",
        mytasks: "My Tasks",
        wallet: "Payments",
        profile: "Profile",
        messages: "Messages",
        settings: "Settings",
        support: "Support"
    };

    document.querySelectorAll(".sidebar .nav-item").forEach(item => {
        const isActive = item.dataset.navPage
            ? item.dataset.navPage === page
            : item.textContent.trim().includes(navPages[page] || "");
        item.classList.toggle("active", isActive);
        if (isActive) item.setAttribute("aria-current", "page");
        else item.removeAttribute("aria-current");
    });

    if (page === "home") {
        showDashboardHome();
        return;
    }

    if (page === "find-help") {
        setDashboardMode("requester");
        return;
    }

    if (page === "offers") {
        setDashboardMode("helper");
        document.getElementById("helperAvailableTasks")?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
    }

    if (page === "mytasks") {
        const target = document.body.dataset.dashboardMode === "requester"
            ? document.querySelector("#needHelpView .requester-active-card")
            : document.querySelector("#offerHelpView .helper-active-task-card");
        target?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
    }

    const messages = {
        profile: "Your profile settings will be available here.",
        messages: "Your conversations will appear here when messaging is connected.",
        settings: "Dashboard settings will be available here.",
        wallet: "Wallet details will appear here when payment features are connected.",
        support: "Human API support will be available here."
    };
    if (messages[page]) alert(messages[page]);
}


function goToPreviousPage() {
    if (window.history.length > 1) {
        window.history.back();
        return;
    }
    window.location.href = "index.html";
}


function setDashboardMode(mode) {
    if (mode !== "requester" && mode !== "helper") return;

    document.body.dataset.dashboardMode = mode;

    document.querySelectorAll("[data-mode-view]").forEach(view => {
        const isActive = view.dataset.modeView === mode;
        view.hidden = !isActive;
        view.classList.toggle("active", isActive);
    });

    document.querySelectorAll("[data-mode-panel]").forEach(panel => {
        panel.hidden = panel.dataset.modePanel !== mode;
    });
    document.querySelectorAll("[data-mode-nav]").forEach(nav => {
        nav.hidden = nav.dataset.modeNav !== mode;
    });

    const url = new URL(window.location.href);
    url.searchParams.set("mode", mode);
    url.searchParams.delete("chooseMode");
    window.history.replaceState({}, document.title, `${url.pathname}${url.search}${url.hash}`);

    try {
        const accountId = getHumanAPIAccount()?.id || "current";
        localStorage.setItem(`humanApiDashboardMode:${accountId}`, mode);
    } catch (error) {
        console.warn("Dashboard mode preference could not be saved.", error);
    }
}


function startHelpRequest() {
    const description = document.getElementById("requestDescription");
    description?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => description?.focus(), 220);
}


function browseHelpRequests() {
    document.querySelector("#offerHelpView .mode-section")?.scrollIntoView({ behavior: "smooth", block: "center" });
}


/* =========================================================
   SHOW DASHBOARD HOME
   ========================================================= */

function showDashboardHome() {
    /* Keep the current dashboard mode and return to the page top. */
    loadUserInformation();
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


/* =========================================================
   CATEGORY
   ========================================================= */

function selectCategory(category) {
    document.querySelectorAll(".requester-categories .request-type").forEach(button => {
        const selected = button.dataset.requestCategory === category;
        button.classList.toggle("selected", selected);
        button.setAttribute("aria-pressed", String(selected));
    });
    console.log("Selected help category:", category);
}


/* =========================================================
   SEARCH TASKS
   ========================================================= */

function searchDashboardTasks() {

    const search =
        document.getElementById("taskSearch");

    if (!search) {
        return;
    }


    const value =
        search.value
            .trim()
            .toLowerCase();


    const cards =
        document.querySelectorAll(
            ".ha-task-card"
        );


    cards.forEach(card => {

        const text =
            card.textContent
                .toLowerCase();


        if (!value || text.includes(value)) {

            card.style.display = "";

        } else {

            card.style.display = "none";
        }
    });
}


/* =========================================================
   SEARCH FILTERS
   ========================================================= */

function openSearchFilters() {

    alert(
        "Task Filters\n\n" +
        "• Distance\n" +
        "• Payment\n" +
        "• Urgent Tasks\n" +
        "• Category\n" +
        "• Time"
    );
}


/* =========================================================
   VIEW TASK
   ========================================================= */

function viewTask(taskName) {

    alert(
        taskName +
        "\n\nTask details will be connected to the Human API backend."
    );
}


/* =========================================================
   WITHDRAW
   ========================================================= */

function withdrawMoney() {

    alert(
        "Withdrawal system will be connected to the payment backend."
    );
}


function wallet() {
    alert("Wallet details will appear here when payment features are connected.");
}


/* =========================================================
   LOGOUT
   ========================================================= */

function logoutHumanAPI() {

    const confirmed =
        confirm(
            "Are you sure you want to log out?"
        );

    if (!confirmed) {
        return;
    }


    sessionStorage.removeItem(
        "humanApiUserId"
    );

    sessionStorage.removeItem(
        "humanApiAccount"
    );

    sessionStorage.removeItem(
        "humanApiMobileVerified"
    );

    sessionStorage.removeItem(
        "humanApiLoginMode"
    );

    sessionStorage.removeItem(
        "humanApiLoginPhone"
    );

    sessionStorage.removeItem(
        "humanApiLoginUserId"
    );


    /* Return to main website */
    window.location.href = "index.html";
}


/* =========================================================
   PROTECT DASHBOARD
   ========================================================= */

function protectDashboard() {

    const account =
        getHumanAPIAccount();


    if (!account) {

        console.warn(
            "No Human API login session found."
        );

        window.location.href =
            "index.html";

        return false;
    }


    return true;
}


/* =========================================================
   DASHBOARD INITIALIZATION
   ========================================================= */

function initializeHumanAPIDashboard() {

    console.log(
        "Human API Dashboard initializing..."
    );


    /* Check login */
    if (!protectDashboard()) {
        return;
    }


    /* Load user data */
    loadUserInformation();

    let savedMode = "requester";
    try {
        const accountId = getHumanAPIAccount()?.id || "current";
        const requestedMode = new URL(window.location.href).searchParams.get("mode");
        const rememberedMode = localStorage.getItem(`humanApiDashboardMode:${accountId}`);
        savedMode = requestedMode === "requester" || requestedMode === "helper"
            ? requestedMode
            : rememberedMode || savedMode;
    } catch (error) {
        console.warn("Dashboard mode preference could not be read.", error);
    }
    setDashboardMode(savedMode);


    /* Search box */
    const search =
        document.getElementById("taskSearch");

    if (search) {

        search.addEventListener(
            "input",
            searchDashboardTasks
        );
    }

    loadDashboardLocation();
    initializeHelperAvailability();
    document.getElementById("locationForm")?.addEventListener("submit", saveDashboardLocation);
    const locationSearch = document.getElementById("locationStateSearch");
    locationSearch?.addEventListener("input", event => {
        renderLocationStateList(document.getElementById("locationState")?.value || "", event.target.value);
    });
    locationSearch?.addEventListener("keydown", event => {
        if (event.key === "Enter") event.preventDefault();
    });
    renderLocationStateList();


    console.log(
        "Human API Dashboard loaded successfully."
    );
}


/* =========================================================
   START
   ========================================================= */

if (
    document.readyState === "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        initializeHumanAPIDashboard
    );

} else {

    initializeHumanAPIDashboard();
}
