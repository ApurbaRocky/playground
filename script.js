// ============================================================================
// CRICKET LIVE - Live Cricket Score Website
// ============================================================================

const REFRESH_INTERVAL = 30000;

const state = {
    matches: [],
    liveMatches: [],
    upcomingMatches: [],
    completedMatches: [],
    currentTab: "live",
    currentFilter: "all",
    searchQuery: "",
    lastUpdated: null,
    isLoading: false,
    refreshTimer: null,
    autoRefreshEnabled: true,
};

const el = {};

function cacheDom() {
    el.liveMatches = document.getElementById("liveMatches");
    el.upcomingMatches = document.getElementById("upcomingMatches");
    el.resultsMatches = document.getElementById("resultsMatches");
    el.searchInput = document.getElementById("searchInput");
    el.refreshBtn = document.getElementById("refreshBtn");
    el.autoRefreshToggle = document.getElementById("autoRefreshToggle");
    el.autoRefreshIcon = document.getElementById("autoRefreshIcon");
    el.refreshStatus = document.getElementById("refreshStatus");
    el.lastUpdated = document.getElementById("lastUpdated");
    el.errorMessage = document.getElementById("errorMessage");
    el.retryBtn = document.getElementById("retryBtn");
    el.matchModal = document.getElementById("matchModal");
    el.modalClose = document.getElementById("modalClose");
    el.modalTitle = document.getElementById("modalTitle");
    el.modalTournament = document.getElementById("modalTournament");
    el.modalBody = document.getElementById("modalBody");
    el.hamburger = document.getElementById("hamburger");
    el.mainNav = document.getElementById("mainNav");
    el.demoIndicator = document.getElementById("demoIndicator");
    el.heroLiveBadge = document.getElementById("heroLiveBadge");
}

// ============================================================================
// MATCH TYPE DETECTION
// ============================================================================
function detectMatchType(competition) {
    if (!competition) return "domestic";
    const c = competition.toLowerCase();
    if (c.includes("t20") || c.includes("ipl") || c.includes("big bash") || c.includes("cpl") || c.includes("tnpl")) return "t20";
    if (c.includes("odi") || c.includes("one-day") || c.includes("world cup")) return "odi";
    if (c.includes("test") || c.includes("ranji") || c.includes("shield")) return "test";
    return "domestic";
}

function isInternationalMatch(competition) {
    const c = (competition || "").toLowerCase();
    return c.includes("tour of") || c.includes("vs ") || c.includes("test series");
}

// ============================================================================
// ALL CURRENT TEST MATCHES + LEAGUES
// ============================================================================
const ALL_MATCHES = [
    // ===== TEST MATCHES LIVE =====
    {
        id: "test-1",
        home: "India",
        away: "Sri Lanka",
        home_score: "288/2",
        away_score: "-",
        home_overs: "73 ov",
        away_overs: "-",
        status: "live",
        status_text: "Day 2 - India chose to bat",
        venue: "Galle International Stadium, Galle",
        competition: "India tour of Sri Lanka, 2026",
    },
    {
        id: "test-2",
        home: "Australia",
        away: "Bangladesh",
        home_score: "161/4",
        away_score: "426",
        home_overs: "53 ov",
        away_overs: "132.3 ov",
        status: "live",
        status_text: "Day 3 - AUS trail by 67 runs, 6 wkts in hand",
        venue: "Marrara Stadium, Darwin",
        competition: "Bangladesh tour of Australia, 2026",
    },
    {
        id: "test-3",
        home: "West Indies",
        away: "Pakistan",
        home_score: "344 & 103/6",
        away_score: "387",
        home_overs: "105.4 & 40.5 ov",
        away_overs: "115 ov",
        status: "live",
        status_text: "Day 3 - WI lead by 60 runs, 4 wkts in hand",
        venue: "Providence Stadium, Guyana",
        competition: "West Indies vs Pakistan Test Series, 2026",
    },
    // ===== T20 LEAGUES =====
    {
        id: "t20-1",
        home: "Jamaica Kingsmen",
        away: "Trinbago Knight Riders",
        home_score: "183/5",
        away_score: "182/6",
        home_overs: "18.4 ov",
        away_overs: "20 ov",
        status: "completed",
        status_text: "Jamaica Kingsmen won by 5 wkts",
        venue: "Sabina Park, Kingston",
        competition: "Caribbean Premier League 2026",
    },
    {
        id: "t20-2",
        home: "VIDA Kovai Kings",
        away: "Trichy Grand Cholas",
        home_score: "201/6",
        away_score: "69/7",
        home_overs: "20 ov",
        away_overs: "12.5 ov",
        status: "live",
        status_text: "Trichy need 133 runs in 43 balls",
        venue: "MA Chidambaram Stadium, Chennai",
        competition: "Tamil Nadu Premier League 2026",
    },
    // ===== UPCOMING TEST =====
    {
        id: "test-4",
        home: "South Africa",
        away: "Australia",
        home_score: "-",
        away_score: "-",
        home_overs: "-",
        away_overs: "-",
        status: "upcoming",
        status_text: "Starts Oct 2026",
        venue: "SuperSport Park, Centurion",
        competition: "South Africa vs Australia Test Series, 2026",
    },
];

