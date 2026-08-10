# 実装ステータス

> セッションを跨いでの進捗追跡。**新しいセッション開始時はこのファイルを最初に読む**。  
> 区切りごとに更新。チェック済みはコードの実装・接続を示し、実機検証まで済んだとは限らない。

最終更新: 2026-08-10

## 状態の読み方

- **実装済み**: 対象コードが存在する。
- **接続済み**: routeや利用側から実装が呼ばれている。
- **検証済み**: typecheck、lint、Convex Cloud確認、browser smokeなど、実施した検証を項目内に明記している。
- `[x]`だけの項目は実装・接続状況を表す。検証の記載がなければ、実機検証済みとは扱わない。

---

## ✅ 完了

### インフラ / セットアップ

- [x] monorepo scaffold（pnpm-workspace、root package.json）
- [x] Next.js **16** + Tailwind v4 + ESLint + Turbopack を `apps/frontend/` に init
- [x] tsconfig paths: `@/*`, `@convex/*`, `@data/*`
- [x] shadcn/ui init（style: `base-nova`, baseColor: `neutral`, iconLibrary: `lucide`）
- [x] shadcn primitives 13 個（button, dialog, dropdown-menu, popover, tabs, tooltip, sonner, form, input, label, textarea, select, avatar）
- [x] react-hook-form + zod + @hookform/resolvers
- [x] @convex-dev/auth + @auth/core@^0.37（root と frontend 両方）

### Convex

- [x] Convex Cloud dev deployment（`colorful-meerkat-738`）作成
- [x] root `.env.local`: `CONVEX_DEPLOYMENT` / `CONVEX_URL` / `CONVEX_SITE_URL` / `CONVEX_DEPLOY_KEY`
- [x] frontend `.env.local`: `NEXT_PUBLIC_CONVEX_URL`
- [x] `convex/schema.ts`（auth 6 + Quine 18 = 24 テーブル）Cloud devへpush・Convex typecheck済み（GitHub Installation / Analysis Run、Product asset / AI、Upload Intent系テーブル含む）
- [x] `convex/auth.ts`, `convex/auth.config.ts`
- [x] `apps/frontend/proxy.ts`（Next.js 16 Node Proxy。`/signin` redirect、`/(app)` `/settings`保護、GitHub App OAuth callback例外）
- [x] `apps/frontend/app/providers.tsx`（`ConvexAuthNextjsProvider`）
- [x] `apps/frontend/app/layout.tsx` で provider wrap
- [x] Convex MCP server を `.mcp.json` に登録（接続可否は利用セッションごとに確認し、未接続時はCLIで代替）
- [x] `convex/tsconfig.json` + root TypeScript / Node型を追加し、Convex CLIの関数typecheckを有効化
- [x] root `check` / `verify`でsecret scan、frontend / Convex typecheck、frontend / Convex lint、Convex Cloud確認を集約。2026-08-01に`pnpm verify`と`pnpm build`成功（lint error 0、既存`<img>`warning 23件）
- [x] `.github/workflows/ci.yml`でPR/main pushのsecretless CIを接続。Node 22 / pnpm 11.18.0 / frozen lockfileで`pnpm check`を実行し、Cloud pushを伴う`verify:convex`は保護された別jobまで保留
- [x] `data/tech-stack.ts`（457 件 / 26 カテゴリ）frontend / convex 共有。`data/technologies.ts` は互換 re-export
- [x] Product Writing Agent: Strands + OpenAI Responses provider をscheduled internal actionで実行。`productAiRuns`をsource of truthとしてqueued / running / succeeded / failed、retry、idempotency、多重実行防止を管理する。`productAiThreads` / `productAiMessages` / `productAiProposals` / `productRepoContexts` / `productAiAttachmentContexts` にrepo context、会話履歴、画像analysis text、Markdown / form proposalを保持し、proposal確定とRun成功は同一transactionでcommitする。画像本体はConvex File Storage、公開mutation/actionにはStorage IDだけを渡す。
- [x] Product作成・更新はRHF + Zodの単一form contractから`products.saveForm`へ保存。新規Product作成、developer / technology / screenshot関連、Product AI draft関連付けを単一transactionに統合し、`creationKey`で再送時の重複作成を防止する。
- [x] RF-017: Profile / Product / Product AIを`createUploadIntent → upload → finalizeUpload → resource mutation`へ切替。resource mutationはowner/access・用途・期限・消費先を検証し、attachと同一transactionでconsumeする。共有devは既存Storage参照・`_storage`とも0件だったためbackfill/削除は不要で、旧`generateUploadUrl`も廃止。Cloud function contract確認済み
- [x] Product AI editor初期状態をboundedな`getEditorState` queryへ統合し、Server `ProductEditView`でpreload。新規draft keyはServer生成のURL queryへ固定し、既存・新規ともreload後に履歴とRunを復元する。
- [x] 2026-07-30 browser smoke: `/`、`/products`、`/@smoke-profile`はconsole errorなし。未認証`/products/new`は`/signin`へredirect。認証済みGitHub / Product AI / 保存操作のE2Eは未実施

### docs / skill

