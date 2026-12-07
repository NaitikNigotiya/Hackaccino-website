export function HeroOverlay() {
  return (
    <section
      aria-label="Hackaccino 5.0 Hero"
      className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center px-5 pt-24 sm:px-8 sm:pt-[14vh] lg:px-12 lg:pt-[15vh]"
    >
      {/* Centered Array font display title — hidden at 0%, visible once laptop faces front */}
      <h1 className="hero invisible text-center font-array text-[clamp(2.5rem,6.4vw,5.25rem)] leading-[0.98] font-bold tracking-[0.04em] text-white-100 opacity-0 will-change-[transform,opacity]">
        HACKACCINO 5.0
      </h1>
    </section>
  );
}
