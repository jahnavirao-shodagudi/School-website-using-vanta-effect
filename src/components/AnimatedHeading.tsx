interface AnimatedHeadingProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  letterClassName?: string;
}

export function AnimatedHeading({
  text,
  as = 'h2',
  className = '',
  letterClassName = '',
}: AnimatedHeadingProps) {
  const Tag = as;
  const words = text.split(' ');

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, wIdx) => (
        <span
          key={`${word}-${wIdx}`}
          className="inline-block whitespace-nowrap"
          aria-hidden="true"
        >
          {Array.from(word).map((char, cIdx) => (
            <span
              key={`${wIdx}-${cIdx}`}
              className={`gsap-letter inline-block will-change-transform ${letterClassName}`}
            >
              {char}
            </span>
          ))}
          {wIdx < words.length - 1 ? <span className="inline-block">&nbsp;</span> : null}
        </span>
      ))}
    </Tag>
  );
}
