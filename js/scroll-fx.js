// scroll animations: each kind of block arrives its own way, and replays when it comes back
const P = "perspective(900px) ";
const kinds = {
  drop:  [{ transform: P + "rotateX(-55deg) translateY(-50px)", opacity: 0 }, { transform: "none", opacity: 1 }],
  drive: [{ transform: P + "translateX(60px) rotateY(-35deg) skewX(-6deg)", opacity: 0 }, { transform: "none", opacity: 1 }],
  rise:  [{ transform: P + "rotateX(45deg) translateY(60px) scale(.92)", opacity: 0 }, { transform: "none", opacity: 1 }],
  door:  [{ transform: P + "rotateY(70deg)", transformOrigin: "left center", opacity: 0 }, { transform: "none", transformOrigin: "left center", opacity: 1 }],
  wipe:  [{ clipPath: "inset(-5% 105% -5% -5%)" }, { clipPath: "inset(-5% -5% -5% -5%)" }],
  swing: [{ transform: P + "rotateX(-75deg)", transformOrigin: "top center", opacity: 0 }, { transform: P + "rotateX(14deg)", transformOrigin: "top center", opacity: 1, offset: .65 }, { transform: "none", transformOrigin: "top center", opacity: 1 }],
  // cards tilt on hover through transform, so these use the separate properties
  flip:  [{ rotate: "y 80deg", scale: ".85", opacity: 0 }, { rotate: "y 0deg", scale: "1", opacity: 1 }],
  slide: [{ translate: "-50px 0", opacity: 0 }, { translate: "0 0", opacity: 1 }],
  pop:   [{ scale: ".3", rotate: "-12deg", opacity: 0 }, { scale: "1.08", rotate: "3deg", opacity: 1, offset: .7 }, { scale: "1", rotate: "0deg", opacity: 1 }]
};
const targets = [
  [".hero>.wrap", "drop"], ["#projects>.wrap", "drive"], [".proj", "flip"], ["#skills>.wrap", "rise"], [".skill", "slide"],
  [".tool", "pop"], ["#about>.wrap", "door"], [".stat", "pop"], [".quote", "drop"], ["#insights>.wrap", "wipe"],
  ["#faq>.wrap", "swing"], [".accordion-btn", "slide"], ["footer>.wrap", "rise"]
];
if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  const plan = new Map();
  for (const [selector, kind] of targets)
    document.querySelectorAll(selector).forEach((el, i) => plan.set(el, { kind, delay: (i % 6) * 90 }));
  const seen = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      const item = plan.get(target);
      if (isIntersecting && !item.shown) {
        item.shown = true;
        target.style.opacity = "";
        target.animate(kinds[item.kind], { duration: 850, delay: item.delay, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
      } else if (!isIntersecting && target.getBoundingClientRect().top > innerHeight) {
        item.shown = false;   // gone below the screen: play again next time
        target.style.opacity = "0";
      }
    }
  });
  for (const el of plan.keys()) seen.observe(el);
}
