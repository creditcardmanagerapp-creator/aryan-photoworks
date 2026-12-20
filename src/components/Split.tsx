// Splits text into words that slide up out of a mask when scrolled into view (animated in Animations.tsx).
export default function Split({ text, as: Tag = 'span', className = '', eager = false }: { text: string; as?: any; className?: string; eager?: boolean }) {
  return (
    <Tag data-split={eager ? 'eager' : ''} className={className} aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em]">
          <span className="wi inline-block">{w}&nbsp;</span>
        </span>
      ))}
    </Tag>
  );
}
