/** The yarn's path for each knot, seen from the end of the warps. From legacy/build.mjs. */
const PATHS = {
  symmetric:
    'M103 22 L103 92 C103 126 40 130 40 90 C40 66 52 58 70 58 M117 22 L117 92 C117 126 180 130 180 90 C180 66 168 58 150 58',
  asymmetric:
    'M188 22 L188 92 C188 130 118 134 112 104 C108 72 96 59 70 59 C50 59 40 74 40 90 C40 130 104 130 104 92 L104 22',
};

/**
 * A knot drawn round two warps: a dark outline under the red yarn, and the warps as pale
 * circles. The symmetric knot's yarn also crosses above both warps.
 */
export function KnotDrawing({ knot, label }: { knot: keyof typeof PATHS; label: string }) {
  const d = PATHS[knot];
  return (
    <svg viewBox="0 0 230 160" role="img" aria-label={label} className="w-full bg-warp">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} stroke="#6e1420" strokeWidth="13" />
        <path d={d} stroke="#a8303d" strokeWidth="10" />
      </g>
      <g fill="#e6d8ba" stroke="#8f7f5e" strokeWidth="1.5">
        <circle cx="70" cy="90" r="20" />
        <circle cx="150" cy="90" r="20" />
      </g>
      {knot === 'symmetric' && (
        <>
          <path d="M72 58H148" stroke="#6e1420" strokeWidth="13" />
          <path d="M68 58H152" stroke="#a8303d" strokeWidth="10" />
        </>
      )}
    </svg>
  );
}
