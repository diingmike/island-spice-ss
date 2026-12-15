/*

Theme: Island Spice SS;
Author: Michael Chan;
Date of Creation: Tuesday, December 1, 2026;

*/

/* Home JS */

/* 1. header stripe */

(() => 
{
	"use strict";

	const ROTATE_MS = 5000;

	const initHeaderStripe = () => 
	{
		const headerStripe = document.getElementById("header-stripe");
		if (!headerStripe) return;

		// hide on scroll, header slides up into its place
		const handleStripeScroll = () => 
		{
			const isScrolled = window.scrollY > 50;
			headerStripe.classList.toggle("stripe-hidden", isScrolled);
			document.body.classList.toggle("stripe-is-hidden", isScrolled);
		};

		handleStripeScroll();
		window.addEventListener("scroll", handleStripeScroll, { passive: true });

		// rotating announcements
		const rotator = headerStripe.querySelector(".stripe-rotator");
		const pauseBtn = headerStripe.querySelector(".stripe-pause");
		if (!rotator) return;

		// drop messages whose data-until date has passed
		const now = Date.now();
		rotator.querySelectorAll(".stripe-msg").forEach((msg) => 
		{
			const until = Date.parse(msg.dataset.until || "");
			if (!Number.isNaN(until) && until <= now) msg.remove();
		});

		const messages = Array.from(rotator.querySelectorAll(".stripe-msg"));
		if (!messages.length) 
		{
			headerStripe.hidden = true;
			return;
		}

		let current = Math.max(0, messages.findIndex((m) => m.classList.contains("is-active")));
		messages.forEach((m, i) => 
		{
			m.classList.toggle("is-active", i === current);
			m.setAttribute("aria-hidden", i === current ? "false" : "true");
			m.querySelectorAll("a").forEach((a) => (a.tabIndex = i === current ? 0 : -1));
		});

		if (messages.length < 2) return;

		const show = (next) => 
		{
			const prev = messages[current];
			const incoming = messages[next];

			prev.classList.remove("is-active");
			prev.classList.add("is-leaving");
			prev.setAttribute("aria-hidden", "true");
			prev.querySelectorAll("a").forEach((a) => (a.tabIndex = -1));

			incoming.classList.remove("is-leaving");
			incoming.classList.add("is-active");
			incoming.setAttribute("aria-hidden", "false");
			incoming.querySelectorAll("a").forEach((a) => (a.tabIndex = 0));

			setTimeout(() => prev.classList.remove("is-leaving"), 500);
			current = next;
		};

		let timer = null;
		let userPaused = false;
		let hoverPaused = false;

		const start = () => 
		{
			if (timer || userPaused || hoverPaused) return;
			timer = setInterval(() => show((current + 1) % messages.length), ROTATE_MS);
		};

		const stop = () => 
		{
			clearInterval(timer);
			timer = null;
		};

		// pause while the pointer or keyboard focus is on the stripe
		headerStripe.addEventListener("mouseenter", () => { hoverPaused = true; stop(); });
		headerStripe.addEventListener("mouseleave", () => { hoverPaused = false; start(); });
		headerStripe.addEventListener("focusin", () => { hoverPaused = true; stop(); });
		headerStripe.addEventListener("focusout", (e) => {
			if (!headerStripe.contains(e.relatedTarget)) { hoverPaused = false; start(); }
		});

		// pause / play button (moving content must be stoppable)
		if (pauseBtn) 
		{
			pauseBtn.hidden = false;
			const icon = pauseBtn.querySelector("i");

			pauseBtn.addEventListener("click", () => 
			{
				userPaused = !userPaused;
				pauseBtn.setAttribute("aria-pressed", String(userPaused));
				pauseBtn.setAttribute("aria-label", userPaused ? "Play announcements" : "Pause announcements");
				icon.classList.toggle("fa-pause", !userPaused);
				icon.classList.toggle("fa-play", userPaused);
				userPaused ? stop() : start();
			});
		}

		// don't rotate in a background tab
		document.addEventListener("visibilitychange", () => 
		{
			document.hidden ? stop() : start();
		});

		start();
	};

	if (document.readyState === "loading") 
	{
		document.addEventListener("DOMContentLoaded", initHeaderStripe);
	} 
	else 
	{
		initHeaderStripe();
	}
})();

/* header stripe end */

