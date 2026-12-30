// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Four shakes, a growing hill, a sock and a crab
  function scene(p) {
    const w = [[0.04, 0.2], [0.27, 0.45], [0.52, 0.64]].some(([a, b]) => p > a && p < b), h = part(p, 0.04, 0.2) * 30 + part(p, 0.27, 0.45) * 70 + part(p, 0.52, 0.64) * 20, z = Math.sin(p * 260) * (w || (p > 0.74 && p < 0.82) ? 5 : 0);
    $("sh").setAttribute("transform", `translate(${300 + z} ${190 + z}) rotate(${200 + z * 0.6}) `); $("hd").setAttribute("transform", `translate(${388 + z} ${150 + z})`); $("st").setAttribute("transform", `translate(${436 + z} 210)`); $("st").style.opacity = w ? 1 : 0; const b = 530; $("hp").setAttribute("d", `M${436 - 70 - h} ${b}Q${436 - 50} ${b - h * 1.5} 436 ${b - h * 1.5}T${436 + 70 + h} ${b}Z`);
    const s = part(p, 0.6, 0.68); $("sk").setAttribute("transform", `translate(${436 - s * 110} ${230 + s * s * 250}) rotate(${s * 160})`); $("sk").style.opacity = s > 0 ? 1 : 0;
    const f = part(p, 0.8, 0.86), g = part(p, 0.88, 1); $("cb").setAttribute("transform", `translate(${436 - g * 300} ${240 + f * f * (310 - (1 - g) * 160)}) rotate(${(1 - f) * 90 + Math.sin(p * 200) * 4 * g})`); $("cb").style.opacity = f > 0 ? 1 : 0;
  }
  const AT = [0, 0.26, 0.5, 0.76]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
