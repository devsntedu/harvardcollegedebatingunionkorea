/** Makes the mouse act like a finger in the phone view: drag to scroll or swipe, let go to glide, click to tap. */

const cursor = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"><circle cx="14" cy="14" r="12" fill="#5a6272" fill-opacity=".4" stroke="#fff" stroke-opacity=".9" stroke-width="1.5"/></svg>')}") 14 14, pointer`;
// Phones have no scrollbar that takes up room.
const css = `html.touch-mouse{scrollbar-width:none}html.touch-mouse *{cursor:${cursor}!important;-webkit-user-drag:none}`;

/** How far the mouse may move and still count as a tap. */
const slop = 8;
type Axis = "x" | "y";
type Drag = { id: number; x: number; y: number; from: Element; axis?: Axis; box?: Element | null; start: number; moves: { at: number; time: number }[] };

const position = (box: Element, axis: Axis) => (axis === "x" ? box.scrollLeft : box.scrollTop);
const limit = (box: Element, axis: Axis) => (axis === "x" ? box.scrollWidth - box.clientWidth : box.scrollHeight - box.clientHeight);
const scrollBox = (box: Element, axis: Axis, to: number, behavior: ScrollBehavior = "instant") => box.scrollTo({ [axis === "x" ? "left" : "top"]: to, behavior });

/** The part of the page a finger would scroll: the closest one with room left in that direction. */
function findBox(from: Element, axis: Axis, forward: boolean) {
  const root = document.documentElement;
  for (let el: Element | null = from; el && el !== root && el !== document.body; el = el.parentElement) {
    const style = getComputedStyle(el);
    if (!/auto|scroll/.test(axis === "x" ? style.overflowX : style.overflowY) || limit(el, axis) < 2) continue;
    const at = position(el, axis);
    if (forward ? at < limit(el, axis) - 1 : at > 1) return el;
    if ((axis === "x" ? style.overscrollBehaviorX : style.overscrollBehaviorY) !== "auto") return null;
  }
  // An open viewer stops the page behind it from scrolling.
  return axis === "x" || getComputedStyle(root).overflowY === "hidden" ? null : root;
}

/** Where a row of slides should come to rest: the closest slide, or the next one after a quick flick. */
function restingPlace(box: Element, start: number, speed: number) {
  const left = box.getBoundingClientRect().left;
  const inset = parseFloat(getComputedStyle(box).scrollPaddingLeft) || 0;
  const now = box.scrollLeft;
  const stops = [...box.children].map((slide) => {
    const r = slide.getBoundingClientRect();
    const at = now + r.left - left;
    const stop = getComputedStyle(slide).scrollSnapAlign.includes("center") ? at + r.width / 2 - box.clientWidth / 2 : at - inset;
    return Math.min(Math.max(stop, 0), limit(box, "x"));
  });
  const closest = (to: number, list: number[]) => list.reduce((a, b) => (Math.abs(b - to) < Math.abs(a - to) ? b : a), list[0] ?? now);
  if (Math.abs(speed) < 0.3) return closest(now, stops);
  const first = closest(start, stops);
  const ahead = stops.filter((s) => (speed > 0 ? s > first + 1 : s < first - 1));
  return ahead.length ? closest(first, ahead) : first;
}

export function touchMouse(isOn: () => boolean) {
  const stop = new AbortController();
  const options = { capture: true, signal: stop.signal };
  const root = document.documentElement;
  const style = document.head.appendChild(document.createElement("style"));
  style.textContent = css;

  let drag: Drag | null = null;
  let frame = 0;
  /** True from the moment a press turns into a drag (or stops a glide) until the click that follows it. */
  let notATap = false;
  let unsnap: (() => void) | null = null;

  const glide = (box: Element, axis: Axis, speed: number) => {
    let at = position(box, axis);
    let last = performance.now();
    const step = (now: number) => {
      const time = Math.min(now - last, 40);
      last = now;
      at += speed * time;
      speed *= Math.exp(-time / 325);
      scrollBox(box, axis, at);
      const more = Math.abs(speed) > 0.02 && at > 0 && at < limit(box, axis);
      frame = more ? requestAnimationFrame(step) : 0;
    };
    frame = requestAnimationFrame(step);
  };

  const release = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { axis, box, moves, start } = drag;
    drag = null;
    if (!axis || !box) return;
    const recent = moves.filter((m) => e.timeStamp - m.time < 100);
    const span = recent.length > 1 ? e.timeStamp - recent[0].time : 0;
    const speed = span > 0 && e.type === "pointerup" ? (recent[0].at - recent[recent.length - 1].at) / span : 0;
    if (unsnap) {
      const to = restingPlace(box, start, speed);
      const done = unsnap;
      if (Math.abs(to - box.scrollLeft) < 1) return done();
      box.addEventListener("scrollend", done, { once: true });
      scrollBox(box, "x", to, "smooth");
    } else if (Math.abs(speed) > 0.05) glide(box, axis, speed);
  };

  window.addEventListener("pointerdown", (e) => {
    if (!isOn() || e.pointerType !== "mouse" || e.button !== 0) return;
    const target = e.target as Element;
    notATap = frame !== 0;
    cancelAnimationFrame(frame);
    frame = 0;
    if (target.closest("input[type=range], video[controls]")) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from: target, start: 0, moves: [] };
  }, options);

  window.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    // The button was let go somewhere the page couldn't see.
    if (!(e.buttons & 1)) return release(e);
    if (!drag.axis) {
      const dx = drag.x - e.clientX;
      const dy = drag.y - e.clientY;
      if (Math.hypot(dx, dy) < slop) return;
      notATap = true;
      const axis: Axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      const box = findBox(drag.from, axis, (axis === "x" ? dx : dy) > 0);
      if (box) {
        unsnap?.();
        if (axis === "x" && getComputedStyle(box).scrollSnapType !== "none") {
          // Otherwise the browser pulls the slide back on every movement.
          (box as HTMLElement).style.scrollSnapType = "none";
          unsnap = () => {
            (box as HTMLElement).style.scrollSnapType = "";
            unsnap = null;
          };
        }
        drag.start = position(box, axis);
      }
      Object.assign(drag, { axis, box });
      root.setPointerCapture(e.pointerId);
    }
    if (!drag.box) return;
    const at = drag.axis === "x" ? e.clientX : e.clientY;
    drag.moves = [...drag.moves.slice(-9), { at, time: e.timeStamp }];
    scrollBox(drag.box, drag.axis!, drag.start + (drag.axis === "x" ? drag.x : drag.y) - at);
  }, options);

  window.addEventListener("pointerup", release, options);
  window.addEventListener("pointercancel", release, options);
  window.addEventListener("wheel", () => { cancelAnimationFrame(frame); frame = 0; }, { ...options, passive: true });
  window.addEventListener("click", (e) => {
    // detail is 0 for clicks made with the keyboard.
    if (!isOn() || !notATap || e.detail === 0) return;
    notATap = false;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, options);
  // A finger that moves scrolls; it doesn't select text or pick up pictures.
  for (const type of ["selectstart", "dragstart"]) window.addEventListener(type, (e) => { if (isOn()) e.preventDefault(); }, options);

  return () => {
    stop.abort();
    cancelAnimationFrame(frame);
    unsnap?.();
    style.remove();
  };
}
