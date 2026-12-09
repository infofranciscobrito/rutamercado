const SECCIONES = [
  { id: "redes", antes: "Crecimiento en", destacada: "redes" },
  { id: "audiencia", antes: "Nuestra", destacada: "audiencia" },
  { id: "anunciate", antes: "Por qué", destacada: "anunciarte" },
] as const;

export function SeccionesNuestraData() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 md:px-12">
      {SECCIONES.map((seccion) => (
        <section key={seccion.id} id={seccion.id} className="nd-section py-12 md:py-16">
          <h2 className="font-display text-4xl leading-tight text-rm-cream md:text-5xl">
            {seccion.antes} <em className="text-rm-gold">{seccion.destacada}</em>
          </h2>
          <div className="nd-card mt-8 min-h-[180px]" />
        </section>
      ))}
    </div>
  );
}
