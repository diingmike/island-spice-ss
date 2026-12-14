/*

Theme: Island Spice SS;
Author: Michael Chan;
Date of Creation: Tuesday, December 1, 2026;

*/

/* Home JS */

/* jump to section */

(() =>
{
	"use strict";

	const initMenuJump = () =>
	{
		const key = window.location.search.replace("?", "").split("&")[0].trim();
		if (!key) return;

		const target = document.getElementById(key);
		if (!target || !(target.classList.contains("catalogue") || target.classList.contains("jump-target"))) return;

		// wait a frame so the layout is ready; css scroll-margin-top keeps the title clear of the header
		requestAnimationFrame(() => target.scrollIntoView());
	};

	if (document.readyState === "loading")
	{
		document.addEventListener("DOMContentLoaded", initMenuJump);
	}
	else
	{
		initMenuJump();
	}
})();

/* jump to section end */

/* dish photos - show the logo circle when a photo file is missing */

(() =>
{
	"use strict";

	const markEmpty = (img) => img.parentElement.classList.add("is-empty");

	document.querySelectorAll(".dish-photo img").forEach((img) =>
	{
		// already failed before this script ran
		if (img.complete && img.naturalWidth === 0)
		{
			markEmpty(img);
			return;
		}

		img.addEventListener("error", () => markEmpty(img), { once: true });
	});
})();

/* dish photos end */