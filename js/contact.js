function isEmail(s) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s || "");
}

document.getElementById("contactForm")?.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();
  const status = document.getElementById("status");

  if (!name || !email || !message) {
    status.textContent = "Vui lòng điền đầy đủ thông tin.";
    return;
  }
  if (!isEmail(email)) {
    status.textContent = "Email không hợp lệ.";
    return;
  }

  status.textContent =
    "Đã ghi nhận! (Demo: cần backend/Google Form để gửi thật)";
  e.target.reset();
});
