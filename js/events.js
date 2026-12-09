/* module 5d: events page. Special nights count down and drop off once they start (the "no special nights" card shows when none are left);
   each weekly night shows its next date, skipping a date a special night has taken, and the soonest one is marked "Next up". Juba time (UTC+2) */
(() => {
	"use strict";

	const page = document.querySelector(".evp");
	if (!page) return;

	const JUBA = 2 * 3600 * 1000;
	const DAY = 86400 * 1000;
	const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
	const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
	const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

	const jubaDateKey = (ms) => new Date(ms + JUBA).toISOString().slice(0, 10);
	const pad = (n) => String(n).padStart(2, "0");

	const specials = Array.from(page.querySelectorAll(".evp-special[data-start]")).map((el) => ({
		el,
		start: Date.parse(el.dataset.start),
		box: el.querySelector("[data-evp-countdown]")
	})).filter((s) => !Number.isNaN(s.start));

	const empty = page.querySelector("[data-evp-empty]");
	const taken = new Set(specials.map((s) => jubaDateKey(s.start)));

	const weekly = Array.from(page.querySelectorAll(".evp-week[data-day]")).map((el) => {
		const [hh, mm] = (el.dataset.time || "16:00").split(":").map(Number);
		return {
			el,
			day: DAYS.indexOf(el.dataset.day.toLowerCase()),
			minutes: hh * 60 + (mm || 0),
			out: el.querySelector("[data-evp-next]")
		};
	}).filter((w) => w.day >= 0);

	// next start of a weekly night after "now"; "skipped" is true when this week's date belongs to a special night
	const nextWeekly = (w, now) => {
		const jubaNow = new Date(now + JUBA);
		const midnight = Date.UTC(jubaNow.getUTCFullYear(), jubaNow.getUTCMonth(), jubaNow.getUTCDate()) - JUBA;
		let start = midnight + ((w.day - jubaNow.getUTCDay() + 7) % 7) * DAY + w.minutes * 60000;
		if (start <= now) start += 7 * DAY;
		let skipped = false;
		for (let i = 0; i < 52 && taken.has(jubaDateKey(start)); i++) { start += 7 * DAY; skipped = true; }
		return { start, skipped };
	};

	const dayLabel = (ms, now) => {
		const key = jubaDateKey(ms);
		if (key === jubaDateKey(now)) return "Tonight";
		if (key === jubaDateKey(now + DAY)) return "Tomorrow";
		const d = new Date(ms + JUBA);
		return DAY_NAMES[d.getUTCDay()] + " " + d.getUTCDate() + " " + MONTH_NAMES[d.getUTCMonth()];
	};

	// "4 pm", "6:30 pm"
	const timeLabel = (ms) => {
		const d = new Date(ms + JUBA);
		const h = d.getUTCHours();
		const m = d.getUTCMinutes();
		return (h % 12 || 12) + (m ? ":" + pad(m) : "") + (h < 12 ? " am" : " pm");
	};

	const setText = (el, value) => { if (el && el.textContent !== value) el.textContent = value; };

	const tick = () => {
		const now = Date.now();

		// special nights
		let shown = 0;
		specials.forEach((s) => {
			const left = s.start - now;
			s.el.hidden = left <= 0;
			if (left <= 0 || !s.box) return;
			shown++;
			const sec = Math.floor(left / 1000);
			setText(s.box.querySelector('[data-evp-unit="days"]'), pad(Math.floor(sec / 86400)));
			setText(s.box.querySelector('[data-evp-unit="hours"]'), pad(Math.floor((sec % 86400) / 3600)));
			setText(s.box.querySelector('[data-evp-unit="minutes"]'), pad(Math.floor((sec % 3600) / 60)));
			setText(s.box.querySelector('[data-evp-unit="seconds"]'), pad(sec % 60));
			s.box.hidden = false;
		});
		if (empty) empty.hidden = shown > 0;

		// weekly nights
		let soonest = null;
		weekly.forEach((w) => {
			const { start, skipped } = nextWeekly(w, now);
			const label = dayLabel(start, now);
			const soon = label === "Tonight" || label === "Tomorrow";
			setText(w.out, skipped ? "Off this week for a special night. Back " + label : soon ? label + " from " + timeLabel(start) : "Next: " + label);
			if (!soonest || start < soonest.start) soonest = { w, start };
		});
		weekly.forEach((w) => w.el.classList.toggle("is-next", soonest && soonest.w === w));
	};

	// "poster coming soon" panel when a poster image is missing
	page.querySelectorAll(".evp-poster img").forEach((img) => {
		const fail = () => img.parentElement.classList.add("is-missing");
		img.addEventListener("error", fail, { once: true });
		if (img.complete && img.naturalWidth === 0) fail();
	});

	tick();
	setInterval(tick, 1000);
	document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });
})();
