const header = document.querySelector("[data-header]");
const glow = document.querySelector(".cursor-glow");
const progress = document.querySelector("[data-progress]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const updateHeader = () => {
  header?.classList.toggle("scrolled", window.scrollY > 24);
};

const updateProgress = () => {
  if (!progress) return;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
  progress.style.transform = `scaleX(${ratio})`;
};

const updatePageChrome = () => {
  updateHeader();
  updateProgress();
};

let scrollFrame = 0;
const schedulePageChrome = () => {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    updatePageChrome();
    scrollFrame = 0;
  });
};

updatePageChrome();
window.addEventListener("scroll", schedulePageChrome, { passive: true });
window.addEventListener("resize", schedulePageChrome);

if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
  window.addEventListener("pointermove", (event) => {
    if (!glow) return;
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
    glow.style.opacity = "1";
  });

  document.querySelectorAll(".magnetic").forEach((item) => {
    item.addEventListener("pointermove", (event) => {
      const rect = item.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      item.style.transform = `translate(${x * 0.08}px, ${y * 0.08}px)`;
    });

    item.addEventListener("pointerleave", () => {
      item.style.transform = "translate(0, 0)";
    });
  });

  document.querySelectorAll("[data-spotlight]").forEach((surface) => {
    surface.addEventListener("pointermove", (event) => {
      const rect = surface.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      surface.style.setProperty("--mouse-x", `${x}%`);
      surface.style.setProperty("--mouse-y", `${y}%`);
    });
  });

  document.querySelectorAll("[data-tilt]").forEach((surface) => {
    surface.addEventListener("pointermove", (event) => {
      const rect = surface.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      const lift = surface.classList.contains("service-card") ? -8 : 0;
      surface.style.transform = `perspective(1000px) translateY(${lift}px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg)`;
    });

    surface.addEventListener("pointerleave", () => {
      surface.style.transform = "";
    });
  });

  const parallaxStage = document.querySelector("[data-parallax]");
  const parallaxWindow = parallaxStage?.querySelector(".code-window");

  parallaxStage?.addEventListener("pointermove", (event) => {
    if (!parallaxWindow) return;
    const rect = parallaxStage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    parallaxWindow.style.setProperty("--parallax-x", `${x * 20}px`);
    parallaxWindow.style.setProperty("--parallax-y", `${y * 14}px`);
  });

  parallaxStage?.addEventListener("pointerleave", () => {
    parallaxWindow?.style.setProperty("--parallax-x", "0px");
    parallaxWindow?.style.setProperty("--parallax-y", "0px");
  });
}

const revealItems = document.querySelectorAll(".reveal");

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -40px" },
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

const counter = document.querySelector("[data-counter]");

if (counter && !reduceMotion && "IntersectionObserver" in window) {
  const counterObserver = new IntersectionObserver(
    ([entry], observer) => {
      if (!entry.isIntersecting) return;
      const target = Number(counter.dataset.counter || 0);
      const duration = 1100;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = String(Math.round(target * eased));
        if (progress < 1) requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
      observer.disconnect();
    },
    { threshold: 0.7 },
  );

  counterObserver.observe(counter);
} else if (counter) {
  counter.textContent = counter.dataset.counter || "100";
}

const toast = document.querySelector("[data-toast]");
let toastTimer;

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const value = button.dataset.copy;

    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const input = document.createElement("input");
      input.value = value;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }

    if (!toast) return;
    toast.textContent = `Номер для ${button.dataset.copyLabel || "связи"} скопирован`;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  });
});

document.querySelector("[data-year]").textContent = new Date().getFullYear();
