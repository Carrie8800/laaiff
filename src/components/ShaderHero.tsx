"use client";

import { useEffect, useRef } from "react";

/**
 * Original, self-hosted WebGL shader background — no third-party CDN
 * dependency. Two layers, matching Carrie's brand reference:
 *
 * 1. A calm base gradient (near-black, pooling into green/purple/blue at
 *    the corners, fine film grain) with a slow diagonal "shine" sweep
 *    that loops across every ~20s — mirroring the reference image's
 *    moody gradient + soft light streak, rather than a busy multi-color
 *    aurora.
 * 2. A cursor "gravity" light: a soft warm glow that eases toward the
 *    mouse position with a bit of lag/weight (not a 1:1 snap), so it
 *    feels like it's being pulled toward the cursor rather than rigidly
 *    tracking it.
 *
 * Runs entirely client-side via raw WebGL — fails gracefully (falls back
 * to a plain dark background) if WebGL isn't available.
 */

const VERTEX_SRC = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SRC = `
  precision highp float;
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / u_resolution.y;
    vec2 p = uv;
    p.x *= aspect;

    // Calm base: near-black with three soft color pools, matching the
    // reference image (green dominant, purple top-left, blue lower-left).
    vec3 col = vec3(0.015, 0.02, 0.018);

    float greenPool = smoothstep(1.05, 0.0, distance(uv, vec2(0.72, 0.5)));
    col = mix(col, vec3(0.08, 0.32, 0.17), greenPool * 0.85);

    float purplePool = smoothstep(0.85, 0.0, distance(uv, vec2(0.05, 0.9)));
    col = mix(col, vec3(0.28, 0.10, 0.18), purplePool * 0.5);

    float bluePool = smoothstep(0.65, 0.0, distance(uv, vec2(0.02, 0.05)));
    col = mix(col, vec3(0.04, 0.15, 0.24), bluePool * 0.45);

    // Slow diagonal shine sweep — a soft band of light that travels
    // across the frame and loops, like a periodic sheen/glare pass.
    vec2 dir = normalize(vec2(1.0, 0.55));
    float diag = dot(uv - 0.5, dir);
    float sweep = fract(u_time * 0.045) * 3.2 - 1.1;
    float shine = smoothstep(0.22, 0.0, abs(diag - sweep));
    col += vec3(0.55, 0.85, 0.62) * shine * 0.45;

    // Fine film grain for texture.
    float grain = (hash(gl_FragCoord.xy + fract(u_time) * 97.0) - 0.5) * 0.035;
    col += grain;

    // Cursor "gravity" light — u_mouse already arrives eased/lagged from
    // JS, so this just renders it as a soft two-layer glow.
    vec2 mouseP = u_mouse;
    mouseP.x *= aspect;
    float d = distance(p, mouseP);
    float glowTight = smoothstep(0.13, 0.0, d);
    float glowSoft = smoothstep(0.42, 0.0, d);
    col += vec3(1.0, 0.97, 0.85) * glowTight * 0.16;
    col += vec3(0.65, 0.9, 0.72) * glowSoft * 0.07;

    // Gentle vignette to keep hero text readable at the edges.
    float vig = smoothstep(1.2, 0.3, length(uv - 0.5));
    col *= vig * 0.8 + 0.4;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn("Shader compile error:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function ShaderHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", { antialias: true, alpha: false });
    if (!gl) {
      console.warn("WebGL unavailable — shader hero falls back to plain background.");
      return;
    }

    const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SRC);
    const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SRC);
    if (!vertexShader || !fragmentShader) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn("Shader link error:", gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);

    // Fullscreen triangle (covers the viewport without needing 2 triangles).
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    const positionLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

    const resolutionLoc = gl.getUniformLocation(program, "u_resolution");
    const timeLoc = gl.getUniformLocation(program, "u_time");
    const mouseLoc = gl.getUniformLocation(program, "u_mouse");

    let targetMouse = [0.5, 0.5];
    let mouse = [0.5, 0.5];

    function resize() {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const displayWidth = Math.round(canvas.clientWidth * dpr);
      const displayHeight = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
        canvas.width = displayWidth;
        canvas.height = displayHeight;
        gl!.viewport(0, 0, displayWidth, displayHeight);
      }
    }

    function handlePointerMove(e: PointerEvent) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      targetMouse = [
        (e.clientX - rect.left) / rect.width,
        1 - (e.clientY - rect.top) / rect.height,
      ];
    }

    window.addEventListener("resize", resize);
    canvas.addEventListener("pointermove", handlePointerMove);
    resize();

    let rafId = 0;
    const start = performance.now();

    function render(now: number) {
      const t = (now - start) / 1000;
      // Ease the mouse toward its target with a bit of weight/lag — the
      // "gravity" feel — rather than snapping to the cursor instantly.
      mouse = [
        mouse[0] + (targetMouse[0] - mouse[0]) * 0.045,
        mouse[1] + (targetMouse[1] - mouse[1]) * 0.045,
      ];

      gl!.uniform2f(resolutionLoc, canvas!.width, canvas!.height);
      gl!.uniform1f(timeLoc, t);
      gl!.uniform2f(mouseLoc, mouse[0], mouse[1]);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);

      rafId = requestAnimationFrame(render);
    }
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", handlePointerMove);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="shader-canvas"
      className="w-full h-full block absolute inset-0"
      aria-hidden="true"
    />
  );
}
