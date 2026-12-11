document.addEventListener("DOMContentLoaded", () => {
    const mapFigure = document.querySelector(".about-map-figure");
    if (!mapFigure) return;

    const boardingPass = mapFigure.querySelector("#map-boarding-pass");
    const closeButton = boardingPass.querySelector(".boarding-pass-close");
    const pins = Array.from(mapFigure.querySelectorAll(".about-map-marker"));
    const fields = Object.fromEntries(
        Array.from(boardingPass.querySelectorAll("[data-field]")).map((field) => [field.dataset.field, field])
    );
    let activePin = null;
    const locationsPromise = fetch("locations.json")
        .then((response) => {
            if (!response.ok) throw new Error("Could not load locations.json");
            return response.json();
        })
        .catch((error) => {
            console.error(error);
            return {};
        });

    const positionBoardingPass = () => {
        if (!activePin || boardingPass.hidden) return;

        const figureBounds = mapFigure.getBoundingClientRect();
        const pinBounds = activePin.getBoundingClientRect();
        const passWidth = boardingPass.offsetWidth;
        const passHeight = boardingPass.offsetHeight;
        const padding = 10;
        const pinX = pinBounds.left - figureBounds.left + pinBounds.width / 2;
        const pinY = pinBounds.top - figureBounds.top + pinBounds.height / 2;
        const left = Math.max(padding, Math.min(pinX - passWidth / 2, figureBounds.width - passWidth - padding));
        const belowTop = pinY + 14;
        const aboveTop = pinY - passHeight - 14;
        const top = belowTop + passHeight <= figureBounds.height - padding
            ? belowTop
            : Math.max(padding, aboveTop);

        boardingPass.style.left = `${left}px`;
        boardingPass.style.top = `${top}px`;
    };

    const closeBoardingPass = (restoreFocus = false) => {
        boardingPass.hidden = true;
        pins.forEach((pin) => {
            pin.setAttribute("aria-expanded", "false");
            pin.classList.remove("is-active");
        });
        const previousPin = activePin;
        activePin = null;
        if (restoreFocus && previousPin) previousPin.focus();
    };

    pins.forEach((pin) => {
        pin.addEventListener("click", async () => {
            if (pin === activePin && !boardingPass.hidden) {
                closeBoardingPass();
                return;
            }

            const locations = await locationsPromise;
            const experience = locations[pin.dataset.location];
            if (!experience) return;

            Object.entries(fields).forEach(([field, element]) => {
                const value = experience[field];
                element.textContent = value || (field === "date" || field === "lab" ? "Not specified" : "");
            });

            activePin = pin;
            pins.forEach((item) => {
                const isActive = item === pin;
                item.setAttribute("aria-expanded", String(isActive));
                item.classList.toggle("is-active", isActive);
            });
            boardingPass.hidden = false;
            requestAnimationFrame(() => {
                positionBoardingPass();
                closeButton.focus();
            });
        });
    });

    closeButton.addEventListener("click", () => closeBoardingPass(true));

    document.addEventListener("click", (event) => {
        if (
            !boardingPass.hidden &&
            !boardingPass.contains(event.target) &&
            !event.target.closest(".about-map-marker")
        ) {
            const clickedInteractive = event.target.closest("a, button, input, select, textarea");
            closeBoardingPass(!clickedInteractive);
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !boardingPass.hidden) {
            closeBoardingPass(true);
        }
    });

    window.addEventListener("resize", positionBoardingPass);

    const themeObserver = new MutationObserver(() => requestAnimationFrame(positionBoardingPass));
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
});
