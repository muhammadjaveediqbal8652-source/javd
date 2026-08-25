/* ==========================================================
   LocalBoost — SaaS Tools for Local Business Growth
   Home page interactions
   ========================================================== */

// ---------- Mobile navigation toggle ----------
const navToggle = document.getElementById("navToggle");
const mainNav = document.getElementById("mainNav");

navToggle.addEventListener("click", () => {
  mainNav.classList.toggle("open");
});

// Close the mobile menu after choosing a link
mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => mainNav.classList.remove("open"));
});

// ---------- Animated dashboard counters ----------
function animateCounter(el, target, duration = 1400) {
  const start = performance.now();
  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    // ease-out cubic for a natural slowdown near the end
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(target * eased).toLocaleString();
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// Start counters only when the hero dashboard scrolls into view
const counters = document.querySelectorAll(".stat-num");
const counterObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        animateCounter(el, parseInt(el.dataset.count, 10));
        observer.unobserve(el);
      }
    });
  },
  { threshold: 0.4 }
);
counters.forEach((el) => counterObserver.observe(el));

// ---------- Highlight nav link for section in view ----------
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".main-nav a");

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => {
          link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${entry.target.id}`
          );
        });
      }
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);
sections.forEach((section) => sectionObserver.observe(section));

// ---------- CTA email form ----------
const ctaForm = document.getElementById("ctaForm");
const ctaEmail = document.getElementById("ctaEmail");
const formNote = document.getElementById("formNote");

ctaForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = ctaEmail.value.trim();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (!valid) {
    formNote.textContent = "Please enter a valid business email address.";
    return;
  }

  // In production this would POST to the signup API endpoint.
  formNote.textContent = `🎉 Thanks! Your free trial invite is on its way to ${email}.`;
  ctaForm.reset();
});
