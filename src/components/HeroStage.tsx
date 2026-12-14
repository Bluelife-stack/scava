"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { CAFE_CONTENT } from "@/content/cafe-content";
import { ensureGsapRegistered, prefersReducedMotion } from "@/lib/motion";

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

/**
 * MOKA `FluidTrailText` WebGL Fragment Shader (Analytical 32-bit Metaball Oil Lens):
 * - Computes an infinitely smooth floating-point viscous field across 28 pointer droplets
 *   (zero 8-bit banding, zero canvas pixelation, zero discrete stroke circles).
 * - Uses the analytical fluid surface gradient to refract both background photography layers AND
 *   the chunky Modak bubble wordmark with glossy liquid highlights + hollow outlined lettering inside the lens.
 */
const MAX_DROPS = 28;

const FRAG_SRC = `
precision highp float;
varying vec2 v_uv;

uniform sampler2D u_texA;
uniform sampler2D u_texB;
uniform sampler2D u_logo;
uniform vec2 u_res;
uniform vec2 u_imgARes;
uniform vec2 u_imgBRes;
uniform vec2 u_logoTexel;
uniform float u_jelly;
uniform float u_time;
uniform vec3 u_pts[${MAX_DROPS}];
uniform float u_lives[${MAX_DROPS}];

vec2 coverUv(vec2 uv, vec2 viewRes, vec2 imgRes) {
  float viewAspect = viewRes.x / max(1.0, viewRes.y);
  float imgAspect = imgRes.x / max(1.0, imgRes.y);
  vec2 scale = vec2(1.0);
  if (imgAspect > viewAspect) {
    scale.x = viewAspect / imgAspect;
  } else {
    scale.y = imgAspect / viewAspect;
  }
  return (uv - 0.5) * scale + 0.5;
}

float fluidField(vec2 uv) {
  float aspect = u_res.x / max(1.0, u_res.y);
  // Subtle organic liquid meniscus undulation
  vec2 wob = vec2(
    sin(uv.y * 20.0 + u_time * 1.6) + 0.5 * cos(uv.y * 34.0 - u_time * 1.1),
    cos(uv.x * 18.0 - u_time * 1.4) + 0.5 * sin(uv.x * 30.0 + u_time * 1.2)
  ) * 0.0055;
  vec2 p = uv + wob;

  float field = 0.0;
  for (int i = 0; i < ${MAX_DROPS}; i++) {
    float life = u_lives[i];
    if (life > 0.002) {
      vec2 center = u_pts[i].xy;
      float r = max(0.035, u_pts[i].z);
      vec2 d = p - center;
      d.x *= aspect;
      float d2 = dot(d, d);
      field += life * exp(-d2 / (r * r));
    }
  }
  return field;
}

void main() {
  vec2 uv = vec2(v_uv.x, 1.0 - v_uv.y);

  // Analytical central-difference gradient in 32-bit float space (silky smooth normals)
  float eps = 0.004;
  float fC = fluidField(uv);
  float fL = fluidField(uv - vec2(eps, 0.0));
  float fR = fluidField(uv + vec2(eps, 0.0));
  float fU = fluidField(uv - vec2(0.0, eps));
  float fD = fluidField(uv + vec2(0.0, eps));

  vec2 grad = vec2(fR - fL, fD - fU) * 0.5;
  float gradMag = length(grad);

  // Smooth oily reveal mask with soft feathered edge (zero hard rings or stair-steps)
  float revealMask = smoothstep(0.42, 0.68, fC);

  // Refractive displacement peaks along the oil meniscus curvature
  vec2 lensUv = uv - grad * 0.14;
  vec2 uvA = coverUv(uv - grad * 0.04, u_res, u_imgARes);
  vec2 uvB = coverUv(lensUv, u_res, u_imgBRes);

  vec3 colA = texture2D(u_texA, clamp(uvA, 0.0, 1.0)).rgb;
  vec3 colB = texture2D(u_texB, clamp(uvB, 0.0, 1.0)).rgb;

  vec3 scene = mix(colA, colB, revealMask);

  // Dark bottom contrast scrim matching MOKA readability under statement copy
  scene *= mix(0.88, 0.58, smoothstep(0.42, 1.0, uv.y));

  // Glossy specular sheen along fluid crest
  float crest = smoothstep(0.32, 0.58, fC) * (1.0 - smoothstep(0.58, 0.85, fC));
  scene += vec3(1.0, 0.98, 0.66) * clamp(gradMag * 0.45 + crest * 0.09, 0.0, 0.18);

  // Sample crisp Modak wordmark with jelly shear + smooth fluid lens distortion
  float jellyShear = u_jelly * 0.16 * sin(uv.y * 6.0 + u_time * 4.0);
  vec2 logoUv = vec2(
    uv.x + jellyShear - grad.x * 0.16,
    uv.y - grad.y * 0.16
  );

  vec4 logoC = texture2D(u_logo, clamp(logoUv, 0.0, 1.0));
  float lL = texture2D(u_logo, clamp(logoUv - vec2(u_logoTexel.x * 2.5, 0.0), 0.0, 1.0)).a;
  float lR = texture2D(u_logo, clamp(logoUv + vec2(u_logoTexel.x * 2.5, 0.0), 0.0, 1.0)).a;
  float lU = texture2D(u_logo, clamp(logoUv - vec2(0.0, u_logoTexel.y * 2.5), 0.0, 1.0)).a;
  float lD = texture2D(u_logo, clamp(logoUv + vec2(0.0, u_logoTexel.y * 2.5), 0.0, 1.0)).a;

  // Solid #FFFFA8 outside the droplet; razor-clean hollow outline inside the oil lens
  float edge = smoothstep(0.15, 0.7, abs(lR - lL) + abs(lD - lU));
  float fillAlpha = logoC.a * (1.0 - revealMask * 0.95);
  float outlineAlpha = edge * revealMask;
  float finalLogoAlpha = clamp(max(fillAlpha, outlineAlpha), 0.0, 1.0);

  vec3 butter = vec3(1.0, 1.0, 0.659);
  vec3 finalCol = mix(scene, butter, finalLogoAlpha);

  gl_FragColor = vec4(finalCol, 1.0);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export default function HeroStage() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameBoxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const jellyAmpRef = useRef<number>(1.0);
  const dropsRef = useRef<Array<{ x: number; y: number; r: number; life: number }>>([]);
  const lastPtrRef = useRef<{ x: number; y: number } | null>(null);
  const [webglReady, setWebglReady] = useState(false);
  const [istTime, setIstTime] = useState("open daily");

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }).format(new Date());
        setIstTime(formatted.toLowerCase());
      } catch {
        setIstTime("open daily");
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const frameBox = frameBoxRef.current;
    if (!canvas || !frameBox || prefersReducedMotion()) return;

    const gl = canvas.getContext("webgl", { alpha: false, antialias: true });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const createTex = (unit: number) => {
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([54, 38, 24, 255])
      );
      return tex;
    };

    const texA = createTex(0);
    const texB = createTex(1);
    const texLogo = createTex(2);

    gl.uniform1i(gl.getUniformLocation(prog, "u_texA"), 0);
    gl.uniform1i(gl.getUniformLocation(prog, "u_texB"), 1);
    gl.uniform1i(gl.getUniformLocation(prog, "u_logo"), 2);

    const uResLoc = gl.getUniformLocation(prog, "u_res");
    const uImgAResLoc = gl.getUniformLocation(prog, "u_imgARes");
    const uImgBResLoc = gl.getUniformLocation(prog, "u_imgBRes");
    const uLogoTexelLoc = gl.getUniformLocation(prog, "u_logoTexel");
    const uJellyLoc = gl.getUniformLocation(prog, "u_jelly");
    const uTimeLoc = gl.getUniformLocation(prog, "u_time");
    const uPtsLoc = gl.getUniformLocation(prog, "u_pts[0]");
    const uLivesLoc = gl.getUniformLocation(prog, "u_lives[0]");

    const ptsArr = new Float32Array(MAX_DROPS * 3);
    const livesArr = new Float32Array(MAX_DROPS);
    let logoW = 1200;
    let logoH = 750;

    let imgARes = [1600, 1067];
    let imgBRes = [1600, 1067];
    let cancelled = false;

    const loadImg = (src: string, unit: number, tex: WebGLTexture | null, onDim: (w: number, h: number) => void) => {
      const im = new window.Image();
      im.src = src;
      im.onload = () => {
        if (cancelled || !tex) return;
        onDim(im.naturalWidth || 1600, im.naturalHeight || 1067);
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      };
    };

    loadImg(CAFE_CONTENT.hero.primaryImage, 0, texA, (w, h) => {
      imgARes = [w, h];
    });
    loadImg(CAFE_CONTENT.hero.secondaryImage, 1, texB, (w, h) => {
      imgBRes = [w, h];
    });

    // Offscreen 2D Canvas for Modak chunky bubble wordmark texture (or supplied logo image)
    const logoCanvas = document.createElement("canvas");
    const logoCtx = logoCanvas.getContext("2d");

    const drawLogoTexture = () => {
      if (!logoCtx || !texLogo || cancelled) return;
      const rect = frameBox.getBoundingClientRect();
      logoW = Math.max(800, Math.min(2048, Math.floor(rect.width * 1.4)));
      logoH = Math.max(540, Math.min(1300, Math.floor(rect.height * 1.4)));
      logoCanvas.width = logoW;
      logoCanvas.height = logoH;
      logoCtx.clearRect(0, 0, logoW, logoH);

      const fontSize = Math.min(logoW * 0.255, logoH * 0.34);
      logoCtx.font = `400 ${fontSize}px Modak, cursive`;
      logoCtx.textAlign = "center";
      logoCtx.textBaseline = "middle";
      logoCtx.fillStyle = "#FFFFA8";
      logoCtx.fillText(CAFE_CONTENT.brand.name, logoW / 2, logoH * 0.45);

      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, texLogo);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, logoCanvas);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(drawLogoTexture);
    }
    drawLogoTexture();

    const syncSize = () => {
      const rect = frameBox.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      drawLogoTexture();
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(frameBox);

    let visible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(frameBox);

    setWebglReady(true);

    let rafId = 0;
    const startTime = performance.now();
    let prevNow = startTime;

    const frame = (now: number) => {
      if (cancelled) return;
      rafId = window.requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0.001, (now - prevNow) / 1000));
      prevNow = now;
      if (!visible) return;

      // Smooth continuous exponential decay on all analytical oil droplets
      const drops = dropsRef.current;
      const decay = Math.exp(-dt * 1.15);
      for (let i = drops.length - 1; i >= 0; i -= 1) {
        drops[i].life *= decay;
        if (drops[i].life < 0.004) drops.splice(i, 1);
      }

      ptsArr.fill(0);
      livesArr.fill(0);
      const count = Math.min(MAX_DROPS, drops.length);
      for (let i = 0; i < count; i += 1) {
        const d = drops[drops.length - 1 - i];
        ptsArr[i * 3] = d.x;
        ptsArr[i * 3 + 1] = d.y;
        ptsArr[i * 3 + 2] = d.r;
        livesArr[i] = d.life;
      }

      // Decay opening jelly distortion smoothly
      jellyAmpRef.current *= Math.exp(-dt * 2.4);
      if (jellyAmpRef.current < 0.004) jellyAmpRef.current = 0;

      gl.uniform2f(uResLoc, canvas.width, canvas.height);
      gl.uniform2f(uImgAResLoc, imgARes[0], imgARes[1]);
      gl.uniform2f(uImgBResLoc, imgBRes[0], imgBRes[1]);
      gl.uniform2f(uLogoTexelLoc, 1 / logoW, 1 / logoH);
      gl.uniform1f(uJellyLoc, jellyAmpRef.current);
      gl.uniform1f(uTimeLoc, (now - startTime) * 0.001);
      gl.uniform3fv(uPtsLoc, ptsArr);
      gl.uniform1fv(uLivesLoc, livesArr);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const queuePointer = (clientX: number, clientY: number) => {
    const box = frameBoxRef.current;
    if (!box || prefersReducedMotion()) return;
    const rect = box.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    const ny = Math.max(0, Math.min(1, (clientY - rect.top) / Math.max(1, rect.height)));

    const prev = lastPtrRef.current;
    const drops = dropsRef.current;
    if (prev) {
      const dx = nx - prev.x;
      const dy = ny - prev.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.01) {
        const speedR = Math.min(0.115, 0.072 + dist * 0.14);
        drops.push({ x: nx, y: ny, r: speedR, life: 1.0 });
        if (drops.length > MAX_DROPS) drops.shift();
      }
      if (ny > 0.25 && ny < 0.62 && dist > 0.012) {
        jellyAmpRef.current = Math.min(0.65, jellyAmpRef.current + 0.14);
      }
    } else {
      drops.push({ x: nx, y: ny, r: 0.08, life: 1.0 });
      if (drops.length > MAX_DROPS) drops.shift();
    }
    lastPtrRef.current = { x: nx, y: ny };
  };

  useGSAP(
    () => {
      ensureGsapRegistered();
      const el = sectionRef.current;
      if (!el) return;

      if (prefersReducedMotion()) {
        el.setAttribute("data-sc-verify-state", "hero-reduced-static");
        return;
      }

      const chars = gsap.utils.toArray<HTMLElement>(".hero-char", el);
      if (chars.length > 0) {
        gsap.fromTo(
          chars,
          { scale: 0 },
          {
            scale: 1,
            duration: 0.42,
            stagger: 0.008,
            delay: 0.12,
            ease: "back.out(1.7)",
            clearProps: "transform",
          }
        );
      }

      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        if (frameBoxRef.current) {
          gsap.to(frameBoxRef.current, {
            scale: 0.975,
            borderRadius: "24px",
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: "bottom top",
              scrub: 0.35,
              onUpdate: (self) => {
                el.setAttribute("data-sc-verify-state", `hero-p-${Math.round(self.progress * 100)}`);
              },
            },
          });
        }
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="hero"
      ref={sectionRef}
      data-sc-verify-state="hero-p-0"
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") queuePointer(e.clientX, e.clientY);
      }}
      onPointerDown={(e) => queuePointer(e.clientX, e.clientY)}
      onPointerLeave={() => {
        lastPtrRef.current = null;
      }}
      className="relative flex min-h-[100svh] w-full bg-[var(--color-taupe)] p-1.5"
    >
      <div
        ref={frameBoxRef}
        className="relative flex min-h-[calc(100svh-12px)] w-full flex-col justify-end overflow-hidden rounded-[16px] bg-[var(--color-espresso)] px-5 pt-20 pb-7 md:px-14 md:pb-8"
      >
        {/* Static LCP Fallback Image + Modak Wordmark (hidden gracefully once WebGL2 shader draws live) */}
        <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
          <Image
            src={CAFE_CONTENT.hero.primaryImage}
            alt="Concept visual of SCAVA espresso pouring into iced milk beside warm café bar"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          {!webglReady && (
            <div className="absolute inset-0 flex items-center justify-center pb-14">
              <span className="font-brand text-[clamp(7rem,22vw,18rem)] leading-none text-[var(--color-butter)] lowercase">
                {CAFE_CONTENT.brand.name}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#362618]/25 via-transparent to-[#24180E]/75" />
        </div>

        {/* MOKA WebGL2 FluidTrailText Shader Canvas */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] block h-full w-full"
        />

        {/* MOKA Foreground Typography Stack: Lower Condensed Statement + Bottom Corner Metadata */}
        <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-center gap-7">
          <h1
            aria-label={CAFE_CONTENT.hero.statement}
            className="font-display max-w-[33ch] text-center text-[clamp(1.75rem,3.9vw,3.625rem)] leading-[1.06] font-extrabold tracking-[0.04em] text-[var(--color-cream)] lowercase drop-shadow-[0_4px_20px_rgba(36,24,14,0.88)]"
          >
            <span aria-hidden="true">
              {CAFE_CONTENT.hero.statement.split(" ").map((word, wIdx, arr) => (
                <span key={`${word}-${wIdx}`} className="inline-block whitespace-nowrap">
                  {word.split("").map((ch, cIdx) => (
                    <span key={`${wIdx}-${cIdx}`} className="hero-char inline-block origin-center">
                      {ch}
                    </span>
                  ))}
                  {wIdx < arr.length - 1 ? "\u00A0" : ""}
                </span>
              ))}
            </span>
          </h1>

          <div className="flex w-full items-end justify-between gap-4">
            <div className="font-display space-y-0.5 text-lg leading-tight font-bold tracking-[0.06em] text-[var(--color-cream)] capitalize md:text-xl">
              <p>
                {CAFE_CONTENT.hero.cityLabel} · {istTime}
              </p>
              <p>{CAFE_CONTENT.hero.hoursLine}</p>
            </div>

            <a
              href="#about"
              data-moka-cursor="dot"
              className="font-display pointer-events-auto inline-flex min-h-[44px] items-center gap-2.5 text-base font-bold tracking-[0.08em] text-[var(--color-cream)] lowercase transition-opacity hover:opacity-80"
            >
              <span
                className="relative inline-flex h-[34px] w-[3px] justify-center overflow-hidden rounded-full bg-white/25"
                aria-hidden="true"
              >
                <span className="animate-scroll-pill h-[14px] w-[3px] rounded-full bg-[var(--color-cream)]" />
              </span>
              scroll
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
