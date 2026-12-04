// Christmas Snow Effect — shared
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
    let width, height;
    let snowflakes = [];

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function createSnowflake() {
      const size = Math.random();
      return {
        x: Math.random() * width,
        y: Math.random() * -height,
        radius: size * 3.2 + 1.2,
        speed: size * 1.4 + 0.5,
        wind: (Math.random() - 0.5) * 0.8,
        opacity: Math.random() * 0.45 + 0.45,
        swing: Math.random() * Math.PI * 2,
        swingSpeed: Math.random() * 0.025 + 0.008,
        wobble: Math.random() * 0.4 + 0.6,
      };
    }

    function buildSnow() {
      const baseDensity = (width * height) / 8500;
      const randomFactor = 0.75 + Math.random() * 0.5;
      const count = Math.min(Math.floor(baseDensity * randomFactor), 140);
      snowflakes = Array.from({ length: count }, createSnowflake);
    }

    function drawSnowflake(flake) {
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
      ctx.shadowBlur = flake.radius * 1.8;
      ctx.shadowColor = "rgba(255, 255, 255, 0.7)";
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    function updateSnowflake(flake) {
      flake.swing += flake.swingSpeed;
      flake.x += Math.sin(flake.swing) * flake.wobble + flake.wind;
      flake.y += flake.speed;
      if (flake.y > height + 12) {
        flake.y = -12 - Math.random() * 40;
        flake.x = Math.random() * width;
        flake.wind = (Math.random() - 0.5) * 0.8;
        flake.opacity = Math.random() * 0.45 + 0.45;
      }
      if (flake.x > width + 15) flake.x = -15;
      if (flake.x < -15) flake.x = width + 15;
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);
      for (const flake of snowflakes) {
        updateSnowflake(flake);
        drawSnowflake(flake);
      }
      requestAnimationFrame(animate);
    }

    resize();
    buildSnow();
    animate();

    let resizeTimeout;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        resize();
        buildSnow();
      }, 150);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
