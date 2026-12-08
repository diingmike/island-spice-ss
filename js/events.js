/* Island Spice: JS for the events page events section, copied as-is from js/script.js.
   module 5 runs the countdowns, module 5b hides events that have ended (and shows the "no events" card when none are left), module 6 lets ?christmas-eve links land on the event. */

/* module 5: event countdown (Juba time, UTC+2) */
(() => {
	"use strict";

	const LIVE_WINDOW_HOURS = 8; // after the start time, say "party time" for this long, then "ended"

	// every countdown on the page gets its own timer (the homepage can hold several events)
	const initCountdowns = () => {
		document.querySelectorAll("[data-countdown]").forEach(initCountdown);
	};

	const initCountdown = (box) => {

		const target = new Date(box.dataset.countdown).getTime();
		if (Number.isNaN(target)) return;

		const units = {
			days: box.querySelector('[data-unit="days"]'),
			hours: box.querySelector('[data-unit="hours"]'),
			minutes: box.querySelector('[data-unit="minutes"]'),
			seconds: box.querySelector('[data-unit="seconds"]')
		};
		const message = box.querySelector("[data-countdown-message]");
		let timer = null;

		const pad = (value) => String(value).padStart(2, "0");

		const setText = (element, value) => {
			if (element && element.textContent !== value) element.textContent = value;
		};

		const tick = () => {
			const diff = target - Date.now();

			if (diff <= 0) {
				const isLive = -diff < LIVE_WINDOW_HOURS * 3600 * 1000;
				if (message) message.textContent = isLive ? "It's party time! Come on in." : "This event has ended.";
				box.classList.add("is-over");
				clearInterval(timer);
				return;
			}

			const totalSeconds = Math.floor(diff / 1000);

			setText(units.days, pad(Math.floor(totalSeconds / 86400)));
			setText(units.hours, pad(Math.floor((totalSeconds % 86400) / 3600)));
			setText(units.minutes, pad(Math.floor((totalSeconds % 3600) / 60)));
			setText(units.seconds, pad(totalSeconds % 60));
		};

		box.hidden = false;
		tick();

		if (!box.classList.contains("is-over")) {
			timer = setInterval(tick, 1000);
		}
	};

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", initCountdowns);
	} else {
		initCountdowns();
	}
})();

/* module 5b: upcoming events (homepage "What's On" and the events page).
   Hides events whose data-until has passed. The homepage shows only the soonest one; a list marked data-show="all"
   (events page) shows every one still to come. When none are left, the "no events" card shows instead. */
(() => {
	"use strict";

	const initList = (wrap) => {
		const fallback = wrap.querySelector("[data-fallback]");
		const events = Array.from(wrap.querySelectorAll(".wo-event"));
		const showAll = wrap.dataset.show === "all";

		const pick = () => {
			const now = Date.now();
			const upcoming = events
				.map((el) => ({ el, until: Date.parse(el.dataset.until || "") }))
				.filter((e) => Number.isNaN(e.until) || e.until > now)
				.sort((a, b) => (Number.isNaN(a.until) ? Infinity : a.until) - (Number.isNaN(b.until) ? Infinity : b.until));

			const shown = new Set(showAll ? upcoming.map((e) => e.el) : upcoming.slice(0, 1).map((e) => e.el));
			if (!shown.size && fallback) shown.add(fallback);
			[...events, fallback].forEach((el) => { if (el) el.hidden = !shown.has(el); });

			// check again the moment the next shown event ends, if the page is still open
			const next = upcoming.length ? upcoming[0].until - now : NaN;
			if (Number.isFinite(next) && next < 2 ** 31 - 1) setTimeout(pick, next + 1000);
		};

		pick();
	};

	const initUpcoming = () => {
		document.querySelectorAll(".wo-featured").forEach(initList);
	};

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", initUpcoming);
	} else {
		initUpcoming();
	}
})();

/* module 6: menu page, jump to a catalogue from ?breakfast, ?lunch-and-dinner, ?drinks, ?dessert */
(() => {
	"use strict";

	const initMenuJump = () => {
		const key = window.location.search.replace("?", "").split("&")[0].trim();
		if (!key) return;

		const target = document.getElementById(key);
		if (!target || !(target.classList.contains("catalogue") || target.classList.contains("jump-target"))) return;

		// wait a frame so the layout is ready; css scroll-margin-top keeps the title clear of the header
		requestAnimationFrame(() => target.scrollIntoView());
	};

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", initMenuJump);
	} else {
		initMenuJump();
	}
})();
