/** Thai has no spaces between words, so a heading can break mid-phrase. This keeps each spaced phrase on one line when it fits. */
export default function Phrases({ text }: { text: string }) {
  return <>{text.split(' ').map((p, i) => [i > 0 && ' ', <span key={i} className="phrase">{p}</span>])}</>;
}
