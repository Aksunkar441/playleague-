import { useEffect, useRef } from "react";

interface Node {
  x: number;
  y: number;
  originX: number;
  originY: number;
  vx: number;
  vy: number;
  size: number;
}

export function InteractiveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;
    let nodes: Node[] = [];

    const spacing = 45; // custom spacing for the playbook grid coordinates
    const connectDistance = 80;
    const mouseRadius = 140;
    const mouseForce = 0.15;

    let rect = canvas.getBoundingClientRect();

    const resize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = width;
      canvas.height = height;
      rect = canvas.getBoundingClientRect();

      // Re-initialize nodes on grid
      nodes = [];
      const cols = Math.floor(width / spacing) + 2;
      const rows = Math.floor(height / spacing) + 2;

      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const x = (c - 0.5) * spacing;
          const y = (r - 0.5) * spacing;
          nodes.push({
            x,
            y,
            originX: x,
            originY: y,
            vx: 0,
            vy: 0,
            size: Math.random() * 1.5 + 0.8,
          });
        }
      }
    };

    // Custom ResizeObserver to prevent InnerWidth mismatch issues
    const resizeObserver = new ResizeObserver(() => {
      resize();
    });
    resizeObserver.observe(container);

    resize();

    // Mouse handlers
    const updateRect = () => {
      if (canvas) {
        rect = canvas.getBoundingClientRect();
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX - rect.left;
      mouseRef.current.y = e.clientY - rect.top;
      mouseRef.current.active = true;
    };

    const onMouseLeave = () => {
      mouseRef.current.x = -1000;
      mouseRef.current.y = -1000;
      mouseRef.current.active = false;
    };

    window.addEventListener("mousemove", onMouseMove);
    container.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("scroll", updateRect, { passive: true });

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const mouse = mouseRef.current;

      // Update positions and push points
      nodes.forEach((node) => {
        const dx = mouse.x - node.x;
        const dy = mouse.y - node.y;
        const dist = Math.hypot(dx, dy);

        if (dist < mouseRadius && mouse.active) {
          // Bending / pull force
          const force = (mouseRadius - dist) / mouseRadius;
          const angle = Math.atan2(dy, dx);
          const tx = node.x + Math.cos(angle) * force * 15 * -1; // repulsion away
          const ty = node.y + Math.sin(angle) * force * 15 * -1;

          node.vx += (tx - node.x) * mouseForce;
          node.vy += (ty - node.y) * mouseForce;
        }

        // Elastic return back to origin
        node.vx += (node.originX - node.x) * 0.08;
        node.vy += (node.originY - node.y) * 0.08;

        // Apply friction
        node.vx *= 0.85;
        node.vy *= 0.85;

        // Apply velocities
        node.x += node.vx;
        node.y += node.vy;
      });

      // Draw interactive sports playbook nodes & connections
      ctx.lineWidth = 0.5;

      for (let i = 0; i < nodes.length; i++) {
        const n1 = nodes[i];

        // Draw simple connections to a subset to keep it beautiful & minimal
        for (let j = i + 1; j < nodes.length; j++) {
          const n2 = nodes[j];

          // Check coordinate grid distance
          if (
            Math.abs(n1.originX - n2.originX) <= spacing &&
            Math.abs(n1.originY - n2.originY) <= spacing
          ) {
            const dist = Math.hypot(n1.x - n2.x, n1.y - n2.y);

            if (dist < connectDistance) {
              const alpha = (1 - dist / connectDistance) * 0.09;
              ctx.strokeStyle = `rgba(58, 95, 58, ${alpha})`;
              ctx.beginPath();
              ctx.moveTo(n1.x, n1.y);
              ctx.lineTo(n2.x, n2.y);
              ctx.stroke();
            }
          }
        }

        // Draw the point
        let alphaValue = 0.14;
        if (mouse.active) {
          const mDist = Math.hypot(mouse.x - n1.x, mouse.y - n1.y);
          if (mDist < mouseRadius) {
            alphaValue = 0.14 + (1 - mDist / mouseRadius) * 0.35;
          }
        }

        ctx.fillStyle = `rgba(58, 95, 58, ${alphaValue})`;
        ctx.beginPath();
        // Hovering nodes are slightly wider
        ctx.arc(n1.x, n1.y, n1.size, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      container.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("scroll", updateRect);
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden pb-1">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
    </div>
  );
}
