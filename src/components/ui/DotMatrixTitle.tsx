const GLYPHS: Record<string, readonly string[]> = {
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  I: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'],
  N: ['#...#', '##..#', '#.#.#', '#.#.#', '#..##', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  '5': ['#####', '#....', '#....', '####.', '....#', '#...#', '.###.'],
  '.': ['..', '..', '..', '..', '..', '##', '##'],
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  ' ': ['...', '...', '...', '...', '...', '...', '...'],
};

interface DotMatrixTitleProps {
  text?: string;
  className?: string;
}

export function DotMatrixTitle({ text = 'HACKACCINO 5.0', className = '' }: DotMatrixTitleProps) {
  const dots: Array<{ cx: number; cy: number; key: string }> = [];
  let cursorX = 0;
  const charGap = 1.45;

  for (let charIdx = 0; charIdx < text.length; charIdx++) {
    const ch = text[charIdx].toUpperCase();
    const matrix = GLYPHS[ch];
    if (!matrix) continue;

    const cols = matrix[0].length;
    for (let row = 0; row < matrix.length; row++) {
      for (let col = 0; col < cols; col++) {
        if (matrix[row][col] === '#') {
          dots.push({
            cx: cursorX + col + 0.5,
            cy: row + 0.5,
            key: `${charIdx}-${row}-${col}`,
          });
        }
      }
    }

    cursorX += cols + (charIdx < text.length - 1 ? charGap : 0);
  }

  const totalWidth = Math.max(cursorX, 1);
  const totalHeight = 7;

  return (
    <h1 className={`relative select-none ${className}`}>
      <span className="sr-only">{text}</span>
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${totalWidth} ${totalHeight}`}
        className="h-auto w-full overflow-visible fill-white-100"
      >
        {dots.map((dot) => (
          <circle key={dot.key} cx={dot.cx} cy={dot.cy} r={0.45} />
        ))}
      </svg>
    </h1>
  );
}
