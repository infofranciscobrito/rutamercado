const TARJETAS = [
  {
    id: "web",
    antes: "Tráfico de",
    destacada: "rutamercadopr.com",
    texto: "Visitas, páginas más vistas y de dónde llegan nuestros visitantes.",
  },
  {
    id: "correo",
    antes: "Nuestro",
    destacada: "newsletter",
    texto: "Suscriptores, aperturas y clics de nuestras campañas semanales de correo.",
  },
] as const;

export function ProximamenteNuestraData() {
  return (
    <section aria-label="Próximas métricas" className="mx-auto grid w-full max-w-[1200px] gap-6 px-6 py-12 md:grid-cols-2 md:px-12 md:py-16">
      {TARJETAS.map((tarjeta) => (
        <article key={tarjeta.id} id={tarjeta.id} className="nd-section rounded-3xl bg-rm-cream p-7 text-rm-navy md:p-9">
          <span className="nd-pill nd-pill-green">Próximamente</span>
          <h2 className="mt-6 font-display text-3xl leading-tight md:text-4xl">
            {tarjeta.antes} <em className="text-rm-green-dark">{tarjeta.destacada}</em>
          </h2>
          <p className="mt-4 leading-relaxed text-rm-navy/75">{tarjeta.texto}</p>
        </article>
      ))}
    </section>
  );
}
