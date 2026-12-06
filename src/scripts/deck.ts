// Slide navigation: keys, steps, URL hash, stage scaling, progress bar.
// See docs/slides.md for the step API.

const STAGE_WIDTH = 1920;
const STAGE_HEIGHT = 1080;

const stage = document.getElementById('stage')!;
const progress = document.getElementById('progress')!;
const slides = [...document.querySelectorAll<HTMLElement>('[data-slide]')];
const stepCounts = slides.map(countSteps);

let index = 0;
let step = 0;

// A slide's step count is the highest data-step / data-mark / data-focus in it, or its `steps` prop.
function countSteps(slide: HTMLElement): number {
  const marked = slide.querySelectorAll<HTMLElement>('[data-step], [data-mark], [data-focus]');
  const values = [...marked].flatMap((el) => (el.dataset.step ?? el.dataset.mark ?? el.dataset.focus!).split(' ').map(Number));
  return Math.max(Number(slide.dataset.steps ?? 0), ...values);
}

function render() {
  slides.forEach((slide, i) => slide.toggleAttribute('data-active', i === index));

  const slide = slides[index];
  slide.dataset.currentStep = String(step);
  slide.querySelectorAll<HTMLElement>('[data-step]').forEach((el) => {
    el.classList.toggle('is-shown', Number(el.dataset.step) <= step);
  });
  slide.querySelectorAll<HTMLElement>('[data-mark]').forEach((el) => {
    el.classList.toggle('is-marked', Number(el.dataset.mark) <= step);
  });
  slide.querySelectorAll<HTMLElement>('[data-focus]').forEach((el) => {
    el.classList.toggle('is-focus', el.dataset.focus!.split(' ').includes(String(step)));
  });

  const fraction = slides.length > 1 ? index / (slides.length - 1) : 1;
  progress.style.transform = `scaleX(${fraction})`;
  history.replaceState(null, '', step ? `#${index + 1}/${step}` : `#${index + 1}`);
  window.dispatchEvent(new CustomEvent('deck:change'));
}

function go(nextIndex: number, nextStep: number) {
  index = Math.min(Math.max(nextIndex, 0), slides.length - 1);
  step = Math.min(Math.max(nextStep, 0), stepCounts[index]);
  render();
}

function next() {
  if (step < stepCounts[index]) go(index, step + 1);
  else if (index < slides.length - 1) go(index + 1, 0);
}

function prev() {
  if (step > 0) go(index, step - 1);
  else if (index > 0) go(index - 1, stepCounts[index - 1]);
}

function fit() {
  const scale = Math.min(innerWidth / STAGE_WIDTH, innerHeight / STAGE_HEIGHT);
  stage.style.setProperty('--scale', String(scale));
}

function readHash() {
  const [slide, slideStep] = location.hash.slice(1).split('/').map(Number);
  go((slide || 1) - 1, slideStep || 0);
}

const keys: Record<string, () => void> = {
  ArrowRight: next,
  ArrowDown: next,
  PageDown: next,
  ' ': next,
  ArrowLeft: prev,
  ArrowUp: prev,
  PageUp: prev,
  Home: () => go(0, 0),
  End: () => go(slides.length - 1, stepCounts[slides.length - 1]),
  f: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()),
};

addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const action = keys[event.key];
  if (!action) return;
  event.preventDefault();
  action();
});

addEventListener('resize', fit);
addEventListener('hashchange', readHash);
fit();
readHash();