/* 2. site header and mobile menu */
(() => 
{
	"use strict";

	const initSiteHeader = () => 
	{
		const siteHeader = document.getElementById("site-header");
		const menuCheck = document.getElementById("check");
		const menuBtn = document.querySelector(".checkbtn");
		const menuIcon = document.getElementById("checkbtn-icon");
		const mainNav = document.getElementById("main-nav");

		if (!siteHeader) return;

		// Toggle solid background on scroll
		const handleHeaderScroll = () => 
		{
			siteHeader.classList.toggle("header-scrolled", window.scrollY > 50);
		};

		handleHeaderScroll();
		window.addEventListener("scroll", handleHeaderScroll, { passive: true });

		if (!menuCheck || !menuIcon || !menuBtn || !mainNav) return;

		// the hamburger is a <label>, so give it button behaviour for keyboards and screen readers
		menuBtn.setAttribute("role", "button");
		menuBtn.setAttribute("tabindex", "0");
		menuBtn.setAttribute("aria-controls", "main-nav");

		const isMobile = () => window.matchMedia("(max-width: 768px)").matches;

		// Sync hamburger icon, labels & body scroll lock
		const syncMenuState = () => 
		{
			const isOpen = menuCheck.checked;
			menuIcon.classList.toggle("fa-bars", !isOpen);
			menuIcon.classList.toggle("fa-times", isOpen);
			menuBtn.setAttribute("aria-expanded", String(isOpen));
			menuBtn.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
			document.body.style.overflow = isOpen ? "hidden" : "";
		};

		const setMenu = (open, { returnFocus = false } = {}) => 
		{
			menuCheck.checked = open;
			syncMenuState();

			if (open) 
			{
				// move focus into the menu once it starts sliding in
				setTimeout(() => 
				{
					const first = mainNav.querySelector("a");
					if (first) first.focus({ preventScroll: true });
				}, 60);
			} 
			else if (returnFocus) 
			{
				menuBtn.focus();
			}
		};

		syncMenuState();
		menuCheck.addEventListener("change", syncMenuState);

		// Enter or Space on the hamburger opens / closes the menu
		menuBtn.addEventListener("keydown", (e) => 
		{
			if (e.key === "Enter" || e.key === " ") 
			{
				e.preventDefault();
				setMenu(!menuCheck.checked);
			}
		});

		document.addEventListener("keydown", (e) => 
		{
			if (!menuCheck.checked) return;

			// Escape closes the menu
			if (e.key === "Escape") 
			{
				setMenu(false, { returnFocus: true });
				return;
			}

			// keep Tab inside the open menu (hamburger + menu links)
			if (e.key === "Tab" && isMobile()) 
			{
				const items = [menuBtn, ...mainNav.querySelectorAll("a")];
				const first = items[0];
				const last = items[items.length - 1];

				if (e.shiftKey && document.activeElement === first) 
				{
					e.preventDefault();
					last.focus();
				} 
				else if (!e.shiftKey && document.activeElement === last) 
				{
					e.preventDefault();
					first.focus();
				}
			}
		});

		// Close mobile drawer when a link is clicked or viewport widens
		mainNav.querySelectorAll("a").forEach((link) => 
		{
			link.addEventListener("click", () => setMenu(false));
		});

		window.addEventListener("resize", () => 
		{
			if (!isMobile() && menuCheck.checked) setMenu(false);
		});
	};

	if (document.readyState === "loading") 
	{
		document.addEventListener("DOMContentLoaded", initSiteHeader);
	} 
	else 
	{
		initSiteHeader();
	}
})();

/* site header and mobile menu end */

/* 3. hero tagline rotator */
(() => 
{
	"use strict";

	const SHOW_TIME = 3000;  // how long each phrase stays on screen (ms)
	const FADE_TIME = 600;   // must match the rotatorOut duration in the css (ms)
	const FIRST_EXTRA = 800; // extra time for the first phrase while the hero fades in (ms)
	const LOOP = true;       // false = play through once, then stay hidden

	const initHeroRotator = () => 
	{
		const items = document.querySelectorAll(".hero-rotator .rotator-item");
		if (items.length < 2) return;

		const show = (index) => 
		{
			items[index].classList.remove("is-leaving");
			items[index].classList.add("is-active");
			setTimeout(() => hide(index), SHOW_TIME);
		};

		const hide = (index) => 
		{
			items[index].classList.remove("is-active");
			items[index].classList.add("is-leaving");

			const next = index + 1;

			if (next < items.length) 
			{
				setTimeout(() => show(next), FADE_TIME);
			} 
			else if (LOOP) 
			{
				setTimeout(() => show(0), FADE_TIME);
			}
		};

		// first phrase is already visible from the html
		setTimeout(() => hide(0), SHOW_TIME + FIRST_EXTRA);
	};

	if (document.readyState === "loading") 
	{
		document.addEventListener("DOMContentLoaded", initHeroRotator);
	} 
	else 
	{
		initHeroRotator();
	}	
})();

/* hero tagline rotator end */

