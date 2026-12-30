const username = "MasterX185";
const featured = ["Huette-Dangstetten", "RPI-PhoneCam", "MasterX185-apt-repo", "adb-terminal", "VeraOffice", "essential-map"];
const grid = document.querySelector("#project-grid");
const note = document.querySelector("#api-note");
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function card(repo) {
  const updated = repo.updated_at ? new Date(repo.updated_at).toLocaleDateString("de-DE", {year:"numeric",month:"short"}) : "";
  return `<article class="project-card"><div class="project-top"><span class="project-icon">&lt;/&gt;</span><span class="repo-language">${esc(repo.language || "Repository")}</span></div><h3>${esc(repo.name)}</h3><p>${esc(repo.description || "Ein Projekt aus meinem GitHub-Workspace.")}</p><div class="project-foot"><span>★ ${Number(repo.stargazers_count || 0)}</span><span>⑂ ${Number(repo.forks_count || 0)}</span><span>${esc(updated)}</span><a class="project-link" href="${esc(repo.html_url)}" target="_blank" rel="noreferrer">ÖFFNEN ↗</a></div></article>`;
}
async function loadProjects() {
  try {
    const response = await fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, {headers:{Accept:"application/vnd.github+json"}});
    if (!response.ok) throw new Error(`GitHub API ${response.status}`);
    const repos = (await response.json()).filter(r => !r.private && !r.fork);
    const map = new Map(repos.map(r => [r.name, r]));
    const ordered = [...featured.map(n => map.get(n)).filter(Boolean), ...repos.filter(r => !featured.includes(r.name))].slice(0, 9);
    grid.innerHTML = ordered.length ? ordered.map(card).join("") : '<div class="loading">Keine öffentlichen Projekte gefunden.</div>';
    note.textContent = `${repos.length} öffentliche, eigene Repositories · live von GitHub geladen`;
  } catch {
    grid.innerHTML = '<div class="loading">Projektliste gerade nicht verfügbar. <a href="https://github.com/MasterX185?tab=repositories" target="_blank" rel="noreferrer">Repositories auf GitHub ansehen ↗</a></div>';
    note.textContent = "Die Projektliste nutzt die öffentliche GitHub-API.";
  }
}
document.querySelector("#year").textContent = new Date().getFullYear();
loadProjects();
