/* Island Spice: JS for the about page music & events section. Add this to the end of js/script.js. */

/* module 8: about page, yearly events. Labels each date Upcoming, Today or Past, using today's date in Juba (UTC+2) */
(() => {
	"use strict";

	const initYearlyEvents = () => {
		const rows = document.querySelectorAll(".music-dates [data-date]");
		if (!rows.length) return;

		// today's month and day in Juba, as a number like 1208 for 8 December
		const juba = new Date(Date.now() + 2 * 3600 * 1000);
		const today = (juba.getUTCMonth() + 1) * 100 + juba.getUTCDate();

		rows.forEach((row) => {
			const [month, day] = row.dataset.date.split("-").map(Number);
			if (!month || !day) return;

			const date = month * 100 + day;
			const state = date === today ? "today" : date > today ? "upcoming" : "past";
			const label = row.querySelector(".md-status");

			row.classList.toggle("is-past", state === "past");
			if (!label) return;

			label.textContent = state === "today" ? "Today" : state === "upcoming" ? "Upcoming" : "Past";
			label.className = "md-status is-" + state;
			label.hidden = false;
		});
	};

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", initYearlyEvents);
	} else {
		initYearlyEvents();
	}
})();
