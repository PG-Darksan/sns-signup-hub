# SNS Signup Hub

国内外 **100以上** のSNS・チャット・動画配信・開発者コミュニティ・メタバース・趣味ログサービスの **公式アカウント作成ページ** へ一発でアクセスできるディレクトリ＆ランチャーWebサイトです。

## 主な機能

- **100+ 公式アカウント作成リンク収録（8カテゴリ）**
  - 総合・マイクロブログ（X, Threads, Bluesky, Facebook, mixi2, Mastodon, Misskey.io, 小紅書 など）
  - 写真・ショート動画・イラスト（Instagram, TikTok, Pinterest, Snapchat, BeReal, pixiv, Cara など）
  - 動画・ライブ配信（YouTube, Twitch, ニコニコ, Kick, ツイキャス, SHOWROOM, REALITY など）
  - メッセージ・通話・チャット（LINE, Discord, Slack, Telegram, WhatsApp, Signal, Element など）
  - ブログ・掲示板・Q&A（Reddit, note, はてな, Substack, Medium, マシュマロ など）
  - 開発者・ビジネス・キャリア（GitHub, LinkedIn, Zenn, Qiita, Hugging Face, Figma など）
  - ゲーム・メタバース・趣味ログ（Steam, VRChat, Roblox, Nintendo, Filmarks, Letterboxd など）
  - 音楽・音声・ラジオ（Spotify, SoundCloud, Bandcamp, stand.fm, Voicy, Last.fm など）
- **高速あいまい検索（`/` キーで即フォーカス）**
  - 正式名称だけでなく「ツイッター」「インスタ」「ぶるすか」「つべ」などの別名・通称でもヒットします。
- **目的別スターターパック**
  - 「日本定番パック」「発信・ブランド立ち上げ」「エンジニア必須セット」「配信者・VTuberパック」「分散型・次世代SNS」など用途別にワンクリック絞り込み＆一括キュー登録。
- **多軸フィルタ＆表示切替**
  - 登録方式（Webで即作成 / アプリ登録推奨 / サーバー選択式）・エリア・作成ステータス・並び順・カード／コンパクト一覧ビューを切り替え可能。
- **「作成済み」進捗チェック & 「あとで作る」まとめ起動**
  - 作成済みチェック、ブックマーク管理、登録ページの最大5件同時オープン、作成済みリストのMarkdownコピーに対応（`localStorage` に自動保存）。
- **カスタムSNS追加**
  - カタログにないニッチSNSや独自コミュニティも自分のブラウザに追加可能。
- **ライト / ダークテーマ切替**

## 技術スタック

- Vite + React + TypeScript
- Vanilla CSS（外部CSSフレームワーク不使用）
- Lucide React Icons

## ローカル開発

```bash
npm install
npm run dev
```

## ビルド・検証

```bash
npm run build
npm run lint
npm run preview
```

## GitHub Pages への公開

`.github/workflows/deploy.yml` を同梱しています。GitHubリポジトリの **Settings → Pages → Build and deployment → Source** を **GitHub Actions** に設定すると、`main` ブランチへのプッシュで自動的にビルド＆公開されます。
