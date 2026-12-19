/** 跨 Astro 换页共用一个滚动监听。没有滚动时不请求动画帧。 */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const desktop = window.matchMedia('(min-width: 901px)');
let hills: HTMLElement | null;
let returnButton: HTMLButtonElement | null;
let hotbar: HTMLElement | null;
let layers: { element: HTMLElement; zone: string; top: number }[] = [];
let mapButton: HTMLButtonElement | null;
let marker: HTMLElement | null;
let meters: HTMLElement[] = [];
let stops: { link: HTMLAnchorElement; target: HTMLElement; y: number }[] = [];
let trails: { actor: HTMLElement; top: number; width: number }[] = [];
let returning = false;
let frame = 0;
let speechTimer: number | undefined;

// 只在首页布局改变时测量各层位置，滚动时复用已有的动画帧。
function measureLayers() {
  for (const layer of layers) {
    layer.top = layer.element.getBoundingClientRect().top + window.scrollY;
  }
  if (stops.length) {
    const end = document.documentElement.scrollHeight - window.innerHeight;
    for (const stop of stops) {
      const margin = parseFloat(getComputedStyle(stop.target).scrollMarginTop);
      stop.y = Math.max(0, Math.min(end, Math.round(stop.target.getBoundingClientRect().top + window.scrollY - margin)));
    }
    for (const trail of trails) {
      const rect = trail.actor.parentElement!.getBoundingClientRect();
      trail.top = rect.top + window.scrollY;
      trail.width = Math.max(0, rect.width - 144);
    }
  }
  onScroll();
}

// 每层对应 250 米的虚拟深度，按实际布局插值，包含到不了窗口顶部的页脚。
function updateMap(y: number) {
  mapButton?.parentElement?.toggleAttribute('data-reading', y > 60);
  let index = 0;
  while (index + 1 < stops.length && y >= stops[index + 1].y - 1) index++;
  const next = stops[index + 1];
  const offset = y - stops[index].y;
  const fraction = next && offset > 1 ? offset / (next.y - stops[index].y) : 0;
  const position = index + fraction;
  const active = stops[Math.round(position)].link;
  if (!active.hasAttribute('aria-current')) {
    for (const stop of stops) stop.link.removeAttribute('aria-current');
    active.setAttribute('aria-current', 'location');
  }
  const depth = Math.round(position * 250) + ' m';
  for (const meter of meters) if (meter.textContent !== depth) meter.textContent = depth;
  if (marker) marker.style.transform = `translateY(${position * 100}%)`;
}

function moveTravelers(y: number) {
  for (const { actor, top, width } of trails) {
    if (reducedMotion.matches) {
      actor.removeAttribute('style');
      continue;
    }
    const progress = (y + window.innerHeight - top) / (window.innerHeight + 80);
    if (progress < 0 || progress > 1) continue;
    const phase = progress * Math.PI * 10;
    if (actor.dataset.stage === 'surface') {
      const swing = Math.sin(phase);
      actor.style.setProperty('--swing', Math.round(swing * 40 - 24) + 'deg');
      actor.style.setProperty('--impact', String(Math.max(0, 4 * swing - 3)));
      actor.style.setProperty('--chip-y', Math.round(Math.cos(phase) * 18) + 'px');
    } else {
      actor.style.setProperty('--walk', Math.round(width * (progress - .5)) + 'px');
      actor.style.setProperty('--step', Math.round(Math.sin(phase * 2)) + 'px');
    }
  }
}

function arrive() {
  const actor = document.querySelector<HTMLElement>('.traveler[data-stage="sky"]');
  if (!actor || reducedMotion.matches) return;
  actor.animate([{ scale: '.4', filter: 'brightness(3)' }, { scale: '1', filter: 'none' }],
    { duration: 540, easing: 'steps(8)' });
  for (let i = 0; i < 12; i++) {
    const spark = document.createElement('i');
    spark.className = 'pixel-spark';
    spark.style.cssText = 'position:absolute;left:50%;top:50%;background:#85faff;box-shadow:0 0 5px #35aeff';
    actor.append(spark);
    const angle = Math.PI * i / 6;
    const animation = spark.animate([
      { transform: `translate(${Math.round(Math.cos(angle) * 72)}px,${Math.round(Math.sin(angle) * 72)}px)` },
      { transform: 'none', opacity: 0 },
    ], { duration: 650, easing: 'steps(12)' });
    animation.onfinish = animation.oncancel = () => spark.remove();
  }
}

const layerObserver = new ResizeObserver(measureLayers);

function paintScroll() {
  frame = 0;
  const y = Math.max(0, window.scrollY);
  const hidden = y < window.innerHeight * 0.8;
  if (returnButton && returnButton.hidden !== hidden) returnButton.hidden = hidden;
  if (hotbar && layers.length) {
    // 高屏首屏保持天空色，页脚进入可视区时提前接上熔岩色。
    const focus = y + Math.min(400, window.innerHeight / 2);
    const lowerEdge = y + window.innerHeight - 120;
    const zone = layers.find((layer) => (layer.zone === 'lava' ? lowerEdge : focus) >= layer.top)?.zone ?? 'sky';
    if (hotbar.dataset.zone !== zone) hotbar.dataset.zone = zone;
  }
  if (stops.length) {
    updateMap(y);
    moveTravelers(y);
    if (returning && y <= 1) {
      returning = false;
      arrive();
    }
  }
  if (hills) {
    const shift = reducedMotion.matches || !desktop.matches ? 0 : Math.min(52, Math.round(y * 0.11));
    hills.style.transform = `translateY(${shift}px)`;
  }
}