// ============================================================================
// ENRICH MATCH DATA
// ============================================================================
function enrichMatches(matches) {
    return matches.map(m => ({
        ...m,
        matchType: detectMatchType(m.competition),
        isInternational: isInternationalMatch(m.competition),
    }));
}

// ============================================================================
// RENDERING
// ============================================================================
function renderMatches() {
    const matches = enrichMatches(ALL_MATCHES);
    state.matches = matches;
    state.liveMatches = matches.filter(m => m.status === "live");
    state.upcomingMatches = matches.filter(m => m.status === "upcoming");
    state.completedMatches = matches.filter(m => m.status === "completed");

    applyFilters();
    updateHeroBadge();
    state.lastUpdated = new Date();
    updateLastUpdatedTime();
}

function applyFilters() {
    const filter = state.currentFilter;
    const query = state.searchQuery.toLowerCase().trim();

    renderList(el.liveMatches, filterList(state.liveMatches, filter, query));
    renderList(el.upcomingMatches, filterList(state.upcomingMatches, filter, query));
    renderList(el.resultsMatches, filterList(state.completedMatches, filter, query));
}

function filterList(matches, filter, query) {
    return matches.filter(m => {
        if (filter !== "all") {
            if (filter === "international" && !m.isInternational) return false;
            if (filter === "t20" && m.matchType !== "t20") return false;
            if (filter === "odi" && m.matchType !== "odi") return false;
            if (filter === "test" && m.matchType !== "test") return false;
            if (filter === "domestic" && m.isInternational) return false;
        }
        if (query) {
            const txt = `${m.home} ${m.away} ${m.competition} ${m.status_text}`.toLowerCase();
            if (!txt.includes(query)) return false;
        }
        return true;
    });
}

function renderList(container, matches) {
    if (!container) return;
    if (matches.length === 0) {
        container.innerHTML = '<div class="no-matches"><p>No matches found</p></div>';
        return;
    }
    container.innerHTML = matches.map(card).join("");
    container.querySelectorAll(".match-card").forEach(c => {
        c.addEventListener("click", () => showModal(c.dataset.id));
    });
}

function card(m) {
    const live = m.status === "live";
    const cls = live ? "match-card live" : "match-card";
    const label = live ? "LIVE" : m.status === "upcoming" ? "UPCOMING" : "RESULT";

    return `
    <article class="${cls}" data-id="${m.id}" tabindex="0">
        <div class="card-header">
            <span class="card-tournament">${esc(m.competition)}</span>
            <span class="card-status ${m.status}">${label}</span>
        </div>
        <div class="team-row">
            <div class="team-flag">🏏</div>
            <div class="team-info">
                <div class="team-name">${esc(m.home)}</div>
                <div>
                    <span class="team-score">${esc(m.home_score)}</span>
                    <span class="team-overs">${esc(m.home_overs)}</span>
                </div>
            </div>
        </div>
        <div class="team-row">
            <div class="team-flag">🏏</div>
            <div class="team-info">
                <div class="team-name">${esc(m.away)}</div>
                <div>
                    <span class="team-score">${esc(m.away_score)}</span>
                    <span class="team-overs">${esc(m.away_overs)}</span>
                </div>
            </div>
        </div>
        <div class="card-footer">
            <span class="card-venue">${esc(m.venue)}</span>
            <span class="card-time">${esc(m.status_text)}</span>
        </div>
    </article>`;
}

function esc(s) {
    if (s == null) return "";
    const d = document.createElement("div");
    d.textContent = String(s);
    return d.innerHTML;
}

function updateHeroBadge() {
    if (el.heroLiveBadge) {
        el.heroLiveBadge.style.display = state.liveMatches.length > 0 ? "inline-flex" : "none";
    }
}

function updateLastUpdatedTime() {
    if (!state.lastUpdated || !el.lastUpdated) return;
    const diff = Math.floor((Date.now() - state.lastUpdated.getTime()) / 1000);
    el.lastUpdated.textContent = diff < 10 ? "Updated just now" : diff < 60 ? `Updated ${diff}s ago` : `Updated ${Math.floor(diff / 60)}m ago`;
}

