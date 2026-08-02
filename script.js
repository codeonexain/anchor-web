(() => {
  const nav = document.getElementById("navbar");
  const menuBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.querySelector(".mobile-menu");
  const navOffset = 76;

  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle("scrolled", window.scrollY > 24);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      const open = mobileMenu.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  const cleanHomeUrl = () => {
    if (location.pathname === "/" || location.pathname.endsWith("/index.html") || location.pathname === "") {
      history.replaceState(null, "", "/");
    }
  };

  const scrollToId = (id, behavior = "smooth") => {
    if (!id) return false;
    const target = document.getElementById(id);
    if (!target) return false;
    const top = target.getBoundingClientRect().top + window.scrollY - navOffset;
    window.scrollTo({ top, behavior });
    cleanHomeUrl();
    return true;
  };

  const sectionFromHref = (href) => {
    if (!href) return null;
    if (href === "#" || href === "/#") return null;
    if (href.startsWith("/#")) return href.slice(2);
    if (href.startsWith("#") && href.length > 1) return href.slice(1);
    return null;
  };

  document.querySelectorAll("a[href]").forEach((anchor) => {
    const href = anchor.getAttribute("href");
    const section = sectionFromHref(href);
    if (!section) {
      // Placeholder store buttons — don't leave "#" in the URL
      if (href === "#") {
        anchor.addEventListener("click", (e) => e.preventDefault());
      }
      return;
    }

    anchor.addEventListener("click", (e) => {
      const onHomePage =
        location.pathname === "/" ||
        location.pathname === "/index.html" ||
        location.pathname === "";

      if (onHomePage && document.getElementById(section)) {
        e.preventDefault();
        scrollToId(section);
        return;
      }

      // From another page: remember section, go home without hash in the URL
      e.preventDefault();
      sessionStorage.setItem("aw-scroll", section);
      window.location.href = "/";
    });
  });

  const pending = sessionStorage.getItem("aw-scroll");
  if (pending) {
    sessionStorage.removeItem("aw-scroll");
    requestAnimationFrame(() => scrollToId(pending, "auto"));
  } else if (window.location.hash) {
    const id = window.location.hash.slice(1);
    requestAnimationFrame(() => scrollToId(id, "auto"));
  }

  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i % 6, 5) * 0.06}s`;
      io.observe(el);
    });
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }
})();
