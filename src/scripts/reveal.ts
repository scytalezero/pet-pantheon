// Scroll reveal (all three directions share this tiny script; each style.css decides what "revealed" looks like).
(() => {
  const items = document.querySelectorAll('.grid > li, .group > h2, .prophecies li, .god > picture, .god > div > *');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) { items.forEach(el => el.classList.add('is-in')); return; }
  items.forEach(el => el.setAttribute('data-reveal', ''));
  const io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }),
    { rootMargin: '0px 0px -8% 0px', threshold: 0 });
  items.forEach(el => io.observe(el));
})();
