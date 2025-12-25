const state = { posts: [], filtered: [] };
const $ = (id) => document.getElementById(id);

function normalize(s) {
  return (s || "").toLowerCase().trim();
}

function slugify(str) {
  return (str || "")
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function getId(p) {
  return p.id || p.slug || slugify(p.title || "post");
}

function topicLabel(topic) {
  if (topic === "java") return "JAVA";
  if (topic === "js") return "JAVASCRIPT";
  return "TOPIC";
}

function formatMonthYear(dateStr) {
  // hỗ trợ "YYYY-MM-DD" hoặc "YYYY-MM"
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length >= 2) return `${parts[1]}/${parts[0]}`;
  return dateStr;
}

function escapeHtml(s) {
  return (s || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderGrid(posts) {
  const grid = $("postGrid");
  if (!grid) return;

  if (!posts.length) {
    grid.innerHTML = `
      <li class="blog-empty">
        <div class="empty-state">
          <div class="empty-dot"></div>
          <h3>Không có bài phù hợp</h3>
          <p>Hãy thử đổi bộ lọc hoặc từ khóa tìm kiếm.</p>
        </div>
      </li>
    `;
    return;
  }

  grid.innerHTML = posts
    .map((p) => {
      const id = getId(p);
      const title = escapeHtml(p.title || "Untitled");
      const excerpt = escapeHtml(p.excerpt || "");
      const metaLeft = [formatMonthYear(p.date), p.read]
        .filter(Boolean)
        .join(" • ");
      const badge = topicLabel(p.topic);

      const tags = Array.isArray(p.tags) ? p.tags : [];
      const tagsHtml = tags
        .slice(0, 4)
        .map((t) => `<span class="post-tag"># ${escapeHtml(t)}</span>`)
        .join("");

      return `
        <li>
          <a class="post-card" href="post.html?id=${encodeURIComponent(
            id
          )}" aria-label="${title}">
            <div class="post-card__top">
              <div class="post-meta">${escapeHtml(metaLeft)}</div>
              <span class="post-badge">${escapeHtml(badge)}</span>
            </div>

            <h3 class="post-card__title">${title}</h3>
            <p class="post-card__excerpt">${excerpt}</p>

            <div class="post-tags">${tagsHtml}</div>
          </a>
        </li>
      `;
    })
    .join("");
}

function applyFilters() {
  const q = normalize($("q")?.value);
  const topic = $("topic")?.value || "all";

  state.filtered = state.posts.filter((p) => {
    const okTopic = topic === "all" || (p.topic || "other") === topic;
    const hay = `${p.title || ""} ${p.excerpt || ""} ${(p.tags || []).join(
      " "
    )}`;
    const okQ = !q || normalize(hay).includes(q);
    return okTopic && okQ;
  });

  renderGrid(state.filtered);
}

async function init() {
  const res = await fetch("data/posts.json");
  const json = await res.json();

  const posts = Array.isArray(json)
    ? json
    : Array.isArray(json.posts)
    ? json.posts
    : [];
  state.posts = posts.map((p) => ({ ...p, id: getId(p) }));
  state.filtered = state.posts.slice();

  $("q")?.addEventListener("input", applyFilters);
  $("topic")?.addEventListener("change", applyFilters);
  $("reset")?.addEventListener("click", () => {
    $("q").value = "";
    $("topic").value = "all";
    applyFilters();
  });

  applyFilters();
}

init().catch((err) => {
  console.error(err);
  const grid = $("postGrid");
  if (grid) {
    grid.innerHTML = `
      <li class="blog-empty">
        <div class="empty-state">
          <div class="empty-dot"></div>
          <h3>Lỗi tải dữ liệu</h3>
          <p>Hãy chạy bằng Live Server để fetch JSON hoạt động.</p>
        </div>
      </li>
    `;
  }
});
