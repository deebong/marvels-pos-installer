(() => {
  "use strict";
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#main-nav");
  const closeMenu = () => {
    toggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("open");
  };
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
  });
  nav.addEventListener("click", event => {
    if (event.target.closest("a")) closeMenu();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });
  const industries = {
    grocery: ["Grocery", "Explore everyday products, stock levels and counter billing."],
    restaurant: ["Restaurant", "Explore table service, reservations and the kitchen queue."],
    clothing: ["Clothing", "Explore size and colour variants in a retail catalog."],
    cosmetics: ["Cosmetics", "Explore beauty products, inventory and customer billing."],
    computer: ["PC hardware", "Explore serialized devices, warranties and PC quotes."],
    drone: ["Drone parts", "Explore parts, accessories and stock management."],
    oil: ["Oil mill", "Explore oils, by-products and inventory workflows."],
    wholesale: ["Wholesale", "Explore computer accessories and wholesale billing."],
    refurbished: ["Refurbished IT", "Explore refurbished hardware and warranty tracking."]
  };
  const title = document.querySelector("#industry-title");
  const description = document.querySelector("#industry-description");
  const link = document.querySelector("#industry-link");
  document.querySelectorAll("[data-industry]").forEach(button => {
    button.addEventListener("click", () => {
      const key = button.dataset.industry;
      if (!industries[key]) return;
      document.querySelectorAll("[data-industry]").forEach(item => {
        item.setAttribute("aria-pressed", String(item === button));
      });
      const [name, detail] = industries[key];
      title.textContent = name;
      description.textContent = detail;
      link.href = "https://deebong.github.io/POS-v3-staging/showroom.html?industry=" + encodeURIComponent(key) + "#/dashboard";
      link.firstChild.textContent = "Open " + name + " POS ";
      const panel = document.querySelector(".industry-detail");
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches && panel.animate) {
        panel.animate([{opacity: .35, transform: "translateY(5px)"}, {opacity: 1, transform: "translateY(0)"}],
          {duration: 220, easing: "ease-out"});
      }
    });
  });
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    }, {threshold: .12});
    document.querySelectorAll(".section-head").forEach(element => {
      element.classList.add("reveal");
      observer.observe(element);
    });
  }
  // The billing illustration is interactive and never writes store data.
  const products = [...document.querySelectorAll(".screen-products [data-price]")];
  const total = document.querySelector("#preview-total");
  const format = new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0});
  const updateTotal = () => {
    const amount = products.reduce((sum, item) => sum + (item.getAttribute("aria-pressed")==="true" ? Number(item.dataset.price) : 0), 0);
    total.textContent = format.format(amount);
  };
  products.forEach(item => item.addEventListener("click", () => {
    item.setAttribute("aria-pressed", String(item.getAttribute("aria-pressed")!=="true"));
    updateTotal();
  }));
  updateTotal();
})();

