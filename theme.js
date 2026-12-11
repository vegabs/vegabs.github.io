const savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {
    document.documentElement.classList.add("dark-mode");
}

document.addEventListener("DOMContentLoaded", () => {
    const themeButton = document.querySelector(".theme-toggle");
    if (themeButton) {
        const updateThemeButton = () => {
            const isDark = document.documentElement.classList.contains("dark-mode");
            themeButton.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
            themeButton.setAttribute("aria-pressed", String(isDark));
        };

        themeButton.addEventListener("click", () => {
            const isDark = document.documentElement.classList.toggle("dark-mode");
            localStorage.setItem("theme", isDark ? "dark" : "light");
            updateThemeButton();
        });

        updateThemeButton();
    }

    const contactButton = document.querySelector("#contact-button");
    const contactLabel = document.querySelector("#contact-label-text");
    if (contactButton && contactLabel) {
        const email = "gabriela@latinxinai.org";
        let resetLabelTimer;

        const showLabel = (message, accessibleMessage) => {
            contactLabel.textContent = message;
            contactButton.setAttribute("aria-label", accessibleMessage);
            window.clearTimeout(resetLabelTimer);
            resetLabelTimer = window.setTimeout(() => {
                contactLabel.textContent = "CONTACT ME";
                contactButton.setAttribute("aria-label", "Copy Gabriela's email address");
            }, 2500);
        };

        contactButton.addEventListener("click", async () => {
            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(email);
                } else {
                    const textArea = document.createElement("textarea");
                    textArea.value = email;
                    textArea.setAttribute("readonly", "");
                    textArea.style.position = "fixed";
                    textArea.style.opacity = "0";
                    document.body.appendChild(textArea);
                    textArea.select();
                    const copied = document.execCommand("copy");
                    textArea.remove();
                    if (!copied) {
                        throw new Error("Clipboard copy was unsuccessful");
                    }
                }

                showLabel("EMAIL COPIED", "Email copied to clipboard");
            } catch {
                showLabel("COPY FAILED", "Could not copy email address");
            }
        });
    }
});
