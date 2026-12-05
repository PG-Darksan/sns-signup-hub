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
              <span>制作者のおすすめアプリ · Windows / Android</span>
            </div>
            <h2 className="hisator-promo-title">
              複数SNSのアカウント情報や発信アイデアを、HisatorNotebook でまとめて整理
            </h2>
            <p className="hisator-promo-desc">
              <strong>HisatorNotebook</strong>{' '}
              は、マインドマップ・ノート・PDF編集・動画メモ・AI連携をひとつに統合した学習＆仕事向けオールインワンワークスペース。SNS運用のネタ帳やプロフィール設計、アカウント管理の整理に最適です。
            </p>
          </div>

          <div className="hisator-promo-actions">
            <a
              className="btn hisator-cta-btn"
              id="inline-hisator-link"
              href="https://hisator-notebook.com/"
              target="_blank"
              rel="sponsored noopener noreferrer"
            >
              <span>公式サイトを見る</span>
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