/* 4. hero poster (shows the soonest event that hasn't ended, else the fallback) */
(() => 
{
	"use strict";

	const initHeroPoster = () => 
	{
		const wrap = document.querySelector(".hero-poster");
		if (!wrap) return;

		const fallback = wrap.querySelector(".poster[data-fallback]");
		const events = Array.from(wrap.querySelectorAll(".poster:not([data-fallback])"));

		const pick = () => 
		{
			const now = Date.now();
			const upcoming = events
				.map((el) => ({ el, until: Date.parse(el.dataset.until || "") }))
				.filter((e) => Number.isNaN(e.until) || e.until > now)
				.sort((a, b) => (Number.isNaN(a.until) ? Infinity : a.until) - (Number.isNaN(b.until) ? Infinity : b.until));

			const chosen = upcoming.length ? upcoming[0].el : fallback;
			[...events, fallback].forEach((el) => { if (el) el.hidden = el !== chosen; });

			// swap again the moment the shown event ends, if the page is still open
			const next = upcoming.length ? upcoming[0].until - now : NaN;
			if (Number.isFinite(next) && next < 2 ** 31 - 1) setTimeout(pick, next + 1000);
		};

		pick();
	};

	if (document.readyState === "loading") 
	{
		document.addEventListener("DOMContentLoaded", initHeroPoster);
	} 
	else 
	{
		initHeroPoster();
	}
})();

/* hero poster end */

/* 5. scroll reveal */
(() => 
{
	"use strict";

	const initReveal = () => 
	{
		const items = document.querySelectorAll(".reveal");
		if (!items.length) return;

		// no observer support or reduced motion: just show everything
		if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) 
		{
			items.forEach((item) => item.classList.add("is-visible"));
			return;
		}

		const observer = new IntersectionObserver((entries, obs) => 
		{
			entries.forEach((entry) => 
			{
				if (!entry.isIntersecting) return;
				entry.target.classList.add("is-visible");
				obs.unobserve(entry.target);
			});
		}, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

		items.forEach((item) => observer.observe(item));
	};

	if (document.readyState === "loading") 
	{
		document.addEventListener("DOMContentLoaded", initReveal);
	} 
	else 
	{
		initReveal();
	}
})();

/* scroll reveal end */

/* 6. homepage "What's On". Picks the next event in Juba time (UTC+2), fills the big card and runs its countdown.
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

	// DJ line: a <br/> in the html becomes ", " in the big card (it only takes plain text)
	const djText = (root) => {
		const el = root.querySelector("[data-eo-dj]");
		if (!el) return "";
		return Array.from(el.childNodes)
			.map((n) => (n.nodeName === "BR" ? ", " : n.textContent))
			.join("")
			.replace(/\s+/g, " ")
			.replace(/\s+,/g, ",")
			.trim();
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
			dj: djText(el),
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

/* what's on end */

/* 7. footer year */
(() => {
	"use strict";

	const setYear = () => {
		const year = String(new Date().getFullYear());
		document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = year; });
	};

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", setYear);
	} else {
		setYear();
	}
})();

/* footer year end */

/* 8. go up button (shows after scrolling, ring shows how far down the page you are) */
(() => 
{
	"use strict";

	const SHOW_AFTER = 600; // px scrolled before the button appears

	const initToTop = () => 
	{
		const btn = document.querySelector(".to-top");
		if (!btn) return;

		btn.hidden = false;
		let ticking = false;

		const update = () => 
		{
			const max = document.documentElement.scrollHeight - window.innerHeight;
			const y = window.scrollY;
			btn.classList.toggle("is-shown", y > SHOW_AFTER);
			btn.style.setProperty("--progress", max > 0 ? Math.min(1, y / max).toFixed(3) : 0);
			ticking = false;
		};

		window.addEventListener("scroll", () => 
		{
			if (!ticking) 
			{
				ticking = true;
				requestAnimationFrame(update);
			}
		}, { passive: true });

		btn.addEventListener("click", () => 
		{
			const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
			// send keyboard focus back to the top of the page
			const skip = document.getElementById("site-header");
			if (skip) 
			{
				skip.setAttribute("tabindex", "-1");
				skip.focus({ preventScroll: true });
			}
		});

		update();
	};

	if (document.readyState === "loading") 
	{
		document.addEventListener("DOMContentLoaded", initToTop);
	} 
	else 
	{
		initToTop();
	}
})();

/* go up button end */

/* rate your visit */

