import { useEffect, useRef, useState } from "react";

type CifraAnimadaProps = {
  valor: number;
  formato: (n: number) => string;
};

export function CifraAnimada({ valor, formato }: CifraAnimadaProps) {
  const [actual, setActual] = useState(valor);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const elemento = ref.current;
    if (!elemento || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setActual(valor);
      return;
    }

    let frame = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        setActual(0);
        const inicio = performance.now();
        const animar = (ahora: number) => {
          const progreso = Math.min((ahora - inicio) / 1200, 1);
          setActual(Math.round(valor * progreso));
          if (progreso < 1) frame = requestAnimationFrame(animar);
        };
        frame = requestAnimationFrame(animar);
      },
      { threshold: 0.35 },
    );

    observer.observe(elemento);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [valor]);

  return (
    <span ref={ref} data-count-target={valor} aria-label={formato(valor)}>
      {formato(actual)}
    </span>
  );
}
