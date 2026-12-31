const username = "MasterX185";
const featuredRepositories = [
  "VeraOffice",
  "Huette-Dangstetten",
  "MasterX185.github.io",
  "MapsEssentialsIsland",
  "adb-terminal",
  "MasterX185-apt-repo",
];
const fallbackProjects = [
  { name: "VeraOffice", language: "CSS", homepage: "https://veraoffice.vercel.app/", html_url: "https://github.com/MasterX185/VeraOffice", stargazers_count: 1 },
  { name: "Huette-Dangstetten", language: "JavaScript", homepage: "https://huette-dangstetten.vercel.app", html_url: "https://github.com/MasterX185/Huette-Dangstetten" },
  { name: "MasterX185.github.io", language: "HTML", homepage: "https://masterx185githubio.vercel.app", html_url: "https://github.com/MasterX185/MasterX185.github.io" },
  { name: "MapsEssentialsIsland", language: "Kotlin", html_url: "https://github.com/MasterX185/MapsEssentialsIsland" },
  { name: "adb-terminal", language: "Python", html_url: "https://github.com/MasterX185/adb-terminal" },
  { name: "MasterX185-apt-repo", homepage: "https://masterx185.github.io/MasterX185-apt-repo/", html_url: "https://github.com/MasterX185/MasterX185-apt-repo" },
];
const fallbackSites = [
  { name: "VeraOffice", url: "https://veraoffice.vercel.app/" },
  { name: "Hütte Dangstetten", url: "https://huette-dangstetten.vercel.app" },
  { name: "APT Repository", url: "https://masterx185.github.io/MasterX185-apt-repo/" },
];
const unavailableWebsiteHosts = new Set(["masterx185githubio.vercel.app"]);
const projectGrid = document.querySelector("#project-grid");
const sitesGrid = document.querySelector("#sites-grid");
const apiNote = document.querySelector("#api-note");
const searchInput = document.querySelector("#project-search");
const filterButtons = [...document.querySelectorAll(".filter-button")];
let repositories = [];
let activeFilter = "all";

function safeWebUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return ["http:", "https:"].includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

function repositoryHomepage(repository) {
  if (repository.fork) return null;
  const homepage = safeWebUrl(repository.homepage);
  return homepage && !unavailableWebsiteHosts.has(homepage.hostname) ? homepage : null;
}

function createExternalLink(label, url, className, ariaLabel) {
  const link = document.createElement("a");
  link.className = className;
  link.href = url.href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = label;
  if (ariaLabel) link.setAttribute("aria-label", ariaLabel);
  return link;
}

function createSiteCard(site, index) {
  const url = safeWebUrl(site.url || site.homepage);
  if (!url) return null;

  const card = createExternalLink("", url, "site-card", `Visit the ${site.name} website`);
  const number = document.createElement("span");
  number.className = "site-index";
  number.textContent = String(index + 1).padStart(2, "0");

  const copy = document.createElement("span");
  copy.className = "site-card-copy";
  const name = document.createElement("strong");
  name.textContent = site.name;
  const hostname = document.createElement("small");
  hostname.textContent = url.hostname.replace(/^www\./, "");
  copy.append(name, hostname);

  const arrow = document.createElement("span");
  arrow.className = "site-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  card.append(number, copy, arrow);
  return card;
}

function renderSites(items, isFallback = false) {
  const sites = isFallback
    ? fallbackSites
    : [
        ...items.filter((repository) => repositoryHomepage(repository)).map((repository) => ({
          name: repository.name === "MasterX185.github.io" ? "Portfolio (Vercel)" : repository.name,
          url: repository.homepage,
        })),
      ];
  const uniqueSites = [...new Map(sites.map((site) => {
    const url = safeWebUrl(site.url);
    return url ? [url.href.replace(/\/$/, ""), { ...site, url: url.href }] : [site.name, null];
  }).filter(([, site]) => site)).values()];

  sitesGrid.replaceChildren(...uniqueSites.map(createSiteCard).filter(Boolean));
  sitesGrid.setAttribute("aria-busy", "false");
  document.querySelector("#sites-note").textContent = isFallback
    ? "Selected live links · GitHub is currently unavailable"
    : `${uniqueSites.length} website links · from public GitHub repositories`;
}

function createProjectCard(repository, index) {
  const card = document.createElement("article");
  card.className = "project-card";

  const top = document.createElement("div");
  top.className = "project-card-top";
  const language = document.createElement("span");
  language.className = "project-language";
  language.textContent = repository.language || (repository.fork ? "Fork" : "Repository");
  const number = document.createElement("span");
  number.className = "project-number";
  number.textContent = String(index + 1).padStart(2, "0");
  top.append(language, number);

  const name = document.createElement("h3");
  name.textContent = repository.name;
  const description = document.createElement("p");
  description.className = "project-description";
  description.textContent = repository.description?.trim()
    || (repository.language ? `A public ${repository.language} project.` : "A public GitHub repository.");

  const tags = document.createElement("div");
  tags.className = "project-tags";
  const homepage = repositoryHomepage(repository);
  if (homepage) {
    const websiteTag = document.createElement("span");
    websiteTag.className = "project-tag project-tag-site";
    websiteTag.textContent = "Live website";
    tags.append(websiteTag);
  }
  if (repository.fork) {
    const forkTag = document.createElement("span");
    forkTag.className = "project-tag";
    forkTag.textContent = "Fork";
    tags.append(forkTag);
  }

  const bottom = document.createElement("div");
  bottom.className = "project-card-bottom";
  const meta = document.createElement("span");
  meta.className = "project-meta";
  const stars = Number(repository.stargazers_count) || 0;
  meta.textContent = stars ? `★ ${stars}` : (repository.fork ? "Community fork" : "Public");
  const actions = document.createElement("div");
  actions.className = "project-actions";
  if (homepage) actions.append(createExternalLink("Visit site ↗", homepage, "project-site-link", `Visit the ${repository.name} website`));
  const repoUrl = safeWebUrl(repository.html_url);
  if (repoUrl) actions.append(createExternalLink("GitHub ↗", repoUrl, "project-repo-link", `Open ${repository.name} on GitHub`));
  bottom.append(meta, actions);
  card.append(top, name, description, tags, bottom);
  return card;
}

