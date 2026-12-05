import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

export function ensureGsapRegistered() {
  if (typeof window !== "undefined" && !registered) {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
}

export function createEditorialReveal(
  elements: gsap.TweenTarget,
  trigger: Element | string,
  reducedMotion: boolean
) {
  if (reducedMotion) {
    gsap.set(elements, { opacity: 1, y: 0 });
    return null;
  }

  ensureGsapRegistered();
  return gsap.fromTo(
    elements,
    { opacity: 0, y: 36 },
    {
      opacity: 1,
      y: 0,
      duration: 1.1,
      stagger: 0.14,
      ease: "power3.out",
      scrollTrigger: {
        trigger,
        start: "top 78%",
        once: true,
      },
    }
  );
}
