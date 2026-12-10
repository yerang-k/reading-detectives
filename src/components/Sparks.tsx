/** 발견 순간에 터지는 작은 불꽃 */
export function Sparks({ count = 14, color = '#DFB968' }: { count?: number; color?: string }) {
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2">
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const dist = 70 + (i % 3) * 22;
        return (
          <span
            key={i}
            className="rd-spark absolute h-2 w-2 rounded-full"
            style={
              {
                background: color,
                '--dx': `${Math.cos(angle) * dist}px`,
                '--dy': `${Math.sin(angle) * dist}px`,
                animationDelay: `${(i % 4) * 30}ms`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}