- [x] 2026-08-01 [quine-implement](../.agents/skills/quine-implement/SKILL.md)を再設計。独立`domain/`を置かず、`features`をUI/任意Next adapter、Convex rootをregistered adapter、`convex/application`を複雑なquery/mutationのDB use case、`convex/workflows`をAI/Action固有フロー、`convex/infra`を外部provider接続とする責務境界へ統一
- [x] 実装referenceを[project structure](../.agents/skills/quine-implement/references/project-structure.md)、[frontend](../.agents/skills/quine-implement/references/frontend.md)、[Convex](../.agents/skills/quine-implement/references/convex.md)、[data flows](../.agents/skills/quine-implement/references/data-flows.md)、[external services](../.agents/skills/quine-implement/references/external-services.md)、[security](../.agents/skills/quine-implement/references/security.md)、[code rules](../.agents/skills/quine-implement/references/code-rules.md)、[verification](../.agents/skills/quine-implement/references/verification.md)へ再編
- [x] 通常更新はConvex mutationを直接呼び、Next Server Actionはnative form/cookie/redirect/revalidate等が必要な場合だけ置く方針を明文化
- [x] architecture境界を挙動不変でrefactor。Product AI prompt/tool/contextを`convex/workflows/productAi/`、GitHub detection/repository変換を`convex/workflows/githubAnalysis/`、GitHub provider client/typeを`convex/infra/github/`、Product media read/writeを`convex/application/products/`へ移動。registered path/export、validator、query/index/take/fallback、request上限、hash、Storage更新順は維持し、Convex Cloud codegen済み
- [x] Next.js 16のroute auth境界をbyte-identicalな`middleware.ts`→`proxy.ts`移行で更新。ProxyはNode runtime固定、Convex Auth API名とmatcher/callback例外は維持。実装referenceも`proxy.ts`とlocal/Cloud verification境界へ同期
- [x] [INDEX.md](INDEX.md) キーワード索引更新
- [x] 技術スタック key 方針を docs / skill に反映（`data/tech-stack.ts` を canonical catalog、alias / ロゴ / DB / 解析は同じ key に正規化）
- [x] 技術スタック catalog を再設計（Languages → Runtimes → Frontend/Mobile/Backend → DB/Data → Cloud/AWS/GCP/Azure → AI → Product APIs → DevOps/Observability/Testing/Design の順）
- [x] AWS / Google Cloud / Azure の主要リソースを追加（AWS 42件 / Google Cloud 31件 / Azure 29件）
- [x] 公式クラウドロゴをSVG優先に整理（AWS / Google Cloud / Azure の公式SVG 111件を `apps/frontend/public/tech_stack_logo/*.svg` としてアプリ表示用に追加。元アイコンパック丸ごとは保持しない）
- [x] simple-icons に存在する技術ロゴは `simple-icons` package import で解決し、`public/` には複製しない方針へ整理
- [x] [REFACTORING.md](REFACTORING.md) に`quine-implement`準拠監査、実施状況、外部・移行残件を集約
- [x] frontendの特殊UI配置ルールを[project structure](../.agents/skills/quine-implement/references/project-structure.md)へ追加。複数featureのDOM lifecycle hookは`hooks/`、feature固有hookはfeature root、描画を持つ汎用animationは`components/motion/`、描画を持たないpresetは`lib/motion/`、feature固有keyframesはfeature内を正規境界とした
- [x] 2026-08-06にHTML mock移行を完了扱いとし、`mockup/`を削除。独立`signup-profile.html`の責務は`/@username?onboarding=1`へ統合済みで、`/signup/profile`は`/home`への互換redirectとして維持する。以後はproduct docs、実装コード、`quine-implement` referencesを正規ソースとする

---

## 🚧 進行中

なし

---

## 📋 次やる（優先順）

### あなた作業（環境設定）

- [x] **GitHub OAuth App 作成**（callback: `https://colorful-meerkat-738.convex.site/api/auth/callback/github`）
- [x] Convex env: `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET` 投入済み
- [ ] Convex MCP を有効化するため、Claude Code セッション再起動
- [ ] **動作確認**: `pnpm convex:dev` + `pnpm dev` 起動 → `http://localhost:3000/signin` で GitHub ログイン → dashboard で `users` / `authAccounts` / `authSessions` に行が増えるか確認

### 実装（短いものから）

