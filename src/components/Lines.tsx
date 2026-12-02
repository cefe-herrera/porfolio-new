/**
 * Texto partido en líneas con máscara. El texto completo queda disponible
 * para lectores de pantalla en un único nodo; las líneas visuales son decorativas.
 */
export function Lines({
  lines,
  lineClassName = "",
  accentLast = false,
}: {
  lines: readonly string[];
  lineClassName?: string;
  accentLast?: boolean;
}) {
  return (
    <>
      <span className="sr-only">{lines.join(" ")}</span>
      <span aria-hidden="true" className="block">
        {lines.map((line, i) => (
          <span key={i} className="line-mask">
            <span
              className={`line-inner ${lineClassName} ${accentLast && i === lines.length - 1 ? "text-copper" : ""}`}
            >
              {line}
            </span>
          </span>
        ))}
      </span>
    </>
  );
}
