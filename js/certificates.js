async function loadCertificates() {
  const res = await fetch("data/certificates.json");
  const data = await res.json();

  const certificates = Array.isArray(data) ? data : data.certificates || [];
  const wrap = document.getElementById("certWrap");

  // Lightbox elements
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxClose = document.getElementById("lightboxClose");

  if (!wrap) {
    console.error("Không tìm thấy #certWrap trong certificates.html");
    return;
  }

  if (!certificates.length) {
    wrap.innerHTML = `<p class="small">Chưa có chứng chỉ trong file JSON.</p>`;
    return;
  }

  certificates.sort((a, b) =>
    String(b.date || "").localeCompare(String(a.date || ""))
  );

  wrap.innerHTML = certificates
    .map(
      (c) => `
      <article class="cert-card">
        <a class="cert-thumb" href="${c.image}" data-lightbox>
          <img src="${c.image}" alt="${c.title}" loading="lazy" />
          <span class="cert-zoom">🔍</span>
        </a>

        <div class="cert-body">
          <h3 class="cert-name">${c.title}</h3>
          <p class="cert-issuer">${c.org || ""}</p>

          <div class="cert-meta">
            <span class="cert-pill">${c.date || ""}</span>
            <div class="cert-actions">
              <a class="cert-link" href="${
                c.image
              }" target="_blank" rel="noreferrer">Xem</a>
            </div>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  // ===== Lightbox logic =====
  function openLightbox(src, alt) {
    lightboxImg.src = src;
    lightboxImg.alt = alt || "Chứng chỉ";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    lightboxImg.src = "";
    document.body.style.overflow = "";
  }

  // Bind click on thumbnails
  wrap.querySelectorAll("[data-lightbox]").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const img = a.querySelector("img");
      openLightbox(a.getAttribute("href"), img?.alt);
    });
  });

  lightboxClose?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });
}

loadCertificates().catch(console.error);