- [x] `/signin`はLP本体を背景にしてLPと同じGitHub signin modalを初期表示する。modalを閉じると`/`へ戻り、認証後の`/onboarding`遷移は維持。2026-08-07に`pnpm typecheck` / frontend lint成功（error 0、既存`<img>`warning 23件）、local HTTP 200とLP本文のSSRを確認。Browserのlocalhost URL policyによりmodal初期表示・close操作のbrowser smokeとGitHub OAuth完了E2Eは未実施
- [x] Tailwind theme を mockup から `app/globals.css` へ移植（dark palette、accent gradient、radius、surface variants）
- [x] mockup `lp.html` を `app/(public)/page.tsx` に移植
- [x] LPのデスクトップ演出を微調整。ヒーローのreveal開始を早め、共通scroll revealを720ms・16px・3px blurへ軽量化し、文字背面の局所veil、CTAの押下・focus-visible、reduced-motion状態を追加。901px以上ではLP表示中だけrootへnative CSS scroll snapを適用し、Hero / Profile / Product / Discovery / Hub / CTAを各100dvhの中央配置へ統一。feature固有`use-lp-section-scroll`で1 wheel gestureの移動先を必ず隣の1 targetへ固定し、強いdeltaやトラックパッド慣性中の連続wheelを吸収して約420msで着地する。横wheel、pinch zoom、signup modal表示中には介入せず、reduced-motionではwheel制御を無効化してnative proximityへ弱める。認証・Convex・schema・data flowは変更なし。2026-08-09に`pnpm typecheck`とfrontend lint成功（error 0、既存`<img>`warning 14件）。公開LPのbrowser smokeで初回revealが約1.1秒以内に着地すること、signup modalの開閉、全6セクションの720px単位の前後snap、5000px相当の単発wheelと900px相当×8回の慣性burstがともに1セクションだけ進むこと、逆方向burst、Hub直リンク、console error 0件を確認（既存のQuineロゴaspect-ratio warning 1件）
- [x] LPヒーローの技術スタックmarqueeを中央spotlight構成へ調整。中央44〜56%はロゴの明度・彩度を保ち、左右へ多段階maskで暗く落とす。初稿のgreen haloはmarquee上端でclipされ水平境界が出たため削除し、ロゴ本体の明度・彩度とmaskだけで強弱を作る。hover中の停止に加え、primary pointerを押したまま左右へ動かすとレールが1:1で追従し、離してhover外へ出ると移動後の位置から自動再生を続ける。レイアウト・marquee速度・scroll制御、認証・schema・data flowは変更なし。2026-08-09に`pnpm typecheck`とfrontend lint成功（error 0、既存`<img>`warning 14件）。公開LPをbrowser smokeし、1280×720で水平境界の消失、中央ロゴの強調、左右edgeの減光、hover停止、右200px / 左250pxのdrag追従、880pxの大きなdrag後も空白なし、hover外での再開、runtime error 0件を確認（既存のQuineロゴaspect-ratio warning 1件）
- [x] LPのHero以降を同幅化せず、共通の空間設計へ整理。1100px shell、32px gutter、80px split gap、section padding、surface / border / radius / shadowをLP内tokenへ集約し、Profileの右bleedとProductの左bleedを同じ518px基準の鏡像配置にした。Profileはcopyとidentity / railの光学中心を合わせ、Discoveryは独自980px制限を外してshell内幅1036pxの両端へ揃え、Hubは478px右columnの中央へ320px orbitを維持。続く可視統一passではProfile / Product / Hubへ416pxの共通showcase高を設け、Profile identityと右bleed rail、Product左bleed card、Hub captionを同じsurface階調と28px前後の間隔リズムで接続した。各section固有の全幅表現、Quine部分を含むcopy / 言語、scroll制御、認証・schema・data flowは変更なし。2026-08-10に`pnpm typecheck`とfrontend lint成功（error 0、既存`<img>`warning 14件）。公開LPを1536×810 / 1280×720でbrowser smokeし、split column各478px、左右bleedの鏡像、Discovery / Hubの基準線を確認。可視統一pass後も1280×720で横overflowなし、Profile railの実ドラッグ（`scrollLeft 0→322`）、runtime error 0件を確認
- [x] LP Discoveryカードhoverで、半透明surfaceを二重gradientへ使ったためaccent gradientが全面へ透ける不具合を修正。通常QuineのProduct / User / Profileカードに合わせて`#272727`の暗いsurfaceを維持し、hoverはprimary/60のborder変化だけにした。LP Profileの技術カードもプロフィール本体と同じ`#4D494A → primary/70`のborder反応へ統一し、gradient塗りと発光を削除。2026-08-10に`pnpm typecheck`、frontend lint（error 0、既存`<img>`warning 14件）、`git diff --check`成功。公開LPを1280×720でbrowser smokeし、hover中も`background-image: none`、背景`rgb(39, 39, 39)`、borderのみaccent、runtime error 0件を確認
- [x] LPの技術スタックロゴを全app共通の`TechnologyLogo`経路へ統一し、LP専用`techLogoSrc`と重複PNG 593件を削除。技術keyは`data/tech-stack.ts`の`TechnologyKey`へ型付けし、simple-icons由来SVG / 公式クラウドSVG / fallbackの単一解決経路に揃えた。公式クラウドSVG 111件は維持。2026-08-09に`pnpm typecheck`、frontend lint（error 0、既存`<img>`warning 14件）、frontend production build成功。公開LPのbrowser smokeでProfile / Hub表示、技術ロゴ94件の破損・zero-size・旧PNG参照が0件、console error 0件を確認
- [x] LPのProduct showcaseとDiscoveryカードを、Quine / Pulse Analyticsから架空の`InvoiceFlow`（Billing）/ `Support Inbox`（Customer Support）へ差し替えた。名前、tagline、説明は初見で用途が分かる直接的な表現にし、2つを異なるカテゴリへ分離。黒背景向けのオリジナルロゴを静的assetとして接続し、最終的にInvoiceFlowはコーラル、Support Inboxは暖色系アイボリーのロゴを割り当てて赤青の対立配色を避ける。InvoiceFlowのdeveloperは`Nora Bennett`へ変更し、黒背景向けに生成したオリジナル人物アバターをProduct / Discoveryで共有する。Productでは人物表示のピル背景・枠・paddingを外し、32pxアバターと12px名前だけのフラットな並びをmetadata rowの先頭へ移動して、続くProject type / Team size / Roleと同じ横並びグループにする。Product showcaseは本体Product Detailに合わせたフラットなmetadata、developer、技術スタック表示を維持。認証・Convex・schema・data flowは変更なし。2026-08-10に`pnpm typecheck`、frontend lint（error 0、既存`<img>`warning 14件）、`git diff --check`成功。公開LPを1280×720でbrowser smokeし、ProductのInvoiceFlow文言を維持したままコーラル64pxロゴを表示し、DiscoveryはInvoiceFlow＝コーラル / Support Inbox＝アイボリーの48pxロゴへ交換済みであること、32px / 22pxアバターの読み込み、人物情報とmetadata 3件の同一row、対象カードとページ全体の横overflowなし、runtime error 0件を確認
- [x] LP DiscoveryのSupport Inbox作者名を、使用中の`/lp/avatar-evgen.jpg`と一致する`Evgen Ledo`へ修正し、`Support Team`表記は維持。認証・data flowは変更なし。2026-08-10に`pnpm typecheck`、frontend lint（error 0、既存`<img>`warning 14件）、`git diff --check`成功。公開LPでDiscovery内の`Evgen Ledo`表示1件、旧`Noah Williams`表示0件、avatar読み込み、横overflowなし、runtime error 0件を確認
- [x] LP Discoveryへ初回進入時だけ再生する検索結果sequenceを追加。検索バーを先に表示し、React → Next.js → PostgreSQLのfilter chipを180ms間隔で選択表示、最後のchip着地から約200ms後に2件のProductカードを140ms staggerで表示する。再訪時は完成状態を維持し、`prefers-reduced-motion`ではtransitionなしで即時表示する。表示data、カードlayout、section scroll、認証・Convex・schema・data flowは変更なし。2026-08-10に`pnpm typecheck`、frontend lint（error 0、既存`<img>`warning 14件）、`git diff --check`成功。公開LPを1280×720でbrowser smokeし、進入前はchip / Productともopacity 0、検索バー→3 chip→2 Productの順序、再訪時の非再生、左右カード各510px、横overflow 0、console error 0件を確認
- [x] LP Hubを単一のnetwork表現へ再設計。独立captionを削除し、Reactロゴ・名称・`234 products / 89 engineers`を176pxの中央coreへ統合した。外周stackを6件から10件へ増やし、強調3件64px / opacity 1、中間3件52px / opacity 0.76、補助4件42px / opacity 0.46の3段階にして円周へ分散。中央から各stackへ薄い10本の接続線を加え、hover時だけ明度とborderを戻す。表示dataはLP静的showcaseだけを変更し、section scroll、認証・Convex・schema・data flowは変更なし。2026-08-10に`pnpm typecheck`、frontend lint（error 0、既存`<img>`warning 14件）、`git diff --check`成功。公開LPを1280×720でbrowser smokeし、外周10件、3段階の実寸・opacity、中央core 176px、node同士 / coreとの重なり0件、ロゴ11件の破損0件、横overflow 0、console error 0件を確認
- [x] mockup `signup-github-app.html` を `/signup/github-app` に移植（`features/auth/auth.module.css` にauth系CSSを移植。旧detecting / tech-stack / profile routeは現在canonical導線へredirect）
- [x] **GitHub App 登録**（`quine-app`、callback: `http://localhost:3000/signup/github-app/callback`、Permissions: Contents Read-only + Metadata Read-only、Webhook OFF）→ Convex env に `GITHUB_APP_ID=3701030` / `GITHUB_APP_CLIENT_ID=Iv23lidP6p9FmGzLnm5x` / `GITHUB_APP_CLIENT_SECRET` / `GITHUB_APP_PRIVATE_KEY`（**base64 エンコード済み**、デコードは Action 側で `Buffer.from(..., "base64").toString("utf8")`）、frontend `.env.local` に `NEXT_PUBLIC_GITHUB_APP_SLUG=quine-app` 投入済み
- [x] GitHub App 解析をRun化: 検証済みInstallation → `githubAnalysisRuns.startTechnologyAnalysis` → scheduled `internalAction` → 永続Run / repository結果 / 技術スタック保存 → `/tech-stack/edit`のmodalで購読。`git tree`起点のallowlist manifestとIaC resource typeを`data/tech-stack.ts`のkeyへルールベースで紐付ける。**AI APIは使わない方針**。Cloud typecheck済み、GitHub接続を含むbrowser E2E smokeは未実施
- [x] GitHub App 解析の rate limit 対策: 1解析あたり GitHub API request budget を 95 に制限。最大30 repo、1 repo あたり manifest 最大2ファイル。repo metadata の primary language は補助として使い、GitHub Languages API は初回解析から外した。実測: 25 repo / 67 requests / 約15秒 / 43 technologies detected。
- [x] `/tech-stack/edit`の解析modalにAnalysis log UIを接続。`githubAnalysisLogs`を永続Runへ関連付け、進捗・warning・errorをrealtime表示
- [x] ログイン → `tech-stack/edit` → GitHub App install / 既存 installation 検出 → 自動解析 → `developerTechnologies` 保存 → 編集画面に反映、の主動線を実装。LP の signup modal / 解析 modal / tech-stack edit は mockup の glass UI を基準に寄せた。
- [x] `afterUserCreatedOrUpdated` callback で GitHub プロフィール → users カラム反映（githubId, username, name, image）
- [x] `users.username` の `@` prefix 互換対応（保存時は `@` なしへ正規化、既存 `@username` 行も `/@username` で公開 profile query が拾える）
- [x] Next.js 16 の dynamic route param が `%40username` になるケースを decode し、`/@username` profile route が 404 にならないよう修正
- [x] users に `techStackOnboardingCompletedAt` / `profileOnboardingCompletedAt` を追加し、初回フロー完了を明示イベントで永続化
- [x] 初回 tech-stack 後のプロフィール誘導を mockup 準拠の guided header に戻し、Home に `Next` 表示・他ヘッダー操作 disabled に統一
- [x] mockup `user-profile.html` を `/@username` に再移植（左 UserCard / 中央 TechStack + Product / 右 Connections、`?onboarding=1` は初回編集状態として表示、route layout で viewport 固定 + カラム内スクロール、SNS link modal / banner image menu / banner gallery modal）
- [x] ProfileのProducts / Connections / Tech Stack空状態から大きな円形decorative iconと詳細文言を削除。Productsはtitleとshadcn `Button`準拠の白い`+ Create`だけを表示し、Connectionsはtitleと`/users`へ遷移する`Find engineers`を表示する。既存のheader右上User Plusはowner向け接続追加actionとして維持。data、auth / ownerは変更なし。2026-08-09に`pnpm typecheck` / frontend lint成功（error 0、既存`<img>`warning 14件）、`git diff --check`成功。browser確認はuser指示により未実施
- [x] user-profile の画像選択で async 後に file input を reset して落ちる runtime error を修正
- [x] ログイン / 再ログイン後のcanonical `/home` resolverを追加し、永続フラグに応じてtech-stack / profile onboarding / 通常プロフィールへ復帰。`/onboarding`は互換入口
- [x] LP の signup CTA はログイン済みなら modal を開かず `/onboarding` へ即遷移
- [x] mockup `signup-detecting.html` の主動線を `/tech-stack/edit` 上の解析 modal に統合（精度検証ページではなく、高速 repo ticker + 保存完了 modal として実装）
- [x] mockup `tech-stack-edit.html` の再移植（Workbench / category rail / search / Selected & Sort / drag reorder / years toast panel を Tailwind + 共通 components 化。技術選択 / 追加削除 / years 更新 / GitHub 解析結果の DB 反映）
- [x] mockup `users.html` を `/users` に移植（公開ユーザー一覧、name / handle検索、Role、技術スタックAND filter、draft→Apply dialog、Cmd/Ctrl+K、Header Search導線）
- [x] mockup `tech-stack-detail.html` を `/tech-stack/[technologyKey]` に移植（canonical key、公開Product / Engineer件数、2列Product grid、404、プロフィール技術カード導線）
- [x] `product/new` / product edit の Product AI chat 実装。Strands tools は `read_repo_context` / `read_attachment_context` / `propose_markdown_edit` / `propose_form_update`。`product_context` / `current_markdown` / `selection_context` / `repo_context_summary` / `conversation_history` は毎回 agent input に注入。Markdown proposal kind は `replace_all` / `replace_selection` / `insert` / `patch` / `outline` / `comment_only` に対応。form proposal は `name` / `tagline` / `projectType` / `teamSize` / `productUrl` / `githubUrl` / `roles` に対応。proposal UI は assistant message 直下に表示し、適用済み / 破棄済みは compact history 行へ畳む。AI message は Markdown / GFM として render する。画像添付は OpenAI vision 解析結果のみ永続化。
- [x] Product作成・編集の右下AI chat UIを一旦非表示化。editorでは`ProductAiAssistantShell`をmountせず、`productAi.getEditorState`の初期preloadとAI提案専用のContent選択監視も停止した。AI backend、schema、既存thread/message/proposal dataは維持。2026-08-09に`pnpm typecheck` / frontend lint成功（error 0、既存`<img>`warning 22件）。browser確認はuser指示により未実施
- [x] AppHeader の Home / Quine ロゴは、client auth確定後に`users.getMe`からviewer usernameを先読みし、取得済みなら本人の`/@username`へ直接prefetch付きで遷移する。auth未確定・未認証・username未取得時だけ`/home` resolverへfallbackし、server認証とonboarding状態の解決後に本人profileまたは未完了stepへredirectする。
- [x] AppHeaderを全app pageの単一contractへ共通化。`usePathname`からactive itemを自動判定し、fixed配置、認証済みviewer home・create先・current page copyをcomponent側で管理。page固有の`activeItem` / `homeHref` / `fixed` propsを除去し、guided onboardingだけを明示例外として維持。2026-08-06に`/users`・`/products`でheader 1件、Homeリンク`/home`、active表示、console error 0件をbrowser smoke済み。2026-08-09にviewer home高速化後の`pnpm typecheck` / frontend lint / production build成功（error 0、既存`<img>`warning 14件）、`git diff --check`成功。browser確認はuser指示により未実施
- [x] AppHeaderのCreate dialogで、TechStackカード画像を宇宙軌道上のプログラミング言語ロゴを描いた`/lp/create-item-tech-stack-v3.webp`、Productカード画像を回路基板の流れと接続ノードを描いた`/lp/create-item-product-circuit-plane-c.webp`へ差し替えた。両画像は1480×800 WebPで、画像は上部のみ、下部は固定`#272727`背景とする元のカード構造を維持し、`object-cover`、hover、白枠、遷移先は変更なし。schema / Convex API / auth境界も変更なし。2026-08-09に`pnpm typecheck`、frontend lint（error 0、既存`<img>`warning 14件）、`git diff --check`、Product静的assetのHTTP配信・natural size 1480×800・console error 0件を確認。アプリ内Browserは未認証LP表示だったため、認証済みCreate dialog本体のbrowser smokeは未実施
- [x] 白いQuineシンボルを黒背景の正方形PNGとして`apps/frontend/public/quine-symbol.png`へ追加。LP専用directoryには置かず、全featureから`/quine-symbol.png`で参照できる共通静的assetとし、同じ原本から16 / 32 / 48 / 64 / 128 / 256pxを含む`apps/frontend/app/favicon.ico`を生成して既存faviconを置換した。認証・Convex・schema・data flowは変更なし。2026-08-10に1254×1254、黒い四隅、緑色残留0件、PNG読込、ICOの6サイズ、`pnpm typecheck`、frontend lint（error 0、既存`<img>`warning 14件）、ローカル`/favicon.ico`のHTTP 200・`image/x-icon`・HTML `rel="icon"`接続を確認
- [x] animation / 特殊UI操作を責務別に共通化。Cmd/Ctrl+K・Escapeは`hooks/useKeyboardShortcut.ts`、LPのRAF scrollとdrag scrollはfeature固有hook、`RotatingText`は`components/motion/`、dialog fade/zoomとreduced-motionは`lib/motion/`へ整理。2026-08-06にLP parallax/header progress、Cmd+K focus→Escape blur、create dialog open/closeをbrowser smokeし、`pnpm typecheck` / `pnpm check`成功（lint error 0、既存`<img>`warning 23件）
- [x] Products / Users / Tech Stack Edit のpage heroを`AppPageHero`へ共通化。Productsの見出しを28pxへ縮小し、見出しと説明文を横並び（狭幅は折り返し）に統一。Product Editは執筆に集中する専用editor layoutを例外とする。2026-08-06に`/products`・`/users`でfont size 28px、同一row、header 1件、console error 0件をbrowser smoke済み
- [x] Products / Usersの一覧filter UIをUsers基準へ統一。`ListFilterControls`で検索入力、Dropdown、filter action、Clear、選択chipを共通化し、Productsのfilter外枠背景を削除。技術stack選択は両一覧で`TechnologyFilterDialog`を共有し、共通検索入力はtech-stack edit / Product tech選択にも接続。一覧用`DropdownSelect`のdefault size overrideを明示し、検索入力・Dropdown・filter buttonを40pxへ統一。2026-08-06に`pnpm check`成功（lint error 0、既存`<img>`warning 23件）、`/users`で3 controlの40px一致、Dropdown開閉、console error 0件をbrowser smoke済み
- [x] Products一覧の空状態をUsersと同じviewport中央配置へ統一し、空状態専用のカード背景・枠・角丸と検索iconの円枠を削除。filter操作を妨げない`pointer-events-none`を設定。2026-08-07に`pnpm typecheck` / frontend lint成功（error 0、既存`<img>`warning 23件）。local browser接続制約によりbrowser smoke未実施
- [x] 未認証の公開導線をportfolio用途に調整。AppHeaderはHome / Products / Search / Copyを維持し、Createだけを未認証時に非表示にした。`/products`一覧は公開のまま、Productカード本体の通常clickではGitHub signin modalを開き、認証後の戻り先に選択Productの公開詳細URLを渡す。カード内の公開author profile link、profile内Product link、共有詳細URLは直接閲覧できる。schema / Convex API / owner-editor権限は変更なし。2026-08-07に`pnpm typecheck` / frontend lint成功（error 0、既存`<img>`warning 23件）。未認証browser smokeで`/products`・`/@kmdtomo`・存在しない公開Product詳細routeの表示、Create非表示、console error 0件を確認。共有devの公開Productが0件のためカードclick modalのbrowser操作とGitHub OAuth完了E2Eは未実施
- [x] Product作成・編集ではglobal AppHeaderを非表示にし、feature専用の固定editor headerへ戻る・Public / Private切替・Create / Saveだけを集約。editor headerのタイトル・説明と本文上部のProduct hero copyを外し、Product title / taglineは入力欄の箱を持たないinline inputへ変更。Project info見出しと区切り線を外し、3つの選択項目は先頭icon入り40px Dropdown、Product / GitHub URLは透明な下線inputへ整理。基本情報→Contentを1枚のform cardへ統合し、Contentの初期入力高は480pxとして十分な執筆領域を確保した。独立したScreenshots編集UIは一旦削除し、既存Productのscreenshot relationは保存payloadから変更せず維持する。公開切替はshadcn base-novaの共通`Switch`、保存actionは共通`Button`のsize / focus / disabled contractを保ったwhite toneで使用し、既存RHF `isPublic`から`products.saveForm`へ渡す。下部の重複actionを削除し、フォーム本体・Tech Stack・AI shell、schema / Convex API / auth / ownerは変更なし。2026-08-07に認証済み`/products/new`でheader表示、global navと下部actionの非表示、公開switchの往復をbrowser smoke済み。2026-08-09にScreenshots編集UI削除・Content高変更後の`pnpm typecheck` / frontend lint成功（error 0、既存`<img>`warning 22件）。browser確認はuser指示により未実施
- [x] 公開Product詳細`/@username/[productSlug]`の本文をProduct作成・編集と同じ1280px・左本文＋右320px Tech Stackの2カラム、8px surface、Project header / info / URL / Contentのvisual hierarchyへ統一。公開画面は通常の`AppHeader`を維持し、Save・Public切替・入力control・block操作を出さない。`ProductContentEditor`にread-only modeを追加して同じLexical Markdown/theme/code highlightで表示し、Tech Stack panelは表示modeを共有する。ownerのEdit導線、Creator / Developers / Join、既存Screenshot表示は同階調のSectionへ分割して維持。Convex query、schema、公開範囲、owner判定、保存contractは変更なし。2026-08-10に`pnpm typecheck`、frontend lint（error 0、既存＋動的画像の`<img>`warning 14件）、frontend production build、`git diff --check`成功。共有devに公開Productが0件かつ接続Browserが未認証のため、通常AppHeaderと公開not-found境界のみbrowser smokeし、実Product本文のbrowser確認は未実施
- [x] Product editorのProject Type / Team Size / Role Dropdownをすべて40px高へ統一。`SelectTrigger`だけに効いていた`data-size`指定に加え、PopoverベースのRole triggerへ直接`h-10`を適用した。2026-08-09に`pnpm typecheck` / frontend lint成功（error 0、既存`<img>`warning 22件）。browser確認はuser指示により未実施
- [x] Product / Tech Stack editorの固定64px header外枠を共通`CompactEditorHeader`へ抽出。Productは既存Public / Private・Create / Saveを維持し、`/tech-stack/edit`はglobal AppHeaderとHero見出しを外して、右上の`Select / Arrange`タブで技術選択画面と選択済み技術の経験年数・並び替え画面を切り替える。タブは40px高のsegmented controlとし、active側を白いpill、Arrangeの選択数を独立badgeにして状態差を明確化。通常時のDone / Saveは置かず、オンボーディング時だけNextを表示する。両editorの戻るactionはbrowser履歴ではなくviewer homeへ固定し、現在のclient authが確定済みかつusername取得済みなら`/@github_id`、それ以外はserver authを行う`/home`へ遷移する。既存の各操作ごとのConvex自動保存、schema、auth / ownerは変更なし。2026-08-09に`pnpm typecheck` / frontend lint / production build成功（error 0、既存`<img>`warning 14件）、`git diff --check`成功。browser確認はuser指示により未実施
- [x] Product作成・編集のContent textareaをLexicalベースのblock editorへ置換。Markdown記号を直接入力せず、`/`メニューからText / Heading 1–3 / 箇条書き / 番号リスト / Quote / Codeを選択でき、選択範囲のBold / Italic / Strikethrough / Inline code / Link、hover時のblock追加・変換・複製・削除・dragをfeature固有componentへ分割した。既存Markdownをblockへ復元し、編集結果はRHFの`content`へMarkdown stringとして同期するため、`products.saveForm`、schema、auth / owner、AI backendのcontent contractは変更なし。2026-08-09に`pnpm typecheck`とfrontend lint成功（error 0、既存`<img>`warning 22件）。Chromeの一時public previewで既存Markdown復元、通常入力、slash menuのkeyboard操作、Heading変換、Bold、block menu、内容付き複製、リスト挿入、Markdown再変換をbrowser smoke済み。認証済み`/products/new`での保存submitはこの確認では未実施
- [x] Product Content editorの外枠をgradientと内側角丸の二重構造から単一borderへ変更し、focus時の強いgreen borderをneutralな白の濃度変化へ抑えた。本文列の`max-width: 820px`を廃止し、左右paddingを56pxから32px（small viewportは20px）へ縮小してeditor全幅を使用する。Chrome previewで角丸20px、通常時8%・focus時16%の同一border、外枠1280px時の本文1214px・左右余白各33px、console/runtime error 0件を確認。2026-08-09に`pnpm typecheck`とfrontend lint成功（error 0、既存`<img>`warning 22件）
- [x] Product Content editorのHeading改行をNotion準拠へ調整。修飾なしEnterはcursor位置に関係なく次blockをParagraphへ正規化し、Shift+Enterは同一Heading内のline breakとして維持する。6点block menuとdropdown間のvisual gapをpaddingのhover領域へ変更し、dropdownへpointerを移動しても閉じないよう修正。block control外枠を明示的なcapsuleにし、Plusは左端、6点handleは右端のhover / open面だけを外枠と同じ曲率へ揃えた。dropdownを切らないため外枠のoverflowは維持する。Chrome previewでHeading途中のEnterが`h1 "abc" + p "def"`、Shift+Enterが単一`h1 + br`となること、6点menuからDuplicateへhoverしても表示を維持することを確認。2026-08-09に`pnpm typecheck`とfrontend lint成功（error 0、既存`<img>`warning 22件）。capsule修正後は接続中Chromeにlocal Quine tabがなく、実画面の再確認は未実施
- [x] Product Content editorのPlus block menuは開くたびTextを初期activeにし、menu panelへfocusしてArrow Up / Downで循環移動、Enterで選択blockを挿入、Escapeで閉じてeditorへfocusを戻す。pointer hover時も同じactive indexへ同期し、keyboard移動時は既存の`scrollIntoView`で追従する。menu展開中はhover対象blockを固定し、pointer移動やeditor外へのmouseleaveでは閉じず、項目選択・Escape・menu外clickで閉じる。Content見出し下の操作説明と`Markdown compatible`表示は削除し、見出しとeditorだけに整理した。Markdown保存contract、schema、auth / ownerは変更なし。2026-08-09に`pnpm typecheck`、frontend lint（error 0、既存`<img>`warning 22件）、frontend production build成功。接続中Chromeにlocal Quine tabがないためbrowser smokeは未実施
- [x] Product Content editorで選択中の空Paragraphに`入力を開始するか、「/」でブロックを選択`の行ガイドを表示し、入力開始・選択移動・blurで消えるようにした。Heading / List等のMarkdown blockやShift+Enterのblock内改行には表示せず、editor全体が空の初期状態は既存のroot placeholderを維持する。schema、保存Markdown contract、auth / ownerは変更なし。2026-08-09に`pnpm typecheck`とfrontend lint成功（error 0、既存`<img>`warning 22件）。browser smokeはChrome・アプリ内ブラウザともlocal Quineの認証sessionがなく、GitHub signin画面で停止したためeditor実画面は未確認
- [x] Product Content editorのCode blockをNotionの実UI再調査に合わせて再設計。枠・green左accent・固定`CODE` headerを廃止し、薄い専用surfaceと10px角丸、右上にblock単位の言語選択・copy操作を配置した。Plain Text / C / C++ / CSS / Go / HTML / Java / JavaScript / Markdown / Objective-C / PowerShell / Python / Rust / SQL / Swift / TypeScript / XMLを選択でき、Prismのlanguage別tokenへNotionの色関係をdark UI向けに移植した。Markdown fenceのlanguageは既存contentから復元し、選択変更もMarkdownへ同期するため、保存contract・schema・auth / ownerは変更なし。2026-08-09にNotion実画面でlanguage検索一覧、JavaScript切替、toolbar位置、surface / padding / radius、keyword / string / function / operator / punctuationのcomputed colorを確認。`pnpm typecheck`、frontend lint（error 0、既存`<img>`warning 22件）、frontend production build成功。認証済みlocal Quine tabへ接続できないためQuine実画面のbrowser smokeは未実施
- [x] Product Content editorのslash menuをcaret上下のviewport空き領域から配置方向を決定するよう変更。下端に収まらない時はcaret上へ反転し、左右12px・最大高372pxのviewport内へ制限する。Arrow Up / Downでactive項目が変わるたび、menu内部を`scrollIntoView({ block: "nearest" })`で追従させる。Markdown変換・block選択contractは変更なし。2026-08-09に`pnpm typecheck`とfrontend lint成功（error 0、既存`<img>`warning 22件）。認証済みlocal Quine tabへ接続できないためbrowser smokeは未実施
- [x] `/users`一覧も公開のまま、未認証でUserCardを通常clickした時だけ共通GitHub signin modalを開き、認証後の戻り先に選択した`/@username`を渡す。プロフィールURLの直打ち・共有リンクは公開を維持。LPとUsersのsignin UIは`features/auth/components/SigninModal.tsx`へ正規化し、同じ見た目を共有する。schema / Convex API / profile公開範囲は変更なし。2026-08-07に`pnpm typecheck` / frontend lint成功（error 0、既存`<img>`warning 23件）、`/users`と`/@kmdtomo`のlocal HTTP 200を確認。Browserのlocalhost URL policyによりUserCard click modalとGitHub OAuth完了E2Eは未実施
- [x] `signup-profile.html`の独立画面は作らず、初回プロフィール入力を`/@username?onboarding=1`へ統合。`/signup/profile`は互換redirectとして維持

