const $ = (id) => document.getElementById(id);

function topicLabel(topic) {
  if (topic === "java") return "Java";
  if (topic === "js") return "JavaScript";
  return "Khác";
}

function show(el, yes) {
  if (!el) return;
  el.hidden = !yes;
}

function getPostIdFromUrl() {
  const params = new URLSearchParams(location.search);
  return params.get("id");
}

async function loadPosts() {
  const res = await fetch("data/posts.json", { cache: "no-store" });
  const json = await res.json();
  return Array.isArray(json)
    ? json
    : Array.isArray(json.posts)
    ? json.posts
    : [];
}

/**
 * 1) Ép SVG hiển thị (fix trường hợp bị CSS global làm ẩn svg)
 * 2) Tránh trùng id trong <defs> giữa nhiều svg (prefix id theo post)
 */
function fixInlineSvgs(containerEl, postId) {
  if (!containerEl) return;

  const svgs = Array.from(containerEl.querySelectorAll("svg"));
  if (!svgs.length) return;

  const prefixBase = (postId || "post").replace(/[^a-zA-Z0-9_-]/g, "_");

  svgs.forEach((svg, idx) => {
    // --- FORCE SHOW (chống css ẩn svg) ---
    svg.removeAttribute("hidden");
    svg.style.setProperty("display", "block", "important");
    svg.style.setProperty("width", "100%", "important");
    svg.style.setProperty("height", "auto", "important");
    svg.style.setProperty("visibility", "visible", "important");
    svg.style.setProperty("opacity", "1", "important");
    svg.style.setProperty("max-width", "100%", "important");

    // Preserve aspect ratio để không méo
    if (!svg.getAttribute("preserveAspectRatio")) {
      svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    }

    // Fix trường hợp có rule css làm mất màu fill
    // (ép rect/paths hiển thị đúng nếu bị "fill:none")
    const shapes = svg.querySelectorAll(
      "rect, path, circle, ellipse, polygon, polyline, text"
    );
    shapes.forEach((node) => {
      node.style.setProperty("visibility", "visible", "important");
      node.style.setProperty("opacity", "1", "important");
    });

    // --- TRÁNH TRÙNG ID TRONG DEFS ---
    const defs = svg.querySelector("defs");
    if (!defs) return;

    const idNodes = Array.from(defs.querySelectorAll("[id]"));
    if (!idNodes.length) return;

    const map = new Map();
    idNodes.forEach((node) => {
      const oldId = node.id;
      const newId = `${prefixBase}_${oldId}_${idx}`;
      map.set(oldId, newId);
      node.id = newId;
    });

    // Update url(#id) refs
    const attrsToCheck = [
      "fill",
      "stroke",
      "filter",
      "marker-start",
      "marker-end",
      "marker-mid",
      "clip-path",
      "mask",
    ];

    const allNodes = Array.from(svg.querySelectorAll("*"));
    allNodes.forEach((node) => {
      attrsToCheck.forEach((attr) => {
        const val = node.getAttribute(attr);
        if (!val) return;
        let next = val;
        map.forEach((newId, oldId) => {
          next = next.replaceAll(`url(#${oldId})`, `url(#${newId})`);
        });
        if (next !== val) node.setAttribute(attr, next);
      });

      // Inline style url(#...)
      const style = node.getAttribute("style");
      if (style && style.includes("url(#")) {
        let nextStyle = style;
        map.forEach((newId, oldId) => {
          nextStyle = nextStyle.replaceAll(`url(#${oldId})`, `url(#${newId})`);
        });
        if (nextStyle !== style) node.setAttribute("style", nextStyle);
      }
    });
  });
}

function renderPost(post) {
  $("postTitle").textContent = post.title || "Untitled";
  $("postExcerpt").textContent = post.excerpt || "";

  const meta = [
    post.date ? `📅 ${post.date}` : "",
    post.read ? `⏱️ ${post.read}` : "",
    post.topic ? `🏷️ ${topicLabel(post.topic)}` : "",
  ]
    .filter(Boolean)
    .join("  •  ");
  $("postMeta").textContent = meta;

  const contentEl = $("postContent");
  contentEl.innerHTML = post.content || "<p>(Bài viết chưa có nội dung.)</p>";

  // FIX SVG after insert HTML
  fixInlineSvgs(contentEl, post.id);

  const tags = Array.isArray(post.tags) ? post.tags : [];
  $("postTags").innerHTML = tags.length
    ? tags.map((t) => `<span class="proj-pill">#${t}</span>`).join("")
    : "";

  document.title = `${post.title || "Bài viết"} | Minh Blog`;

  const copyBtn = $("copyLink");
  if (copyBtn) {
    copyBtn.onclick = async () => {
      const url = window.location.href;
      try {
        await navigator.clipboard.writeText(url);
        copyBtn.textContent = "Đã copy!";
        setTimeout(() => (copyBtn.textContent = "Copy link"), 1200);
      } catch {
        prompt("Copy link bài viết:", url);
      }
    };
  }
}

async function init() {
  const loading = $("loadingState");
  const error = $("errorState");
  const postWrap = $("postWrap");

  try {
    const id = getPostIdFromUrl();
    const posts = await loadPosts();
    const post = posts.find((p) => (p.id || "") === id);

    show(loading, false);

    if (!id || !post) {
      show(error, true);
      show(postWrap, false);
      return;
    }

    show(error, false);
    show(postWrap, true);
    renderPost(post);
  } catch (e) {
    console.error(e);
    show(loading, false);
    show(error, true);
    show(postWrap, false);
  }
}

init();
