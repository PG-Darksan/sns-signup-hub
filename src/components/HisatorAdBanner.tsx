import { ArrowUpRight, ShieldCheck } from 'lucide-react'

interface HisatorAdBannerProps {
  onOpenAdFree: () => void
}

export function HisatorAdBanner({ onOpenAdFree }: HisatorAdBannerProps) {
  return (
    <section className="hisator-promo-section" aria-label="PR：HisatorNotebook のご案内">
      <div className="container">
        <aside className="hisator-promo-banner" id="inline-hisator-banner">
          <img
            className="hisator-promo-logo"
            src="./hisator-logo.webp"
            width={60}
            height={60}
            alt="HisatorNotebook ロゴ"
            loading="lazy"
            decoding="async"
          />

          <div className="hisator-promo-copy">
            <div className="hisator-promo-eyebrow">
              <span className="hisator-ad-pill">広告 · PR</span>
              <span>Windows / Android</span>
            </div>
            <h2 className="hisator-promo-title">HisatorNotebook</h2>
            <p className="hisator-promo-desc">マインドマップ・ノート・PDF・AI を 1 つのアプリに</p>
          </div>

          <div className="hisator-promo-actions">
            <a
              className="btn hisator-cta-btn"
              id="inline-hisator-link"
              href="https://hisator-notebook.com/"
              target="_blank"
              rel="sponsored noopener noreferrer"
            >
              <span>公式サイト</span>
              <ArrowUpRight size={15} />
            </a>
            <button
              type="button"
              className="btn btn-secondary hisator-adfree-btn"
              id="inline-adfree-btn"
              onClick={onOpenAdFree}
            >
              <ShieldCheck size={14} />
              <span>利用者 ID で広告を非表示</span>
            </button>
          </div>
        </aside>
      </div>
    </section>
  )
}
