import { useEffect, useRef } from 'react';

const PRESETS = {
  morningSilk: {
    baseTop: '#fdf9f5',
    baseBot: '#f5e6e1',
    orb1: 'rgba(244, 206, 200, 0.65)',
    orb2: 'rgba(245, 224, 192, 0.62)',
    orb3: 'rgba(232, 208, 220, 0.45)',
    silkFill: 'rgba(255, 255, 255, 0.42)',
    silkStroke: 'rgba(184, 141, 88, 0.22)',
    rayColor: 'rgba(255, 248, 232, 0.55)',
    moteColor: '184, 141, 88'
  },
  rosegold: {
    baseTop: '#fdf0f4',
    baseBot: '#f5e1e8',
    orb1: 'rgba(240, 174, 196, 0.62)',
    orb2: 'rgba(246, 208, 176, 0.6)',
    orb3: 'rgba(218, 194, 240, 0.55)',
    silkFill: 'rgba(255, 250, 252, 0.36)',
    silkStroke: 'rgba(156, 65, 85, 0.2)',
    rayColor: 'rgba(255, 240, 246, 0.5)',
    moteColor: '156, 65, 85'
  },
  goldenHour: {
    baseTop: '#fbf4ea',
    baseBot: '#f1dec9',
    orb1: 'rgba(242, 202, 152, 0.58)',
    orb2: 'rgba(236, 184, 172, 0.52)',
    orb3: 'rgba(250, 232, 202, 0.65)',
    silkFill: 'rgba(255, 252, 244, 0.38)',
    silkStroke: 'rgba(184, 141, 88, 0.28)',
    rayColor: 'rgba(255, 242, 212, 0.55)',
    moteColor: '166, 118, 62'
  }
};

export default function SilkBackdrop({ bgPreset = 'morningSilk' }) {
  const canvasRef = useRef(null);
  const spotRef = useRef(null);
  const presetRef = useRef(PRESETS[bgPreset] || PRESETS.morningSilk);

  useEffect(() => {
    presetRef.current = PRESETS[bgPreset] || PRESETS.morningSilk;
  }, [bgPreset]);

  useEffect(() => {
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let curX = targetX;
    let curY = targetY;

    const onMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };
    window.addEventListener('mousemove', onMove);

    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext('2d') : null;
    let animId;

    if (ctx) {
      let W, H;
      const orbs = [
        { x: 0.82, y: 0.16, r: 0.5, vx: -0.00018, vy: 0.00015 },
        { x: 0.18, y: 0.68, r: 0.48, vx: 0.0002, vy: -0.00014 },
        { x: 0.52, y: 0.42, r: 0.44, vx: -0.00012, vy: 0.00018 }
      ];

      const motes = Array.from({ length: 42 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: Math.random() * 2.6 + 0.9,
        vy: -(Math.random() * 0.00022 + 0.00008),
        vx: (Math.random() - 0.5) * 0.00008,
        a: Math.random() * 0.28 + 0.08,
        phase: Math.random() * Math.PI * 2
      }));

      const resize = () => {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
      };
      window.addEventListener('resize', resize);
      resize();

      const draw = (time) => {
        const P = presetRef.current;
        curX += (targetX - curX) * 0.06;
        curY += (targetY - curY) * 0.06;
        if (spotRef.current) {
          spotRef.current.style.setProperty('--mx', `${curX}px`);
          spotRef.current.style.setProperty('--my', `${curY}px`);
        }

        // 1. Rich Sunlit Base Gradient
        const bgGrad = ctx.createLinearGradient(0, 0, W * 0.35, H);
        bgGrad.addColorStop(0, P.baseTop);
        bgGrad.addColorStop(1, P.baseBot);
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // 2. Soft Moving Luminous Orbs
        const orbColors = [P.orb1, P.orb2, P.orb3];
        orbs.forEach((o, idx) => {
          o.x += o.vx;
          o.y += o.vy;
          if (o.x < 0.05 || o.x > 0.95) o.vx *= -1;
          if (o.y < 0.05 || o.y > 0.95) o.vy *= -1;
          const rad = Math.max(W, H) * o.r;
          const g = ctx.createRadialGradient(o.x * W, o.y * H, 10, o.x * W, o.y * H, rad);
          g.addColorStop(0, orbColors[idx]);
          g.addColorStop(1, 'transparent');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, W, H);
        });

        // 3. Diagonal Morning Window Sunbeams
        ctx.save();
        for (let b = 0; b < 3; b++) {
          const beamX = W * (0.68 + b * 0.14) + Math.sin(time * 0.00025 + b) * 30;
          const beamGrad = ctx.createLinearGradient(beamX, 0, beamX - H * 0.55, H);
          beamGrad.addColorStop(0, P.rayColor);
          beamGrad.addColorStop(0.7, 'transparent');
          ctx.fillStyle = beamGrad;
          ctx.beginPath();
          ctx.moveTo(beamX - 70, 0);
          ctx.lineTo(beamX + 90, 0);
          ctx.lineTo(beamX - H * 0.45 + 140, H);
          ctx.lineTo(beamX - H * 0.45 - 120, H);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // 4. Undulating Translucent Silk Curtains / Satin Ribbons
        const t = time * 0.00038;
        const mouseShift = (curY / (H || 1) - 0.5) * 35;

        for (let layer = 0; layer < 4; layer++) {
          const baseY = H * (0.24 + layer * 0.19) + mouseShift * (0.3 + layer * 0.15);
          ctx.beginPath();
          ctx.moveTo(0, H);
          for (let x = 0; x <= W; x += 28) {
            const wave =
              Math.sin(x * 0.0026 + t + layer * 1.1) * 48 +
              Math.cos(x * 0.0045 - t * 0.7 + layer) * 24;
            ctx.lineTo(x, baseY + wave);
          }
          ctx.lineTo(W, H);
          ctx.closePath();
          ctx.fillStyle = P.silkFill;
          ctx.fill();

          // Delicate champagne silk edge highlight
          ctx.beginPath();
          for (let x = 0; x <= W; x += 28) {
            const wave =
              Math.sin(x * 0.0026 + t + layer * 1.1) * 48 +
              Math.cos(x * 0.0045 - t * 0.7 + layer) * 24;
            if (x === 0) ctx.moveTo(x, baseY + wave);
            else ctx.lineTo(x, baseY + wave);
          }
          ctx.strokeStyle = P.silkStroke;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        // 5. Soft Golden Dust & Bokeh Motes
        motes.forEach((m) => {
          m.y += m.vy;
          m.x += m.vx;
          if (m.y < -0.02) m.y = 1.02;
          if (m.x < 0) m.x = 1;
          if (m.x > 1) m.x = 0;
          const pulse = m.a * (0.65 + 0.35 * Math.sin(time * 0.002 + m.phase));
          ctx.fillStyle = `rgba(${P.moteColor}, ${pulse})`;
          ctx.beginPath();
          ctx.arc(m.x * W, m.y * H, m.r, 0, Math.PI * 2);
          ctx.fill();
        });

        animId = requestAnimationFrame(draw);
      };
      animId = requestAnimationFrame(draw);

      return () => {
        cancelAnimationFrame(animId);
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('resize', resize);
      };
    }

    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="silk-canvas" />
      <div className="cursor-spotlight" ref={spotRef} />
    </>
  );
}
