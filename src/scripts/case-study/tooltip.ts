const delay = 500;
let timer: number | undefined;
let current: HTMLElement | undefined;

const tipFor = (target: EventTarget | null) => {
  const trigger = target instanceof Element ? target.closest<HTMLElement>('[data-cs-tip]') : null;
  const tip = trigger?.dataset.csTip ? document.getElementById(trigger.dataset.csTip) : null;
  return trigger && tip ? { trigger, tip } : undefined;
};

const hide = () => {
  window.clearTimeout(timer);
  if (current?.matches(':popover-open')) current.hidePopover();
  current = undefined;
};

const show = (trigger: HTMLElement, tip: HTMLElement) => {
  hide();
  tip.showPopover();
  current = tip;
  const anchor = trigger.getBoundingClientRect();
  const gap = 6;
  const below = anchor.bottom + gap + tip.offsetHeight <= window.innerHeight;
  const left = Math.min(Math.max(anchor.left, 8), window.innerWidth - tip.offsetWidth - 8);
  tip.style.left = `${String(left)}px`;
  tip.style.top = `${String(below ? anchor.bottom + gap : anchor.top - gap - tip.offsetHeight)}px`;
};

document.addEventListener('pointerover', event => {
  const found = tipFor(event.target);
  if (!found || found.tip === current) return;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    show(found.trigger, found.tip);
  }, delay);
});

document.addEventListener('pointerout', event => {
  const found = tipFor(event.target);
  if (found && !found.trigger.contains(event.relatedTarget as Node | null) && !found.trigger.matches(':focus-visible'))
    hide();
});

document.addEventListener('focusin', event => {
  const found = tipFor(event.target);
  if (found && found.trigger.matches(':focus-visible')) show(found.trigger, found.tip);
});

document.addEventListener('focusout', event => {
  if (tipFor(event.target)) hide();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && current) hide();
});

window.addEventListener('scroll', hide, { passive: true });
