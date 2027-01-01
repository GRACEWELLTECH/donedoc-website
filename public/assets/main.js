/* ---------- SETTINGS: edit this line ---------- */
// Web3Forms key. Requests go to the inbox set for it at https://app.web3forms.com
const FORM_KEY = "a0de9816-4b01-4e3e-99c9-2596d1275523";
/* ---------------------------------------------------- */
{
  // Mobile menu
  const toggle = document.querySelector(".toggle"), menu = document.querySelector("nav");
  const setMenu = open => { menu.classList.toggle("open", open); toggle.setAttribute("aria-expanded", open); toggle.textContent = open ? "Close" : "Menu"; };
  toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  menu.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

  // Live clocks
  const clocks = document.querySelectorAll("[data-zone]");
  const tick = () => clocks.forEach(c => { c.textContent = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: c.dataset.zone }).format(new Date()); });
  if (clocks.length) { tick(); setInterval(tick, 15000); }

  // Home page slider. Change SECONDS to make it faster or slower.
  const slider = document.querySelector(".slider");
  if (slider) {
    const SECONDS = 6;
    const track = slider.querySelector(".slides"), dots = [...slider.querySelectorAll(".dots button")], pause = slider.querySelector(".pause");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let playing = !calm, hover = false;
    const at = () => Math.round(track.scrollLeft / (track.clientWidth || 1));
    const go = i => track.scrollTo({ left: ((i + dots.length) % dots.length) * track.clientWidth, behavior: calm ? "auto" : "smooth" });
    const mark = () => dots.forEach((d, i) => d.setAttribute("aria-current", i === at()));
    const play = on => { playing = on; pause.textContent = on ? "Pause" : "Play"; };
    track.addEventListener("scroll", mark, { passive: true });
    slider.addEventListener("mouseenter", () => { hover = true; });
    slider.addEventListener("mouseleave", () => { hover = false; });
    track.addEventListener("focusin", () => play(false));
    track.addEventListener("touchstart", () => play(false), { passive: true });
    track.addEventListener("keydown", e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); play(false); go(at() + d); } });
    slider.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => { play(false); go(at() + Number(b.dataset.go)); }));
    dots.forEach((d, i) => d.addEventListener("click", () => { play(false); go(i); }));
    pause.addEventListener("click", () => play(!playing));
    setInterval(() => { if (playing && !hover && !document.hidden && track.clientWidth) go(at() + 1); }, SECONDS * 1000);
    play(playing); mark();
  }

  // Hero checklist: pass the checked items down to the form on the same page
  const list = document.querySelector("#checklist");
  if (list) {
    const note = document.querySelector("#picked");
    const picked = () => [...list.querySelectorAll("input:checked")];
    list.addEventListener("change", () => {
      const names = [...new Set(picked().map(i => i.dataset.service))];
      note.textContent = names.length ? "We'd look at: " + names.join(", ") + "." : "Check anything that sounds familiar.";
    });
    list.addEventListener("submit", e => {
      e.preventDefault();
      const form = document.querySelector("#home-form"), items = picked();
      const names = [...new Set(items.map(i => i.dataset.service))];
      if (items.length) {
        form.message.value = "What needs fixing:\n" + items.map(i => "- " + i.value).join("\n") + "\n\n";
        form.service.value = names.length === 1 ? names[0] : "More than one";
      }
      document.querySelector("#contact").scrollIntoView();
      form.name.focus({ preventScroll: true });
    });
  }

  // Contact forms
  const rules = {
    name: v => v ? "" : "Enter your name.",
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Enter an email address we can reply to, like name@company.com.",
    message: v => v ? "" : "Tell us in a sentence or two what you need."
  };
  document.querySelectorAll("form.form").forEach(form => {
    const status = form.querySelector(".status"), button = form.querySelector("button[type=submit]");
    const check = key => {
      const field = form.elements[key], msg = rules[key](field.value.trim());
      field.setAttribute("aria-invalid", !!msg);
      document.getElementById(field.getAttribute("aria-describedby")).textContent = msg;
      return !msg;
    };
    Object.keys(rules).forEach(k => form.elements[k].addEventListener("input", () => { if (form.elements[k].getAttribute("aria-invalid") === "true") check(k); }));

    form.addEventListener("submit", async e => {
      e.preventDefault();
      const bad = Object.keys(rules).filter(k => !check(k));
      if (bad.length) { form.elements[bad[0]].focus(); return; }
      if (form.elements.botcheck.checked) return;
      const v = k => form.elements[k].value.trim();
      const data = { Name: v("name"), Email: v("email"), Phone: v("phone"), Website: v("website"), Service: v("service"), Budget: v("budget"), Message: v("message") };
      button.disabled = true; button.textContent = "Sending";
      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ access_key: FORM_KEY, subject: "Free consultation request: " + data.Name, from_name: "DoneDoc website", email: data.Email, ...data })
        });
        const out = await res.json();
        if (!out.success) throw new Error(out.message);
        form.reset();
        status.textContent = "Request sent. We'll reply to " + data.Email + " within 48 hours.";
      } catch {
        status.textContent = "The form could not be sent. Your details are still here, so please try again in a minute or email donedoc2027@gmail.com.";
      }
      button.disabled = false; button.textContent = "Get a free consultation";
    });
  });
}