---

## 📌 実装カバレッジ / 残作業

### Convex 関数

- [x] `convex/users.ts`（query: `getProfile`, `getMe`, `listPublic`、mutation: tech-stack/profile onboarding 完了）
- [x] `convex/products.ts`（query: `getBySlug`, `listByAuthor`, `listPublic`, `getForEdit`、mutation: `create`, `update`, `delete`, `saveForm`）
- [x] `convex/productDevelopers.ts` API実装済み。Product detailの参加申請は接続済み。招待 / 承認 / 辞退 / 個人レイヤー編集UIは未接続、browser smoke未実施
- [x] `convex/connections.ts` API実装済み。公開プロフィールの一覧表示と追加操作は接続済み。`listMine` / `listByDeveloper`は`by_from` index + cursor paginationへ移行済み。プロフィール本体は表示上限12件を明示する。承認 / 解除UIは未接続、browser smoke未実施
- [x] `convex/developerTechnologies.ts`（技術スタック編集 - listMine / saveDetected / add / remove / setYears）
- [x] `convex/productTechnologies.ts`（Product技術編集 + 公開技術詳細 `getPublicDetail`）
- [x] `convex/githubAction.ts`（"use node"）— GitHub App 経由でリポ解析（技術検出は AI なし。Product import では README / dependency summary を `productRepoContexts` に保存）。registered entrypointはroot、provider client/typeは`infra/github/`、detection/repository変換は`workflows/githubAnalysis/`へ分割済み
- [x] `convex/githubAnalysisLogs.ts` — GitHub App 解析 action の realtime log 表示用 query / internal mutation
- [x] `convex/productAi.ts` / `convex/productAiAction.ts` / `convex/productRepoContexts.ts` — Product Writing Agent の thread/message/proposal/repo/attachment context API と Strands 実行 action。prompt/tool/context/agentは`workflows/productAi/`、Run DB use caseとMarkdown hashは`application/productAi/`へ配置
- [ ] `convex/aiAction.ts`（"use node"）— **当面使わない**。技術スタック検出は deterministic rule + ユーザー編集を主経路にする。AI は将来、未対応 dependency の分類・README 要約・説明文生成を任意補助として検討。

