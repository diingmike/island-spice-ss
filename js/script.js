/*

Theme: Island Spice SS;
Author: Michael Chan;
Date of Creation: Tuesday, December 1, 2026;

*/

/* Island Spice: JS for the header stripe, header & mobile menu, hero tagline and hero poster.
   Copied as-is from js/script.js (modules 1, 2, 3 and 3b). */

/* module 1: header stripe */
(() => {
	"use strict";

	const ROTATE_MS = 5000;

	const initHeaderStripe = () => {
		const headerStripe = document.getElementById("header-stripe");
		if (!headerStripe) return;

		// hide on scroll, header slides up into its place
		const handleStripeScroll = () => {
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
		rotator.querySelectorAll(".stripe-msg").forEach((msg) => {
			const until = Date.parse(msg.dataset.until || "");
			if (!Number.isNaN(until) && until <= now) msg.remove();
		});

		const messages = Array.from(rotator.querySelectorAll(".stripe-msg"));
		if (!messages.length) {
			headerStripe.hidden = true;
			return;
		}

		let current = Math.max(0, messages.findIndex((m) => m.classList.contains("is-active")));
		messages.forEach((m, i) => {
			m.classList.toggle("is-active", i === current);
			m.setAttribute("aria-hidden", i === current ? "false" : "true");
			m.querySelectorAll("a").forEach((a) => (a.tabIndex = i === current ? 0 : -1));
		});

		if (messages.length < 2) return;

		const show = (next) => {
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

		const start = () => {
			if (timer || userPaused || hoverPaused) return;
			timer = setInterval(() => show((current + 1) % messages.length), ROTATE_MS);
		};

		const stop = () => {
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
		if (pauseBtn) {
			pauseBtn.hidden = false;
			const icon = pauseBtn.querySelector("i");

			pauseBtn.addEventListener("click", () => {
				userPaused = !userPaused;
				pauseBtn.setAttribute("aria-pressed", String(userPaused));
				pauseBtn.setAttribute("aria-label", userPaused ? "Play announcements" : "Pause announcements");
				icon.classList.toggle("fa-pause", !userPaused);
				icon.classList.toggle("fa-play", userPaused);
				userPaused ? stop() : start();
			});
		}

		// don't rotate in a background tab
		document.addEventListener("visibilitychange", () => {
			document.hidden ? stop() : start();
		});

		start();
	};

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", initHeaderStripe);
	} else {
		initHeaderStripe();
	}
})();

/* module 2: site header & mobile menu */
(() => {
	"use strict";

	const initSiteHeader = () => {
		const siteHeader = document.getElementById("site-header");
		const menuCheck = document.getElementById("check");
		const menuBtn = document.querySelector(".checkbtn");
		const menuIcon = document.getElementById("checkbtn-icon");
		const mainNav = document.getElementById("main-nav");

		if (!siteHeader) return;

		// Toggle solid background on scroll
		const handleHeaderScroll = () => {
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
		const syncMenuState = () => {
			const isOpen = menuCheck.checked;
			menuIcon.classList.toggle("fa-bars", !isOpen);
			menuIcon.classList.toggle("fa-times", isOpen);
			menuBtn.setAttribute("aria-expanded", String(isOpen));
			menuBtn.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
			document.body.style.overflow = isOpen ? "hidden" : "";
		};

		const setMenu = (open, { returnFocus = false } = {}) => {
			menuCheck.checked = open;
			syncMenuState();

			if (open) {
				// move focus into the menu once it starts sliding in
				setTimeout(() => {
					const first = mainNav.querySelector("a");
					if (first) first.focus({ preventScroll: true });
				}, 60);
			} else if (returnFocus) {
				menuBtn.focus();
			}
		};

		syncMenuState();
		menuCheck.addEventListener("change", syncMenuState);

		// Enter or Space on the hamburger opens / closes the menu
		menuBtn.addEventListener("keydown", (e) => {
			if (e.key === "Enter" || e.key === " ") {
				e.preventDefault();
				setMenu(!menuCheck.checked);
			}
		});

		document.addEventListener("keydown", (e) => {
			if (!menuCheck.checked) return;

			// Escape closes the menu
			if (e.key === "Escape") {
				setMenu(false, { returnFocus: true });
				return;
			}

			// keep Tab inside the open menu (hamburger + menu links)
			if (e.key === "Tab" && isMobile()) {
				const items = [menuBtn, ...mainNav.querySelectorAll("a")];
				const first = items[0];
				const last = items[items.length - 1];

				if (e.shiftKey && document.activeElement === first) {
					e.preventDefault();
					last.focus();
				} else if (!e.shiftKey && document.activeElement === last) {
					e.preventDefault();
					first.focus();
				}
			}
		});

		// Close mobile drawer when a link is clicked or viewport widens
		mainNav.querySelectorAll("a").forEach((link) => {
			link.addEventListener("click", () => setMenu(false));
		});

		window.addEventListener("resize", () => {
			if (!isMobile() && menuCheck.checked) setMenu(false);
		});
	};

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", initSiteHeader);
	} else {
		initSiteHeader();
	}
})();

/* module 3: hero tagline rotator */
(() => {
	"use strict";

	const SHOW_TIME = 3000;  // how long each phrase stays on screen (ms)
	const FADE_TIME = 600;   // must match the rotatorOut duration in the css (ms)
	const FIRST_EXTRA = 800; // extra time for the first phrase while the hero fades in (ms)
	const LOOP = true;       // false = play through once, then stay hidden

	const initHeroRotator = () => {
		const items = document.querySelectorAll(".hero-rotator .rotator-item");
		if (items.length < 2) return;

		const show = (index) => {
			items[index].classList.remove("is-leaving");
			items[index].classList.add("is-active");
			setTimeout(() => hide(index), SHOW_TIME);
		};

		const hide = (index) => {
			items[index].classList.remove("is-active");
			items[index].classList.add("is-leaving");

			const next = index + 1;

			if (next < items.length) {
				setTimeout(() => show(next), FADE_TIME);
			} else if (LOOP) {
				setTimeout(() => show(0), FADE_TIME);
			}
		};

		// first phrase is already visible from the html
		setTimeout(() => hide(0), SHOW_TIME + FIRST_EXTRA);
	};

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", initHeroRotator);
	} else {
		initHeroRotator();
	}	
})();

/* module 3b: hero poster (shows the soonest event that hasn't ended, else the fallback) */
(() => {
	"use strict";

	const initHeroPoster = () => {
		const wrap = document.querySelector(".hero-poster");
		if (!wrap) return;

		const fallback = wrap.querySelector(".poster[data-fallback]");
		const events = Array.from(wrap.querySelectorAll(".poster:not([data-fallback])"));

		const pick = () => {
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

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", initHeroPoster);
	} else {
		initHeroPoster();
	}
})();

/* module 4: scroll reveal */
(() => {
	"use strict";

	const initReveal = () => {
		const items = document.querySelectorAll(".reveal");
		if (!items.length) return;

		// no observer support or reduced motion: just show everything
		if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			items.forEach((item) => item.classList.add("is-visible"));
			return;
		}

		const observer = new IntersectionObserver((entries, obs) => {
			entries.forEach((entry) => {
				if (!entry.isIntersecting) return;
				entry.target.classList.add("is-visible");
				obs.unobserve(entry.target);
			});
		}, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

		items.forEach((item) => observer.observe(item));
	};

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", initReveal);
	} else {
		initReveal();
	}
})();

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

/* module 5b: homepage "What's On" (shows the soonest event that hasn't ended, else the "no events" card) */
(() => {
	"use strict";

	const initWhatsOn = () => {
		const wrap = document.querySelector(".wo-featured");
		if (!wrap) return;

		const fallback = wrap.querySelector("[data-fallback]");
		const events = Array.from(wrap.querySelectorAll(".wo-event"));

		const pick = () => {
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

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", initWhatsOn);
	} else {
		initWhatsOn();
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

/* module 7: go up button (shows after scrolling, ring shows how far down the page you are) */
(() => {
	"use strict";

	const SHOW_AFTER = 600; // px scrolled before the button appears

	const initToTop = () => {
		const btn = document.querySelector(".to-top");
		if (!btn) return;

		btn.hidden = false;
		let ticking = false;

		const update = () => {
			const max = document.documentElement.scrollHeight - window.innerHeight;
			const y = window.scrollY;
			btn.classList.toggle("is-shown", y > SHOW_AFTER);
			btn.style.setProperty("--progress", max > 0 ? Math.min(1, y / max).toFixed(3) : 0);
			ticking = false;
		};

		window.addEventListener("scroll", () => {
			if (!ticking) {
				ticking = true;
				requestAnimationFrame(update);
			}
		}, { passive: true });

		btn.addEventListener("click", () => {
			const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
			// send keyboard focus back to the top of the page
			const skip = document.getElementById("site-header");
			if (skip) {
				skip.setAttribute("tabindex", "-1");
				skip.focus({ preventScroll: true });
			}
		});

		update();
	};

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", initToTop);
	} else {
		initToTop();
	}
})();
