import { litToStyleSheet } from './system/lit-to-stylesheet';
import * as sharedStyles from './styles/shared.css';
import { watchLandingHeader } from './components/landing/header';
// KEEP: not lazy. The figure is hidden before this loads, so its content waits on it.
import './components/project/logo-reveal';

const styles = litToStyleSheet(...Object.values(sharedStyles));
document.adoptedStyleSheets.push(...styles);

watchLandingHeader();

const status = document.getElementById('copy-status');
for (const button of document.querySelectorAll<HTMLButtonElement>('.snippet__copy')) {
  const code = button.parentElement?.querySelector('code');
  if (!code) continue;
  button.hidden = false;
  button.addEventListener('click', () => {
    const done = (word: string) => {
      button.textContent = word;
      if (status) status.textContent = word;
      setTimeout(() => {
        button.textContent = 'Copy';
        if (status) status.textContent = '';
      }, 2000);
    };
    navigator.clipboard.writeText(code.textContent?.trim() ?? '').then(
      () => {
        done('Copied');
      },
      () => {
        getSelection()?.selectAllChildren(code);
        done('Selected');
      },
    );
  });
}

const header = document.getElementById('landing-header');
for (const item of document.querySelectorAll<HTMLDetailsElement>('.setup__item')) {
  item.querySelector('summary')?.addEventListener('click', () => {
    requestAnimationFrame(() => {
      if (item.open && item.getBoundingClientRect().top < (header?.offsetHeight ?? 0)) item.scrollIntoView();
    });
  });
}

const openTarget = () => {
  const target = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
  if (!(target instanceof HTMLDetailsElement)) return;
  target.open = true;
  target.scrollIntoView();
};
addEventListener('hashchange', openTarget);
openTarget();

// Defer custom-element registration so shared styles are adopted first.
setTimeout(() => {
  void import('./components/modes-menu');
});