### features 実装

- [x] `features/auth/`（GitHub App install UI / callbackを実装・route接続済み。signin UIは`SigninModal`を正規実装としてLP・`/signin`・Users一覧で再利用。GitHub OAuthを含む認証E2E smokeは未実施）
- [x] `features/profile/`（プロフィール表示・初回編集、`@username` ルート）。Profile基本項目とsocial linksはRHF + Zod、avatar / bannerはConvex File Storageへ接続。`ProfileContent`を画面controllerへ縮小し、Identity / TechStack / Products / Connections / DialogをSectionへ分割。自己紹介の開閉は表示名・`@username`・SNSを固定領域、自己紹介以降を独立scroll領域へ分け、両領域のscrollbar gutterと本文列幅を固定。開閉buttonを右padding内へ12px広げて本文列を20px拡張し、強制的なscroll位置変更は行わない。2026-08-06に`pnpm typecheck` / frontend lint成功（error 0、既存`<img>`warning 23件）。`/@kmdtomo`を1280×720 / 1512×982でbrowser smokeし、開閉前後の表示名・handle・SNS座標一致、自己紹介`clientWidth=191px / 211px`、展開直後`scrollTop=0`、1280×720で手動scrollにより`scrollTop=111`・Projects表示、console error 0件を実測
- [x] `features/products/`（products ページ、product-detail、product-edit。Header create modal は mockup の UploadModal 準拠。product-editはglobal AppHeaderを使わず、戻る・Public / Private・Create / Saveをfeature専用headerへ集約。本文UIはmockup の ProductEditHero / ProductEditForm / ProductTechPanel 構造を維持し、hero title / subtitle の横並び調整、Project Type / Team Size は共通 `DropdownSelect`、Role は同じ見た目の複数選択用 `DropdownMultiSelect` に統一し dropdown 選択状態は neutral tone に調整、`ProductEdit*Section` / modal / shell コンポーネントへ分離。右側 tech stack パネルは見出しなし・枠なし icon-only edit で上詰めし、カテゴリー名は white、tech-stack/edit と同じ `techStackCategories` のカテゴリー順で表示。新規 product 作成時は GitHub App の repo 選択 modal を自動表示し、選択 repo から name / URL / project type / tech stack をフォームへ反映（tagline / role / content は自動入力しない）。repo 選択 modal は共通 `GlassModal` 土台へ統一し、右上 close は非表示。repo list は主要技術スタックロゴ表示、未検出時は黒背景の Quine mark fallback、loading stuck 対策済み。AI shell は real chat / image attach / proposal card / Apply-Discard / selection rewrite / stale hash guard / profile Product link 接続まで）
- [x] `features/users/`（users一覧route / query / View / Contentと、検索・Role・技術スタックAND filterを接続済み。Role候補はプロフィールと共通の`data/profile-roles.ts`を正規ソースとして全25件を常時表示し、正規候補外の既存Roleも末尾へ保持。空状態はviewport高のmainを配置基準にして画面中央へ固定し、filter操作を妨げない`pointer-events-none`に設定。UserCardは技術stackを最大8件表示し、ロゴ背景は透明、ロゴ間は2px、9件目以降を`+N`表示。2026-08-06にfilter control、Dropdown開閉、技術ロゴ8件・透明背景・2px gap・残数、console error 0件をbrowser smoke済み。2026-08-07にRole Dropdownが`All roles`＋25件の計26件であること、ユーザー未登録の`CTO`選択で0件表示、`Software Engineer`選択で該当ユーザー表示、console error 0件をbrowser smoke済み。空状態中央配置は`pnpm typecheck` / frontend lint成功（error 0、既存`<img>`warning 23件）、local browser接続制約によりbrowser smoke未実施）
- [x] `features/tech-stack/`（tech-stack-edit + `/tech-stack/[technologyKey]` 公開詳細）
- [x] `features/onboarding/`（`/home` resolverと旧signup routeからcanonical導線へのredirectを実装・接続済み。プロフィール初回入力は`/@username?onboarding=1`へ統合。認証済みbrowser smokeは未実施）
- [ ] 専用`features/connections/`は未作成。プロフィール内の追加操作は接続済みだが、承認 / 解除UIは未実装

