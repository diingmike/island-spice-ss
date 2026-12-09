/* module 5c: homepage "What's On". Picks the next event in Juba time (UTC+2), fills the big card and runs its countdown.
   Weekly nights repeat on their day; a special event (data-start) takes over its date; the card moves on once an event starts. */
(() => {
	"use strict";

	const section = document.querySelector(".eo");
	if (!section) return;

	const card = section.querySelector("[data-eo-next]");
	if (!card) return;

	const JUBA = 2 * 3600 * 1000; // Juba is UTC+2 all year
	const DAY = 86400 * 1000;
	const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
	const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
	const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
	const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

	const $ = (sel, root = card) => root.querySelector(sel);
	const text = (root, sel) => {
		const el = root.querySelector(sel);
		return el ? el.textContent.trim() : "";
	};

	// a date written in Juba time: "2026-12-09" for that moment
	const jubaDateKey = (ms) => new Date(ms + JUBA).toISOString().slice(0, 10);

	// "4 pm", "6:30 pm"
	const timeLabel = (ms) => {
		const d = new Date(ms + JUBA);
		const h = d.getUTCHours();
		const m = d.getUTCMinutes();
		const h12 = h % 12 || 12;
		return h12 + (m ? ":" + String(m).padStart(2, "0") : "") + (h < 12 ? " am" : " pm");
	};

	// read every event (weekly cards and hidden special events)
	const events = Array.from(section.querySelectorAll("[data-eo-event]")).map((el) => {
		const img = el.querySelector("[data-eo-img]");
		const [hh, mm] = (el.dataset.time || "16:00").split(":").map(Number);
		return {
			el,
			weekly: !el.dataset.start,
			day: DAYS.indexOf((el.dataset.day || "").toLowerCase()),
			minutes: hh * 60 + (mm || 0),
			start: Date.parse(el.dataset.start || ""),
			name: text(el, "[data-eo-name]"),
			dj: text(el, "[data-eo-dj]"),
			poster: img ? img.getAttribute("src") : "",
			alt: img ? img.getAttribute("alt") : "",
			link: el.dataset.link || (el.querySelector("a") ? el.querySelector("a").getAttribute("href") : "events.html")
		};
	});

	// next start time of a weekly night after "now", skipping dates a special event has taken
	const nextWeekly = (ev, now, takenDates) => {
		if (ev.day < 0) return NaN;
		const jubaNow = new Date(now + JUBA);
		const todayMidnight = Date.UTC(jubaNow.getUTCFullYear(), jubaNow.getUTCMonth(), jubaNow.getUTCDate()) - JUBA;
		const ahead = (ev.day - jubaNow.getUTCDay() + 7) % 7;
		let start = todayMidnight + ahead * DAY + ev.minutes * 60000;
		if (start <= now) start += 7 * DAY;
		for (let i = 0; i < 52 && takenDates.has(jubaDateKey(start)); i++) start += 7 * DAY;
		return start;
	};

	const pickNext = (now) => {
		const specials = events.filter((e) => !e.weekly && e.start > now);
		const taken = new Set(events.filter((e) => !e.weekly && !Number.isNaN(e.start)).map((e) => jubaDateKey(e.start)));

		const options = [
			...specials.map((e) => ({ ev: e, start: e.start })),
			...events.filter((e) => e.weekly).map((e) => ({ ev: e, start: nextWeekly(e, now, taken) }))
		].filter((o) => Number.isFinite(o.start));

		options.sort((a, b) => a.start - b.start);
		return options[0] || null;
	};

	// poster: show the "poster coming soon" panel if the image is missing
	const watchPoster = (img) => {
		const frame = img.parentElement;
		const fail = () => frame.classList.add("is-missing");
		frame.classList.remove("is-missing");
		img.addEventListener("error", fail, { once: true });
		if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) fail();
	};
	section.querySelectorAll(".eo-week-poster img").forEach(watchPoster);

	const posterImg = $("[data-eo-poster]");
	const countdown = $("[data-eo-countdown]");
	const units = {};
	countdown.querySelectorAll("[data-eo-unit]").forEach((el) => { units[el.dataset.eoUnit] = el; });

	let target = 0;
	let current = null;
	let filledDay = "";

	const fill = (next, now) => {
		const { ev, start } = next;
		const d = new Date(start + JUBA);
		const todayKey = jubaDateKey(now);
		const startKey = jubaDateKey(start);
		const tomorrowKey = jubaDateKey(now + DAY);

		let tag = ev.weekly ? "Next up" : "Special event";
		if (startKey === todayKey) tag = "Tonight";
		else if (startKey === tomorrowKey) tag = "Tomorrow";
		if (!ev.weekly && tag !== "Special event") tag = "Special event, " + tag.toLowerCase();

		$("[data-eo-tag]").textContent = tag;
		$("[data-eo-name]").textContent = ev.name;
		$("[data-eo-dj]").textContent = ev.dj;
		$("[data-eo-date-day]").textContent = d.getUTCDate();
		$("[data-eo-date-month]").textContent = MONTHS[d.getUTCMonth()];
		$("[data-eo-when]").textContent = DAY_NAMES[d.getUTCDay()] + ", " + d.getUTCDate() + " " + MONTH_NAMES[d.getUTCMonth()];
		$("[data-eo-time]").textContent = "From " + timeLabel(start) + ", Juba time";
		$("[data-eo-missing-name]").textContent = ev.name;
		$("[data-eo-link]").setAttribute("href", ev.link);
		countdown.setAttribute("aria-label", "Time until " + ev.name + " starts");

		if (posterImg.getAttribute("src") !== ev.poster) {
			posterImg.setAttribute("src", ev.poster);
			posterImg.setAttribute("alt", ev.alt);
		}
		watchPoster(posterImg);

		card.classList.toggle("is-special", !ev.weekly);
		section.querySelectorAll(".eo-week").forEach((li) => li.classList.toggle("is-next", li === ev.el));

		target = start;
		current = next;
		filledDay = todayKey;
	};

	const pad = (n) => String(n).padStart(2, "0");

	const tick = () => {
		const now = Date.now();
		if (now >= target) {
			// the event has started (or first run): move on to the next one
			const next = pickNext(now);
			if (!next) { countdown.hidden = true; return; }
			fill(next, now);
		} else if (jubaDateKey(now) !== filledDay) {
			fill(current, now); // after midnight "Tomorrow" becomes "Tonight"
		}
		const s = Math.max(0, Math.floor((target - now) / 1000));
		units.days.textContent = pad(Math.floor(s / 86400));
		units.hours.textContent = pad(Math.floor((s % 86400) / 3600));
		units.minutes.textContent = pad(Math.floor((s % 3600) / 60));
		units.seconds.textContent = pad(s % 60);
		countdown.hidden = false;
	};

	tick();
	setInterval(tick, 1000);

	// phones pause timers in the background: check straight away when the page comes back
	document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });
})();
