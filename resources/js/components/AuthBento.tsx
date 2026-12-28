import React from 'react';

interface AuthBentoProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export default function AuthBento({ eyebrow, title, subtitle, children }: AuthBentoProps) {
  return (
    <div className="auth-shell">
      <section className="auth-form-panel">
        <div className="brand-lockup">
          <span className="brand-mark">O</span>
          <span>Obsidian Notes</span>
        </div>

        <div className="auth-card">
          <div className="auth-eyebrow">
            <span className="status-dot" />
            <span>{eyebrow}</span>
          </div>
          <h1 className="auth-title">{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
        </div>

        <div className="auth-footer-note">
          Private PostgreSQL-backed workspace · Session-protected
        </div>
      </section>

      <aside className="auth-bento-panel" aria-label="Workspace highlights">
        <div className="bento-grid">
          <div className="bento-tile bento-span-3 bento-status-card">
            <span className="bento-pill">
              <span className="status-dot" />
              Vault Ready · PostgreSQL
            </span>
            <span className="bento-meta">LARAVEL 13 / INERTIA</span>
          </div>

          <div className="bento-tile bento-span-2 bento-acid">
            <span className="bento-kicker">Pinned First</span>
            <div>
              <h2 className="bento-headline">Surface key thinking without the noise.</h2>
              <p className="bento-copy">Keep critical briefs anchored at the top of your workspace.</p>
            </div>
          </div>

          <div className="bento-tile bento-emerald">
            <span className="bento-kicker">Scoped</span>
            <div>
              <div className="bento-stat">100%</div>
              <p className="bento-copy">Per-user policy isolation on every note.</p>
            </div>
          </div>

          <div className="bento-tile bento-moss">
            <span className="bento-kicker">Accents</span>
            <div>
              <p className="bento-copy">Tag thoughts in obsidian, acid, emerald, or moss.</p>
              <div className="bento-swatch-row" aria-hidden="true">
                <span className="swatch-dot swatch-obsidian" />
                <span className="swatch-dot swatch-acid" />
                <span className="swatch-dot swatch-emerald" />
                <span className="swatch-dot swatch-moss" />
              </div>
            </div>
          </div>

          <div className="bento-tile bento-span-2 bento-obsidian">
            <span className="bento-kicker">Instant Filtering</span>
            <div>
              <h2 className="bento-headline">Find any draft in milliseconds.</h2>
              <p className="bento-copy">Search titles and bodies live while preserving your scroll and flow.</p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
