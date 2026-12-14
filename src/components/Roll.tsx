/**
 * Wave label: on hover of the button or link around it, the letters lift and tip one after another and
 * settle again, like a ripple running through the word. CSS only (globals.css, .roll). Screen readers get
 * the plain words.
 */
export function Roll({ text }: { text: string }) {
  return (
    <span className="roll">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="roll-line">
        {[...text].map((c, i) => (
          <span key={i} className="roll-c" data-c={c === " " ? "\u00a0" : c} style={{ "--i": i } as React.CSSProperties} />
        ))}
      </span>
    </span>
  );
}
