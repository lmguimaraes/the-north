(() => {
  "use strict";

  /*
   * BLACK FRIDAY 2027 FULL PASS
   *
   * Settings live in js/black-friday.config.js.
   *
   * The card is visible when:
   *   - startsAt <= now < endsAt (Montreal time, server clock preferred), or
   *   - showManually is true in the config, or
   *   - the page URL contains ?preview=black-friday
   */
  const config = window.TNF_BLACK_FRIDAY || {};

  const START_AT = Date.parse(config.startsAt || "2026-11-27T00:00:00-05:00");
  const END_AT = Date.parse(config.endsAt || "2026-11-30T00:00:00-05:00");
  const CHECKOUT_URL = config.purchaseUrl || "";

  const offer = document.querySelector("[data-black-friday]");

  if (!offer || !Number.isFinite(START_AT) || !Number.isFinite(END_AT)) {
    return;
  }

  const forceShow = config.showManually === true || isPreviewUrl();

  const cta = offer.querySelector("[data-black-friday-cta]");
  const daysEl = offer.querySelector("[data-black-friday-days]");
  const hoursEl = offer.querySelector("[data-black-friday-hours]");
  const minutesEl = offer.querySelector("[data-black-friday-minutes]");
  const secondsEl = offer.querySelector("[data-black-friday-seconds]");

  function isPreviewUrl() {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get("preview") === "black-friday";
    } catch (_) {
      return false;
    }
  }

  if (cta && CHECKOUT_URL) {
    cta.href = CHECKOUT_URL;
    cta.target = "_blank";
    cta.rel = "noopener noreferrer";
  }

  /*
   * Prefer the hosting server's clock so a visitor with a wrong
   * computer clock doesn't see the offer early or late.
   * Falls back to the browser clock if the server time can't be read.
   */
  let clockOffsetMs = 0;

  function nowMs() {
    return Date.now() + clockOffsetMs;
  }

  async function syncClock() {
    if (location.protocol !== "http:" && location.protocol !== "https:") {
      return;
    }

    try {
      const url = new URL(location.href);
      url.hash = "";
      url.searchParams.set("_blackFridayTime", String(Date.now()));

      const response = await fetch(url.toString(), {
        method: "HEAD",
        cache: "no-store",
        credentials: "same-origin"
      });

      const serverDate = response.headers.get("date");
      const serverTime = serverDate ? Date.parse(serverDate) : NaN;

      if (Number.isFinite(serverTime)) {
        clockOffsetMs = serverTime - Date.now();
      }
    } catch (_) {
      // Keep using the browser clock.
    }
  }

  function setTime(element, value) {
    if (element) {
      element.textContent = String(value).padStart(2, "0");
    }
  }

  function render() {
    const now = nowMs();
    const isLive = now >= START_AT && now < END_AT;
    const isVisible = forceShow || isLive;

    offer.hidden = !isVisible;

    if (!isVisible) {
      return;
    }

    // Counts down to Sunday 23:59:59 (also ticks live in preview mode).
    const remainingSeconds = Math.max(0, Math.ceil((END_AT - now) / 1000));

    setTime(daysEl, Math.floor(remainingSeconds / 86400));
    setTime(hoursEl, Math.floor((remainingSeconds % 86400) / 3600));
    setTime(minutesEl, Math.floor((remainingSeconds % 3600) / 60));
    setTime(secondsEl, remainingSeconds % 60);
  }

  render();
  syncClock().finally(render);

  // Four checks per second keeps the show/hide close to the exact boundary.
  window.setInterval(render, 250);

  // Re-sync with the server clock in case the page stays open for hours.
  window.setInterval(() => {
    syncClock().finally(render);
  }, 5 * 60 * 1000);
})();
