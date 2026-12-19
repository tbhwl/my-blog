/** 跨 Astro 换页共用一个滚动监听。没有滚动时不请求动画帧。 */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const desktop = window.matchMedia('(min-width: 901px)');
let hills: HTMLElement | null;
let returnButton: HTMLButtonElement | null;
let hotbar: HTMLElement | null;
let layers: { element: HTMLElement; zone: string; top: number }[] = [];
let frame = 0;
let speechTimer: number | undefined;

// 只在首页布局改变时测量各层位置，滚动时复用已有的动画帧。
function measureLayers() {
  for (const layer of layers) {
    layer.top = layer.element.getBoundingClientRect().top + window.scrollY;
  }
  onScroll();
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
  const scene = document.querySelector('.hero');
  if (scene) {
    sceneObserver.observe(scene);
    // 从最深处向上匹配，洞穴和深层共用岩板配色。
    for (const [selector, zone] of [['.footer', 'lava'], ['.zone--mine', 'mine'], ['.zone--surface', 'surface']]) {
      const element = document.querySelector<HTMLElement>(selector);
      if (element) layers.push({ element, zone, top: 0 });
    }
    document.querySelectorAll('.page-home > section').forEach((section) => layerObserver.observe(section));
    measureLayers();
  }
  hills = document.querySelector('[data-hills]');
  returnButton = document.querySelector('.return-home');
  onScroll();
}
document.addEventListener('astro:page-load', bindScene);
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
reducedMotion.addEventListener('change', onScroll);
bindScene();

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
  const action = event.target.closest('.px-btn, .npc__avatar, [data-sky-switch], #theme-toggle, .descent');
  if (!action) return;
  if (action.matches('.npc__avatar')) talk(action);
  if (action.matches('.return-home')) {
    // 平滑滚动结束前刷新时，Astro 也应恢复到顶部。
    const atSurface = location.hash === '#surface' && document.querySelector('.page-home');
    history.replaceState({ ...history.state, scrollY: 0 }, '', atSurface ? location.pathname + location.search : location.href);
    const main = document.getElementById('main');
    if (main) {
      main.tabIndex = -1;
      main.focus({ preventScroll: true });
    }
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }
  sparkle(event);
});
