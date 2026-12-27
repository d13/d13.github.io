import { litToStyleSheet } from './system/lit-to-stylesheet';
import * as sharedStyles from './styles/shared.css';
import { watchLandingHeader } from './components/landing/header';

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

const openTarget = () => {
  const target = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
  if (target instanceof HTMLDetailsElement) target.open = true;
};
addEventListener('hashchange', openTarget);
openTarget();

// Defer custom-element registration so shared styles are adopted first.
setTimeout(() => {
  void import('./components/modes-menu');
  void import('./components/project/logo-reveal');
});
