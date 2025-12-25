function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function statusClass(s = "") {
  const v = s.toLowerCase();
  if (v.includes("progress") || v.includes("đang")) return "inprogress";
  return "";
}

async function loadProjects() {
  const wrap = document.getElementById("projectsWrap");
  if (!wrap) return;

  const res = await fetch("data/projects.json");
  if (!res.ok) throw new Error("Không load được data/projects.json");

  const data = await res.json();
  const projects = data.projects || [];

  if (!projects.length) {
    wrap.innerHTML = `<div class="card" style="grid-column: span 12"><div class="pad"><p>Chưa có dự án nào.</p></div></div>`;
    return;
  }

  wrap.innerHTML = projects
    .map((p) => {
      const name = escapeHtml(p.name);
      const desc = escapeHtml(p.desc);
      const tech = Array.isArray(p.tech) ? p.tech : [];
      const status = p.status ? escapeHtml(p.status) : "";
      const github = p.github ? String(p.github) : "";

      return `
        <article class="proj-card card">
          <div class="pad">
            <div class="proj-top">
              <h3 class="proj-name">${name}</h3>
              ${
                status
                  ? `<span class="proj-pill ${statusClass(
                      status
                    )}">${status}</span>`
                  : ``
              }
            </div>

            <p class="proj-desc">${desc}</p>

            <div class="proj-tags">
              ${tech
                .map((t) => `<span class="chip">${escapeHtml(t)}</span>`)
                .join("")}
            </div>

            <div class="proj-actions">
              ${
                github
                  ? `<a class="btn primary" href="${github}" target="_blank" rel="noreferrer">Mở GitHub</a>`
                  : `<span class="small">Chưa gắn link GitHub</span>`
              }
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

loadProjects().catch(console.error);
