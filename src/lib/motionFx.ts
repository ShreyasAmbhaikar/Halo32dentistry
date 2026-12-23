import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface MotionFxSettings {
  motion_fx_motion_fx_scrolling?: string;
  motion_fx_translateY_effect?: string;
  motion_fx_translateY_direction?: string;
  motion_fx_translateY_speed?: { size?: number };
  motion_fx_translateY_affectedRange?: { sizes?: { start?: number; end?: number } };
  motion_fx_translateX_effect?: string;
  motion_fx_translateX_direction?: string;
  motion_fx_translateX_speed?: { size?: number };
  motion_fx_translateX_affectedRange?: { sizes?: { start?: number; end?: number } };
  motion_fx_rotateZ_effect?: string;
  motion_fx_rotateZ_direction?: string;
  motion_fx_rotateZ_speed?: { size?: number };
  motion_fx_rotateZ_affectedRange?: { sizes?: { start?: number; end?: number } };
  motion_fx_scale_effect?: string;
  motion_fx_scale_direction?: string;
  motion_fx_scale_speed?: { size?: number };
  motion_fx_scale_range?: { sizes?: { start?: number; end?: number } };
  motion_fx_opacity_effect?: string;
}

/**
 * Replicates Elementor Pro's reversible scroll-driven Motion Effects
 * (`translateY`, `translateX`, `rotateZ`, `scale`, and `affectedRange: start..end`)
 * using GPU-accelerated GSAP ScrollTrigger scrub so animations smoothly enter
 * on scroll down and reverse seamlessly on scroll up.
 */
export function initElementorMotionFx(root: HTMLElement): () => void {
  const reduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return () => {};

  const ctx = gsap.context(() => {
    const nodes = root.querySelectorAll<HTMLElement>('[data-settings*="motion_fx_motion_fx_scrolling"]');
    nodes.forEach((el) => {
      const raw = el.getAttribute("data-settings");
      if (!raw) return;
      let s: MotionFxSettings;
      try {
        s = JSON.parse(raw);
      } catch {
        return;
      }
      if (s.motion_fx_motion_fx_scrolling !== "yes") return;

      const hasY = s.motion_fx_translateY_effect === "yes";
      const hasX = s.motion_fx_translateX_effect === "yes";
      const hasRot = s.motion_fx_rotateZ_effect === "yes";
      const hasScale = s.motion_fx_scale_effect === "yes";

      // Determine affected viewport range (e.g., start: 0%, end: 50% -> enters bottom, settles at center!)
      const rangeStart =
        s.motion_fx_translateY_affectedRange?.sizes?.start ??
        s.motion_fx_translateX_affectedRange?.sizes?.start ??
        s.motion_fx_rotateZ_affectedRange?.sizes?.start ??
        s.motion_fx_scale_range?.sizes?.start ??
        0;
      const rangeEnd =
        s.motion_fx_translateY_affectedRange?.sizes?.end ??
        s.motion_fx_translateX_affectedRange?.sizes?.end ??
        s.motion_fx_rotateZ_affectedRange?.sizes?.end ??
        s.motion_fx_scale_range?.sizes?.end ??
        100;

      // Convert Elementor viewport percentage (0 = bottom of viewport, 50 = center, 100 = top)
      // to GSAP ScrollTrigger start/end strings
      const startPos = `top ${100 - rangeStart}%`;
      const endPos = rangeEnd <= 60 ? `center ${100 - rangeEnd}%` : `bottom ${100 - rangeEnd}%`;

      const fromVars: gsap.TweenVars = { force3D: true };
      const toVars: gsap.TweenVars = { ease: "none", force3D: true };

      if (hasY) {
        const speed = Number(s.motion_fx_translateY_speed?.size ?? 3);
        const dir = s.motion_fx_translateY_direction === "negative" ? -1 : 1;
        // At 0% (entering from bottom), shifted down/up; settles cleanly to y: 0 at rangeEnd
        if (rangeEnd <= 60) {
          fromVars.y = speed * 32 * dir;
          toVars.y = 0;
        } else {
          fromVars.y = -speed * 16 * dir;
          toVars.y = speed * 16 * dir;
        }
      }

      if (hasX) {
        const speed = Number(s.motion_fx_translateX_speed?.size ?? 3);
        // Elementor direction "negative" moves from left (-X) toward 0 as it enters
        const dir = s.motion_fx_translateX_direction === "negative" ? -1 : 1;
        if (rangeEnd <= 60) {
          fromVars.x = speed * 34 * dir;
          toVars.x = 0;
        } else {
          fromVars.x = speed * 18 * dir;
          toVars.x = -speed * 18 * dir;
        }
      }

      if (hasRot) {
        const speed = Number(s.motion_fx_rotateZ_speed?.size ?? 0.2);
        // Elementor rotateZ speed 0.2 over 0..50% produces ~+7deg tilt settling smoothly to 0deg
        const dir = s.motion_fx_rotateZ_direction === "negative" ? -1 : 1;
        const angle = Math.max(4, Math.abs(speed) * 36) * dir;
        if (rangeEnd <= 60) {
          fromVars.rotation = angle;
          toVars.rotation = 0;
        } else {
          fromVars.rotation = -angle / 2;
          toVars.rotation = angle / 2;
        }
      }

      if (hasScale) {
        const speed = Number(s.motion_fx_scale_speed?.size ?? -1);
        const delta = Math.min(0.14, Math.max(0.05, Math.abs(speed) * 0.08));
        if (s.motion_fx_scale_direction === "out-in" || speed < 0) {
          fromVars.scale = 1 - delta;
          toVars.scale = 1;
        } else {
          fromVars.scale = 1 + delta;
          toVars.scale = 1;
        }
      }

      if (!hasY && !hasX && !hasRot && !hasScale) {
        fromVars.y = 24;
        toVars.y = -24;
      }

      el.style.willChange = "transform";

      gsap.fromTo(el, fromVars, {
        ...toVars,
        scrollTrigger: {
          trigger: el,
          start: startPos,
          end: endPos,
          scrub: 0.65,
          invalidateOnRefresh: true,
        },
      });
    });
  }, root);

  return () => ctx.revert();
}
