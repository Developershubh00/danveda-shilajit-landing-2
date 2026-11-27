import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

/**
 * Realistic bottle: the real product photo (cap + amber glass) with the
 * label drawn on a <canvas> using a cylindrical projection, so it can turn
 * through 360° and show the real back label (composition, dosage, barcode).
 *
 * Box size: 245 x 503 px (scaled with transforms by GSAP).
 * Label window inside the photo: left 18.5, top 175, 203 x 278.
 */
export const BOTTLE_W = 245;
export const BOTTLE_H = 503;

const LABEL = { left: 18.5, top: 175, w: 203, h: 278 };
const PANEL = 560; // texture px per 180° (front panel, back panel)
const TEX_W = PANEL * 3; // [front | back | front] for safe wrapping
const THETA_MAX = (78 * Math.PI) / 180; // visible half-angle used when unwrapping

const Bottle = forwardRef(function Bottle(_, ref) {
  const canvasRef = useRef(null);
  const state = useRef({ tex: null, rot: 0, drawn: null });

  const draw = () => {
    const s = state.current;
    const c = canvasRef.current;
    if (!c || !s.tex) return;
    if (s.drawn === s.rot) return;
    s.drawn = s.rot;
    const ctx = c.getContext('2d');
    const W = c.width;
    const H = c.height;
    const texH = s.tex.naturalHeight;
    const sinT = Math.sin(THETA_MAX);
    const k = 90 / (THETA_MAX * (180 / Math.PI)); // map view-angle to panel-angle
    const loop = PANEL * 2;

    const texX = (i) => {
      const sx = ((i + 0.5) / W) * 2 - 1;
      const th = Math.asin(Math.max(-1, Math.min(1, sx * sinT))) * (180 / Math.PI); // degrees
      const phi = s.rot + th * k;
      return PANEL / 2 + (phi / 180) * PANEL;
    };

    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < W; i++) {
      const a = texX(i);
      const b = texX(i + 1);
      let sx = ((a % loop) + loop) % loop;
      const sw = Math.max(0.5, Math.abs(b - a));
      if (sx + sw > TEX_W) sx = TEX_W - sw;
      ctx.drawImage(s.tex, sx, 0, sw, texH, i, 0, 1, H);
    }
  };

  useImperativeHandle(ref, () => ({
    get el() {
      return wrapRef.current;
    },
    setRotation(deg) {
      state.current.rot = Math.round(deg * 4) / 4;
      draw();
    },
  }));

  const wrapRef = useRef(null);

  useEffect(() => {
    const c = canvasRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(LABEL.w * dpr * 1.6); // extra res: the bottle is often scaled up
    c.height = Math.round(LABEL.h * dpr * 1.6);
    const img = new Image();
    img.src = '/images/label-texture.jpg';
    img.onload = () => {
      state.current.tex = img;
      state.current.drawn = null;
      draw();
    };
  }, []);

  return (
    <div className="bottle" ref={wrapRef} aria-hidden="true">
      <div className="bottle-glow" />
      <div className="bottle-float">
        <div className="bottle-inner">
          <img className="bottle-photo" src="/images/bottle.png" alt="" draggable="false" />
          <canvas
            ref={canvasRef}
            className="bottle-label"
            style={{ left: LABEL.left, top: LABEL.top, width: LABEL.w, height: LABEL.h }}
          />
          <div
            className="label-shade"
            style={{ left: LABEL.left, top: LABEL.top, width: LABEL.w, height: LABEL.h }}
          />
        </div>
      </div>
      <div className="bottle-shadow" />
    </div>
  );
});

export default Bottle;