### 認証 / ユーザー

- [ ] `username` 同期ロジック（GitHub 側で username 変更時の追従、旧 URL の 301）
- [x] GitHub Appインストールフローを検証付き`githubInstallations`へ接続済み。Setup URLの`installation_id`はpending入力としてのみ扱い、GitHub App user OAuth + PKCE後の`/user/installations`で個人Installationを検証する。旧`users.githubInstallationId`は権限根拠にしない。認証済みbrowser E2E smokeは未実施
- [ ] private リポへのスコープ追加フロー

### 周辺

- [x] root `.gitignore`確認済み（root / frontendの`.env.local`と`.cursor/mcp.json`をignore、current treeのcredential scanは成功）
- [x] Tailwind theme の本番化（現在の`app/globals.css`とproduction UIをcanonicalとし、旧HTML mock依存を終了）
- [ ] 本番デプロイ準備（`convex deploy`、Vercel など）

---

## 既知の課題 / メモ

- **Next.js 16 Proxy**: `proxy.ts`移行、production build、未認証redirect、公開route、静的assetのsmokeは成功。認証済みsessionの`/signin` redirect、cookie refresh、実GitHub OAuth callbackは未実施
- **`form.tsx`**: shadcn の `base-nova` style に form primitive がなく、標準テンプレートを手動配置
- **Supabase credential**: `.cursor/mcp.json`はcurrent treeから削除・ignore済み。漏えい済みcredentialの外部revokeとGit履歴からの除去は未実施
- **Convex MCP**: `.mcp.json`の設定は存在する。利用セッションで接続できない場合はConvex CLIで代替する
- **Storage ownership**: upload intent consumer切替、finalize、attach時consume、旧`generateUploadUrl`廃止まで完了。finalizeは一回claim、resource mutationのconsumeがownership確定という境界をreferenceへ反映済み
- **GitHub App 解析方針**: 現時点では AI を使わない。package / language / manifest / config / workflow / IaC resource type 由来の確定情報を `data/tech-stack.ts` の key にマッピングし、残りはユーザー編集で補う。AI による長いローディングや推測混入は避ける。
- **GitHub App rate limit 方針**: 初回解析は精度60〜70%でよく、後でユーザー編集する前提。全 repo 完全解析ではなく、95 requests 上限で tree 起点の軽量 breadth-first scan を行う。production 前には installation 単位のキュー制御（同時解析1本）を追加する。
- **GitHub Organization Installation**: 個人Installationは検証済み。OrganizationはGitHub user tokenの安全な暗号化保存・refresh・membership再検証の運用が未設計のため、現時点では安全側に拒否する
- **File Storage cleanup**: Product / Profile / Product AIの主要画像経路はConvex File Storageへ移行済み。置換・削除時cleanupは実装済みだが、upload後に保存せず画面を離れたobjectの期限付きcleanupは未実装
- **Product Storage ownership**: relation衝突、metadata、upload intentを分担して検証。新規attachはcurrent uploader・用途・期限、再利用は同じProduct targetと現在のeditor accessを要求する
- **Product repository import**: Installationはserverで検証済みresourceから解決するが、repository import自体は現在public Action。永続Run化は残作業
- **公開一覧検索**: Product / Users一覧はindexと明示的truncation contractを持つが、初回上限外を含む全文検索・複合filterのcursor paginationは未実装
- **Product AI chat**: scheduled internalAction + 永続Runへの切替、Storage添付、transaction、preload/reload復元まで接続済み。認証済みセッションでのprovider実行browser smokeは未実施

---

## 更新ルール

- 1 タスク完了したら **その場で `[ ]` → `[x]` に変更**し、実装 / 接続 / 検証のどこまで済んだかを書く
- 大きなフェーズ（例: signin 動作確認まで完了）が終わったら **「最終更新」を更新**
- ✅ 完了セクションが膨大になってきたら、過去分は `STATUS_archive.md` に切り出し
- AI 側ルール: セッション開始時にこのファイルを最初に読む（`CLAUDE.md` で指示）
