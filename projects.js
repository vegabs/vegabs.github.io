document.addEventListener("DOMContentLoaded", async () => {
    const projectList = document.querySelector("#project-list");
    if (!projectList) return;

    try {
        const response = await fetch("publications.json");
        if (!response.ok) throw new Error("Project data could not be loaded");

        const projects = await response.json();
        projects.forEach((project, index) => {
            const card = document.createElement("article");
            card.className = "showcase-project";
            card.setAttribute("aria-labelledby", `project-title-${index}`);

            const image = document.createElement("img");
            image.className = "showcase-image";
            image.src = project.image;
            image.alt = `Project image for ${project.title}`;
            image.loading = index === 0 ? "eager" : "lazy";
            image.decoding = "async";

            const scrim = document.createElement("div");
            scrim.className = "showcase-scrim";
            scrim.setAttribute("aria-hidden", "true");

            const caption = document.createElement("div");
            caption.className = "showcase-caption";

            const details = document.createElement("div");
            details.className = "showcase-details";

            const title = document.createElement("h2");
            title.className = "showcase-title";
            title.id = `project-title-${index}`;
            title.textContent = project.title;
            details.appendChild(title);

            if (project.description) {
                const description = document.createElement("p");
                description.className = "showcase-description";
                description.textContent = project.description;
                details.appendChild(description);
            }

            const venue = project["venue published"] || project.venue_published;
            if (venue) {
                const meta = document.createElement("p");
                meta.className = "showcase-meta";
                meta.textContent = venue;
                details.appendChild(meta);
            }

            const href = project.url && project.url !== "#" ? project.url : "";
            if (href) {
                const link = document.createElement("a");
                link.className = "showcase-link";
                link.href = href;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.setAttribute("aria-label", `Read ${project.title}`);
                link.innerHTML = '<span aria-hidden="true">↗</span>';
                caption.append(details, link);
            } else {
                caption.appendChild(details);
            }

            card.append(image, scrim, caption);
            projectList.appendChild(card);
        });
    } catch (error) {
        const message = document.createElement("p");
        message.className = "project-message";
        message.textContent = "Projects are temporarily unavailable.";
        projectList.appendChild(message);
        console.error(error);
    }
});