// ============================================================================
// MODAL
// ============================================================================
function showModal(id) {
    const m = state.matches.find(x => x.id === id);
    if (!m) return;
    el.modalTitle.textContent = `${m.home} vs ${m.away}`;
    el.modalTournament.textContent = m.competition;
    el.modalBody.innerHTML = `
        <div class="modal-team-section">
            <div class="modal-team">
                <div class="modal-team-flag">🏏</div>
                <div class="modal-team-name">${esc(m.home)}</div>
                <div class="modal-team-score">${esc(m.home_score)} (${esc(m.home_overs)})</div>
            </div>
            <div class="modal-vs">VS</div>
            <div class="modal-team">
                <div class="modal-team-flag">🏏</div>
                <div class="modal-team-name">${esc(m.away)}</div>
                <div class="modal-team-score">${esc(m.away_score)} (${esc(m.away_overs)})</div>
            </div>
        </div>
        <div class="modal-section">
            <div class="modal-section-title">Match Information</div>
            <div class="modal-info-row"><span class="modal-info-label">Status</span><span class="modal-info-value">${esc(m.status_text)}</span></div>
            <div class="modal-info-row"><span class="modal-info-label">Tournament</span><span class="modal-info-value">${esc(m.competition)}</span></div>
            <div class="modal-info-row"><span class="modal-info-label">Format</span><span class="modal-info-value">${esc(m.matchType ? m.matchType.toUpperCase() : "N/A")}</span></div>
            <div class="modal-info-row"><span class="modal-info-label">Venue</span><span class="modal-info-value">${esc(m.venue)}</span></div>
            <div class="modal-info-row"><span class="modal-info-label">Type</span><span class="modal-info-value">${m.isInternational ? "International" : "Domestic"}</span></div>
        </div>`;
    el.matchModal.classList.add("active");
    document.body.style.overflow = "hidden";
}

function closeModal() {
    el.matchModal.classList.remove("active");
    document.body.style.overflow = "";
}

// ============================================================================
// TABS
// ============================================================================
function switchTab(tab) {
    state.currentTab = tab;
    document.querySelectorAll(".nav-link").forEach(l => l.classList.toggle("active", l.dataset.tab === tab));
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
    const panel = document.getElementById(`${tab}Panel`);
    if (panel) panel.classList.add("active");
}

function setFilter(f) {
    state.currentFilter = f;
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.toggle("active", b.dataset.filter === f));
    applyFilters();
}

// ============================================================================
// AUTO REFRESH
// ============================================================================
function startAutoRefresh() {
    stopAutoRefresh();
    state.autoRefreshEnabled = true;
    state.refreshTimer = setInterval(() => {
        renderMatches();
    }, REFRESH_INTERVAL);
    if (el.refreshStatus) el.refreshStatus.textContent = "Auto: ON";
    if (el.autoRefreshToggle) el.autoRefreshToggle.classList.remove("off");
    if (el.autoRefreshIcon) el.autoRefreshIcon.textContent = "⏸";
}

function stopAutoRefresh() {
    if (state.refreshTimer) clearInterval(state.refreshTimer);
    state.autoRefreshEnabled = false;
    if (el.refreshStatus) el.refreshStatus.textContent = "Auto: OFF";
    if (el.autoRefreshToggle) el.autoRefreshToggle.classList.add("off");
    if (el.autoRefreshIcon) el.autoRefreshIcon.textContent = "▶";
}

function toggleAutoRefresh() {
    state.autoRefreshEnabled ? stopAutoRefresh() : startAutoRefresh();
}

// ============================================================================
// EVENTS
// ============================================================================
function initEvents() {
    document.querySelectorAll(".nav-link").forEach(btn => {
        btn.addEventListener("click", () => {
            switchTab(btn.dataset.tab);
            el.mainNav.classList.remove("active");
            el.hamburger.classList.remove("active");
            el.hamburger.setAttribute("aria-expanded", "false");
        });
    });

    document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.addEventListener("click", () => setFilter(btn.dataset.filter));
    });

    el.searchInput.addEventListener("input", e => {
        state.searchQuery = e.target.value;
        applyFilters();
    });

    el.refreshBtn.addEventListener("click", () => {
        renderMatches();
    });

    el.autoRefreshToggle.addEventListener("click", toggleAutoRefresh);

    el.modalClose.addEventListener("click", closeModal);
    el.matchModal.addEventListener("click", e => {
        if (e.target === el.matchModal) closeModal();
    });

    document.addEventListener("keydown", e => {
        if (e.key === "Escape") closeModal();
    });

    el.hamburger.addEventListener("click", () => {
        const open = el.mainNav.classList.toggle("active");
        el.hamburger.classList.toggle("active", open);
        el.hamburger.setAttribute("aria-expanded", open);
    });

    setInterval(updateLastUpdatedTime, 10000);
}

// ============================================================================
// INIT
// ============================================================================
function init() {
    cacheDom();
    if (el.demoIndicator) el.demoIndicator.style.display = "block";
    initEvents();
    renderMatches();
    startAutoRefresh();
}

document.addEventListener("DOMContentLoaded", init);