function onScroll() {
  if (!frame) frame = requestAnimationFrame(paintScroll);
}

const sceneObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    entry.target.toggleAttribute('data-paused', !entry.isIntersecting);
  }
});

function bindScene() {
  sceneObserver.disconnect();
  layerObserver.disconnect();
  hotbar = document.querySelector('.hotbar');
  layers = [];
  returning = false;
  mapButton = document.querySelector('.depth-map button');
  marker = document.querySelector('.depth-map .locator');
  meters = Array.from(document.querySelectorAll('.depth-value'));
  stops = Array.from(document.querySelectorAll<HTMLAnchorElement>('#world-map a'), link => ({
    link, target: document.getElementById(link.hash.slice(1))!, y: 0,
  }));
  trails = Array.from(document.querySelectorAll<HTMLElement>('.trail .traveler'), actor => ({
    actor, top: 0, width: 0,
  }));
  const scene = document.querySelector('.hero');
  if (scene) {
    scene.querySelectorAll<HTMLElement>('.leaf').forEach(leaf => {
      leaf.style.animationDelay = -(Math.random() * 10) + 's';
    });
    for (const { target } of stops) {
      sceneObserver.observe(target);
      layerObserver.observe(target);
    }
    // 从最深处向上匹配，洞穴和深层共用岩板配色。
    for (const [selector, zone] of [['.footer', 'lava'], ['.zone--mine', 'mine'], ['.zone--surface', 'surface']]) {
      const element = document.querySelector<HTMLElement>(selector);
      if (element) layers.push({ element, zone, top: 0 });
    }
    layerObserver.observe(document.body);
    measureLayers();
  }
  hills = document.querySelector('[data-hills]');
  returnButton = document.querySelector('.return-home');
  onScroll();
}
document.addEventListener('astro:page-load', bindScene);
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', measureLayers);
window.addEventListener('scrollend', () => { if (window.scrollY > 1) returning = false; });
reducedMotion.addEventListener('change', onScroll);
bindScene();

function closeMap() {
  if (mapButton?.getAttribute('aria-expanded') === 'true') mapButton.setAttribute('aria-expanded', 'false');
}
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mapButton?.getAttribute('aria-expanded') === 'true') {
    closeMap();
    mapButton.focus();
  }
});
document.addEventListener('focusin', event => {
  if (event.target instanceof Element && !event.target.closest('.depth-map')) closeMap();
});

const greetings = [
  '背包还有空位，带篇日志上路吧！',
  '听说点一下天上的太阳，就能看到星星。',
  '回城石在右下角，点它就能回到顶部。',
  '发现隐藏对话！今天也挖到了好东西。',
];

function talk(avatar: Element) {
  const speech = avatar.parentElement?.querySelector('output');
  if (!speech) return;
  window.clearTimeout(speechTimer);
  const choices = greetings.filter((line) => line !== speech.textContent);
  speech.textContent = choices[Math.floor(Math.random() * choices.length)];
  speechTimer = window.setTimeout(() => { speech.textContent = ''; }, 3600);
}

function sparkle(event: MouseEvent) {
  if (reducedMotion.matches || !event.detail || document.querySelectorAll('.pixel-spark').length >= 12) return;
  for (let i = 0; i < 6; i++) {
    const spark = document.createElement('span');
    spark.className = 'pixel-spark';
    spark.setAttribute('aria-hidden', 'true');
    spark.style.left = event.clientX + 'px';
    spark.style.top = event.clientY + 'px';
    if (i % 2) spark.style.background = 'var(--accent)';
    document.body.append(spark);
    const angle = i * Math.PI / 3;
    const animation = spark.animate([
      { transform: 'translate(0, 0)', opacity: 1 },
      { transform: `translate(${Math.round(Math.cos(angle) * 29)}px, ${Math.round(Math.sin(angle) * 25 - 10)}px)`, opacity: 0 },
    ], { duration: 340, easing: 'steps(6)' });
    animation.onfinish = animation.oncancel = () => spark.remove();
  }
}

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  if (mapButton?.contains(event.target)) {
    mapButton.setAttribute('aria-expanded', String(mapButton.getAttribute('aria-expanded') !== 'true'));
    return;
  }
  closeMap();
  if (event.target.closest('#world-map a')) returning = false;
  const action = event.target.closest('.px-btn, .npc__avatar, [data-sky-switch], #theme-toggle, .descent');
  if (!action) return;
  if (action.matches('.npc__avatar')) talk(action);
  if (action.matches('.return-home')) {
    // 平滑滚动结束前刷新时，Astro 也应恢复到顶部。
    returning = stops.length > 0;
    const atLayer = stops.some(stop => stop.link.hash === location.hash);
    history.replaceState({ ...history.state, scrollY: 0 }, '', atLayer ? location.pathname + location.search : location.href);
    const main = document.getElementById('main');
    if (main) {
      main.tabIndex = -1;
      main.focus({ preventScroll: true });
    }
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }
  sparkle(event);
});
