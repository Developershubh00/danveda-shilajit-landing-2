import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';

import Bottle, { BOTTLE_W, BOTTLE_H } from './components/Bottle.jsx';
import Mountains from './components/Mountains.jsx';
import { PRODUCT, INGREDIENTS, BENEFITS, BADGES } from './data.js';

gsap.registerPlugin(ScrollTrigger, useGSAP);


/* ---------- small helpers ---------- */

const Words = ({ text, className = '' }) => (
  <span className={`words ${className}`}>
    {text.split(' ').map((w, i) => (
      <span className="w" key={i}>
        <span className="wi">{w}</span>
      </span>
    ))}
  </span>
);

const Icon = ({ name }) => {
  const p = {
    bolt: <path d="M13 2 4 14h7l-1 8 9-12h-7z" />,
    flex: <path d="M6 15c0-4 2-9 6-11l2 3-2 2 3 2c3 0 5 2 5 5 0 3-3 5-7 5H9c-2 0-3-2-3-4z" />,
    shield: (
      <>
        <path d="M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5z" />
        <path d="M12 8v7M8.5 11.5h7" stroke="#0a1030" strokeWidth="2" />
      </>
    ),
    run: (
      <>
        <circle cx="15" cy="4" r="2" />
        <path d="m10 8 4-1 3 4 3 1-1 2-4-1-2-2-1 3 3 3-1 6h-2l1-5-3-2-2 4H5l3-7z" />
      </>
    ),
  }[name];
  return (
    <svg viewBox="0 0 24 24" className="icon" fill="currentColor" aria-hidden="true">
      {p}
    </svg>
  );
};

/* ---------- pose maths ----------
 * Every element with [data-anchor] is a "landing spot" for the bottle.
 * For each one we work out where it will be on screen at the moment its
 * section reaches the top of the viewport. The bottle (position: fixed)
 * is then tweened between those spots on one scrubbed timeline, so it
 * always lands exactly on the anchors whatever the screen size.
 */
function computePoses() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const anchors = [...document.querySelectorAll('[data-anchor]')];
  return anchors.map((a) => {
    const section = a.closest('[data-section]');
    const root = a.closest('[data-pose-root]') || section;
    const secTop = section.getBoundingClientRect().top + window.scrollY;
    const t = Math.min(secTop, maxScroll);
    const ar = a.getBoundingClientRect();
    const rr = root.getBoundingClientRect();
    const rootTopAtT = root === section ? secTop - t : 0; // sticky roots sit at the top
    const cy = ar.top - rr.top + rootTopAtT + ar.height / 2;
    const cx = ar.left + ar.width / 2;
    // Sticky sections keep the bottle parked until their scroll story is finished
    const hold = root !== section ? Math.min(secTop + section.offsetHeight - window.innerHeight, maxScroll) : t;
    return {
      t,
      hold,
      x: cx - BOTTLE_W / 2,
      y: cy - BOTTLE_H / 2,
      scale: ar.height / BOTTLE_H,
      rotation: parseFloat(a.dataset.rot || 0),
    };
  });
}

