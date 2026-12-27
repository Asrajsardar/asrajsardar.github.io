document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector("#global-header");
  if (!header) return;

  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  const links = [
    ["PROJECTS", "projects.html"],
    ["COURSEWORK", "coursework.html"],
    ["WORK EXPERIENCE", "experience.html"],
    ["CERTIFICATIONS", "certifications.html"],
    ["AI", "ai.html"],
    ["SKILLS & SOFTWARE", "skills.html"],
    ["ABOUT", "index.html#about"],
    ["CONTACT ↗", "index.html#contact"]
  ];

  const nav = links.map(([name, url]) => {
    const active = currentPage === url;
   return `<a href="${url}" ${name.startsWith("CONTACT") ? 'class="contact-btn"' : ""} ${active ? 'aria-current="page"' : ""}>${name}</a>`;
  }).join("");

  header.innerHTML = `
    <a class="brand" href="index.html">ASRAJ<sup>®</sup></a>
    <nav class="nav" aria-label="Main navigation">${nav}</nav>
  `;
});
