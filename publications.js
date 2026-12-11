document.addEventListener("DOMContentLoaded", () => {
    const renderList = (containerId, jsonFile, showImage = false) => {
        const container = document.getElementById(containerId);
        if (!container) {
            return;
        }

        return fetch(jsonFile)
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`Failed to load ${jsonFile}`);
                }
                return response.json();
            })
            .then((items) => {
                items.forEach((item) => {
                    const article = document.createElement("article");
                    article.className = showImage ? "publication project-card" : "publication";

                    const renderWithBoldName = (text) => {
                        const escaped = document.createElement("div");
                        escaped.textContent = text || "";
                        return escaped.innerHTML.replace(/Gabriela Vega/g, "<strong>Gabriela Vega</strong>");
                    };

                    if (showImage) {
                        article.dataset.projectUrl = item.url || "";
                        article.dataset.projectTitle = item.title || "Project";
                        article.dataset.projectDescription = item.description || "";

                        const img = document.createElement("img");
                        img.src = item.image || "";
                        img.alt = item.title ? `Image for ${item.title}` : "Project image";
                        img.className = "pub-image";
                        article.appendChild(img);
                    } else {
                        const title = document.createElement("div");
                        title.className = "pub-title";
                        title.innerHTML = renderWithBoldName(item.title);
                        const content = document.createElement("div");
                        content.className = "pub-content";
                        content.appendChild(title);

                        if (item.description) {
                            const description = document.createElement("p");
                            description.className = "project-description";
                            description.textContent = item.description;
                            content.appendChild(description);
                        }

                        const venueText = item["venue published"] || item.venue_published || "";
                        if (item.url) {
                            const link = document.createElement("a");
                            link.className = "publication-link";
                            link.href = item.url;
                            link.target = "_blank";
                            link.rel = "noreferrer noopener";
                            link.innerHTML = `${renderWithBoldName(venueText)} <span aria-hidden="true">↗</span>`;
                            content.appendChild(link);
                        }

                        article.appendChild(content);
                    }

                    container.appendChild(article);
                });
            })
            .catch((error) => {
                container.innerHTML = "<p>Failed to load items.</p>";
                console.error(error);
            });
    };

    const projectGallery = document.querySelector(".project-gallery");
    const projectRequest = renderList("publications-list", "publications.json", true);
    const otherProjectsRequest = renderList("other-projects-list", "others.json", false);

    if (projectGallery) {
        Promise.all([projectRequest, otherProjectsRequest]).then(() => {
            const track = projectGallery.querySelector(".project-track");
            const cards = Array.from(track.querySelectorAll(".project-card"));
            const previousButton = document.querySelector(".gallery-nav-previous");
            const nextButton = document.querySelector(".gallery-nav-next");
            const projectUrl = document.querySelector(".project-url");
            const projectTitle = document.querySelector("#active-project-title");
            const projectDescription = document.querySelector("#active-project-description");
            const projectPaper = document.querySelector(".project-paper");
            const galleryControls = document.querySelector(".gallery-controls");
            let currentIndex = 0;

            if (!cards.length) {
                previousButton.hidden = true;
                nextButton.hidden = true;
                projectUrl.hidden = true;
                projectPaper.hidden = true;
                galleryControls.hidden = true;
                return;
            }

            const wrapIndex = (index) => (index + cards.length) % cards.length;
            const updateGalleryControls = () => {
                previousButton.hidden = cards.length < 2;
                nextButton.hidden = cards.length < 2;
                cards.forEach((card, cardIndex) => {
                    card.setAttribute("aria-hidden", String(cardIndex !== currentIndex));
                });

                const activeCard = cards[currentIndex];
                const href = activeCard.dataset.projectUrl;
                const hasProjectUrl = Boolean(href && href !== "#");
                projectTitle.textContent = activeCard.dataset.projectTitle;
                projectDescription.textContent = activeCard.dataset.projectDescription;
                projectUrl.hidden = !hasProjectUrl;
                galleryControls.classList.toggle("has-project-url", hasProjectUrl);
                if (hasProjectUrl) {
                    projectUrl.href = href;
                    projectUrl.setAttribute("aria-label", `Visit ${activeCard.dataset.projectTitle}`);
                }
            };

            const showProject = (index) => {
                currentIndex = wrapIndex(index);

                cards.forEach((card, cardIndex) => {
                    card.classList.toggle("is-current", cardIndex === currentIndex);
                });
                updateGalleryControls();
            };

            previousButton.addEventListener("click", () => showProject(currentIndex - 1));
            nextButton.addEventListener("click", () => showProject(currentIndex + 1));
            showProject(currentIndex);
        });
    }
});