export default function App() {
  const main = useRef(null);
  const bottle = useRef(null);
  const [layoutKey, setLayoutKey] = useState(0);

  /* Smooth scrolling (Lenis) wired into GSAP's ticker */
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  /* Rebuild the bottle path when layout changes (resize, fonts, images) */
  useEffect(() => {
    let id;
    const bump = () => {
      clearTimeout(id);
      id = setTimeout(() => setLayoutKey((k) => k + 1), 250);
    };
    window.addEventListener('resize', bump);
    window.addEventListener('load', bump);
    document.fonts?.ready.then(bump);
    return () => {
      window.removeEventListener('resize', bump);
      window.removeEventListener('load', bump);
    };
  }, []);

  /* ---------- bottle journey + label spin ---------- */
  useGSAP(
    () => {
      const b = bottle.current.el;
      const poses = computePoses();
      if (!poses.length) return;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const first = poses[0];

      gsap.set(b, { x: first.x, y: first.y, scale: first.scale, rotation: first.rotation, transformOrigin: '50% 50%' });

      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: { start: 0, end: maxScroll, scrub: 1.1 },
      });
      for (let k = 1; k < poses.length; k++) {
        const prev = poses[k - 1];
        const p = poses[k];
        const start = Math.max(prev.hold, prev.t);
        const gap = Math.max(p.t - start, 1);
        tl.to(b, { x: p.x, y: p.y, scale: p.scale, rotation: p.rotation, duration: gap * 0.7 }, start + gap * 0.18);
      }
      tl.set({}, {}, maxScroll); // timeline length == scroll length

      // Label spin: slow idle turn + extra turn driven by scrolling (degrees)
      let shown = 0;
      let idle = 0;
      const tick = () => {
        idle += 0.12;
        const target = window.scrollY * 0.22 + idle;
        shown += (target - shown) * 0.08;
        bottle.current?.setRotation(shown);
      };
      gsap.ticker.add(tick);
      return () => gsap.ticker.remove(tick);
    },
    { scope: main, dependencies: [layoutKey], revertOnUpdate: true }
  );

  /* ---------- one-time section animations ---------- */
  useGSAP(
    () => {
      // Intro: bottle drops in, hero copy rises
      const intro = gsap.timeline({ delay: 0.2 });
      intro
        .from('.bottle-inner', { yPercent: -160, rotation: -25, opacity: 0, duration: 1.4, ease: 'back.out(1.3)' })
        .from('.hero .eyebrow, .hero .hero-logo, .hero .brandline', { y: 30, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'power3.out' }, 0.3)
        .from('.hero h1 .wi', { yPercent: 110, stagger: 0.06, duration: 0.9, ease: 'power4.out' }, 0.45)
        .from('.hero .sub, .hero .hero-ctas, .hero .scroll-cue', { y: 24, opacity: 0, stagger: 0.12, duration: 0.8 }, 0.9);

      // Gentle float forever
      gsap.to('.bottle-float', { y: -14, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });

      // Stars twinkle
      gsap.utils.toArray('.star').forEach((s) =>
        gsap.to(s, { opacity: gsap.utils.random(0.15, 1), duration: gsap.utils.random(1, 3), repeat: -1, yoyo: true, ease: 'sine.inOut' })
      );

      // Mountain parallax
      gsap.to('.mtn-back', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.mtn-mid', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero-copy', { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

      // Headline word reveals in story chapters
      gsap.utils.toArray('.chapter h2').forEach((h) => {
        gsap.from(h.querySelectorAll('.wi'), {
          yPercent: 110,
          stagger: 0.05,
          duration: 0.9,
          ease: 'power4.out',
          scrollTrigger: { trigger: h, start: 'top 80%', toggleActions: 'play none none reverse' },
        });
      });

      // Generic reveal
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 40,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' },
        });
      });

      // Origin: resin "drip" line grows with scroll
      gsap.fromTo(
        '.drip',
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.origin', start: 'top 70%', end: 'bottom 60%', scrub: true } }
      );

      // Big chapter numerals drift
      gsap.utils.toArray('.chapter-num').forEach((n) =>
        gsap.fromTo(n, { yPercent: 40 }, { yPercent: -40, ease: 'none', scrollTrigger: { trigger: n.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } })
      );

      // Ingredients: sticky scene, ring draws, cards appear one by one
      const ring = document.querySelector('.ring-path');
      if (ring) {
        const len = ring.getTotalLength();
        gsap.set(ring, { strokeDasharray: len, strokeDashoffset: len });
      }
      const ingTl = gsap.timeline({
        scrollTrigger: { trigger: '.ingredients', start: 'top top', end: 'bottom bottom', scrub: 0.8 },
      });
      ingTl.to('.ring-path', { strokeDashoffset: 0, duration: 1, ease: 'none' });
      gsap.utils.toArray('.ing').forEach((card, i) => {
        ingTl.from(card, { opacity: 0, scale: 0.6, y: 40, duration: 0.6, ease: 'back.out(1.6)' }, 0.4 + i * 0.7);
        ingTl.call(
          () => {
            const c = document.querySelector('.ing-counter b');
            if (c) c.textContent = String(i + 1).padStart(2, '0');
          },
          null,
          0.4 + i * 0.7
        );
      });
      ingTl.to({}, { duration: 0.8 });

      // Benefits stagger
      gsap.from('.benefit', {
        y: 60,
        opacity: 0,
        stagger: 0.12,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.benefit-grid', start: 'top 80%', toggleActions: 'play none none reverse' },
      });

      // Ritual steps
      gsap.from('.step', {
        x: -50,
        opacity: 0,
        stagger: 0.15,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.steps', start: 'top 80%', toggleActions: 'play none none reverse' },
      });

      // Marquee
      gsap.to('.marquee-track', { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
    },
    { scope: main }
  );

  const goTo = (sel) => (e) => {
    e.preventDefault();
    window.__lenis?.scrollTo(sel, { duration: 1.6 });
  };

  return (
    <div ref={main} className="page">
      {/* Fixed sky behind everything */}
      <div className="sky" aria-hidden="true">
        {Array.from({ length: 70 }).map((_, i) => (
          <span
            key={i}
            className="star"
            style={{
              left: `${(i * 37.7) % 100}%`,
              top: `${(i * 53.3) % 70}%`,
              width: i % 7 === 0 ? 3 : 2,
              height: i % 7 === 0 ? 3 : 2,
            }}
          />
        ))}
      </div>

      <header className="nav">
        <a href="#top" className="logo" onClick={goTo('#top')}>
          <img src="/images/logo.png" alt="Danveda" />
        </a>
        <nav>
          <a href="#origin" onClick={goTo('#origin')}>Story</a>
          <a href="#blend" onClick={goTo('#blend')}>Ingredients</a>
          <a href="#benefits" onClick={goTo('#benefits')}>Benefits</a>
          <a href="#buy" onClick={goTo('#buy')} className="nav-cta">Buy now</a>
        </nav>
      </header>

      {/* The travelling bottle */}
      <Bottle ref={bottle} />

      <main>
        {/* ---------- HERO ---------- */}
        <section className="hero" id="top" data-section>
          <Mountains />
          <div className="hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">Chapter 00 · The Ascent</p>
              <img className="hero-logo" src="/images/logo.png" alt="Danveda" />
              <p className="brandline">{PRODUCT.name}</p>
              <h1>
                <Words text="Strength from the" />
                <br />
                <Words text="roof of the world." className="gold" />
              </h1>
              <p className="sub">{PRODUCT.tagline}. Five Ayurvedic ingredients, one powerful shot.</p>
              <div className="hero-ctas">
                <a href="#buy" className="btn btn-gold" onClick={goTo('#buy')}>Shop Shilajit Shots</a>
                <a href="#origin" className="btn btn-ghost" onClick={goTo('#origin')}>Read the story ↓</a>
              </div>
            </div>
            <div className="anchor-slot hero-slot" data-anchor data-rot="0" />
          </div>
          <div className="scroll-cue">
            <span>Scroll</span>
            <i />
          </div>
        </section>

        {/* ---------- CHAPTER 1: ORIGIN ---------- */}
        <section className="chapter origin" id="origin" data-section>
          <div className="chapter-num">01</div>
          <div className="split">
            <div className="anchor-slot side-slot" data-anchor data-rot="-12" />
            <div className="copy">
              <p className="eyebrow">Chapter 01 · The Origin</p>
              <h2>
                <Words text="Born in stone," /> <Words text="shaped by centuries." className="gold" />
              </h2>
              <p data-reveal>
                High in the mountains, plant matter trapped in rock breaks down slowly over hundreds of years. In the
                summer heat it seeps out of the cliffs as a dark, mineral-rich resin.
              </p>
              <p data-reveal>
                Ayurveda calls it <em>Shilajit</em>, “the conqueror of mountains”, and has prized it as a Rasayana,
                a rejuvenating tonic, for thousands of years.
              </p>
              <div className="drip" aria-hidden="true" />
            </div>
          </div>
        </section>

        {/* ---------- CHAPTER 2: THE BLEND (sticky) ---------- */}
        <section className="ingredients" id="blend" data-section>
          <div className="sticky" data-pose-root>
            <div className="ing-head">
              <p className="eyebrow">Chapter 02 · The Blend</p>
              <h2 className="ing-title">
                Power of <span className="gold">5 Ayurvedic</span> Ingredients
              </h2>
              <p className="ing-counter">
                <b>00</b> / 05 <span>· each 10 ml contains</span>
              </p>
            </div>
            <div className="ing-stage">
              <svg className="ring" viewBox="0 0 600 600" aria-hidden="true">
                <circle className="ring-path" cx="300" cy="300" r="270" />
              </svg>
              <div className="anchor-slot center-slot" data-anchor data-rot="0" />
              {INGREDIENTS.map((ing, i) => (
                <div className={`ing ing-${i}`} key={ing.key}>
                  <div className="ing-img">
                    <img src={ing.img} alt={ing.name} />
                  </div>
                  <div className="ing-pill">
                    <strong>{ing.name}</strong>
                    <span>({ing.qty})</span>
                  </div>
                  <p>{ing.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- CHAPTER 3: BENEFITS ---------- */}
        <section className="chapter benefits" id="benefits" data-section>
          <div className="chapter-num">03</div>
          <div className="split reverse">
            <div className="copy">
              <p className="eyebrow">Chapter 03 · The Power</p>
              <h2>
                <Words text="One shot." /> <Words text="Four ways stronger." className="gold" />
              </h2>
              <div className="benefit-grid">
                {BENEFITS.map((b) => (
                  <div className="benefit" key={b.title}>
                    <div className="benefit-icon">
                      <Icon name={b.icon} />
                    </div>
                    <div>
                      <h3>{b.title}</h3>
                      <p>{b.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="anchor-slot side-slot" data-anchor data-rot="10" />
          </div>
        </section>

        {/* ---------- CHAPTER 4: RITUAL ---------- */}
        <section className="chapter ritual" id="ritual" data-section>
          <div className="chapter-num">04</div>
          <div className="split">
            <div className="anchor-slot side-slot small" data-anchor data-rot="-6" />
            <div className="copy">
              <p className="eyebrow">Chapter 04 · The Ritual</p>
              <h2>
                <Words text="Make it part of" /> <Words text="your every day." className="gold" />
              </h2>
              <ol className="steps">
                <li className="step">
                  <span>01</span>
                  <div>
                    <h3>Shake well</h3>
                    <p>The resin and honey settle, so give the bottle a good shake first.</p>
                  </div>
                </li>
                <li className="step">
                  <span>02</span>
                  <div>
                    <h3>Take 10 ml daily</h3>
                    <p>{PRODUCT.dosage}</p>
                  </div>
                </li>
                <li className="step">
                  <span>03</span>
                  <div>
                    <h3>Store it right</h3>
                    <p>Keep in a cool, dry place, out of reach of children. Stay consistent for best results.</p>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* ---------- TRUST MARQUEE ---------- */}
        <section className="marquee" data-section aria-label="Highlights">
          <div className="marquee-track">
            {Array.from({ length: 2 }).map((_, k) => (
              <div className="marquee-set" key={k}>
                <span>Pure Siberian Shilajit</span>✦<span>Swarn Bhasm</span>✦<span>Gokshura</span>✦<span>Ashwagandha</span>✦
                <span>Red Honey</span>✦<span>100% Natural</span>✦<span>No Added Chemicals</span>✦<span>Made in India</span>✦<span>Danveda Ayurvedic Pharma</span>✦
              </div>
            ))}
          </div>
        </section>

        {/* ---------- CTA ---------- */}
        <section className="cta" id="buy" data-section>
          <div className="split">
            <div className="anchor-slot cta-slot" data-anchor data-rot="-4" />
            <div className="copy" data-reveal>
              <p className="eyebrow">Chapter 05 · Your Ascent</p>
              <h2 className="cta-title">
                Begin your <span className="gold">ascent.</span>
              </h2>
              <p>
                Pure Siberian Shilajit, Swarn Bhasm, Gokshura, Ashwagandha & Red Honey, blended in one bottle.
              </p>
              <ul className="badges">
                {BADGES.map((b) => (
                  <li key={b}>✓ {b}</li>
                ))}
              </ul>
              <div className="price">{PRODUCT.price}</div>
              <div className="hero-ctas">
                <a href={PRODUCT.buyUrl} className="btn btn-gold">Buy now</a>
                <a href={PRODUCT.whatsapp} className="btn btn-ghost" target="_blank" rel="noreferrer">
                  Order on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ---------- FOOTER ---------- */}
      <footer className="footer" data-section>
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="anchor-slot footer-slot" data-anchor data-rot="0" />
            <div>
              <img className="footer-logo" src="/images/logo.png" alt="Danveda" />
              <p>Danveda Ayurvedic Pharma · Ghaziabad, Uttar Pradesh, India</p>
            </div>
          </div>
          <div className="footer-links">
            <div>
              <h4>Shop</h4>
              <a href="#buy">Shilajit Shots</a>
              <a href="#">All products</a>
            </div>
            <div>
              <h4>Company</h4>
              <a href="#">About Danveda</a>
              <a href="#">Contact</a>
            </div>
            <div>
              <h4>Policies</h4>
              <a href="#">Shipping</a>
              <a href="#">Privacy</a>
            </div>
          </div>
        </div>
        <p className="disclaimer">
          This product is an Ayurvedic formulation and is not intended to diagnose, treat, cure or prevent any disease.
          Consult a qualified physician before use, especially if pregnant, nursing or on medication.
        </p>
        <p className="copyright">© {new Date().getFullYear()} Danveda Ayurvedic Pharma. All rights reserved.</p>
      </footer>
    </div>
  );
}
