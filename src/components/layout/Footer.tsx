export default function Footer() {
  return (
    <footer
      className="mt-auto border-t"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      <div className="container-wide py-8 sm:py-10">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex flex-col items-center sm:items-start gap-1">
            <span className="font-heading font-bold text-sm gradient-text">
              AI mi Gerçek mi?
            </span>
            <span className="text-xs" style={{ color: "var(--text-tertiary)" }}>
              500+ görsel ile gözlerini test et
            </span>
          </div>

          {/* Links */}
          <div className="flex items-center gap-6">
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              Tüm veriler cihazınızda saklanır
            </span>
          </div>

          {/* Powered by */}
          <div className="text-xs" style={{ color: "var(--text-muted)" }}>
            powered by{" "}
            <a
              href="https://avaritai.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold transition-colors"
              style={{ color: "var(--accent-teal)" }}
            >
              avarit.ai
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
