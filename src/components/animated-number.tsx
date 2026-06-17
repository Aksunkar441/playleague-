import { useEffect, useState, useRef } from "react";

interface AnimatedNumberProps {
  value: number;
  duration?: number;
}

export function AnimatedNumber({ value, duration = 600 }: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const valRef = useRef(0);

  useEffect(() => {
    let start: number | null = null;
    const initial = valRef.current;
    const diff = value - initial;
    if (diff === 0) return;

    let cancelled = false;
    const animate = (timestamp: number) => {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out quad
      const ease = progress * (2 - progress);

      const current = Math.round(initial + diff * ease);
      valRef.current = current;
      setDisplayValue(current);

      if (progress < 1 && !cancelled) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
    return () => {
      cancelled = true;
    };
  }, [value, duration]);

  return <>{displayValue}</>;
}
