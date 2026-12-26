import { litToStyleSheet } from './system/lit-to-stylesheet';
import * as sharedStyles from './styles/shared.css';
import { watchLandingHeader } from './components/landing/header';

const styles = litToStyleSheet(...Object.values(sharedStyles));
document.adoptedStyleSheets.push(...styles);

watchLandingHeader();

// KEEP: iOS Safari shows :active on a tap only when the page listens for touches.
document.addEventListener('touchstart', () => undefined, { passive: true });

// Defer custom-element registration so shared styles are adopted first.
setTimeout(() => {
  void import('./components/modes-menu');
  void import('./components/landing/brackets');
  void import('./components/landing/theme-picker');
  void import('./components/landing/workflow-steps');
});
