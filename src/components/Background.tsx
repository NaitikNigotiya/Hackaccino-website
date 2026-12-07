export function Background() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#080808]"
    >
      <div className="bg-fx pointer-events-none absolute inset-0">
        <div className="bg-glow" />

        <div className="bg-grid">
          <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="bg-minor-grid" width="64" height="64" patternUnits="userSpaceOnUse">
                <path
                  d="M 64 0 L 0 0 0 64"
                  fill="none"
                  stroke="rgba(224, 228, 235, 0.045)"
                  strokeWidth="1"
                />
              </pattern>

              <pattern id="bg-major-grid" width="256" height="256" patternUnits="userSpaceOnUse">
                <rect width="256" height="256" fill="url(#bg-minor-grid)" />
                <path
                  d="M 256 0 L 0 0 0 256"
                  fill="none"
                  stroke="rgba(224, 228, 235, 0.095)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#bg-major-grid)" />
          </svg>
        </div>

        <div className="bg-vignette" />
      </div>

      <svg
        className="bg-noise pointer-events-none absolute inset-0 h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="bg-noise-filter">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves={3}
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#bg-noise-filter)" />
      </svg>
    </div>
  );
}
