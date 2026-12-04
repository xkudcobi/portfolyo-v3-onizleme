/******/ (() => { // webpackBootstrap
/******/ 	var __webpack_modules__ = ({

/***/ 685:
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  createRagdoll: () => (/* binding */ createRagdoll)
});

;// ./assets/character/rig.js
const size = {"w":658,"h":1708,"visualWidth":580};

const spriteBase = new URL(document.documentElement.dataset.spriteBase ?? "/v3/assets/character/sprites/", document.baseURI);
const spriteUrl = (name) => new URL(`${name}.webp`, spriteBase).href;

const joints = {
  headTop: [318, 21],
  headCenter: [318, 171],
  neck: [318, 321],
  pelvis: [322, 974],
  shoulderL: [179, 420],
  shoulderR: [470, 420],
  elbowL: [102, 713],
  elbowR: [553, 713],
  wristL: [74, 917],
  wristR: [585, 917],
  handL: [83, 1043],
  handR: [573, 1042],
  hipL: [237, 966],
  hipR: [403, 966],
  kneeL: [232, 1236],
  kneeR: [413, 1236],
  ankleL: [231, 1509],
  ankleR: [417, 1509],
  footL: [188, 1655],
  footR: [461, 1655],
};

const parts = [
  { name: "shinL", from: "kneeL", to: "ankleL", anchorFrom: [56, 25], anchorTo: [55, 298] },
  { name: "shinR", from: "kneeR", to: "ankleR", anchorFrom: [53, 24], anchorTo: [57, 297] },
  { name: "thighL", from: "hipL", to: "kneeL", anchorFrom: [99, 74], anchorTo: [95, 344] },
  { name: "thighR", from: "hipR", to: "kneeR", anchorFrom: [105, 74], anchorTo: [115, 344] },
  { name: "torso", from: "neck", to: "pelvis", anchorFrom: [169, 42], anchorTo: [174, 696] },
  { name: "upperArmL", from: "shoulderL", to: "elbowL", anchorFrom: [123, 66], anchorTo: [46, 358] },
  { name: "upperArmR", from: "shoulderR", to: "elbowR", anchorFrom: [52, 63], anchorTo: [134, 356] },
  { name: "foreArmL", from: "elbowL", to: "wristL", anchorFrom: [57, 45], anchorTo: [29, 249] },
  { name: "foreArmR", from: "elbowR", to: "wristR", anchorFrom: [57, 48], anchorTo: [90, 252] },
  { name: "handL", from: "wristL", to: "handL", anchorFrom: [35, 34], anchorTo: [43, 160] },
  { name: "handR", from: "wristR", to: "handR", anchorFrom: [52, 34], anchorTo: [39, 158] },
  { name: "footL", from: "ankleL", to: "footL", anchorFrom: [111, 29], anchorTo: [67, 175] },
  { name: "footR", from: "ankleR", to: "footR", anchorFrom: [52, 28], anchorTo: [95, 174] },
  { name: "head", from: "neck", to: "headTop", anchorFrom: [130, 308], anchorTo: [130, 8] },
];

function jointDistance(from, to) {
  const [x1, y1] = joints[from];
  const [x2, y2] = joints[to];
  return Math.hypot(x2 - x1, y2 - y1);
}

;// ./assets/character/scatter.js
const svgNamespace = "http://www.w3.org/2000/svg";
const nearbyCopy = ".home-hero-subtitle, .home-hero .infos-box-left, .home-hero .infos-box-text, .home-hero .infos-box .cta";
const limit = (value, min, max) => Math.min(Math.max(value, min), max);

function createScatter(stage) {
  const layer = stage.querySelector(".hero-scattered-letters");
  let bodies = [];
  let bounds;

  function reset() {
    for (const { source, letter } of bodies) {
      if (letter) source.style.removeProperty("visibility");
      else {
        source.style.removeProperty("translate");
        source.style.removeProperty("rotate");
      }
    }
    bodies = [];
    layer.replaceChildren();
  }

  function capture() {
    reset();
    bounds = stage.getBoundingClientRect();
    layer.setAttribute("viewBox", `0 0 ${bounds.width} ${bounds.height}`);
    for (const source of document.querySelectorAll(`[data-scatter-letter], ${nearbyCopy}`)) {
      const rect = source.getBoundingClientRect();
      const x = rect.left + rect.width / 2 - bounds.left;
      const y = rect.top + rect.height / 2 - bounds.top;
      if (!rect.width || y - rect.height / 2 >= bounds.height) continue;
      const letter = source.hasAttribute("data-scatter-letter");
      const body = { source, letter, x, y, homeX: x, homeY: y, w: rect.width, h: rect.height, vx: 0, vy: 0, angle: 0, spin: 0, moved: false };

      if (letter) {
        const matrix = source.getScreenCTM();
        const start = source.getStartPositionOfChar(0).matrixTransform(matrix);
        const text = document.createElementNS(svgNamespace, "text");
        const style = getComputedStyle(source);
        text.textContent = source.textContent;
        text.setAttribute("x", String(start.x - bounds.left - x));
        text.setAttribute("y", String(start.y - bounds.top - y));
        text.setAttribute("font-family", style.fontFamily);
        text.setAttribute("font-size", String(parseFloat(style.fontSize) * matrix.a));
        text.setAttribute("fill", style.fill);
        text.style.display = "none";
        layer.append(text);
        body.text = text;
      }
      bodies.push(body);
    }
  }

  function hit(body, vx, vy, spin) {
    body.vx = limit(body.vx + vx, -32, 32);
    body.vy = limit(body.vy + vy, -28, 28);
    body.spin = limit(body.spin + spin, -10, 10);
    if (!body.moved && body.letter) {
      body.source.style.visibility = "hidden";
      body.text.style.removeProperty("display");
    }
    body.moved = true;
  }

  function collide(points, radius) {
    for (const body of bodies) {
      const halfWidth = body.w / 2 + radius;
      const halfHeight = body.h * .38 + radius;
      let contact;
      for (const point of points) {
        const dx = (body.x - point.x) / halfWidth;
        const dy = (body.y - point.y) / halfHeight;
        if (Math.abs(dx) >= 1 || Math.abs(dy) >= 1) continue;
        const vx = point.x - point.oldX;
        const vy = point.y - point.oldY;
        const speed = Math.hypot(vx, vy);
        if (speed > 1 && (!contact || speed > contact.speed)) contact = { dx, dy, vx, vy, speed };
      }
      if (!contact) continue;
      const { dx, dy, vx, vy, speed } = contact;
      const force = Math.min(speed, 25) * (body.letter ? .47 : .25);
      hit(body, dx * force + vx * .24, dy * force + vy * .34, dx * force * .7);
    }
  }

  function collideLetters() {
    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i];
      if (!a.letter) continue;
      for (let j = i + 1; j < bodies.length; j++) {
        const b = bodies[j];
        if (!b.letter || (!a.moved && !b.moved)) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const overlapX = (a.w + b.w) * .43 - Math.abs(dx);
        const overlapY = (a.h + b.h) * .32 - Math.abs(dy);
        if (overlapX <= 0 || overlapY <= 0) continue;
        const onX = overlapX <= overlapY;
        const side = Math.sign(onX ? dx : dy) || 1;
        const approach = side * (onX ? a.vx - b.vx : a.vy - b.vy);
        if (approach < .5) continue;
        const push = Math.min(approach, 16) * side * .52;
        hit(a, onX ? -push : 0, onX ? 0 : -push, -push * .19);
        hit(b, onX ? push : 0, onX ? 0 : push, push * .19);
      }
    }
  }

  function step() {
    let moving = false;
    collideLetters();
    for (const body of bodies) {
      if (!body.moved || Math.abs(body.vx) + Math.abs(body.vy) + Math.abs(body.spin) < .16) continue;
      const x = body.x + body.vx;
      const y = body.y + body.vy;
      const horizontal = Math.min(body.w / 2, bounds.width / 2);
      const vertical = Math.min(body.h / 2, bounds.height / 2);
      body.x = limit(x, horizontal, bounds.width - horizontal);
      body.y = limit(y, vertical, bounds.height - vertical);
      body.angle += body.spin;
      body.vx *= body.x === x ? .951 : -.3;
      body.vy *= body.y === y ? .951 : -.3;
      body.spin *= .91;
      moving = true;
    }
    return moving;
  }

  function paint() {
    for (const body of bodies) {
      if (!body.moved) continue;
      if (body.letter) {
        body.text.setAttribute("transform", `translate(${body.x} ${body.y}) rotate(${body.angle})`);
      } else {
        body.source.style.translate = `${body.x - body.homeX}px ${body.y - body.homeY}px`;
        body.source.style.rotate = `${body.angle}deg`;
      }
    }
  }

  return { capture, collide, paint, reset, step };
}