(() => {
	"use strict";

	const MAX_COMMENT = 500;
	const DONE_KEY = "island-spice-rated"; // remembers on this device that a rating was sent

	const init = () => {
		const box = document.querySelector("[data-rv]");
		if (!box) return;

		const steps = box.querySelectorAll("[data-rv-step]");
		const form = box.querySelector("form[data-rv-step='rate']");
		const stars = Array.from(box.querySelectorAll(".rv-star"));
		const inputs = Array.from(box.querySelectorAll(".rv-star-input"));
		const word = box.querySelector("[data-rv-word]");
		const comment = box.querySelector("[data-rv-comment]");
		const count = box.querySelector("[data-rv-count]");
		const error = box.querySelector("[data-rv-error]");
		const google = box.querySelector("[data-rv-google]");

		/* show one step, hide the rest, move focus to it */
		const show = (name, focus = true) => {
			steps.forEach((step) => { step.hidden = step.dataset.rvStep !== name; });
			const current = box.querySelector(`[data-rv-step='${name}']`);
			if (!focus || !current) return;
			const target = name === "rate" ? (inputs.find((i) => i.checked) || inputs[0]) : current;
			if (target) target.focus({ preventScroll: true });
		};

		box.querySelectorAll("[data-rv-go]").forEach((btn) => {
			btn.addEventListener("click", () => show(btn.dataset.rvGo));
		});

		/* stars: fill up to the hovered or picked star */
		const picked = () => {
			const on = inputs.find((i) => i.checked);
			return on ? Number(on.value) : 0;
		};

		const paint = (value) => {
			stars.forEach((star, i) => star.classList.toggle("is-on", i < value));
			const label = value ? stars[value - 1].dataset.word : "Tap a star";
			word.textContent = label;
			word.classList.toggle("is-set", value > 0);
		};

		stars.forEach((star, i) => {
			star.addEventListener("mouseenter", () => paint(i + 1));
		});
		box.querySelector("[data-rv-stars]").addEventListener("mouseleave", () => paint(picked()));
		inputs.forEach((input) => {
			input.addEventListener("change", () => {
				paint(picked());
				error.hidden = true;
			});
		});

		/* comment counter */
		const updateCount = () => {
			count.textContent = `${comment.value.length} / ${MAX_COMMENT}`;
		};
		comment.addEventListener("input", updateCount);
		updateCount();

		const thank = (value) => {
			if (google) google.hidden = !(value >= 4 && (google.getAttribute("href") !== "#" || form.hasAttribute("data-rv-demo")));
			show("thanks");
		};

		/* send */
		form.addEventListener("submit", async (e) => {
			e.preventDefault();
			const value = picked();

			if (!value) {
				error.textContent = "Please pick from 1 to 5 stars.";
				error.hidden = false;
				inputs[0].focus();
				return;
			}

			const button = form.querySelector("button[type='submit']");
			button.disabled = true;

			try {
				/* design placeholder: until rate.php exists, skip the request */
				if (!form.hasAttribute("data-rv-demo")) {
					const res = await fetch(form.action, {
						method: "POST",
						body: new FormData(form),
						headers: { "Accept": "application/json" }
					});
					if (!res.ok) throw new Error(String(res.status));
				}

				if (!form.hasAttribute("data-rv-demo")) {
					try { localStorage.setItem(DONE_KEY, String(Date.now())); } catch (err) { /* private mode */ }
				}
				thank(value);
			} catch (err) {
				error.textContent = "Sorry, that didn't go through. Please try again in a moment.";
				error.hidden = false;
			} finally {
				button.disabled = false;
			}
		});

		/* already rated on this device in the last day: go straight to thank you */
		try {
			const at = Number(localStorage.getItem(DONE_KEY));
			if (at && Date.now() - at < 24 * 60 * 60 * 1000) {
				show("thanks", false);
			}
		} catch (err) { /* private mode */ }
	};

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", init);
	} else {
		init();
	}
})();

/* rate your visit end */

/* legal pages: highlight the part you are reading in the contents list (terms and privacy pages) */
/* the page works without this: the contents links still jump to each part */
(() =>
{
	"use strict";

	const initLegalToc = () =>
	{
		const links = [...document.querySelectorAll(".legal-toc a[href^='#']")];
		if (!links.length || !("IntersectionObserver" in window)) return;

		const byId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
		const parts = [...byId.keys()].map((id) => document.getElementById(id)).filter(Boolean);

		const setCurrent = (id) =>
		{
			links.forEach((a) =>
			{
				const on = a === byId.get(id);
				a.classList.toggle("is-current", on);
				if (on) a.setAttribute("aria-current", "true");
				else a.removeAttribute("aria-current");
			});
		};

		// a part counts as "current" once its top passes the upper third of the screen
		const observer = new IntersectionObserver((entries) =>
		{
			entries.forEach((entry) =>
			{
				if (entry.isIntersecting) setCurrent(entry.target.id);
			});
		}, { rootMargin: "-20% 0px -70% 0px" });

		parts.forEach((part) => observer.observe(part));
	};

	if (document.readyState === "loading")
	{
		document.addEventListener("DOMContentLoaded", initLegalToc);
	}
	else
	{
		initLegalToc();
	}
})();

/* legal pages end */