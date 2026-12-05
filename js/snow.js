// ❄ Falling Snowflakes Effect — shared across all pages
(function () {
  if (document.getElementById("snow-canvas")) return;

  function start() {
    if (document.getElementById("snow-canvas")) return;

    const canvas = document.createElement("canvas");
    canvas.id = "snow-canvas";
    Object.assign(canvas.style, {
      position: "fixed",
      top: "0",
      left: "0",
      width: "100%",
      height: "100%",
      pointerEvents: "none",
      zIndex: "9999",
    });
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const GLYPHS = ["❄", "❅", "❆"];
    const sprites = {};
    let width, height;
    let flakes = [];

    // Pre-render each flake glyph once per size so animation stays smooth
    function getSprite(glyph, size) {
      const key = glyph + size;
      if (sprites[key]) return sprites[key];
      const pad = 4;
      const c = document.createElement("canvas");
      const dim = Math.ceil(size + pad * 2);
      c.width = c.height = dim * dpr;
      const g = c.getContext("2d");
      g.scale(dpr, dpr);
      g.font = size + "px 'Segoe UI Symbol', 'Apple Symbols', 'Noto Sans Symbols', sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = "#ffffff";
      g.shadowColor = "rgba(180, 220, 255, 0.9)";
      g.shadowBlur = size * 0.35;
      g.fillText(glyph, dim / 2, dim / 2);
      sprites[key] = { img: c, dim };
      return sprites[key];
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createFlake(initial) {
      // random small sizes: 7px – 20px (smaller flakes are more common)
      const t = Math.pow(Math.random(), 1.6);
      const size = Math.round(7 + t * 13);
      const depth = size / 20; // bigger = closer = faster
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : -30 - Math.random() * 60,
        size,
        sprite: getSprite(GLYPHS[Math.floor(Math.random() * GLYPHS.length)], size),
        speed: 0.45 + depth * 1.1 + Math.random() * 0.35,
        wind: (Math.random() - 0.5) * 0.5,
        opacity: 0.45 + Math.random() * 0.5,
        swing: Math.random() * Math.PI * 2,
        swingSpeed: Math.random() * 0.02 + 0.006,
        swingAmp: Math.random() * 0.5 + 0.25,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.03,
      };
    }

    function buildSnow() {
      const count = Math.min(Math.floor((width * height) / 14000), 90);
      flakes = Array.from({ length: Math.max(count, 25) }, () => createFlake(true));
    }

    function draw(f) {
      const half = f.sprite.dim / 2;
      ctx.save();
      ctx.globalAlpha = f.opacity;
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.drawImage(f.sprite.img, -half, -half, f.sprite.dim, f.sprite.dim);
      ctx.restore();
    }

    function update(f, i) {
      f.swing += f.swingSpeed;
      f.rot += f.rotSpeed;
      f.x += Math.sin(f.swing) * f.swingAmp + f.wind;
      f.y += f.speed;
      if (f.y > height + 30) flakes[i] = createFlake(false);
      else if (f.x > width + 30) f.x = -30;
      else if (f.x < -30) f.x = width + 30;
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < flakes.length; i++) {
        update(flakes[i], i);
        draw(flakes[i]);
      }
      requestAnimationFrame(animate);
    }

    resize();
    buildSnow();
    animate();

    let t;
    window.addEventListener("resize", () => {
      clearTimeout(t);
      t = setTimeout(() => { resize(); buildSnow(); }, 150);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