;// ./assets/character/ragdoll-touch.js
// Only the character catches touch gestures. Empty canvas space keeps native scroll.
function createRagdollTouchSurface(container, segments, down) {
  const coarse = matchMedia('(any-pointer: coarse)');
  const surface = document.createElement('div');
  surface.className = 'ragdoll-touch-surface';
  surface.setAttribute('aria-hidden', 'true');
  surface.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:hidden;pointer-events:none;z-index:3';
  const targets = segments.map(({a,b,name}) => {
    const target = document.createElement('div');
    target.dataset.ragdollPointA = a;
    target.dataset.ragdollPointB = b;
    if (name) target.dataset.ragdollPart = name;
    // HTML hit areas give Safari touch-action before finger contact. Padding
    // belongs to the grab target too, rather than failing a second pixel test.
    target.style.cssText = 'position:absolute;left:0;top:0;border-radius:999px;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none';
    surface.append(target);
    return target;
  });
  const inputChange = () => targets.forEach(target => { target.style.pointerEvents = coarse.matches ? 'auto' : 'none'; });
  inputChange();
  coarse.addEventListener('change', inputChange);
  surface.addEventListener('pointerdown', down, { passive: false });
  container.append(surface);
  return {
    update(points, scale, cameraX = 0, cameraY = 0) {
      segments.forEach(({a,b,radius}, index) => {
        const start = points[a], end = points[b];
        const target = targets[index];
        const padding = Math.max(22, radius*scale + 8);
        const length = Math.hypot(end.x-start.x, end.y-start.y);
        target.style.width = `${length + padding*2}px`;
        target.style.height = `${padding*2}px`;
        target.style.transform = `translate(${(start.x+end.x)/2-cameraX}px,${(start.y+end.y)/2-cameraY}px) translate(-50%,-50%) rotate(${Math.atan2(end.y-start.y,end.x-start.x)}rad)`;
      });
    },
    set enabled(value) { surface.style.display = value ? '' : 'none'; },
    destroy() { coarse.removeEventListener('change', inputChange); surface.removeEventListener('pointerdown', down); surface.remove(); },
  };
}



;// ./assets/character/ragdoll.js




const ragdoll_svgNamespace = "http://www.w3.org/2000/svg";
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

async function createRagdoll(stage) {
  const surface = stage.querySelector(".hero-puppet-surface");
  const scatter = createScatter(stage);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const textures = await Promise.all([
    ...parts.map((part) => loadSprite(spriteUrl(part.name))),
    loadSprite(impactHead),
  ]);
  const drawings = parts.map((part, index) => {
    const texture = textures[index];
    const image = document.createElementNS(ragdoll_svgNamespace, "image");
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


/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
const trigger = document.querySelector(".hero-portrait-trigger");
const dropLabel = trigger.getAttribute("aria-label");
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
  loadingPuppet ??= Promise.resolve(/* import() eager */).then(__webpack_require__.bind(__webpack_require__, 685))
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
  trigger.setAttribute("aria-label", dropLabel);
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
    trigger.setAttribute("aria-label", trigger.dataset.resetLabel);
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

/******/ })()
;