function updateProjectCounts() {
  const websiteCount = repositories.filter((repository) => repositoryHomepage(repository)).length;
  document.querySelector("#count-all").textContent = repositories.length;
  document.querySelector("#count-websites").textContent = websiteCount;
  document.querySelector("#count-code").textContent = repositories.length - websiteCount;
}

function filterProjects() {
  const query = searchInput.value.trim().toLocaleLowerCase("en");
  const filtered = repositories.filter((repository) => {
    const hasWebsite = Boolean(repositoryHomepage(repository));
    const matchesFilter = activeFilter === "all" || (activeFilter === "websites" ? hasWebsite : !hasWebsite);
    const searchText = [repository.name, repository.description, repository.language, repository.homepage]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase("en");
    return matchesFilter && searchText.includes(query);
  });

  if (filtered.length) {
    projectGrid.replaceChildren(...filtered.map(createProjectCard));
  } else {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No matching projects. Try a different search term or filter.";
    projectGrid.replaceChildren(empty);
  }
  projectGrid.setAttribute("aria-busy", "false");
  apiNote.textContent = query || activeFilter !== "all"
    ? `Showing ${filtered.length} of ${repositories.length} repositories`
    : `${repositories.length} public repositories · live from GitHub`;
}

function renderProjects(items) {
  const featured = new Map(featuredRepositories.map((name, index) => [name, index]));
  repositories = items
    .filter((repository) => repository?.name && safeWebUrl(repository.html_url))
    .sort((left, right) => {
      const leftOrder = featured.get(left.name) ?? Number.MAX_SAFE_INTEGER;
      const rightOrder = featured.get(right.name) ?? Number.MAX_SAFE_INTEGER;
      if (leftOrder !== rightOrder) return leftOrder - rightOrder;
      return new Date(right.updated_at || 0) - new Date(left.updated_at || 0);
    });

  updateProjectCounts();
  filterProjects();
}

async function fetchGitHubJson(url) {
  const response = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
  if (!response.ok) throw new Error(`GitHub API ${response.status}`);
  return response.json();
}

async function loadProfile() {
  try {
    const profile = await fetchGitHubJson(`https://api.github.com/users/${username}`);
    document.querySelector("#stat-repos").textContent = profile.public_repos ?? "—";
    document.querySelector("#stat-followers").textContent = profile.followers ?? "—";
    if (profile.name) document.querySelector("#profile-name").textContent = profile.name;
    if (profile.bio) document.querySelector("#profile-summary").textContent = profile.bio;
    if (profile.avatar_url) {
      const avatarUrl = safeWebUrl(profile.avatar_url);
      if (avatarUrl) document.querySelector("#profile-avatar").src = avatarUrl.href;
    }
    if (profile.created_at) document.querySelector("#stat-created").textContent = new Date(profile.created_at).getFullYear();
  } catch {
    // Keep the profile details in the HTML visible if GitHub is unavailable.
  }
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });
    filterProjects();
  });
});
searchInput.addEventListener("input", filterProjects);

const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const submitButton = contactForm.querySelector("[type=submit]");
contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  submitButton.disabled = true;
  formStatus.textContent = "Sending your message…";
  formStatus.classList.remove("is-error");

  try {
    const response = await fetch(contactForm.action, {
      method: "POST",
      body: new FormData(contactForm),
      headers: { Accept: "application/json" },
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || String(result?.success).toLowerCase() !== "true") {
      const reason = typeof result?.message === "string" ? result.message.trim().slice(0, 240) : "";
      throw new Error(reason || "The contact service could not accept your message.");
    }
    contactForm.reset();
    formStatus.textContent = "Thanks for reaching out — your message has been sent.";
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Please check your connection and try again.";
    formStatus.textContent = `Sorry, your message could not be sent: ${reason}`;
    formStatus.classList.add("is-error");
  } finally {
    submitButton.disabled = false;
  }
});

document.querySelector("#year").textContent = new Date().getFullYear();
loadProfile();
fetchGitHubJson(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`)
  .then((items) => {
    if (!Array.isArray(items)) throw new Error("Ungültige GitHub-Antwort.");
    renderProjects(items);
    renderSites(items);
  })
  .catch(() => {
    renderProjects(fallbackProjects);
    renderSites(fallbackProjects, true);
    apiNote.textContent = "GitHub is unavailable · showing selected repositories as an offline fallback";
  });
