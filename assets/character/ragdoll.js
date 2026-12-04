import { joints, jointDistance, parts, size, spriteUrl } from "./rig.js";
import { createScatter } from "./scatter.js";
import { createRagdollTouchSurface } from "./ragdoll-touch.js";

const svgNamespace = "http://www.w3.org/2000/svg";
const frameDuration = 1000 / 60;
const normalHead = spriteUrl("head");
const impactHead = spriteUrl("head-impact");
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

// The original V2 joints and stiffness keep the same full-body puppet pose.
const constraints = [
  ["neck", "pelvis", .995],
  ["shoulderL", "shoulderR", .995],
  ["shoulderL", "neck", .985],
  ["shoulderR", "neck", .985],
  ["shoulderL", "pelvis", .86],
  ["shoulderR", "pelvis", .86],
  ["shoulderL", "hipL", .92],
  ["shoulderR", "hipR", .92],
  ["hipL", "hipR", .995],
  ["hipL", "pelvis", .99],
  ["hipR", "pelvis", .99],
  ["headTop", "headCenter", .995],
  ["headCenter", "neck", .995],
  ["headTop", "neck", .72],
  ["shoulderL", "elbowL", .99],
  ["elbowL", "wristL", .99],
  ["wristL", "handL", .96],
  ["shoulderR", "elbowR", .99],
  ["elbowR", "wristR", .99],
  ["wristR", "handR", .96],
  ["hipL", "kneeL", .99],
  ["kneeL", "ankleL", .99],
  ["ankleL", "footL", .96],
  ["hipR", "kneeR", .99],
  ["kneeR", "ankleR", .99],
  ["ankleR", "footR", .96],
].map(([from, to, stiffness]) => ({ from, to, stiffness, length: jointDistance(from, to) }));

function loadSprite(url) {
  const image = new Image();
  image.src = url;
  return image.decode().then(() => image);
}

