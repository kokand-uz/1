import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
export function intro() { gsap.from('.hero > *', { y: 60, opacity: 0, stagger: .15, duration: 1, ease: 'power3.out' }); }
export function revealCards() { gsap.fromTo('.card', { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: .06, duration: .6, ease: 'power2.out' }); }
export function drawer(open) { gsap.to('#drawer', { x: open ? 0 : '105%', duration: .5, ease: 'power3.inOut' }); }
export function bump() { gsap.fromTo('#cart-btn', { scale: 1.35 }, { scale: 1, duration: .5, ease: 'elastic.out(1,.4)' }); }
export function magnetic() { document.querySelectorAll('.mag').forEach(b => {
  b.onpointermove = e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .25, duration: .3 }); };
  b.onpointerleave = () => gsap.to(b, { x: 0, y: 0, duration: .5, ease: 'elastic.out(1,.4)' }); }); }
