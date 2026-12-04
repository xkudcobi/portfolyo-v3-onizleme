const svgNamespace = "http://www.w3.org/2000/svg";
const nearbyCopy = ".home-hero-subtitle, .home-hero .infos-box-left, .home-hero .infos-box-text, .home-hero .infos-box .cta";
const limit = (value, min, max) => Math.min(Math.max(value, min), max);

export function createScatter(stage) {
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