export async function createRagdoll(stage) {
  const surface = stage.querySelector(".hero-puppet-surface");
  const scatter = createScatter(stage);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const textures = await Promise.all([
    ...parts.map((part) => loadSprite(spriteUrl(part.name))),
    loadSprite(impactHead),
  ]);
  const drawings = parts.map((part, index) => {
    const texture = textures[index];
    const image = document.createElementNS(svgNamespace, "image");
    image.dataset.part = String(index);
    image.setAttribute("href", texture.src);
    image.setAttribute("width", String(texture.naturalWidth));
    image.setAttribute("height", String(texture.naturalHeight));
    const dx = part.anchorTo[0] - part.anchorFrom[0];
    const dy = part.anchorTo[1] - part.anchorFrom[1];
    return { ...part, image, angle: Math.atan2(dy, dx), length: Math.hypot(dx, dy) };
  });
  surface.replaceChildren(...drawings.map(({ image }) => image));
  const head = drawings.find(({ name }) => name === "head").image;
  const touch = createRagdollTouchSurface(stage, drawings.map(({ from, to, image }) => ({
    a: from, b: to, radius: Math.min(145, Number(image.getAttribute("width")) / 2),
  })), beginDrag);
  touch.enabled = false;

  let points = {};
  let width = 0;
  let height = 0;
  let scale = 1;
  let originX = 0;
  let floor = 0;
  let frame = 0;
  let previousTime = 0;
  let accumulator = 0;
  let quietFrames = 0;
  let scatterMoving = false;
  let impactUntil = 0;
  let drag;

  function measure() {
    width = surface.clientWidth;
    height = surface.clientHeight;
    scale = Math.min(height * .58 / size.h, width * .45 / size.visualWidth, .84);
    floor = height - Math.max(24, 125 * scale);
    surface.setAttribute("viewBox", `0 0 ${width} ${height}`);
  }

  function paint(time) {
    const face = time < impactUntil ? impactHead : normalHead;
    if (head.getAttribute("href") !== face) head.setAttribute("href", face);
    for (const { from, to, anchorFrom, angle, length, image } of drawings) {
      const a = points[from];
      const b = points[to];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const turn = (Math.atan2(dy, dx) - angle) * (180 / Math.PI);
      const stretch = Math.hypot(dx, dy) / length;
      image.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${turn}) scale(${stretch}) translate(${-anchorFrom[0]} ${-anchorFrom[1]})`);
    }
    touch.enabled = !motion.matches;
    if (!motion.matches) touch.update(points, scale);
  }

  function place(animate) {
    const center = clamp(originX, size.w * scale / 2 + 6, width - size.w * scale / 2 - 6);
    const yOffset = animate ? -size.h * scale - 9 : floor - size.h * scale;
    points = Object.fromEntries(Object.entries(joints).map(([name, [x, y]]) => {
      const screenX = center + (x - size.w / 2 + (animate ? (y - size.h / 2) * .055 : 0)) * scale;
      const screenY = yOffset + y * scale;
      return [name, { x: screenX, y: screenY, oldX: screenX, oldY: screenY - (animate ? 11 : 0) }];
    }));
  }

  function integrate(time) {
    const pinned = drag?.point;
    for (const p of Object.values(points)) {
      if (p === pinned) continue;
      const vx = (p.x - p.oldX) * .989;
      const vy = (p.y - p.oldY) * .989;
      p.oldX = p.x;
      p.oldY = p.y;
      p.x = clamp(p.x + vx, 10, width - 10);
      p.y += vy + .55;
      if (p.y > floor) {
        if (vy > 9) impactUntil = time + 160;
        p.y = floor;
        p.oldX = p.x - vx * .22;
        p.oldY = floor + Math.max(0, vy) * .15;
      }
    }
  }

  function solve(iterations) {
    const pinned = drag?.point;
    for (let iteration = 0; iteration < iterations; iteration++) {
      for (const { from, to, stiffness, length } of constraints) {
        const a = points[from];
        const b = points[to];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const distance = Math.hypot(dx, dy) || .001;
        const correction = (distance - length * scale) * stiffness / distance;
        const shareA = a === pinned ? 0 : b === pinned ? 1 : .5;
        a.x += dx * correction * shareA;
        a.y += dy * correction * shareA;
        b.x -= dx * correction * (1 - shareA);
        b.y -= dy * correction * (1 - shareA);
      }
      for (const p of Object.values(points)) {
        p.y = Math.min(p.y, floor);
        p.x = clamp(p.x, 10, width - 10);
      }
    }
  }

  function steadyHead() {
    const neck = points.neck;
    const lock = drag ? .18 : .3;
    for (const [name, strength] of [["headCenter", lock], ["headTop", lock + .05]]) {
      const point = points[name];
      if (point === drag?.point) continue;
      const neckOffset = (joints.neck[1] - joints[name][1]) * scale;
      point.x += (neck.x - point.x) * strength;
      point.y += (neck.y - neckOffset - point.y) * strength;
      point.oldX += (point.x - point.oldX) * .18;
      point.oldY += (point.y - point.oldY) * .18;
    }
  }

  function tick(time) {
    frame = 0;
    accumulator += previousTime ? Math.min(50, time - previousTime) : frameDuration;
    previousTime = time;
    while (accumulator >= frameDuration) {
      integrate(time);
      solve(8);
      steadyHead();
      solve(2);
      const values = Object.values(points);
      scatter.collide(values, clamp(132 * scale, 14, 46));
      scatterMoving = scatter.step();
      const speed = values.reduce((sum, p) => sum + Math.hypot(p.x - p.oldX, p.y - p.oldY), 0) / values.length;
      const grounded = values.some((p) => p.y >= floor - .5);
      if (grounded && !drag) {
        for (const p of values) {
          p.oldX = p.x - (p.x - p.oldX) * .78;
          p.oldY = p.y - (p.y - p.oldY) * .92;
        }
      }
      quietFrames = grounded && !drag && speed < .2 ? quietFrames + 1 : 0;
      accumulator -= frameDuration;
    }
    paint(time);
    scatter.paint();
    if (quietFrames < 20 || scatterMoving || time < impactUntil) wake();
    else previousTime = accumulator = 0;
  }

  function wake() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function finishDrag(event) {
    if (!drag || (event && event.pointerId !== drag.id)) return;
    const { id, point, vx, vy, time } = drag;
    drag = undefined;
    if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id);
    const moving = event?.type === "pointerup" && performance.now() - time < 85;
    point.oldX = moving ? point.x - vx : point.x;
    point.oldY = moving ? point.y - vy : point.y;
    stage.classList.remove("is-grabbing");
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = previousTime = accumulator = quietFrames = impactUntil = 0;
    scatterMoving = false;
    finishDrag();
    scatter.reset();
  }

  function drop(triggerRect) {
    stop();
    stage.hidden = false;
    measure();
    originX = triggerRect.x + triggerRect.width / 2 - surface.getBoundingClientRect().x;
    place(!motion.matches);
    paint(performance.now());
    if (!motion.matches) {
      scatter.capture();
      wake();
    }
  }

  function beginDrag(event) {
    const { part: index, ragdollPointA, ragdollPointB } = event.target.dataset;
    const part = ragdollPointA ? { from: ragdollPointA, to: ragdollPointB } : drawings[Number(index)];
    if (!part || drag || !event.isPrimary || event.button !== 0 || motion.matches) return;
    const rect = surface.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const a = points[part.from];
    const b = points[part.to];
    const point = Math.hypot(a.x - x, a.y - y) < Math.hypot(b.x - x, b.y - y) ? a : b;
    drag = { id: event.pointerId, point, dx: point.x - x, dy: point.y - y, vx: 0, vy: 0, time: performance.now() };
    event.preventDefault();
    stage.setPointerCapture(event.pointerId);
    quietFrames = 0;
    stage.classList.add("is-grabbing");
    wake();
  }

  surface.addEventListener("pointerdown", beginDrag);

  stage.addEventListener("pointermove", (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    const rect = surface.getBoundingClientRect();
    const x = clamp(event.clientX - rect.left + drag.dx, 10, width - 10);
    const y = clamp(event.clientY - rect.top + drag.dy, 10, floor);
    const now = performance.now();
    const dt = Math.max((now - drag.time) / frameDuration, .5);
    drag.vx = clamp((x - drag.point.x) / dt, -28, 28);
    drag.vy = clamp((y - drag.point.y) / dt, -28, 28);
    drag.point.x = drag.point.oldX = x;
    drag.point.y = drag.point.oldY = y;
    drag.time = now;
  });

  stage.addEventListener("pointerup", finishDrag);
  stage.addEventListener("pointercancel", finishDrag);
  stage.addEventListener("lostpointercapture", finishDrag);
  window.addEventListener("blur", () => finishDrag());
  window.addEventListener("resize", () => {
    if (stage.hidden) return;
    const oldWidth = width;
    const oldHeight = height;
    measure();
    if (oldWidth === width && oldHeight === height) return;
    originX *= width / oldWidth;
    for (const p of Object.values(points)) {
      p.x = p.oldX = p.x * width / oldWidth;
      p.y = p.oldY = p.y * height / oldHeight;
    }
    paint(performance.now());
    quietFrames = 0;
    if (!motion.matches) {
      scatter.capture();
      wake();
    }
  });
  motion.addEventListener("change", () => {
    if (!stage.hidden && motion.matches) {
      stop();
      place(false);
      paint(performance.now());
    } else if (!stage.hidden) {
      paint(performance.now());
    }
  });

  return {
    drop,
    dismiss() {
      stop();
      stage.hidden = true;
    },
  };
}
