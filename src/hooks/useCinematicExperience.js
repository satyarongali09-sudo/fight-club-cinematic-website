import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect } from "react";
import SplitType from "split-type";

gsap.registerPlugin(ScrollTrigger);

export function useCinematicExperience({ onProgress, enabled }) {
  useEffect(() => {
    if (!enabled) return undefined;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = new Lenis({
      lerp: reduceMotion ? 1 : 0.075,
      smoothWheel: !reduceMotion
    });

    let animationFrameId;
    function raf(time) {
      lenis.raf(time);
      animationFrameId = requestAnimationFrame(raf);
    }
    animationFrameId = requestAnimationFrame(raf);
    lenis.on("scroll", ScrollTrigger.update);

    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      onProgress(scrollable > 0 ? window.scrollY / scrollable : 0);
    };

    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();

    let quoteSplits = [];
    const animationContext = gsap.context(() => {
      if (reduceMotion) return;
      gsap.fromTo(".reveal", { autoAlpha: 0, y: 42, filter: "blur(14px)" }, {
        autoAlpha: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 1.15,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: {
          trigger: "body",
          start: "top 80%"
        }
      });

      gsap.utils.toArray(".cinematic-section").forEach((section) => {
        gsap.fromTo(section, { scale: 0.965, filter: "blur(10px)" }, {
          scale: 1,
          filter: "blur(0px)",
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 92%",
            end: "top 42%",
            scrub: true
          }
        });
      });

      gsap.to(".hero-letter", {
        y: (index) => (index % 2 ? 120 : -85),
        x: (index) => (index - 4) * 26,
        rotate: (index) => (index % 2 ? 10 : -9),
        opacity: 0.35,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero-section",
          start: "top top",
          end: "bottom top",
          scrub: true
        }
      });

      const track = document.querySelector(".horizontal-track");
      if (track) {
        gsap.to(track, {
          x: () => -(track.scrollWidth - window.innerWidth + 80),
          ease: "none",
          scrollTrigger: {
            trigger: ".themes-section",
            start: "top top",
            end: () => `+=${track.scrollWidth}`,
            scrub: true,
            pin: true,
            invalidateOnRefresh: true
          }
        });
      }

      gsap.utils.toArray(".quote-split").forEach((quote) => {
        const split = new SplitType(quote, { types: "words,chars" });
        quoteSplits.push(split);
        gsap.fromTo(split.chars, { autoAlpha: 0, yPercent: 120, rotateX: -70 }, {
          autoAlpha: 1,
          yPercent: 0,
          rotateX: 0,
          stagger: 0.012,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: quote,
            start: "top 72%"
          }
        });
      });

      gsap.utils.toArray(".stat-card").forEach((card) => {
        const counter = card.querySelector(".counter");
        const value = Number(card.dataset.value);
        const decimals = Number(card.dataset.decimals);
        const state = { value: 0 };
        gsap.to(state, {
          value,
          duration: 1.6,
          ease: "power2.out",
          onUpdate: () => {
            counter.textContent = state.value.toFixed(decimals);
          },
          scrollTrigger: {
            trigger: card,
            start: "top 82%",
            once: true
          }
        });
      });
    });

    const cursorDot = document.querySelector(".cursor-dot");
    const cursorRing = document.querySelector(".cursor-ring");
    const cursor = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ring = { x: cursor.x, y: cursor.y };

    let cursorAnimationFrameId;
    let particleTimeoutId;
    const canUseFinePointer = window.matchMedia("(pointer: fine)").matches;
    const onPointerMove = (event) => {
      cursor.x = event.clientX;
      cursor.y = event.clientY;
      cursorDot?.style.setProperty("--x", `${cursor.x}px`);
      cursorDot?.style.setProperty("--y", `${cursor.y}px`);

      if (!canUseFinePointer || particleTimeoutId) return;
      const particle = document.createElement("span");
      particle.className = "trail-particle";
      particle.style.left = `${event.clientX}px`;
      particle.style.top = `${event.clientY}px`;
      document.body.appendChild(particle);
      particleTimeoutId = window.setTimeout(() => {
        particle.remove();
        particleTimeoutId = undefined;
      }, 650);
    };

    const animateCursor = () => {
      ring.x += (cursor.x - ring.x) * 0.16;
      ring.y += (cursor.y - ring.y) * 0.16;
      cursorRing?.style.setProperty("--x", `${ring.x}px`);
      cursorRing?.style.setProperty("--y", `${ring.y}px`);
      cursorAnimationFrameId = requestAnimationFrame(animateCursor);
    };

    if (canUseFinePointer) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      animateCursor();
    }

    const magneticItems = document.querySelectorAll(".magnetic");
    const enter = () => document.body.classList.add("cursor-active");
    const leave = () => document.body.classList.remove("cursor-active");
    magneticItems.forEach((item) => {
      item.addEventListener("pointerenter", enter);
      item.addEventListener("pointerleave", leave);
    });

    const typed = [];
    let soapTimeoutId;
    const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    const konamiTyped = [];
    const onKeyDown = (event) => {
      typed.push(event.key.toLowerCase());
      if (typed.join("").slice(-4) === "soap") {
        document.body.classList.add("soap-mode");
        window.clearTimeout(soapTimeoutId);
        soapTimeoutId = window.setTimeout(() => document.body.classList.remove("soap-mode"), 2400);
      }

      konamiTyped.push(event.key);
      if (konamiTyped.length > konami.length) konamiTyped.shift();
      if (konamiTyped.join("|") === konami.join("|")) {
        document.body.classList.toggle("mayhem-mode");
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      lenis.destroy();
      cancelAnimationFrame(animationFrameId);
      cancelAnimationFrame(cursorAnimationFrameId);
      if (particleTimeoutId) window.clearTimeout(particleTimeoutId);
      window.clearTimeout(soapTimeoutId);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("keydown", onKeyDown);
      magneticItems.forEach((item) => {
        item.removeEventListener("pointerenter", enter);
        item.removeEventListener("pointerleave", leave);
      });
      document.querySelectorAll(".trail-particle").forEach((particle) => particle.remove());
      animationContext.revert();
      quoteSplits.forEach((split) => split.revert());
    };
  }, [enabled, onProgress]);
}
