import { animate, inView, stagger } from 'motion';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobile = window.matchMedia('(max-width: 1023px)');
const menu = document.querySelector('.menu-toggle');
const navigation = document.getElementById('navigation');
const header = document.querySelector('.header');
const running = new Set();
const stopObservers = [];

// Transform and opacity are handled by the browser compositor. All content
// is visible by default, even if JavaScript or animation setup is unavailable.
function enter(elements, delay = 0, distance = 16, duration = .58) {
  const nodes = elements instanceof Element ? [elements] : Array.from(elements);
  if (reducedMotion.matches || !nodes.length) return;
  const control = animate(nodes, {
    opacity: [0, 1],
    transform: ['translateY(' + distance + 'px)', 'translateY(0px)']
  }, { duration, ease: [.22, .68, 0, 1], delay: nodes.length > 1 ? stagger(.055, { startDelay: delay }) : delay });
  const entry = { control, nodes };
  running.add(entry);
  window.setTimeout(() => running.delete(entry), (duration + delay + nodes.length * .055 + .1) * 1000);
}

function closeMenu(restoreFocus = false) {
  menu.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-label', 'Abrir menu');
  navigation.classList.remove('is-open');
  if (restoreFocus) menu.focus();
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  if (!open) { closeMenu(); return; }
  menu.setAttribute('aria-expanded', 'true');
  menu.setAttribute('aria-label', 'Fechar menu');
  navigation.classList.add('is-open');
  enter(navigation.querySelectorAll('a'), 0, 7, .22);
});
navigation.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  closeMenu();
  const target = document.querySelector(link.getAttribute('href'));
  if (target) {
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') closeMenu(true);
});
for (const name of ['click', 'focusin']) document.addEventListener(name, event => {
  if (!header.contains(event.target)) closeMenu();
});
mobile.addEventListener('change', () => closeMenu());

if ('IntersectionObserver' in window) {
  // Active navigation and header elevation need no per-frame scroll listeners.
  const topObserver = new IntersectionObserver(entries => {
    header.classList.toggle('is-scrolled', !entries[0].isIntersecting);
  });
  topObserver.observe(document.querySelector('.topline'));
  const links = Array.from(navigation.querySelectorAll('a'));
  const sectionObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of links) {
        if (link.getAttribute('href') === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-20% 0px -45% 0px', threshold: 0 });
  for (const section of document.querySelectorAll('main > section')) sectionObserver.observe(section);
  document.querySelectorAll('a[href="#inicio"]').forEach(link => link.addEventListener('click', () => {
    for (const navLink of links) navLink.removeAttribute('aria-current');
  }));

  if (!reducedMotion.matches) {
    const blocks = document.querySelectorAll('.section-heading > div, .section-heading > p, .specialty-layout > div, .treatments-top > div, .treatments-top > p, .treatment-row, .doctor-portrait, .about-copy, .testimonials-top > div, .review-note, .testimonial, .contact-copy, .contact-details');
    stopObservers.push(inView(blocks, element => enter(element), { amount: .12 }));
    // A single, brief entrance introduces the composition; no looping motion.
    enter(document.querySelectorAll('.hero-copy > .eyebrow, .hero-copy > h1, .hero-description, .hero-actions, .hero-footnote'), 0, 14, .6);
  }
}

function showAllContent() {
  for (const stop of stopObservers) stop();
  for (const entry of running) {
    entry.control.stop();
    for (const node of entry.nodes) { node.style.opacity = '1'; node.style.transform = 'none'; }
  }
  running.clear();
}
reducedMotion.addEventListener('change', event => { if (event.matches) showAllContent(); });
window.addEventListener('beforeprint', showAllContent);
window.addEventListener('pageshow', event => { if (event.persisted) showAllContent(); });
