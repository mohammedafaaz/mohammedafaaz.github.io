(() => {
    "use strict";

    const API_BASE = "https://afaaz-analytics.onrender.com/api/analytics";
    const SESSION_URL = `${API_BASE}/session`;
    const PAGEVIEW_URL = `${API_BASE}/pageview`;

    const CONSENT_KEY = "afaaz_analytics_consent";
    const SESSION_KEY = "afaaz_analytics_session";

    let trackingStopped = false;

    function getStorage(key) {
        try {
            return localStorage.getItem(key);
        } catch (error) {
            return null;
        }
    }

    function setStorage(key, value) {
        try {
            localStorage.setItem(key, value);
            return true;
        } catch (error) {
            return false;
        }
    }

    function removeStorage(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            return false;
        }
    }

    function generateSessionId() {
        if (!crypto.randomUUID) {
            throw new Error("Secure UUID generation is unavailable.");
        }
        return crypto.randomUUID();
    }

    function isValidSessionId(sessionId) {
        return typeof sessionId === "string" &&
            /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sessionId);
    }

    async function recordPageView(sessionId) {
        if (trackingStopped) return;

        try {
            const response = await fetch(PAGEVIEW_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    session_id: sessionId,
                    path: window.location.pathname || "/",
                    referrer: document.referrer || null
                })
            });

            if (!response.ok) {
                console.error("Page view could not be recorded.");
            }
        } catch (error) {
            console.error("Analytics server is unavailable.");
        }
    }

    async function startTracking() {
        if (trackingStopped) return;

        let sessionId = getStorage(SESSION_KEY);

        if (!sessionId) {
            try {
                sessionId = generateSessionId();
            } catch (error) {
                console.error(error.message);
                return;
            }

            if (!setStorage(SESSION_KEY, sessionId)) {
                console.error("Browser storage is unavailable. Tracking was not started.");
                return;
            }
        }

        if (!isValidSessionId(sessionId)) {
            console.error("Invalid stored session ID.");
            removeStorage(SESSION_KEY);
            return;
        }

        try {
            const response = await fetch(SESSION_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    consent: true,
                    session_id: sessionId
                })
            });

            if (!response.ok) {
                console.error("Analytics session could not be recorded.");
                return;
            }

            await recordPageView(sessionId);
        } catch (error) {
            console.error("Analytics server is unavailable.");
        }
    }

    async function revokeConsent() {
        trackingStopped = true;

        const sessionId = getStorage(SESSION_KEY);
        setStorage(CONSENT_KEY, "revoked");

        if (!sessionId) {
            removeStorage(SESSION_KEY);
            return {
                success: true,
                message: "Local consent revoked. No session existed."
            };
        }

        if (!isValidSessionId(sessionId)) {
            return {
                success: false,
                message: "Invalid session ID. Manual cleanup may be required."
            };
        }

        try {
            const response = await fetch(SESSION_URL, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    session_id: sessionId
                })
            });

            if (!response.ok) {
                return {
                    success: false,
                    message: "Server could not confirm session deletion. Session ID retained."
                };
            }

            removeStorage(SESSION_KEY);

            return {
                success: true,
                message: "Consent revoked and session deletion confirmed."
            };
        } catch (error) {
            return {
                success: false,
                message: "Server unavailable. Session ID retained for retry."
            };
        }
    }

    function createConsentBanner() {
        if (document.getElementById("afaaz-consent-banner")) return;

        const banner = document.createElement("div");
        banner.id = "afaaz-consent-banner";

        banner.innerHTML = `
            <div style="
                position:fixed;
                bottom:20px;
                left:20px;
                right:20px;
                max-width:650px;
                margin:auto;
                padding:20px;
                background:#171717;
                color:white;
                border:1px solid #444;
                border-radius:12px;
                z-index:99999;
                font-family:Arial,sans-serif;
                box-shadow:0 8px 30px rgba(0,0,0,.35);
            ">
                <strong style="font-size:16px;">
                    Help improve this portfolio
                </strong>
                <p style="font-size:13px;line-height:1.6;">
                    You can allow anonymous analytics to help understand
                    how visitors use this website. We store a random
                    browser session identifier only after you accept.
                    No analytics tracking starts unless you accept.
                </p>
                <div style="display:flex;gap:10px;flex-wrap:wrap;">
                    <button id="afaaz-accept"
                        style="padding:10px 18px;cursor:pointer;">
                        Accept
                    </button>
                    <button id="afaaz-decline"
                        style="padding:10px 18px;cursor:pointer;">
                        Decline
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(banner);

        document.getElementById("afaaz-accept").onclick = async () => {
            if (!setStorage(CONSENT_KEY, "accepted")) {
                console.error("Cannot save consent. Tracking was not started.");
                return;
            }

            trackingStopped = false;
            banner.remove();

            await startTracking();
        };

        document.getElementById("afaaz-decline").onclick = () => {
            trackingStopped = true;
            setStorage(CONSENT_KEY, "declined");
            removeStorage(SESSION_KEY);
            banner.remove();
        };
    }

    function initialize() {
        const savedConsent = getStorage(CONSENT_KEY);

        if (savedConsent === "accepted") {
            startTracking();
        } else if (savedConsent !== "declined" && savedConsent !== "revoked") {
            createConsentBanner();
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize);
    } else {
        initialize();
    }

    window.AfaazAnalytics = {
        revokeConsent
    };
})();

