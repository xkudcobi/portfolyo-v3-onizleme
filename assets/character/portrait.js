const trigger = document.querySelector(".hero-portrait-trigger");
const portrait = trigger.querySelector(".hero-portrait");
const irises = [...portrait.querySelectorAll("[data-iris]")].map((iris) => ({
  iris,
  x: Number(iris.dataset.x),
  y: Number(iris.dataset.y),
}));
const hint = document.querySelector(".hero-portrait-hint");
const stage = document.querySelector(".hero-puppet");
const motion = matchMedia("(prefers-reduced-motion: reduce)");

let visible = true;
let pointer;
let gazeFrame = 0;
let puppet;
let loadingPuppet;
let dropping = false;

function drawGaze() {
  gazeFrame = 0;
  const screenMatrix = portrait.getScreenCTM();
  if (!screenMatrix || !pointer || !visible) return;

  const { x, y } = pointer.matrixTransform(screenMatrix.inverse());
  for (const { iris, x: eyeX, y: eyeY } of irises) {
    const dx = x - eyeX;
    const dy = y - eyeY;
    const limit = Math.max(1, Math.hypot(dx / 16, dy / 7));
    iris.setAttribute("transform", `translate(${dx / limit} ${dy / limit})`);
  }
  portrait.classList.add("is-tracking");
}

function resetGaze() {
  cancelAnimationFrame(gazeFrame);
  gazeFrame = 0;
  portrait.classList.remove("is-tracking");
}

function showHint(x, y) {
  hint.style.setProperty("--pointer-x", `${x}px`);
  hint.style.setProperty("--pointer-y", `${y}px`);
  hint.classList.add("is-visible");
}

function hideHint() {
  hint.classList.remove("is-visible");
}

function preparePuppet() {
  loadingPuppet ??= import("./ragdoll.js")
    .then(({ createRagdoll }) => createRagdoll(stage))
    .then((instance) => {
      puppet = instance;
      return instance;
    })
    .catch((error) => {
      loadingPuppet = undefined;
      throw error;
    });
  return loadingPuppet;
}

function prepareSilently() {
  preparePuppet().catch(() => {
    // Clicking retries if a sprite could not be prepared on hover.
  });
}

const portraitObserver = new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (!visible) resetGaze();
});
portraitObserver.observe(trigger);

window.addEventListener("pointermove", (event) => {
  if (event.pointerType === "touch" || motion.matches || !visible || !stage.hidden) return;
  pointer = new DOMPoint(event.clientX, event.clientY);
  if (!gazeFrame) gazeFrame = requestAnimationFrame(drawGaze);
}, { passive: true });

document.documentElement.addEventListener("pointerleave", resetGaze);
window.addEventListener("blur", resetGaze);
motion.addEventListener("change", resetGaze);

trigger.addEventListener("pointerenter", (event) => {
  if (event.pointerType !== "mouse" || !stage.hidden || dropping) return;
  showHint(event.clientX, event.clientY);
  prepareSilently();
});
trigger.addEventListener("pointermove", (event) => {
  if (event.pointerType === "mouse" && stage.hidden && !dropping) showHint(event.clientX, event.clientY);
});
trigger.addEventListener("pointerleave", hideHint);
trigger.addEventListener("focus", () => {
  if (!stage.hidden || !trigger.matches(":focus-visible")) return;
  const rect = trigger.getBoundingClientRect();
  showHint(rect.x + rect.width / 2, rect.y + rect.height / 2);
  prepareSilently();
});
trigger.addEventListener("blur", hideHint);

function resetScene() {
  puppet?.dismiss();
  resetGaze();
  hideHint();
  trigger.classList.remove("is-puppet-active");
  trigger.setAttribute("aria-label", "Kuklayı düşür");
}

trigger.addEventListener("click", async () => {
  if (!stage.hidden) {
    resetScene();
    return;
  }
  if (dropping) return;
  dropping = true;
  hideHint();
  trigger.setAttribute("aria-busy", "true");
  try {
    const [ragdoll] = await Promise.all([preparePuppet(), document.fonts.ready]);
    ragdoll.drop(trigger.getBoundingClientRect());
    resetGaze();
    trigger.classList.add("is-puppet-active");
    trigger.setAttribute("aria-label", "Başa dön");
  } catch (error) {
    console.error("Kukla yüklenemedi.", error);
  } finally {
    dropping = false;
    trigger.removeAttribute("aria-busy");
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !stage.hidden && !document.body.classList.contains("menu-open")) {
    resetScene();
  }
});
