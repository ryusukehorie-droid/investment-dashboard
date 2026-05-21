import { useState, useEffect } from "react";

// ═══ PALETTE ═══════════════════════════════════════════════════
// Private-bank aesthetic: muted, cohesive, restrained
const P = {
  bg: "var(--color-background-tertiary)",
  surface: "var(--color-background-primary)",
  surface2: "var(--color-background-secondary)",
  border: "var(--color-border-tertiary)",
  borderMd: "var(--color-border-secondary)",
  text: "var(--color-text-primary)",
  muted: "var(--color-text-secondary)",
  hint: "var(--color-text-tertiary)",
  navy: "#1F2D46", navyLight: "#E7EBF1",
  moss: "#4A6B4E", mossLight: "#E8EEE7",
  brass: "#8B6B3D", brassLight: "#F2EBDD",
  slate: "#5B6B82", slateLight: "#E5E9EF",
  slateDk: "#3E4B66", slateDkLight: "#E0E4EB",
  terra: "#8B5A4A", terraLight: "#EEE2DD",
  terraWarm: "#A0613F", terraWarmLight: "#F0DFD6",
  crimson: "#8B3A3A", crimsonLight: "#F2E4E2",
  neutral: "#6B6558", neutralLight: "#EDE9E0",
  gold: "#A88533", goldLight: "#F5ECD6",
  teal: "#3D5941", tealLight: "#DFE8E0",
};

// Legacy mapping — keeps existing component code unchanged
const C = {
  bg: P.bg, card: P.surface, card2: P.surface2,
  border: "#E0DCD2", borderMd: "#CFC9BB",
  text: P.text, muted: P.muted, hint: P.hint,
  blue: P.slate, blueLight: P.slateLight, blueMid: P.slate,
  green: P.moss, greenLight: P.mossLight, greenMid: P.moss,
  amber: P.brass, amberLight: P.brassLight, amberMid: P.brass,
  red: P.crimson, redLight: P.crimsonLight, redMid: P.crimson,
  purple: P.slateDk, purpleLight: P.slateDkLight, purpleMid: P.slateDk,
  teal: P.teal, tealLight: P.tealLight,
  coral: P.terra, coralLight: P.terraLight,
  gray: P.neutral, grayLight: P.neutralLight,
};

const BUCKET_COLORS = {
  "NISAつみたて枠": { bg: P.slateLight, text: P.slate, dot: P.slate },
  "インカム": { bg: P.mossLight, text: P.moss, dot: P.moss },
  "反フィアット": { bg: P.brassLight, text: P.brass, dot: P.brass },
  "AIインフラ": { bg: P.slateDkLight, text: P.slateDk, dot: P.slateDk },
  "インフレヘッジ": { bg: P.terraLight, text: P.terra, dot: P.terra },
  "資源国EM": { bg: P.terraWarmLight, text: P.terraWarm, dot: P.terraWarm },
  "金利上昇ヘッジ": { bg: P.tealLight, text: P.teal, dot: P.teal },
  "為替ヘッジ": { bg: P.neutralLight, text: P.neutral, dot: P.neutral },
  "自己株式・非流動": { bg: "#EFECE5", text: "#706A5E", dot: "#8B8474" },
};

const CCY = {
  jpy: { label: "円建て", color: P.teal, bg: P.tealLight },
  usd: { label: "米ドル", color: P.slate, bg: P.slateLight },
  unfiat: { label: "無国籍", color: P.brass, bg: P.brassLight },
  chf: { label: "CHF", color: P.neutral, bg: P.neutralLight },
  em: { label: "新興国", color: P.terraWarm, bg: P.terraWarmLight },
};

const convColor = c => c==="最高"?C.green:c==="高"?C.amber:c==="中〜高"?C.coral:C.gray;
const tLabel = h => ({超長期:"超長期(10年+)",長期:"長期(3〜10年)",中期:"中期(1〜3年)",機動的:"機動的(〜1年)"}[h]||h);
const fmtM = n => n>=10000 ? `${(n/10000).toFixed(1)}億` : `${Math.round(n)}万`;

const Tag = ({text, color, bg}) => (
  <span style={{background:bg||C.grayLight,color:color||C.gray,borderRadius:4,padding:"2px 8px",fontSize:11,fontWeight:500,whiteSpace:"nowrap"}}>{text}</span>
);

const Pill = ({text, color, bg, small}) => (
  <span style={{background:bg||(color+"18"),color,borderRadius:20,padding:small?"1px 7px":"3px 10px",fontSize:small?10:11,fontWeight:500,whiteSpace:"nowrap"}}>{text}</span>
);

// ═══ DATA ══════════════════════════════════════════════════════

// ═══ MASTER THESIS (2026.05新設) ═══════════════════════════════
// 全ポジションを統合する単一の構造的テーゼ
const MASTER_THESIS = {
  date: "2026.05",
  headline: "物理ボトルネック資源を持つ者が、AI時代と通貨毀損の二重の追い風を受ける",
  statement: "AI時代において、デジタル世界の勝者は、物理世界のボトルネック資源(電力・金属・コンピュート容量)を保有する者である。これらの物理資源は法定通貨では作れず、インフレ・通貨毀損で価値が構造的に上昇する。したがって、法定通貨建て負債を抱えながら物理資源に投資することは、AI革命と通貨毀損の二重の追い風を受ける最強の戦略である。",
  pillars: [
    {icon:"⚡",t:"電力ボトルネック",b:"AIデータセンターは100〜200MW級の電力契約が必要。新規電力契約は3〜5年待ち。既存契約保有者が圧倒的優位。",assets:["URA/URNM","MLPA","BKCH(マイナーの電力契約)"]},
    {icon:"🔶",t:"金属ボトルネック",b:"銅(電化・配線・冷却)、ウラン(原子力発電)、銀(半導体・太陽光)、プラチナ(水素経済触媒)。法定通貨では作れない。",assets:["COPX","金・銀・プラチナ","URA"]},
    {icon:"🖥",t:"コンピュート容量ボトルネック",b:"GPU調達能力+電力+土地+冷却+規制クリア立地。SpaceX/xAI型『未使用容量の収益化』モデル。BKCHはマイニング→AIへの転換企業群。",assets:["BKCH","COPX(冷却・配線)","URA(電源)"]},
    {icon:"💴",t:"通貨毀損エンジン",b:"米国財政赤字$2兆+、日本財政信認低下、新NISA構造的円売り。法定通貨建て負債1.8億を実物資産が溶かす。",assets:["金・銀・プラチナ","BKCH(BTC連動)","ドル建てETF全般"]},
  ],
  insight: "私のポートフォリオ全体(MLPA・URA・COPX・金・銀・プラチナ・BKCH)は『物理資源を持つ者への投資』という単一テーゼの多角的表現。1.8億円の円建て負債はこのテーゼを最大化するレバレッジ。",
  circularRisk: "AI業界の循環取引(NVIDIA→OpenAI、Amazon→Anthropic→AWS、Anthropic→xAI年$150億)は1999年通信バブルと構造類似。崩壊時は『物理ボトルネック保有者』のみが残る。"
};

// ═══ MW PRICING MONITOR (2026.05新設) ═══════════════════════════
// 「コンピュート保有者テーゼ」の定量化レンズ。AIインフラ評価の単一最重要指標
const MW_MONITOR = {
  date: "2026.05",
  rationale: "電力(MW)はAIデータセンターの真のボトルネック。新規大規模電力契約は3〜7年待ち。GPU・土地・冷却は金で解決できるが、MWは物理上限。MWあたり単価を追えば業界の過熱度と保有資産の構造的価値が定量化される。",
  
  // バリューチェーン全体のMW単価レンジ
  valuechain: [
    {layer:"原子力新規建設",unit:"$6〜10M/MW",span:"建設8〜12年",color:C.purple,note:"Vogtle原発実例。最長リードタイム"},
    {layer:"原子力既存再稼働",unit:"$2〜4M/MW",span:"1〜2年",color:C.purple,note:"TMI-Microsoft型契約"},
    {layer:"天然ガス発電新規",unit:"$0.8〜1.5M/MW",span:"2〜3年",color:C.green,note:"短期解。MLPAパイプライン受益"},
    {layer:"ハイパースケーラー自社建設",unit:"$10〜15M/MW",span:"2〜3年",color:P.navy,note:"Mag7のCAPEXベンチマーク"},
    {layer:"伝統的データセンターREIT",unit:"EV $10〜15M/MW",span:"—",color:C.gray,note:"Equinix、Digital Realty水準"},
    {layer:"Bitcoin→AI転換企業",unit:"EV $5〜15M/MW",span:"—",color:C.blue,note:"BKCH構成企業。AI転換成功で再評価余地"},
    {layer:"AI特化データセンター",unit:"EV $25〜50M/MW",span:"—",color:C.amber,note:"CoreWeave、Crusoe、IREN水準"},
    {layer:"Anthropic-xAI契約",unit:"賃料 $33〜43M/MW/年",span:"3年契約",color:C.coral,note:"GPU込み業界最上位。減価織込み"},
  ],
  
  // 保有資産への定量的含意
  portfolioImplications: [
    {asset:"URA/URNM",icon:"⚛",story:"上流(ウラン採掘)が$2〜10M/MW、最終需要が$30〜50M/MW。バリューチェーン上流の構造的割安が定量的に裏付け",signal:"テーゼ強化"},
    {asset:"COPX",icon:"🔶",story:"AI業界の5年間追加100GWで銅需要300〜500万トン(年生産の15〜23%)。新規鉱山開発10〜15年で物理的に増産不可",signal:"テーゼ強化"},
    {asset:"MLPA",icon:"🛢",story:"天然ガス発電$0.8〜1.5M/MWで最短稼働の現実解。1MWあたり年75,000mcf消費がパイプライン通行料に直結",signal:"テーゼ強化"},
    {asset:"BKCH",icon:"₿",story:"構成企業合算3,000〜4,000MWを$5〜15M/MWで保有。AI転換成功なら$25〜50M/MWへ3〜5倍再評価の潜在余地。これが情報の非対称性",signal:"アルファ機会"},
  ],
  
  // テーゼ破壊シグナル
  breakSignals: [
    {trigger:"新規DC契約 < $15M/MW継続",impact:"コンピュート保有者プレミアム縮小",affects:["URA","COPX","BKCH"],color:C.amber,status:"監視中"},
    {trigger:"ハイパースケーラーCAPEX/MW急落",impact:"AI設備投資ピークアウト示唆",affects:["全AIインフラ"],color:C.amber,status:"監視中"},
    {trigger:"DeepSeek型効率化の構造的進展",impact:"MW需要曲線の下方シフト",affects:["URA","COPX","BKCH"],color:C.coral,status:"継続監視"},
    {trigger:"商業核融合の実用化(2030年代後半)",impact:"電力ボトルネック消滅",affects:["URA特に長期"],color:C.red,status:"長期監視"},
    {trigger:"AIアルゴリズム→量子コンピューティング移行",impact:"GPU/MW指標自体の陳腐化",affects:["全AIインフラ"],color:C.red,status:"長期監視"},
  ],
  
  // 注意事項
  caveats: [
    "MW単価は『現在の価格』を反映。1999年通信バブルの『光ファイバー1マイル単価』も指標として機能していたが過剰投資の崩壊は予測できなかった",
    "MWの『質』が異なる(GPU込みAIファクトリーvs空のデータセンター)。比較には注意",
    "長期的なエネルギー価格・技術革新の影響は捉えきれない。唯一の指標ではない",
  ],
};

const PROFIT_RULES = {
  gold:{lesson:"月足RSIが歴史的高水準と認知していたが、12月に第1弾利確後、1月の更なる暴騰時に第2弾を実行できなかった。「一度売ったから」という慣性と強欲が動きを止めた。",
    tranches:[{trigger:"月足RSI 75超",action:"保有の10%利確",dest:"ドライパウダー or 割安資産",color:C.amber,status:"12月に実行済み",done:true},{trigger:"月足RSI 80超",action:"さらに10%利確",dest:"同上",color:C.coral,status:"1月に未実行 → 後悔ポイント",missed:true},{trigger:"月足RSI 85超 or PF比率40%超",action:"さらに10%利確",dest:"同上",color:C.red,status:"未到達"},{trigger:"月足RSI 90超",action:"さらに10%利確",dest:"同上",color:C.red,status:"未到達"}],
    additionalRules:[{label:"金銀比価 65倍以下に縮小",action:"銀の25%を利確",color:C.gray},{label:"ポートフォリオ比率 40%超過",action:"超過分の半分を売却・リバランス",color:C.blue}],
    keyInsight:"「一度動いた」という安心感が二度目の行動を妨げる。トランシェ設計があれば感情に関係なく自動的に動ける。"},
  silver:{lesson:"銀は金に遅行する傾向。金のRSI過熱後、銀への資本ローテーションが起きやすい局面で利確を検討。",
    tranches:[{trigger:"金銀比価 65倍以下に縮小",action:"保有の25%利確",dest:"ドライパウダー or 金",color:C.amber,status:"監視中"},{trigger:"金銀比価 55倍以下",action:"さらに25%利確",dest:"同上",color:C.coral,status:"未到達"},{trigger:"月足RSI 80超",action:"保有の15%利確",dest:"同上",color:C.red,status:"監視中"}],
    additionalRules:[{label:"工業需要の構造的悪化",action:"テーゼ再評価",color:C.red}],
    keyInsight:"RSI過熱+金銀比価縮小が重なった時が最も強い利確シグナル。"},
  platinum:{lesson:"対金価格比の回帰テーゼ。金の50〜60%水準から歴史的平均(100%超)に戻る過程でトランシェ利確する。",
    tranches:[{trigger:"対金比価 70%超(現在50〜60%)",action:"保有の20%利確",dest:"ドライパウダー",color:C.amber,status:"監視中"},{trigger:"対金比価 85%超",action:"さらに20%利確",dest:"同上",color:C.coral,status:"未到達"},{trigger:"対金比価 100%超",action:"さらに30%利確",dest:"同上",color:C.green,status:"未到達"}],
    additionalRules:[{label:"水素経済普及が想定より大幅遅延",action:"テーゼ再評価",color:C.red}],
    keyInsight:"利確条件は価格の絶対水準ではなく対金比価の回帰度合いで判断。"},
  mlpa:{lesson:"インカムコアのため基本的に売らない。ただし配分上限(8%)超過・テーゼ破壊シグナル発生時は例外的に対応する。",
    tranches:[{trigger:"ポートフォリオ比率 8%超過",action:"超過分を売却・リバランス",dest:"他の割安資産",color:C.amber,status:"監視中"},{trigger:"EBITDAガイダンスの大幅下方修正",action:"全保有を再評価・段階的縮小",dest:"ドライパウダー",color:C.red,status:"監視中"},{trigger:"配当カット",action:"即時テーゼ再評価・縮小検討",dest:"同上",color:C.red,status:"監視中"}],
    additionalRules:[{label:"BOJ急激な利上げ→円高10%超",action:"ドル建て資産全体の再評価",color:C.amber}],
    keyInsight:"テーゼ破壊条件はEBITDAガイダンスのみ。価格・地政学・原油価格はノイズ。"},
  ura:{lesson:"供給制約×AI需要の長期テーゼ。価格上昇局面でトランシェ利確する。",tranches:[{trigger:"月足RSI 75超",action:"保有の15%利確",dest:"ドライパウダー",color:C.amber,status:"監視中"},{trigger:"月足RSI 85超",action:"さらに15%利確",dest:"同上",color:C.coral,status:"未到達"},{trigger:"原子力政策の構造的転換",action:"テーゼ再評価・全体縮小",dest:"同上",color:C.red,status:"監視中"}],additionalRules:[{label:"新規ウラン鉱山の大量稼働",action:"テーゼ再評価",color:C.red}],keyInsight:"原子力政策の転換は最大のテーゼ破壊シグナル。"},
  copx:{lesson:"銅の構造的需要不足テーゼ。AI・電化需要が顕在化する中長期で保有。RSI過熱時にトランシェ利確。",tranches:[{trigger:"月足RSI 75超",action:"保有の15%利確",dest:"ドライパウダー",color:C.amber,status:"監視中"},{trigger:"月足RSI 85超",action:"さらに15%利確",dest:"同上",color:C.coral,status:"未到達"},{trigger:"中国需要の構造的崩壊",action:"テーゼ再評価",dest:"同上",color:C.red,status:"監視中"}],additionalRules:[{label:"銅の構造的供給過剰",action:"テーゼ再評価",color:C.red}],keyInsight:"中国需要の崩壊が最大リスク。中国の財政刺激策・不動産回復の動向を定期的に確認する。"},
  jpbank:{lesson:"BOJ利上げサイクルの恩恵。サイクル終焉時に利確・縮小する。",tranches:[{trigger:"BOJ政策金利 1.5%到達",action:"保有の30%利確",dest:"ドライパウダー",color:C.amber,status:"監視中(現在0.5%)"},{trigger:"BOJ利上げサイクル終焉シグナル",action:"残り全て売却検討",dest:"同上",color:C.coral,status:"監視中"},{trigger:"景気後退→不良債権増加の顕在化",action:"即時テーゼ再評価",dest:"同上",color:C.red,status:"監視中"}],additionalRules:[{label:"世界的信用収縮(リーマン級)",action:"銀行株全体の即時再評価",color:C.red}],keyInsight:"BOJサイクルが終われば保有する理由がなくなる。出口を明確に設定しておく。"},
  ewz:{lesson:"コモディティサイクル連動。サイクルの転換点でトランシェ利確する。",tranches:[{trigger:"コモディティ価格指数 RSI 80超",action:"保有の30%利確",dest:"ドライパウダー",color:C.amber,status:"監視中"},{trigger:"ブラジル政治リスクの顕在化",action:"即時縮小検討",dest:"同上",color:C.red,status:"監視中"}],additionalRules:[{label:"中国需要崩壊",action:"テーゼ再評価",color:C.red},{label:"レアル急落(30%超)",action:"ドル建てリターンの再評価",color:C.amber}],keyInsight:"ブラジル固有リスクが高い。コモディティテーゼが崩れたら迷わず縮小する。"},
};

const REPORTS = {
  mlpa:{sections:[
    {title:"ビジネスモデル：なぜキャッシュフローが安定するのか",content:`MLPAが保有するミッドストリーム企業群は「エネルギーの高速道路」とも呼べるインフラを運営する。収益の源泉は原油・天然ガスの価格ではなく、パイプラインを通過する「量」に対して課す固定タリフだ。\n\n長期のテイク・オア・ペイ契約により、エネルギー価格が急落してもキャッシュフローはほぼ影響を受けない。多くのMLP構成銘柄は収益の80〜90%以上がこうした手数料ベースであり、コモディティリスクをほぼ持たない純粋なインフラ事業体として機能している。`},
    {title:"バリュエーション：なぜ割安といえるのか",content:`MLPの正しい評価指標はPERではなくEV/EBITDAだ。現在のMLP EV/EBITDAは8〜10倍。2011〜2016年の歴史的平均13〜14倍を大幅に下回る。業界の財務規律は過去最高水準にあるにもかかわらず、MLPストラクチャーへの機関投資家の敬遠が構造的割安を生み出している。\n\n配当利回り7.05%は米国10年国債(4.3%)・S&P500(1.3%)・J-REIT(4〜5%)を大幅に上回り、かつその原資は事業キャッシュフローであることが重要だ。`},
    {title:"天然ガス需給：2027年転換点テーゼ",content:`現在のHenry Hub天然ガス価格は約$3/MMBtu。歴史的ピーク(2008年$14、2022年$9)の1/3以下という極めて低い水準にある。\n\nしかし2027年に向けて構造的な需給転換が迫っている。EIAは2027年に需要が供給を1.6Bcf/d上回ると予測し、年間平均価格を$4.60/MMBtuへの急騰と見ている。Morgan Stanleyはさらに強気の$5超えを予測する。需要増の主因はPlaquemines LNG等のフル稼働・AIデータセンター電力・ホルムズ危機による米国LNG依存加速だ。`},
    {title:"リスクの正確な理解",content:`BOJ利上げリスク：MLPAはドル建て、ローンは円建て。BOJ利上げ→円高→ドル資産評価損というチェーンが存在する。ただしMLPAの7%配当がバッファーとなり、一定程度の円高は吸収できる。また日本銀行株をポートフォリオに保有することで自然ヘッジが機能している。\n\nテーゼ破壊シグナルの正しい定義：MLPAのテーゼが壊れる条件はEBITDAガイダンスの大幅下方修正のみ。原油価格下落・地政学リスクオフ・金利動向はノイズ。`},
  ]},
  gold:{sections:[
    {title:"なぜ今が金の時代なのか：マクロ構造",content:`金の本質的な価値は「法定通貨への不信任票」だ。米国の財政赤字は年間約2兆ドルに達し、防衛費1.5兆ドル要求が加わる。国債残高はすでに39兆ドルを超え、FRBのパウエル議長自身が「このままでは良い結末にならない」と公式に警告している。\n\nさらに新興国中央銀行による金積み増しが2022年以降急加速している。米ドル建て資産の没収リスク(ロシアへの制裁が先例)を教訓に、脱ドル化の動きが金への構造的需要を生み出している。`},
    {title:"利確の教訓：2025年1月の暴騰を振り返る",content:`月足RSIが歴史的高水準と認知していた中、2024年12月に第1弾の部分利確を実行した。これは正しい判断だった。\n\nしかし2025年1月に更なる暴騰が発生した際、第2弾の利確を実行できなかった。「一度売ったから」という安心感と「まだ上がるはず」という強欲が次のアクションを妨げた。RSI 75・80・85・90という段階的トリガーがあれば、感情に関係なく自動的に動けた。この教訓を利確ルールの設計に織り込んでいる。`},
  ]},
  silver:{sections:[{title:"銀の二面性：貴金属と工業金属の間で",content:`銀は金と銅の中間に位置するユニークな資産だ。貴金属としての価値保存機能を持ちながら、工業用途でも世界消費の約50%を占める。\n\n工業需要の主力は太陽光パネル(1枚当たり約20g)、EV・電子機器の電気接点、半導体製造だ。金銀比価(金価格÷銀価格)は現在80倍超。歴史的平均は60〜70倍であり、銀は金対比で大幅に割安だ。過去のパターンでは金が先行上昇した後に銀が追随する傾向がある。`}]},
  platinum:{sections:[{title:"プラチナ：歴史的逆転と回帰テーゼ",content:`プラチナは歴史的に金より高値で取引されてきた。しかし2015年頃からディーゼル車規制強化とパラジウムへのシフトにより金を大幅に下回る水準に反落した。現在の価格は金の約50〜60%。\n\n水素経済の台頭がゲームチェンジャーになりうる。プラチナは水電解装置(グリーン水素製造)の主要触媒であり、燃料電池の核心部品でもある。供給は南アフリカ1国に約70%が集中しており、供給ショックリスクが常に存在する。`}]},
  jpbank:{sections:[
    {title:"BOJ正常化サイクルと銀行収益の構造的改善",content:`日本の銀行セクターは2016年のマイナス金利導入以降、約10年にわたって収益を圧迫されてきた。BOJの利上げ局面はこの構造を逆転させる。政策金利が段階的に上昇するだけで、メガバンク各行の純利息収入が数千億円単位で改善するシミュレーションが示されている。`},
    {title:"ポートフォリオ内での独自の役割：変動金利ローンのヘッジ",content:`日本銀行株保有の最も重要な戦略的意義は「変動金利ローンの自然ヘッジ」だ。1.8億円の変動金利ローン(現在0.7%)は、BOJ利上げ局面でローン金利が上昇するリスクを抱える。一方、日本銀行株はBOJ利上げで株価が上昇する。この逆相関がポートフォリオレベルでのリスク軽減を生む。`},
  ]},
  ewz:{sections:[{title:"ブラジルETFのコモディティ連動構造",content:`EWZはブラジルの株式市場全体に投資するETFだが、その実態はコモディティ国家のエクスポージャーだ。EWZの組み入れ上位はPetrobras(石油)・Vale(鉄鉱石)・大手銀行が中心であり、コモディティ関連が時価総額の40〜50%を占める。\n\n米国財政悪化→ドル安というポートフォリオのコアテーゼはEWZにも追い風だ。ドル安局面では新興国通貨・資産が相対的に上昇しやすく、資源輸出国であるブラジルはその最大の受益者の一つだ。`}]},
};

// ASSETS (ccy追加)
const ASSETS = [
  {id:"mlpa",ccy:"usd",name:"MLPA",fullName:"Global X MLP ETF",bucket:"インカム",color:C.green,icon:"🛢",price:"$55",yield:"7.05%",alloc:"5〜8%",ytd:"+13.4%",conviction:"高",status:"週次10万DCA実施中",horizon:"中期",dca:true,exit:"EBITDAガイダンス大幅下方修正 or 配当カット or PF比率8%超過",
    thesis:[{icon:"🏗",t:"toll road構造",b:"収益は通過量×固定タリフ。テイク・オア・ペイ契約でCF保証。"},{icon:"🌊",t:"構造的需要増",b:"LNG輸出急増・AIデータセンター・ホルムズ危機で米国産ガス需要拡大。"},{icon:"💰",t:"インカムコア",b:"7%配当でローン金利(0.7%)を大幅超過。"},{icon:"📊",t:"構造的割安",b:"EV/EBITDA 8〜10x vs 歴史的平均13〜14x。"},{icon:"⚠",t:"主なリスク",b:"BOJ利上げ→円高。停戦→地政学プレミアム剥落(短期・買い場)。",risk:true}],
    tranches:[{l:"週次DCA",p:"$55",s:"10万円/週",tr:"設定済み・継続中",c:C.green},{l:"スポット追加",p:"$52以下",s:"100万円",tr:"停戦合意 or 地政学プレミアム剥落",c:C.amber},{l:"大量追加",p:"$49以下",s:"100万円",tr:"リスクオフ深化",c:C.coral}],
    zones:[{l:"$45以下",c:P.moss,t:"強く買い増す",w:18},{l:"$45〜48",c:"#1D9E75",t:"大量追加",w:14},{l:"$49〜51",c:C.amber,t:"スポット追加",w:16},{l:"$52〜53",c:C.coral,t:"スポット追加",w:12},{l:"▼$55",c:C.blue,t:"DCA中",w:13,now:true},{l:"$56+",c:C.gray,t:"DCA継続",w:27}],
    macro:["インカムでローン金利相殺","ドル建て資産で通貨分散","名目資産膨張(インフレ受益)","AI/エネルギーテーゼ","キャピタルゲイン期待"],
    notes:"週次10万円DCA設定済み(2026年4月〜)。目標上限480万円(8%)。EMLPと比較：利回り2.7%・経費率0.96%・ユーティリティ混入でテーゼ純度低くMLPA優位。"},
  {id:"gold",ccy:"unfiat",name:"金(IAU+現物)",fullName:"iShares Gold Trust + 現物金",bucket:"反フィアット",color:P.brass,icon:"🥇",price:"高値圏",yield:"0%",alloc:"〜35%",ytd:"+20%超",conviction:"最高",status:"ホールド(DCAなし)",horizon:"超長期",exit:"原則売らない。RSIトランシェで段階的部分利確のみ",
    thesis:[{icon:"💸",t:"法定通貨毀損ヘッジ",b:"米財政赤字$2兆+。国債増発→ドル信認低下の最終受益者。"},{icon:"🌍",t:"地政学リスクプレミアム",b:"米イラン戦争・ホルムズ危機継続中。有事の金需要は構造的。"},{icon:"🏦",t:"中央銀行需要",b:"新興国中央銀行の脱ドル→金積み増しトレンドが継続。"},{icon:"💴",t:"円安・円高部分対応",b:"円安時は完全ヘッジ。円高時はドル建て価格上昇が部分相殺(完全ではない)。"},{icon:"⚠",t:"主なリスク",b:"米金利急騰、停戦・リスクオフ解消による一時調整。",risk:true}],
    tranches:[{l:"ホールド",p:"高値圏",s:"現状維持",tr:"現水準では新規追加なし。調整時のみ再検討",c:C.amber},{l:"押し目増額",p:"-10%調整時",s:"追加",tr:"RSI過熱後の調整→積極買い増し",c:C.green}],
    zones:[{l:"現在(高値圏)",c:P.brass,t:"ホールド",w:55,now:true},{l:"調整-5%",c:C.coral,t:"DCA増額",w:25},{l:"調整-10%+",c:C.green,t:"積極買い増し",w:20}],
    macro:["円価値下落でローン実質溶解","名目資産膨張(インフレ受益)","ドル建て資産で通貨分散","地政学リスクヘッジ"],
    notes:"〜35%まで達したのは「勝利の結果」。現水準ではDCAなし・ホールドが方針。調整時(-10%程度)のみ買い増し検討。RSIトランシェ利確ルール設計済み。"},
  {id:"goldminers",ccy:"usd",name:"金鉱山株",fullName:"GDX / GDXJ等",bucket:"反フィアット",color:P.brass,icon:"⛏",price:"変動大",yield:"0.5〜1%",alloc:"2〜4%",ytd:"+25%超",conviction:"中〜高",status:"ホールド",horizon:"長期",exit:"金価格上昇サイクルの終焉 or AISCマージンの構造的悪化",
    thesis:[{icon:"📈",t:"金価格へのレバレッジ",b:"金価格10%上昇→鉱山株20〜30%上昇。営業レバレッジで金テーゼを増幅。"},{icon:"💰",t:"営業レバレッジ",b:"採掘コスト固定の中で金価格上昇→利益率が指数関数的に改善。"},{icon:"⚠",t:"主なリスク",b:"採掘コスト上昇(エネルギー高)、鉱山所在国の地政学リスク。P/NAV・AISCマージンで評価。",risk:true}],
    tranches:[{l:"ホールド",p:"現水準",s:"現状維持",tr:"金価格上昇局面では保有継続",c:P.brass}],
    zones:[{l:"現在",c:P.brass,t:"ホールド",w:60,now:true},{l:"調整時",c:C.greenMid,t:"買い増し検討",w:40}],
    macro:["円価値下落でローン実質溶解","名目資産膨張(インフレ受益)","キャピタルゲイン期待"],
    notes:"評価はP/NAV・EV/EBITDA・AISCマージンで。PERは不適切。"},
  {id:"silver",ccy:"unfiat",name:"銀(現物)",fullName:"現物銀",bucket:"反フィアット",color:C.gray,icon:"🥈",price:"変動大",yield:"0%",alloc:"3〜5%",ytd:"+15〜20%",conviction:"中",status:"ホールド",horizon:"長期",exit:"金銀比価65倍以下への縮小時に段階的利確",
    thesis:[{icon:"⚡",t:"工業需要×貴金属の二面性",b:"太陽光・EV・半導体に不可欠。同時に価値保存機能も持つ。"},{icon:"💎",t:"金銀比価の割安感",b:"歴史的平均60〜70倍に対し現在80倍超。相対的割安が継続中。"},{icon:"⚠",t:"主なリスク",b:"工業需要依存で景気後退に弱い。金よりボラティリティが高い。",risk:true}],
    tranches:[{l:"ホールド",p:"現水準",s:"現状維持",tr:"金銀比価80倍超維持→保有継続",c:C.gray},{l:"追加検討",p:"金銀比価90倍超",s:"+1〜2%",tr:"金が大幅上昇し銀が取り残された局面",c:C.greenMid}],
    zones:[{l:"現在",c:C.gray,t:"ホールド",w:55,now:true},{l:"金銀比価拡大時",c:C.greenMid,t:"追加検討",w:45}],
    macro:["円価値下落でローン実質溶解","名目資産膨張(インフレ受益)","AI/エネルギーテーゼ"],
    notes:"金優先・銀は現状維持。金銀比価65倍以下で利確開始。"},
  {id:"silverminers",ccy:"usd",name:"銀鉱山株",fullName:"SILJ等",bucket:"反フィアット",color:C.gray,icon:"⛏",price:"変動大",yield:"0.3〜0.5%",alloc:"1〜2%",ytd:"+15〜30%",conviction:"中",status:"ホールド",horizon:"長期",exit:"銀価格上昇サイクルの終焉 or 月足RSI 80超で利確",
    thesis:[{icon:"📈",t:"銀価格へのレバレッジ",b:"銀価格10%上昇→銀鉱山株20〜40%上昇。金鉱山より更に高いベータ。"},{icon:"⚠",t:"主なリスク",b:"ボラティリティ極めて高い。小型株特有の流動性リスク。",risk:true}],
    tranches:[{l:"ホールド",p:"現水準",s:"小規模維持",tr:"銀価格回復局面で保有継続",c:C.gray}],
    zones:[{l:"現在",c:C.gray,t:"ホールド",w:60,now:true},{l:"調整時",c:C.greenMid,t:"小額買い増し",w:40}],
    macro:["円価値下落でローン実質溶解","名目資産膨張(インフレ受益)","キャピタルゲイン期待"],
    notes:"高ボラティリティのため配分は小さく維持。銀価格上昇のアルファ狙いに限定。"},
  {id:"platinum",ccy:"unfiat",name:"プラチナ(現物)",fullName:"現物プラチナ",bucket:"反フィアット",color:P.slate,icon:"💎",price:"$2,026",yield:"0%",alloc:"3〜5%",ytd:"ほぼゼロ",conviction:"最高",status:"DCA継続+段階エントリー強化",horizon:"長期",dca:true,exit:"対金比価70%・85%・100%で段階的利確",
    thesis:[{icon:"💎",t:"対金プレミアムの歴史的逆転",b:"歴史的にプラチナは金より高値。現在は対金比価0.43(金の43%)。歴史的平均1.0以上への回帰余地が極めて大きい。"},{icon:"🔋",t:"水素経済の触媒",b:"水電解装置(グリーン水素)の主要触媒。脱炭素加速で構造的需要増。"},{icon:"⛏",t:"構造的供給不足",b:"南アフリカ70%集中・老朽鉱山・ロシア制裁リスク。5年連続の供給不足が継続中。"},{icon:"📉",t:"景気懸念で取り残され",b:"工業需要60〜70%のため景気懸念で売られやすい。1年で+109%上昇するもYTDは横ばい。テーゼ進行中だが過熱せず買いやすい状態。"},{icon:"🎯",t:"両シナリオで負けない",b:"景気後退→中銀利下げ→法定通貨毀損加速で貴金属上昇。景気回復→工業需要回復でプラチナがアウトパフォーム。"},{icon:"⚠",t:"主なリスク",b:"深刻なリスクオフ初動では一緒に売られる(段階エントリー必須)。EV普及による自動車触媒需要長期低下。",risk:true}],
    tranches:[{l:"即時エントリー",p:"$2,026",s:"30万円",tr:"テーゼ純度を信じる初弾",c:P.slate},{l:"押し目1",p:"$1,900割れ",s:"30万円",tr:"景気懸念深化時の買い増し",c:C.amber},{l:"押し目2",p:"$1,800割れ",s:"20万円",tr:"リスクオフ底値圏での最終配備",c:C.coral}],
    zones:[{l:"$1,800以下",c:C.green,t:"最終配備",w:15},{l:"$1,800〜1,900",c:C.amberMid,t:"押し目1",w:15},{l:"▼$2,026",c:P.slate,t:"即時エントリー",w:30,now:true},{l:"$2,200+",c:C.gray,t:"DCA継続",w:25},{l:"対金比価0.7",c:C.amber,t:"利確開始",w:15}],
    macro:["円価値下落でローン実質溶解","名目資産膨張(インフレ受益)","地政学リスクヘッジ","キャピタルゲイン期待"],
    notes:"確信度を最高に格上げ(2026.04)。理由：①対金比価0.43で歴史的割安継続、②1年+109%上昇するもYTD横ばいで取り残され、③景気循環どちらでも機能するハイブリッド資産、④構造的供給不足5年継続。500万円配分のうち80万円を3段階エントリーで配備。"},
  {id:"btc",ccy:"unfiat",name:"BKCH",fullName:"Global X Blockchain ETF (BTC代替+コンピュート保有者)",bucket:"反フィアット",color:C.blue,icon:"₿",price:"変動大",yield:"0%",alloc:"3〜4%",ytd:"変動大",conviction:"高",status:"段階エントリー開始(2026.05格上げ)",horizon:"長期",exit:"規制による構造的制限 or PF比率4%超過 or AI転換戦略の業界的失敗",
    thesis:[
      {icon:"🏛",t:"デジタルゴールド(第1テーゼ)",b:"BTC発行上限2100万枚の絶対的希少性。法定通貨供給増への逃避先。BKCHはBTCマイナー経由でBTC価格と高い連動性。"},
      {icon:"⚡",t:"コンピュート保有者(第2テーゼ・新規)",b:"BKCH構成企業(Marathon・Riot・CleanSpark・Hut8・IREN・APLD等)は大規模電力契約+データセンター施設+規制クリア立地を保有。マイニング→AIインフラへの事業転換が業界で進行中。CoreWeaveが先例。"},
      {icon:"🔄",t:"二重テーマ・露出",b:"反フィアット(BTC連動)とAIインフラ(コンピュート保有)の両方に同時露出。Mag7やCoreWeave等の成熟AI銘柄と比較し、AI転換が完全には織り込まれておらず情報の非対称性。"},
      {icon:"📊",t:"税制優位",b:"現物BTCは雑所得(最高55%)。BKCHは申告分離課税20%+損失繰越可能。"},
      {icon:"🇯🇵",t:"国内BTC ETF承認待ち",b:"日本国内ビットコインETF承認は2027〜28年頃の見通し。それまではBKCHが最適代替。"},
      {icon:"⚠",t:"主なリスク",b:"極めて高いボラティリティ(過去1年で-70%〜+150%)。Bitcoin価格依存。個別企業の経営破綻リスク。AI転換の成否は企業次第。4%上限厳守。",risk:true}
    ],
    tranches:[
      {l:"第1弾(初弾)",p:"現水準",s:"30〜50万円",tr:"テーゼ純度を信じる初弾。小さく始める",c:C.blue},
      {l:"第2弾(押し目)",p:"BTC -20%調整時",s:"30〜50万円",tr:"Bitcoin大幅調整局面で追加",c:C.amber},
      {l:"第3弾(パニック)",p:"BTC -30%以上",s:"30〜50万円",tr:"パニック売り局面。上限まで配備",c:C.coral}
    ],
    zones:[
      {l:"-30%以上",c:C.green,t:"第3弾(パニック買い)",w:25},
      {l:"-20%水準",c:C.amberMid,t:"第2弾(押し目)",w:25},
      {l:"現水準",c:C.blue,t:"第1弾(初弾)",w:25,now:true},
      {l:"+20%以上",c:C.gray,t:"追加停止",w:25}
    ],
    macro:["円価値下落でローン実質溶解","名目資産膨張(インフレ受益)","ドル建て資産で通貨分散","AI/エネルギーテーゼ","キャピタルゲイン期待"],
    notes:"2026.05格上げ：旧『BTC代替』単独テーゼに加え『コンピュート保有者』第2テーゼを追加。マイニング企業の本質はコンピュート保有者(電力契約+データセンター+規制立地)であり、AI転換が業界で進行中。利確ルール：月足RSI75超で15%・85超で更に15%・PF比率4%超でリバランス。"},
  {id:"altcoin",ccy:"unfiat",name:"AIアルトコイン",fullName:"LINK / SOL / RNDR 等",bucket:"反フィアット",color:P.slateDk,icon:"🔗",price:"変動大",yield:"0%",alloc:"1〜2%",ytd:"変動大",conviction:"中",status:"少額DCA実施中",horizon:"長期",dca:true,exit:"AI×ブロックチェーン需要の構造的後退 or PF比率超過",
    thesis:[{icon:"🤖",t:"AI Agent経済のインフラ",b:"AI Agentは銀行口座を作れないが仮想通貨は扱える。自律的な決済・契約・資産管理のレイヤーとして機能。"},{icon:"🔗",t:"LINK：オラクル",b:"RWA・DeFi・AIが参照するデータを供給するインフラ。ブロックチェーン全体の成長を下支えする構造。"},{icon:"⚡",t:"SOL：高速L1",b:"AIエージェントが大量のマイクロトランザクションを処理するのに適した高速ブロックチェーン。"},{icon:"🎨",t:"RNDR：分散型GPU",b:"AI・3Dレンダリング向けの分散型GPU市場。AI需要増で演算リソースの需要が構造的に拡大。"},{icon:"⚠",t:"主なリスク",b:"ボラティリティ極めて高い。規制リスク。個別コインの技術的陳腐化リスク。1〜2%上限厳守。",risk:true}],
    tranches:[{l:"少額DCA",p:"現在〜",s:"少額・定期",tr:"タイミングは読めないと割り切り。機械的に継続",c:P.slateDk}],
    zones:[{l:"現在",c:P.slateDk,t:"少額DCA継続",w:60,now:true},{l:"急落時",c:C.greenMid,t:"少々買い増し",w:40}],
    macro:["円価値下落でローン実質溶解","名目資産膨張(インフレ受益)","AI/エネルギーテーゼ"],
    notes:"BTCとは別テーゼ。BTC=「デジタルゴールド」、アルトコイン=「AI経済インフラ」。日本での課税は雑所得(最高55%)のため、NISA成長枠の利用可否を確認すること。"},
  {id:"ura",ccy:"usd",name:"URA / URNM",fullName:"Global X Uranium / Sprott Uranium Miners",bucket:"AIインフラ",color:C.purple,icon:"⚛",price:"URA $56 / URNM $71",yield:"0.5%",alloc:"3〜5%",ytd:"+25〜32%",conviction:"高",status:"既存ホールド・押し目で追加",horizon:"長期",dca:true,exit:"原子力政策の構造的転換 or 月足RSI 75超で段階的利確",
    thesis:[{icon:"🤖",t:"AI電力需要×原子力",b:"データセンター電力需要急増。24時間安定電源として原子力が再評価。"},{icon:"🏛",t:"米核兵器予算増",b:"防衛費1.5兆ドルに核弾頭近代化予算35億ドル超含む。"},{icon:"🌏",t:"供給制約",b:"カナダ・カザフスタン・ニジェールの地政学リスク。供給増は容易でない。"},{icon:"📈",t:"既に大幅織り込み済み",b:"1年で+150%上昇。テーゼは健在だが価格には大きく反映済み。新規大量投入は危険。"},{icon:"⚠",t:"主なリスク",b:"高値からの調整リスク。リスクオフでの売り。価格規律を保つことが最優先。",risk:true}],
    tranches:[{l:"押し目スポット1",p:"URA $50以下",s:"+50万円",tr:"高値から-25%調整時",c:C.amber},{l:"押し目スポット2",p:"URA $45以下",s:"+50万円",tr:"高値から-30%以上調整時",c:C.coral},{l:"テーゼ破壊監視",p:"原子力政策転換",s:"全体縮小検討",tr:"新規鉱山大量稼働 or 政策転換",c:C.red}],
    zones:[{l:"$45以下",c:C.green,t:"大量買い",w:20},{l:"$45〜50",c:C.amberMid,t:"押し目スポット",w:20},{l:"▼$56",c:C.purpleMid,t:"既存保有のみ",w:30,now:true},{l:"$60+",c:C.gray,t:"追加なし",w:30}],
    macro:["名目資産膨張(インフレ受益)","AI/エネルギーテーゼ","キャピタルゲイン期待"],
    notes:"重要訂正(2026.04)：以前のYTD-5〜-10%は古いデータだった。実態は1年+150%上昇済みで「割安」とは言えない。新規投入は控えめに、押し目買いの規律を保つ。"},
  {id:"copx",ccy:"usd",name:"COPX",fullName:"Global X Copper Miners ETF",bucket:"AIインフラ",color:P.terra,icon:"🔶",price:"$82",yield:"1.5%",alloc:"3〜5%",ytd:"+15〜20%",conviction:"高",status:"既存ホールド・押し目で追加",horizon:"長期",dca:true,exit:"銅の構造的供給過剰 or 月足RSI 75超で段階的利確",
    thesis:[{icon:"⚡",t:"電化の金属",b:"EV・送電網・AIデータセンター冷却。脱炭素・デジタル化のどちらにも不可欠。"},{icon:"🚧",t:"供給制約",b:"主要鉱山の品位低下と新規開発の長期化。10年以上の供給不足リスク。"},{icon:"🔨",t:"232条関税50%",b:"銅製品への50%関税。輸入コスト上昇→価格支持要因。"},{icon:"📈",t:"既に大幅織り込み済み",b:"1年で+145%上昇。Grasberg鉱山停止等で銅価格$10,000超。テーゼは健在だが過熱気味。"},{icon:"⚠",t:"主なリスク",b:"中国需要鈍化、景気後退による工業需要減。高値圏からの調整リスク。",risk:true}],
    tranches:[{l:"押し目スポット1",p:"COPX $70以下",s:"+50万円",tr:"高値から-25%調整時",c:C.amber},{l:"押し目スポット2",p:"COPX $65以下",s:"+50万円",tr:"高値から-30%以上調整時",c:C.coral},{l:"テーゼ破壊監視",p:"中国需要崩壊",s:"全体縮小検討",tr:"中国製造業PMI構造的悪化",c:C.red}],
    zones:[{l:"$65以下",c:C.green,t:"大量買い",w:20},{l:"$65〜70",c:C.amberMid,t:"押し目スポット",w:20},{l:"▼$82",c:P.terra,t:"既存保有のみ",w:30,now:true},{l:"$90+",c:C.gray,t:"追加なし",w:30}],
    macro:["名目資産膨張(インフレ受益)","AI/エネルギーテーゼ","キャピタルゲイン期待","ドル建て資産で通貨分散"],
    notes:"重要訂正(2026.04)：以前のYTD-8〜-12%は古いデータだった。実態は1年+145%上昇済み。新規大量投入は危険。500万円配分では50万円のみ・押し目待ち枠を160万円温存。"},
  {id:"ag",ccy:"jpy",name:"1687(農業)",fullName:"上場インデックスファンド 農業",bucket:"インフレヘッジ",color:P.terra,icon:"🌾",price:"円建て",yield:"—",alloc:"2〜3%",ytd:"—",conviction:"中",status:"ホールド",horizon:"機動的",exit:"ホルムズ封鎖解除・肥料価格の急落",
    thesis:[{icon:"🌍",t:"肥料ショック",b:"ホルムズ封鎖→尿素+50%・アンモニア+20%急騰。食料インフレの二次効果。"},{icon:"🚢",t:"供給チェーン分断",b:"世界の尿素46%・アンモニア30%が中東産。封鎖で年間16百万トンが停止。"},{icon:"💴",t:"円建てヘッジ",b:"円建てETFでドル転コストなし。円安時の食料輸入コスト上昇と連動。"},{icon:"⚠",t:"主なリスク",b:"停戦・ホルムズ再開で肥料価格急落。地政学依存度が高い。",risk:true}],
    tranches:[{l:"ホールド",p:"現水準",s:"現状維持",tr:"肥料価格・食料インフレの動向を確認",c:P.terra},{l:"格上げ検討",p:"継続確認後",s:"+1%",tr:"停戦後も食料インフレが持続するなら増額",c:C.coral}],
    zones:[{l:"現在",c:P.terra,t:"ホールド",w:60,now:true},{l:"調整時",c:C.coral,t:"格上げ検討",w:40}],
    macro:["名目資産膨張(インフレ受益)","地政学リスクヘッジ","円建てヘッジ"],
    notes:"「スパイス」から「メインテーマの一角」への格上げ可能性。ホルムズ封鎖長期化なら農業テーゼが柱の一つになる。"},
  {id:"ewz",ccy:"em",name:"EWZ",fullName:"iShares MSCI Brazil ETF",bucket:"資源国EM",color:P.terraWarm,icon:"🇧🇷",price:"$30台",yield:"6〜8%",alloc:"2〜3%",ytd:"変動大",conviction:"中",status:"ホールド",horizon:"中期",exit:"コモディティサイクルの転換 or ブラジル政治リスクの顕在化",
    thesis:[{icon:"🌿",t:"資源国×コモディティ連動",b:"鉄鉱石・大豆・原油・砂糖の世界的輸出大国。コモディティ高騰局面で恩恵。"},{icon:"📉",t:"反フィアット×新興国",b:"米国財政悪化→ドル安局面で資源輸出国ブラジルが恩恵を受けやすい。"},{icon:"💰",t:"高配当(6〜8%)",b:"ブラジル企業は利益の大部分を配当に回す文化。法定最低配当制度あり。"},{icon:"⚠",t:"主なリスク",b:"政治リスク(ルーラ政権の財政拡張)、通貨リスク(レアル安)、中国需要依存。",risk:true}],
    tranches:[{l:"ホールド",p:"現水準",s:"現状維持",tr:"コモディティ価格動向・ブラジル政治状況を監視",c:P.terraWarm}],
    zones:[{l:"現在",c:P.terraWarm,t:"ホールド",w:50,now:true},{l:"コモディティ上昇時",c:C.greenMid,t:"追加検討",w:30},{l:"政治リスク発現",c:C.red,t:"要注意",w:20}],
    macro:["名目資産膨張(インフレ受益)","ドル建て資産で通貨分散","地政学リスクヘッジ"],
    notes:"コモディティ高・ドル安の二重の恩恵。ブラジル固有の政治リスクと通貨リスクに注意。"},
  {id:"jpbank",ccy:"jpy",name:"日本銀行株",fullName:"国内銀行株(個別 or ETF)",bucket:"金利上昇ヘッジ",color:C.teal,icon:"🏦",price:"円建て",yield:"3〜4%",alloc:"2〜4%",ytd:"変動",conviction:"中",status:"ホールド",horizon:"中期",exit:"BOJ利上げサイクル終焉 or 景気後退による不良債権増加顕在化",
    thesis:[{icon:"📈",t:"BOJ利上げ→収益改善",b:"金利上昇→預貸利ざや拡大。低金利10年の正常化で収益が大きく改善。"},{icon:"🛡",t:"変動金利ローンの自然ヘッジ",b:"BOJ利上げ→ローン返済コスト増に対し、銀行株は逆方向に動く。"},{icon:"💴",t:"円建て高配当",b:"円建てで3〜4%の配当。BOJ利上げで株価が上昇する方向性。"},{icon:"⚠",t:"主なリスク",b:"BOJ利上げペースが想定より遅い場合の機会損失。世界的信用収縮。",risk:true}],
    tranches:[{l:"ホールド",p:"現水準",s:"現状維持",tr:"BOJ利上げ方針に変化がない限り保有継続",c:C.teal},{l:"追加検討",p:"調整時",s:"+1〜2%",tr:"BOJ追加利上げシグナル明確化時",c:C.greenMid}],
    zones:[{l:"現在",c:C.teal,t:"ホールド",w:55,now:true},{l:"BOJ利上げ加速",c:C.greenMid,t:"追加買い",w:25},{l:"景気後退懸念",c:C.red,t:"要注意",w:20}],
    macro:["インカムでローン金利相殺(間接的)","円建てヘッジ","金利上昇ヘッジ(ローン対比)"],
    notes:"BOJ利上げはMLPAのドル資産に逆風だが、日本銀行株には追い風。ポートフォリオ内で変動金利リスクの自然ヘッジとして機能。"},
  {id:"ewl",ccy:"chf",name:"EWL",fullName:"iShares MSCI Switzerland ETF",bucket:"為替ヘッジ",color:C.gray,icon:"🇨🇭",price:"$57前後",yield:"1.7〜1.8%",alloc:"3〜4%(上限)",ytd:"変動",conviction:"中",status:"少額DCA実施中",horizon:"長期",dca:true,exit:"CHF/JPY金利差が大幅縮小 or 円安・ドル急落リスクが後退した局面",
    thesis:[{icon:"🛡",t:"円安+ドル急落複合シナリオへの保険",b:"円・ドルともに下落する最悪シナリオで唯一機能する安全通貨エクスポージャー。"},{icon:"💊",t:"グローバル優良ディフェンシブ株",b:"Roche・Novartis・Nestle等、グローバルな価格転嫁力を持つ企業群。"},{icon:"📊",t:"長期的なCHF高バイアス",b:"過去30年でCHFは対ドル+44%、円は-35%。構造的にCHF/JPYは円安バイアスがある。"},{icon:"⚠",t:"主なリスク",b:"BOJ利上げ継続×SNBゼロ金利は短中期のCHF安圧力。ヘルスケア40%集中リスク。",risk:true}],
    tranches:[{l:"少額DCA",p:"$57前後",s:"少額・定期",tr:"円安+ドル急落複合リスクへの保険として機械的継続",c:C.gray}],
    zones:[{l:"現在($57)",c:C.gray,t:"少額DCA",w:55,now:true},{l:"$50以下",c:C.greenMid,t:"追加検討",w:45}],
    macro:["ドル建て資産で通貨分散","地政学リスクヘッジ","名目資産膨張(インフレ受益)"],
    notes:"インカム主軸ではなく通貨ヘッジが目的。上限3〜4%(約200万円)を厳守。為替ヘッジありETFは絶対に使わない原則と整合。"},
  {id:"orcan",ccy:"jpy",name:"楽天オルカン",fullName:"楽天・オールカントリー株式インデックス・ファンド",bucket:"NISAつみたて枠",color:C.blue,icon:"🌏",price:"円建て",yield:"0%(再投資型)",alloc:"7万円/月",ytd:"—",conviction:"中",status:"月次DCA設定済み",horizon:"超長期",dca:true,exit:"原則売らない。老後・ローン完済後に取り崩し開始",
    thesis:[{icon:"🛡",t:"テーゼ失敗時の保険",b:"法定通貨毀損・コモディティ上昇テーゼが外れた場合の唯一のバックストップ。"},{icon:"🔄",t:"非課税複利エンジン",b:"NISA枠内で配当・売却益が永久非課税。18年間の複利効果は課税口座と比べ大きな差を生む。"},{icon:"📊",t:"米国割高リスクの分散",b:"オルカン単独では米国62%超。TOPIX30%との組み合わせで実質米国比率を43%に抑制。"},{icon:"⚠",t:"主なリスク",b:"米国株の歴史的割高が継続中。ただしつみたて枠は時間分散で対応。",risk:true}],
    tranches:[{l:"月次DCA",p:"基準価額(毎月)",s:"7万円/月(年84万円)",tr:"自動積立設定済み。価格に関係なく継続",c:C.blue}],
    zones:[{l:"毎月自動積立",c:C.blue,t:"機械的継続",w:100,now:true}],
    macro:["円価値下落でローン実質溶解(テーゼ失敗時のヘッジ)","名目資産膨張(インフレ受益)","キャピタルゲイン期待"],
    notes:"位置づけ：「リターン最大化ツール」ではなく「テーゼ破綻時の保険+非課税複利エンジン」。アクティブファンドへの関心は「指数を上回りたい欲」として排除済み。"},
  {id:"topix",ccy:"jpy",name:"eMAXIS Slim TOPIX",fullName:"eMAXIS Slim 国内株式(TOPIX)",bucket:"NISAつみたて枠",color:C.teal,icon:"🇯🇵",price:"円建て",yield:"0%(再投資型)",alloc:"3万円/月",ytd:"—",conviction:"中",status:"月次DCA設定済み",horizon:"超長期",dca:true,exit:"原則売らない。日本銀行株・J-REITとは異なる広範な日本株エクスポージャーとして長期保有",
    thesis:[{icon:"💴",t:"円安200円シナリオへの対応",b:"ローンは円建てだが、円が極度に減価したシナリオで日本株(円建て資産)が下支え。"},{icon:"🏦",t:"銀行株・J-REITとの非重複",b:"既保有の日本銀行株ETFはセクター集中、J-REITは不動産特化。TOPIXは全業種の広範な分散であり非重複。"},{icon:"📊",t:"日経平均より広い分散",b:"日経225は大型株225社のみ。TOPIXは東証プライム全銘柄(約2100社)でより純粋な日本市場エクスポージャー。"},{icon:"⚠",t:"主なリスク",b:"日本経済の構造的停滞リスク。ただし円建て資産の保有という観点では通貨分散として機能。",risk:true}],
    tranches:[{l:"月次DCA",p:"基準価額(毎月)",s:"3万円/月(年36万円)",tr:"自動積立設定済み。価格に関係なく継続",c:C.teal}],
    zones:[{l:"毎月自動積立",c:C.teal,t:"機械的継続",w:100,now:true}],
    macro:["円価値下落でローン実質溶解(逆相関ヘッジ)","円建てヘッジ","キャピタルゲイン期待"],
    notes:"検討して却下した選択肢：S&P500単独(米国集中過大)、新興国(EWZで代替済み)、アクティブファンド(長期で80-90%が指数に負ける)。"},
  {id:"jreit",ccy:"jpy",name:"J-REIT 1343",fullName:"NEXT FUNDS 東証REIT指数連動型上場投信",bucket:"インカム",color:"#0F6E56",icon:"🏢",price:"指数1,848〜1,900pt",yield:"4〜5%",alloc:"3〜5%",ytd:"BOJ利上げで売られ気味",conviction:"高",status:"段階エントリー候補(新規)",horizon:"長期",exit:"金利急騰で不動産価値が構造的に毀損 or PF比率5%超過",
    thesis:[{icon:"💴",t:"真の賃料インカム",b:"配当原資は事業キャッシュフロー(賃料収入)。MLPAと同じく『真のインカム』の定義に合致。"},{icon:"🏦",t:"BOJ利上げで売られて入りやすい",b:"金利上昇で売られた水準が逆に長期エントリー機会。歴史的に金利ピーク前後がJ-REITの底。"},{icon:"💰",t:"円建て高配当",b:"配当4〜5%でローン金利0.7%を遥かに上回る。インカム相殺率に直接効く。"},{icon:"🔗",t:"日本銀行株とのバランス",b:"BOJ利上げで日本銀行株は上昇、J-REITは下落。両建てで金利感応度をニュートラル化できる。"},{icon:"⚠",t:"主なリスク",b:"金利急騰でNAV毀損、地震・自然災害、商業用不動産の構造変化(リモートワーク等)。",risk:true}],
    tranches:[{l:"段階1",p:"指数1,848pt",s:"40万円",tr:"既存検討済みエントリーポイント",c:C.green},{l:"段階2",p:"1,800割れ",s:"30万円",tr:"金利懸念深化局面",c:C.amber},{l:"段階3",p:"1,750接近",s:"30万円",tr:"パニック売り局面",c:C.coral}],
    zones:[{l:"1,750以下",c:C.green,t:"パニック買い",w:20},{l:"1,750〜1,800",c:C.amberMid,t:"段階3",w:20},{l:"1,800〜1,848",c:C.amber,t:"段階2",w:20},{l:"1,848〜1,900",c:"#0F6E56",t:"段階1",w:20,now:true},{l:"1,900+",c:C.gray,t:"待機",w:20}],
    macro:["インカムでローン金利相殺","円建てヘッジ","名目資産膨張(インフレ受益)"],
    notes:"500万円配分で100万円配備候補。段階エントリー設計済み(1,848pt・1,800割れ・1,750接近の3段階)。MLPA・グロービス株と並ぶ円建て事業CF系インカム源。"},
  {id:"globis",ccy:"jpy",name:"グロービス株",fullName:"自己株式(勤務先)",bucket:"自己株式・非流動",color:"#706A5E",icon:"🏢",price:"簿価",yield:"—",alloc:"—",ytd:"—",conviction:"—",status:"運用判断対象外・可視化目的",horizon:"超長期",exit:"退職時 or 会社イベント(IPO・買収等)",
    thesis:[{icon:"🏢",t:"自己株式の性質",b:"勤務先であるグロービスの株式。キャリアと直結する特殊な資産。"},{icon:"🔒",t:"流動性なし",b:"市場取引不可。売却タイミングは会社イベント(IPO・買収・退職)に依存。資本配分の判断対象外。"},{icon:"📊",t:"可視化の意義",b:"総資産・円エクスポージャーの全体像を把握するために記録。運用戦略の対象外だが、ネットワース管理には必要。"},{icon:"⚠",t:"集中リスク",b:"給与収入(勤務先)と資産(勤務先株)が同一ソースに紐付く。勤務先に何かあった場合、収入と資産の二重喪失リスクあり。",risk:true}],
    tranches:[{l:"保有継続",p:"—",s:"—",tr:"運用判断対象外・イベント駆動でのみ変動",c:"#706A5E"}],
    zones:[{l:"保有継続",c:"#706A5E",t:"流動性なし",w:100,now:true}],
    macro:["円価値下落でローン実質溶解","円建てヘッジ"],
    notes:"運用判断対象外。資本配分・DCA・利確の対象には含めない。給与収入と同じソース(勤務先)に紐付く構造的集中リスクに注意し、他の運用資産で積極的に分散を図る。"},
];

const BUCKETS = [
  {name:"NISAつみたて枠",ids:["orcan","topix"]},
  {name:"インカム",ids:["mlpa","jreit"]},
  {name:"反フィアット",ids:["gold","goldminers","silver","silverminers","platinum","btc","altcoin"]},
  {name:"AIインフラ",ids:["ura","copx"]},
  {name:"インフレヘッジ",ids:["ag","ewz"]},
  {name:"金利上昇ヘッジ",ids:["jpbank"]},
  {name:"為替ヘッジ",ids:["ewl"]},
  {name:"自己株式・非流動",ids:["globis"]},
];

const ALL_MACROS = ["円価値下落でローン実質溶解","名目資産膨張(インフレ受益)","インカムでローン金利相殺","ドル建て資産で通貨分散","AI/エネルギーテーゼ","キャピタルゲイン期待","地政学リスクヘッジ","金利上昇ヘッジ(ローン対比)","円建てヘッジ"];

const FX = {
  targets:[
    {name:"円(現金・不動産・収入)",cur:65,tgt:45,color:C.teal,note:"負債1.8億・年収・不動産が全て円建て。構造的過多。156円介入後の段階的トランシェで是正"},
    {name:"米ドル(ETF+MMF)",cur:25,tgt:40,color:C.blue,note:"MLPA・URA・COPX・IAU等。MMF年3.5〜4%でETF投下まで稼ぐ"},
    {name:"無国籍(金・BTC)",cur:8,tgt:12,color:P.brass,note:"円安・円高どちらでも機能する万能保険。維持または微増"},
    {name:"CHF(EWL)",cur:2,tgt:3,color:C.gray,note:"円安+ドル急落の複合シナリオへの保険。上限3〜4%"},
    {name:"新興国(EWZ等)",cur:2,tgt:3,color:P.terraWarm,note:"コモディティ連動。資源国通貨として機能"},
    {name:"円建て株式(TOPIX)",cur:0,tgt:5,color:C.greenMid,note:"NISAつみたて枠。円200円シナリオの下支え"},
  ],
  scenarios:[
    {name:"A: 緩やかな円安継続(メイン)",prob:"50%",color:C.green,bg:C.greenLight,drivers:["デジタル赤字▲6.7兆+エネルギー輸入","新NISA年¥10兆の構造的円売り","BOJ利上げが部分的ブレーキ","5〜10年で170〜200円"],items:[{a:"ドル建てETF",e:"◎ 円換算評価額が継続的に上昇"},{a:"現物金35%",e:"◎ ドル建て価格×円安で二重恩恵"},{a:"変動金利ローン1.8億",e:"◎ 実質価値が年3〜5%ペースで縮小"},{a:"国内不動産",e:"△ 名目維持・実質下落"}],action:"現在の戦略をそのまま継続するだけで勝てる理想シナリオ。"},
    {name:"B: 加速する円安(180→220円)",prob:"30%",color:C.amber,bg:C.amberLight,drivers:["高市政権積極財政→財政信認低下","米FRB利下げ困難・日米金利差維持","実需赤字の構造的拡大","5年で200円・10年で220〜250円"],items:[{a:"ドル建てETF",e:"◎◎ 円換算で大幅評価益"},{a:"変動金利ローン",e:"◎ 5年で30%・10年で50%実質縮小"},{a:"生活コスト",e:"✕ エネルギー・食料2倍"},{a:"円建て収入¥3000万",e:"✕ 5年で実質30%目減り"}],action:"諸刃の剣。MLPA配当を「円建て収入の代替」として戦略的に拡大。1687(農業)格上げ検討。"},
    {name:"C: 通貨危機(220円超)",prob:"15%",color:C.coral,bg:C.coralLight,drivers:["財政信認崩壊・国債売り","日銀政策手詰まり","防衛利上げ→金利急騰","5年以内のテール"],items:[{a:"ローン実質価値",e:"◎ 急速に消滅(=勝利)"},{a:"変動金利",e:"✕ 0.7%→2〜3%で利払い4倍"},{a:"日本銀行株",e:"◎ 防衛利上げで急騰"},{a:"国内不動産",e:"△ 流動性低下・価格圧縮"}],action:"日本銀行株を5〜6%へ格上げ。不動産売却前倒し。固定金利借換え検討。"},
    {name:"D: 円高オーバーシュート(GCI)",prob:"5〜15%",color:C.red,bg:C.redLight,drivers:["キャリー解消($5000億規模)","米信用危機・LTCM級ショック","AI投資サイクル急減速","非線形・突発的(数週間)"],items:[{a:"ドル建てETF",e:"✕✕ 20-30%急騰の円高で評価損"},{a:"現物金",e:"◎ ドル安で上昇・購買力維持"},{a:"EWL(CHF)",e:"◎ 安全通貨として機能"},{a:"日本銀行株",e:"◎ BOJ利上げで上昇"}],action:"金35%とEWLが最後の砦。円流動性バッファー24ヶ月分死守。突発時の買い場として活用。"},
  ],
  principles:[
    {icon:"⛏",t:"物理ボトルネック資源を保有せよ(マスター原則)",b:"AI時代の真の勝者は『物理ボトルネック資源(電力・金属・コンピュート容量)』保有者。法定通貨では作れず、インフレで価値が構造的に上昇。1.8億円の円建て負債はこのテーゼを最大化するレバレッジ。MLPA・URA・COPX・金銀プラチナ・BKCHすべてがこの単一テーゼの表現。"},
    {icon:"🚫",t:"為替ヘッジありETFは絶対に使わない",b:"「円安・インフレによる負債の実質消滅」という恩恵を自ら手放す行為。ミッションと根本的に矛盾する。"},
    {icon:"📅",t:"ドル転は段階的トランシェで",b:"4/30に5.5兆円規模の介入確認。156円介入後の現状、154円・152円・150円以下の段階的トランシェ実行。156円での全力ドル転は燃料切れリスク。"},
    {icon:"💰",t:"円流動性バッファーを死守",b:"生活費24ヶ月分程度は円で保持。変動金利ローンを抱える以上、BOJ利上げ+円高のダブルパンチで流動性逼迫は致命的。"},
    {icon:"🥇",t:"金35%は両方向で機能する万能保険",b:"円安では円換算上昇・円高オーバーシュートではドル安で上昇。唯一どちらでも勝てる資産。維持または微増が合理的。"},
    {icon:"🇨🇭",t:"EWLは「円安+ドル急落」への保険",b:"スイスフランは円・ドルとも非相関の安全通貨。配分は3〜4%上限。少額DCA実施中。"},
    {icon:"🔄",t:"円高は「ドル安」と読み替える",b:"「ドル安」と見ると貴金属・EWL・コモディティが正しい対策。フレームが行動を変える。"},
    {icon:"💵",t:"ドル転と同時にMMF/ETFへ即時投下",b:"ドル現金のまま放置は年4%の機会損失。ドルMMF(年3.5〜4%)で稼ぎつつ、価格トリガーでETF切替。"},
    {icon:"📊",t:"G-R(成長率-金利)を監視指標に",b:"名目GDP成長率>名目金利が維持される限り「低実質金利体制」は機能。逆転すれば穏やかな債務調整シナリオ崩壊。"},
    {icon:"🏠",t:"国内不動産の売却を前倒し",b:"円安加速で名目価格維持の今が売り時。築20年超は融資年数短縮で買い手プール縮小。両方向シナリオで不利。"},
    {icon:"💼",t:"MLPA配当を「円建て収入の代替」へ",b:"円安加速時に円建て年収¥3000万の実質購買力が目減り。ドル建て7%配当の戦略的重要性が増大。目標480→1000万円規模も検討。"},
  ],
};

// ═══ DOLLAR CONVERSION TRANCHES (4/30介入後) ════════════════
const DOLLAR_CONV = {
  context:"4/30に5.5兆円規模の介入確認(財政等要因9.48兆円乖離)。160→155円台到達後、156円台でレンジ。2024年4月パターン濃厚。156円は依然として歴史的円安水準(過去30年で上位5%)。介入はトレンド転換ではなく『傾斜を緩める』効果のみ。",
  rule:"ドル転は『再開』する好機ではあるが、『完了』させる局面ではない。156円で全額ドル転=燃料切れリスク。逆に156円で何もしない=機会損失確定。トランシェ設計で両方の後悔を回避。",
  tranches:[
    {label:"第1弾", rate:"156円(現在)", amount:"100〜200万円", pct:"DP 8〜17%", trigger:"即時実行。介入後の戻り場。154円が来なければ第1弾だけで終わる可能性も", color:C.green, status:"実行可能"},
    {label:"第2弾", rate:"154円", amount:"200〜300万円", pct:"DP 17〜25%", trigger:"BOJ追加利上げ示唆 or 介入第2弾実行", color:C.amber, status:"次の判断ポイント"},
    {label:"第3弾", rate:"152円", amount:"300〜400万円", pct:"DP 25〜33%", trigger:"単独介入だけでは到達困難。米利下げ加速 or キャリー解消の連鎖が必要", color:C.coral, status:"待機"},
    {label:"第4弾", rate:"150円以下", amount:"残額", pct:"バッファー超過分のみ", trigger:"テールイベント時。残存ドライパウダー大胆投入。ただし円流動性バッファー24ヶ月分は死守", color:C.purple, status:"テールイベント時"},
  ],
  destinations:[
    {priority:"★★★", target:"MLPA", reason:"DCA加速＋$52以下のスポット枠"},
    {priority:"★★", target:"URA / COPX", reason:"押し目買い(-15%圏)。リスクオフ売りで割安"},
    {priority:"★★", target:"金(IAU)押し目時", reason:"調整-10%以上で再開。高値圏のため待機"},
    {priority:"★", target:"EWL", reason:"月次少額DCA継続。円安+ドル急落の保険"},
    {priority:"💵", target:"ドルMMF(待機場所)", reason:"年3.5〜4%。ETF投下までの間も稼ぐ"},
    {priority:"✕", target:"ドル現金保持", reason:"NG。米インフレで実質目減り"},
  ],
  risks:[
    {t:"単独介入は通常2〜4週間しか効かない", b:"2024年7月の162円介入後、151円まで進むも再び158円台へ戻る。今回も156円→158〜160円の反発は十分あり得る。第1弾を急ぎすぎないこと。"},
    {t:"BOJ動向との組み合わせが鍵", b:"介入だけでは構造転換は起きない。BOJが追加利上げ示唆を出せば154円・152円が現実的ゾーンに。逆にBOJ慎重姿勢なら156円が新しい底値。"},
    {t:"円流動性バッファーは絶対死守", b:"変動金利ローン1.8億を抱える以上、『円高+利上げ+リスクオフ』のトリプルパンチで流動性逼迫は致命傷。生活費24ヶ月分は絶対にドル転対象に含めない。"},
  ],
};

// ═══ ALLOCATION PLAN (不動産売却資金) ═════════════════════════
const ALLOCATION_PLAN = {
  total: 500,
  source: "投資用不動産(中野坂上)売却資金",
  status: "計画中",
  date: "2026.05更新(BKCH組入)",
  rationale: "MLPAインカム目標到達 + 真の割安(プラチナ・J-REIT)へ重点配備 + マスター・テーゼ『物理ボトルネック資源』表現としてBKCH第1弾配備 + 押し目待ちドライパウダー温存",
  
  items: [
    {id:"mlpa", name:"MLPA", amt:90, color:C.green, icon:"🛢", reason:"目標480万円(8%)到達。インカム相殺率に直接効く最優先配分", priority:1, action:"スポット投入"},
    {id:"platinum", name:"プラチナ", amt:80, color:P.slate, icon:"💎", reason:"対金比価0.43で歴史的割安。1年+109%上昇するもYTD横ばい。確信度最高に格上げ", priority:2, action:"3段階エントリー(30+30+20)"},
    {id:"jreit", name:"J-REIT 1343", amt:100, color:"#0F6E56", icon:"🏢", reason:"真の賃料インカム。BOJ利上げで売られて入りやすい。3段階エントリー設計済み", priority:3, action:"段階エントリー(40+30+30)"},
    {id:"btc", name:"BKCH(初弾)", amt:50, color:C.blue, icon:"₿", reason:"マスター・テーゼ表現の新規ポジション。デジタルゴールド×コンピュート保有者の二重テーマ。第1弾のみ即時、押し目待ち枠は別途温存", priority:3, action:"初弾エントリー(50万円)"},
    {id:"ura", name:"URA/URNM", amt:50, color:C.purple, icon:"⚛", reason:"既に1年+150%上昇済みで割安ではない。新規大量投入は控え押し目待ち", priority:4, action:"押し目スポット枠"},
    {id:"copx", name:"COPX", amt:50, color:P.terra, icon:"🔶", reason:"既に1年+145%上昇済み。同上の規律で押し目待ち", priority:4, action:"押し目スポット枠"},
    {id:"_dryppowder", name:"押し目待ちドライパウダー", amt:80, color:P.brass, icon:"💰", reason:"URA/COPX/BKCH押し目第2・3弾の-20〜-30%調整時専用枠。価格規律の保持", priority:5, action:"温存"},
  ],
  
  rejected: [
    {name:"ITA / XAR (防衛)", reason:"PER 42倍・1年+50%上昇で割高。テーマは正しいが価格規律で見送り"},
    {name:"金・金鉱山株", reason:"既に35%でオーバーウェイト。RSI過熱中"},
    {name:"EWZ", reason:"テーゼ純度限定の判断。現状維持・追加なし方針"},
    {name:"AIアルトコイン", reason:"1〜2%上限を厳守。これ以上はリスク管理上不可"},
    {name:"NISA枠", reason:"月次DCAで進行中。一括投入はNISA設計に馴染まない"},
    {name:"XLU(電力ユーティリティ)", reason:"AI電力テーマだが純度低。URA・COPX・MLPAで既にカバー済み"},
  ],
  
  impact: {
    incomeBefore: 56,
    incomeAfter: 67,
    coverageBefore: 0.45,
    coverageAfter: 0.53,
  },
  
  executionOrder: [
    "1. 不動産売却完了直後：MLPA 90万円スポット投入(目標到達)",
    "2. 即時：プラチナ 30万円(初弾エントリー)",
    "3. 即時：BKCH 50万円(初弾エントリー・マスター・テーゼ表現)",
    "4. J-REIT 1343 が指数1,848pt到達：40万円エントリー",
    "5. URA/COPX：高値から-25〜-30%調整時のみ各50万円",
    "6. プラチナ追加押し目：$1,900割れ30万円・$1,800割れ20万円",
    "7. BKCH押し目第2・3弾：BTC-20%で30〜50万・BTC-30%で30〜50万(ドライパウダーから)",
    "8. 80万円：押し目待ちドライパウダーとして温存",
  ],
};


// Placeholder: zero by default. Real values come from user input via Settings → localStorage.
// Code is public-safe (no personal amounts hardcoded).
const DEFAULT_HOLDINGS = {
  mlpa: { amt: 0, yld: 7.05 },
  jreit: { amt: 0, yld: 4.5 },
  gold: { amt: 0, yld: 0 },
  goldminers: { amt: 0, yld: 0.75 },
  silver: { amt: 0, yld: 0 },
  silverminers: { amt: 0, yld: 0.4 },
  platinum: { amt: 0, yld: 0 },
  btc: { amt: 0, yld: 0 },
  altcoin: { amt: 0, yld: 0 },
  ura: { amt: 0, yld: 0.5 },
  copx: { amt: 0, yld: 1.5 },
  ag: { amt: 0, yld: 0 },
  ewz: { amt: 0, yld: 7.0 },
  jpbank: { amt: 0, yld: 3.5 },
  ewl: { amt: 0, yld: 1.75 },
  orcan: { amt: 0, yld: 0 },
  topix: { amt: 0, yld: 0 },
  globis: { amt: 0, yld: 0 },
};
const DEFAULT_CASH = 0; // ドライパウダー 万円 - user must set
const DEFAULT_LOAN_AMT = 0; // ローン金額 万円 - user must set
const DEFAULT_LOAN_RATE = 0; // ローン金利 % - user must set

// ═══ STYLE HELPERS ════════════════════════════════════════════
const s = {
  card: {background:C.card,border:`0.5px solid ${C.border}`,borderRadius:"var(--border-radius-lg)",padding:"16px"},
  row: {display:"flex",alignItems:"center",gap:8},
  label: {fontSize:11,color:C.muted,marginBottom:2},
  val: {fontSize:13,fontWeight:500,color:C.text},
  sep: {borderTop:`0.5px solid ${C.border}`,marginTop:14,paddingTop:14},
};

const Btn = ({active,color,onClick,children}) => (
  <button onClick={onClick} style={{padding:"5px 12px",borderRadius:6,fontSize:11,fontWeight:500,cursor:"pointer",border:`0.5px solid ${active?(color||P.navy):C.border}`,background:active?(color||P.navy)+"12":"transparent",color:active?(color||P.navy):C.muted,transition:"all 0.15s"}}>{children}</button>
);

// ═══ STORAGE HOOK (localStorage-based, zero-knowledge) ═══════
const STORAGE_KEY = "mlpa_dashboard_v3";

const loadFromStorage = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    console.warn("Failed to load from localStorage:", e);
    return null;
  }
};

const saveToStorage = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error("Failed to save to localStorage:", e);
    return false;
  }
};

const useHoldings = () => {
  const [holdings, setHoldings] = useState(null);
  const [cash, setCash] = useState(DEFAULT_CASH);
  const [loanAmt, setLoanAmt] = useState(DEFAULT_LOAN_AMT);
  const [loanRate, setLoanRate] = useState(DEFAULT_LOAN_RATE);
  const [isLoaded, setIsLoaded] = useState(false);
  
  useEffect(() => {
    const data = loadFromStorage();
    if (data) {
      setHoldings(data.holdings || { ...DEFAULT_HOLDINGS });
      if (typeof data.cash === "number") setCash(data.cash);
      if (typeof data.loanAmt === "number") setLoanAmt(data.loanAmt);
      if (typeof data.loanRate === "number") setLoanRate(data.loanRate);
    } else {
      setHoldings({ ...DEFAULT_HOLDINGS });
    }
    setIsLoaded(true);
  }, []);
  
  const save = (newH, newC, newLoanAmt, newLoanRate) => {
    setHoldings(newH);
    setCash(newC);
    if (typeof newLoanAmt === "number") setLoanAmt(newLoanAmt);
    if (typeof newLoanRate === "number") setLoanRate(newLoanRate);
    saveToStorage({
      holdings: newH,
      cash: newC,
      loanAmt: typeof newLoanAmt === "number" ? newLoanAmt : loanAmt,
      loanRate: typeof newLoanRate === "number" ? newLoanRate : loanRate,
      _savedAt: new Date().toISOString(),
    });
  };
  
  const reset = () => {
    setHoldings({ ...DEFAULT_HOLDINGS });
    setCash(DEFAULT_CASH);
    setLoanAmt(DEFAULT_LOAN_AMT);
    setLoanRate(DEFAULT_LOAN_RATE);
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { console.error(e); }
  };
  
  const exportData = () => {
    const data = {
      holdings,
      cash,
      loanAmt,
      loanRate,
      _exportedAt: new Date().toISOString(),
      _schemaVersion: 3,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mlpa-dashboard-backup-${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const importData = (jsonString) => {
    try {
      const data = JSON.parse(jsonString);
      if (!data.holdings || typeof data.holdings !== "object") {
        throw new Error("Invalid backup file: missing holdings");
      }
      const merged = { ...DEFAULT_HOLDINGS, ...data.holdings };
      setHoldings(merged);
      const c = typeof data.cash === "number" ? data.cash : DEFAULT_CASH;
      const la = typeof data.loanAmt === "number" ? data.loanAmt : DEFAULT_LOAN_AMT;
      const lr = typeof data.loanRate === "number" ? data.loanRate : DEFAULT_LOAN_RATE;
      setCash(c);
      setLoanAmt(la);
      setLoanRate(lr);
      saveToStorage({ holdings: merged, cash: c, loanAmt: la, loanRate: lr, _savedAt: new Date().toISOString() });
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  };
  
  return { holdings, cash, loanAmt, loanRate, isLoaded, save, reset, exportData, importData };
};

// ═══ CALCS ═════════════════════════════════════════════════════
const calcIncome = (holdings) => {
  let total = 0;
  const byAsset = {};
  for (const a of ASSETS) {
    const h = holdings[a.id];
    if (!h) continue;
    const income = (h.amt * h.yld) / 100;
    byAsset[a.id] = income;
    total += income;
  }
  return { total, byAsset };
};

const calcTotals = (holdings, cash) => {
  const invested = Object.values(holdings).reduce((acc, h) => acc + (h?.amt || 0), 0);
  return { invested, cash, total: invested + cash };
};

const calcBucketAllocations = (holdings, total) => {
  const result = [];
  for (const b of BUCKETS) {
    const sum = b.ids.reduce((acc, id) => acc + (holdings[id]?.amt || 0), 0);
    if (sum > 0) {
      result.push({ name: b.name, amt: sum, pct: (sum / total) * 100 });
    }
  }
  return result.sort((a, b) => b.amt - a.amt);
};

const calcCurrencyAllocations = (holdings, cash, total) => {
  const buckets = { jpy: cash, usd: 0, unfiat: 0, chf: 0, em: 0 };
  for (const a of ASSETS) {
    const h = holdings[a.id];
    if (!h) continue;
    buckets[a.ccy] = (buckets[a.ccy] || 0) + h.amt;
  }
  return Object.entries(buckets)
    .filter(([_, v]) => v > 0)
    .map(([k, v]) => ({ key: k, label: CCY[k].label, color: CCY[k].color, bg: CCY[k].bg, amt: v, pct: (v / total) * 100 }))
    .sort((a, b) => b.amt - a.amt);
};

// ═══ SHARED DETAIL COMPONENTS (unchanged) ══════════════════════
const ZoneBar = ({zones}) => (
  <div style={{marginBottom:4}}>
    <div style={{display:"flex",height:8,borderRadius:4,overflow:"hidden",marginBottom:10}}>
      {zones.map((z,i)=>(
        <div key={i} style={{width:`${z.w}%`,background:z.color+(z.now?"":"33"),borderRight:i<zones.length-1?`1px solid white`:undefined,position:"relative",display:"flex",alignItems:"center",justifyContent:"center"}}>
          {z.now&&<div style={{width:2,height:16,background:z.color,position:"absolute"}}/>}
        </div>
      ))}
    </div>
    <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
      {zones.map((z,i)=>(
        <div key={i} style={{background:z.now?z.color+"18":C.card2,border:`0.5px solid ${z.now?z.color:C.border}`,borderRadius:6,padding:"4px 8px",flex:"1 1 70px"}}>
          <div style={{fontSize:10,fontWeight:z.now?600:400,color:z.now?z.color:C.text}}>{z.l}</div>
          <div style={{fontSize:10,color:C.hint}}>{z.t}</div>
        </div>
      ))}
    </div>
  </div>
);

const ThesisGrid = ({items}) => (
  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
    {items.map((p,i)=>(
      <div key={i} style={{...s.card,padding:12,borderLeft:`2px solid ${p.risk?C.red+"66":C.border}`,background:p.risk?C.redLight+"44":C.card}}>
        <div style={{...s.row,marginBottom:6}}>
          <span style={{fontSize:14}}>{p.icon}</span>
          <span style={{fontSize:11,fontWeight:500,color:p.risk?C.red:C.text}}>{p.t}</span>
        </div>
        <p style={{fontSize:11,color:C.muted,margin:0,lineHeight:1.5}}>{p.b}</p>
      </div>
    ))}
  </div>
);

const TrancheRows = ({items}) => (
  <div style={{display:"flex",flexDirection:"column",gap:6}}>
    {items.map((t,i)=>(
      <div key={i} style={{...s.card,padding:"10px 12px",borderLeft:`2px solid ${t.c}`,display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
        <div style={{minWidth:70,border:`0.5px solid ${C.border}`,borderRadius:6,padding:"6px 9px",background:C.card2}}>
          <Pill text={t.l} color={t.c} small/>
          <div style={{fontSize:14,fontWeight:600,color:C.text,marginTop:4}}>{t.p}</div>
        </div>
        <div style={{minWidth:60,border:`0.5px solid ${C.border}`,borderRadius:6,padding:"6px 9px"}}><div style={s.label}>投入量</div><div style={s.val}>{t.s}</div></div>
        <div style={{flex:1,minWidth:120,border:`0.5px solid ${C.border}`,borderRadius:6,padding:"6px 9px"}}><div style={s.label}>トリガー</div><div style={{fontSize:11,color:C.muted,lineHeight:1.4}}>{t.tr}</div></div>
      </div>
    ))}
  </div>
);

const ProfitTab = ({asset}) => {
  const rule = PROFIT_RULES[asset.id];
  if(!rule) return <div style={{...s.card,textAlign:"center",color:C.hint,fontSize:12,padding:24}}>この資産の利確ルールは設計中です</div>;
  return (
    <div>
      <div style={{...s.card,borderLeft:`2px solid ${C.amberMid}`,background:C.amberLight,marginBottom:12}}>
        <div style={{fontSize:11,fontWeight:500,color:C.amber,marginBottom:4}}>設計の背景・教訓</div>
        <div style={{fontSize:11,color:C.text,lineHeight:1.6}}>{rule.lesson}</div>
      </div>
      <div style={{fontSize:11,fontWeight:500,color:C.text,marginBottom:8}}>段階的利確トランシェ</div>
      <div style={{display:"flex",flexDirection:"column",gap:6,marginBottom:14}}>
        {rule.tranches.map((t,i)=>(
          <div key={i} style={{...s.card,padding:"10px 14px",borderLeft:`2px solid ${t.color}`,background:t.missed?C.redLight+"44":t.done?C.greenLight+"44":C.card}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:4}}>
              <div style={{fontSize:11,fontWeight:500,color:t.color}}>{t.trigger}</div>
              {t.status&&<span style={{fontSize:10,color:t.done?C.green:t.missed?C.red:C.hint,marginLeft:8,flexShrink:0}}>{t.status}</span>}
            </div>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              <div style={{flex:"1 1 140px",border:`0.5px solid ${C.border}`,borderRadius:6,padding:"6px 9px",background:C.card2}}><div style={s.label}>アクション</div><div style={{fontSize:11,fontWeight:500,color:C.text}}>{t.action}</div></div>
              <div style={{flex:"1 1 140px",border:`0.5px solid ${C.border}`,borderRadius:6,padding:"6px 9px"}}><div style={s.label}>再投下先</div><div style={{fontSize:11,color:C.muted}}>{t.dest}</div></div>
            </div>
          </div>
        ))}
      </div>
      {rule.additionalRules&&rule.additionalRules.length>0&&(
        <>
          <div style={{fontSize:11,fontWeight:500,color:C.text,marginBottom:8}}>テーゼ破壊シグナル</div>
          <div style={{display:"flex",flexDirection:"column",gap:6,marginBottom:14}}>
            {rule.additionalRules.map((r,i)=>(
              <div key={i} style={{...s.card,padding:"8px 10px",display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
                <div style={{flex:"1 1 160px",border:`0.5px solid ${C.border}`,borderRadius:6,padding:"6px 9px",background:C.card2}}><div style={s.label}>条件</div><div style={{fontSize:11,fontWeight:500,color:r.color}}>{r.label}</div></div>
                <div style={{flex:"1 1 140px",border:`0.5px solid ${C.border}`,borderRadius:6,padding:"6px 9px"}}><div style={s.label}>対応</div><div style={{fontSize:11,color:C.muted}}>{r.action}</div></div>
              </div>
            ))}
          </div>
        </>
      )}
      <div style={{...s.card,background:C.blueLight}}>
        <div style={{fontSize:11,fontWeight:500,color:C.blue,marginBottom:4}}>Key Insight</div>
        <div style={{fontSize:11,color:C.text,lineHeight:1.6}}>{rule.keyInsight}</div>
      </div>
    </div>
  );
};

const DetailReport = ({assetId,onBack}) => {
  const report = REPORTS[assetId];
  const asset = ASSETS.find(a=>a.id===assetId);
  const [open,setOpen] = useState(null);
  if(!report) return null;
  return (
    <div>
      <button onClick={onBack} style={{...s.row,background:"none",border:`0.5px solid ${C.border}`,borderRadius:6,padding:"5px 10px",cursor:"pointer",color:C.muted,fontSize:11,marginBottom:16}}>
        ← Thesisサマリーへ
      </button>
      <div style={{...s.row,marginBottom:16}}>
        <span style={{fontSize:22}}>{asset.icon}</span>
        <div>
          <div style={{fontSize:15,fontWeight:600,color:asset.color}}>{asset.name} — 詳細分析レポート</div>
          <div style={{fontSize:11,color:C.hint}}>会話内の深掘り分析をまとめたもの</div>
        </div>
      </div>
      {report.sections.map((s2,i)=>(
        <div key={i} style={{marginBottom:8}}>
          <button onClick={()=>setOpen(open===i?null:i)} style={{width:"100%",...s.card,display:"flex",justifyContent:"space-between",alignItems:"center",cursor:"pointer",textAlign:"left",padding:"12px 14px"}}>
            <span style={{fontSize:12,fontWeight:500,color:C.text}}>{s2.title}</span>
            <span style={{color:C.hint,fontSize:12,flexShrink:0,marginLeft:8}}>{open===i?"▲":"▼"}</span>
          </button>
          {open===i&&(
            <div style={{...s.card,borderTop:"none",borderRadius:"0 0 var(--border-radius-lg) var(--border-radius-lg)",padding:"14px 16px"}}>
              {s2.content.split("\n\n").map((para,j)=>(
                <p key={j} style={{fontSize:12,color:C.text,lineHeight:1.8,margin:"0 0 10px 0"}}>{para}</p>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

const AssetDetail = ({asset,holdings,onBack}) => {
  const [tab,setTab] = useState(0);
  const [showReport,setShowReport] = useState(false);
  const hasReport = !!REPORTS[asset.id];
  const hasPR = !!PROFIT_RULES[asset.id];
  const bc = BUCKET_COLORS[asset.bucket]||BUCKET_COLORS["インカム"];
  const h = holdings[asset.id];
  const myAmt = h?.amt || 0;
  const myYld = h?.yld || 0;
  const myIncome = (myAmt * myYld) / 100;
  if(showReport) return <DetailReport assetId={asset.id} onBack={()=>setShowReport(false)}/>;
  return (
    <div>
      <div style={{...s.row,marginBottom:16}}>
        <button onClick={onBack} style={{background:"none",border:`0.5px solid ${C.border}`,borderRadius:6,padding:"4px 10px",cursor:"pointer",color:C.muted,fontSize:11}}>← 一覧</button>
        <div style={{flex:1}}>
          <div style={{...s.row,flexWrap:"wrap"}}>
            <span style={{fontSize:22}}>{asset.icon}</span>
            <span style={{fontSize:17,fontWeight:600,color:C.text}}>{asset.name}</span>
            <Tag text={asset.bucket} color={bc.text} bg={bc.bg}/>
          </div>
          <div style={{fontSize:11,color:C.hint}}>{asset.fullName}</div>
        </div>
      </div>

      {/* 現在保有サマリー */}
      <div style={{...s.card,background:P.navy+"08",borderLeft:`2px solid ${P.navy}`,padding:"10px 12px",marginBottom:12,display:"flex",gap:8,flexWrap:"wrap"}}>
        <div style={{flex:"1 1 100px",border:`0.5px solid ${C.border}`,borderRadius:6,padding:"7px 10px",background:C.card}}><div style={s.label}>現在保有額</div><div style={{fontSize:15,fontWeight:600,color:P.navy,fontVariantNumeric:"tabular-nums"}}>{fmtM(myAmt)}円</div></div>
        <div style={{flex:"1 1 80px",border:`0.5px solid ${C.border}`,borderRadius:6,padding:"7px 10px",background:C.card}}><div style={s.label}>平均利回り</div><div style={{fontSize:13,fontWeight:500,color:C.green,fontVariantNumeric:"tabular-nums"}}>{myYld.toFixed(2)}%</div></div>
        <div style={{flex:"1 1 100px",border:`0.5px solid ${C.border}`,borderRadius:6,padding:"7px 10px",background:C.card}}><div style={s.label}>年間インカム</div><div style={{fontSize:13,fontWeight:500,color:C.green,fontVariantNumeric:"tabular-nums"}}>{myIncome.toFixed(1)}万円</div></div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:12}}>
        {[{l:"現在価格",v:asset.price},{l:"表示利回り",v:asset.yield},{l:"目標配分",v:asset.alloc},{l:"確信度",v:asset.conviction},{l:"時間軸",v:tLabel(asset.horizon)},{l:"ステータス",v:asset.status}].map((m,i)=>(
          <div key={i} style={{...s.card,padding:"8px 10px"}}>
            <div style={s.label}>{m.l}</div>
            <div style={{fontSize:11,fontWeight:500,color:i===0?asset.color:i===1?C.green:C.text,lineHeight:1.3}}>{m.v}</div>
          </div>
        ))}
      </div>

      <div style={{...s.card,background:C.redLight,borderLeft:`2px solid ${C.redMid}`,padding:"8px 14px",marginBottom:14,display:"flex",gap:8}}>
        <span style={{fontSize:13,flexShrink:0}}>🚪</span>
        <div><div style={s.label}>出口条件</div><div style={{fontSize:11,color:C.text}}>{asset.exit}</div></div>
      </div>

      <div style={{display:"flex",gap:4,marginBottom:14,flexWrap:"wrap"}}>
        {["Thesis","価格ゾーン","買いトランシェ","📉 利確ルール","マクロ整合"].map((t,i)=>(
          <Btn key={i} active={tab===i} color={i===3?C.red:asset.color} onClick={()=>setTab(i)}>{t}{i===3&&hasPR&&<span style={{color:C.red,marginLeft:3,fontSize:9}}>●</span>}</Btn>
        ))}
      </div>

      {tab===0&&(
        <div>
          <ThesisGrid items={asset.thesis}/>
          {asset.notes&&<div style={{...s.card,marginTop:10,background:C.blueLight}}><div style={{fontSize:11,color:C.blue,lineHeight:1.6}}><span style={{fontWeight:500}}>メモ：</span>{asset.notes}</div></div>}
          {hasReport&&<button onClick={()=>setShowReport(true)} style={{marginTop:10,width:"100%",...s.card,display:"flex",alignItems:"center",justifyContent:"center",gap:8,cursor:"pointer",background:asset.color+"0d",borderColor:asset.color+"33",color:asset.color}}>
            <span style={{fontSize:13}}>📄</span><span style={{fontSize:12,fontWeight:500}}>詳細分析レポートを読む</span><span>→</span>
          </button>}
        </div>
      )}
      {tab===1&&<ZoneBar zones={asset.zones}/>}
      {tab===2&&<TrancheRows items={asset.tranches}/>}
      {tab===3&&<ProfitTab asset={asset}/>}
      {tab===4&&(
        <div>
          <div style={{fontSize:11,color:C.muted,marginBottom:8}}>ミッションとの整合性</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:12}}>
            {asset.macro.map((m,i)=><div key={i} style={{background:C.greenLight,border:`0.5px solid ${C.green}33`,borderRadius:20,padding:"3px 10px",fontSize:10,color:C.green,fontWeight:500}}>✓ {m}</div>)}
          </div>
          <div style={{...s.card}}>
            <div style={{...s.label,marginBottom:6}}>カバーしていないミッション</div>
            <div style={{display:"flex",flexDirection:"column",gap:4}}>
              {ALL_MACROS.filter(m=>!asset.macro.includes(m)).map((m,i)=>(
                <div key={i} style={{fontSize:11,color:C.hint,padding:"5px 10px",border:`0.5px solid ${C.border}`,borderRadius:4,background:C.card2}}>— {m}</div>
              ))}
            </div>
            {ALL_MACROS.filter(m=>!asset.macro.includes(m)).length===0&&<div style={{fontSize:11,color:C.green}}>全ミッションをカバー ✓</div>}
          </div>
        </div>
      )}
    </div>
  );
};

// ═══ FX MODULE (unchanged) ═════════════════════════════════════
const FXModule = () => {
  const [tab,setTab] = useState(0);
  return (
    <div>
      <div style={{fontSize:11,fontWeight:500,color:C.muted,letterSpacing:1,textTransform:"uppercase",marginBottom:12,paddingBottom:8,borderBottom:`0.5px solid ${C.border}`}}>
        為替・通貨分散戦略
      </div>
      <div style={{display:"flex",gap:4,marginBottom:14,flexWrap:"wrap"}}>
        {["通貨配分目標","シナリオ分析","為替原則","💴 ドル転トランシェ"].map((t,i)=><Btn key={i} active={tab===i} color={i===3?C.red:undefined} onClick={()=>setTab(i)}>{t}</Btn>)}
      </div>
      {tab===0&&(
        <div>
          <div style={{fontSize:11,color:C.hint,marginBottom:12}}>構造的な円エクスポージャー過多を段階的に是正する</div>
          {FX.targets.map((t,i)=>{
            const diff=t.tgt-t.cur;
            return (
              <div key={i} style={{...s.card,marginBottom:8,padding:"10px 14px"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                  <span style={{fontSize:12,fontWeight:500,color:C.text}}>{t.name}</span>
                  <div style={{...s.row,gap:6}}>
                    <span style={{fontSize:11,color:C.hint}}>{t.cur}%</span>
                    <span style={{color:C.hint,fontSize:10}}>→</span>
                    <span style={{fontSize:13,fontWeight:600,color:t.color}}>{t.tgt}%</span>
                    <Tag text={diff>0?`+${diff}%`:diff<0?`${diff}%`:"±0"} color={diff>0?C.green:diff<0?C.red:C.gray} bg={diff>0?C.greenLight:diff<0?C.redLight:C.grayLight}/>
                  </div>
                </div>
                <div style={{background:C.card2,borderRadius:3,height:4,overflow:"hidden",marginBottom:6}}>
                  <div style={{width:`${Math.min(t.tgt/70*100,100)}%`,background:t.color,height:4,borderRadius:3}}/>
                </div>
                <div style={{fontSize:10,color:C.hint}}>{t.note}</div>
              </div>
            );
          })}
        </div>
      )}
      {tab===1&&(
        <div>
          {FX.scenarios.map((sc,i)=>(
            <div key={i} style={{...s.card,borderLeft:`2px solid ${sc.color}`,background:sc.bg+"44",marginBottom:10}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                <span style={{fontSize:12,fontWeight:500,color:sc.color}}>{sc.name}</span>
                <Tag text={`確率 ${sc.prob}`} color={sc.color} bg={sc.bg}/>
              </div>
              <div style={{fontSize:10,color:C.muted,marginBottom:8}}>ドライバー：{sc.drivers.join(" / ")}</div>
              <div style={{display:"flex",flexDirection:"column",gap:4,marginBottom:8}}>
                {sc.items.map((it,j)=>(
                  <div key={j} style={{display:"flex",gap:8}}>
                    <span style={{fontSize:11,color:C.muted,minWidth:150,flexShrink:0}}>{it.a}</span>
                    <span style={{fontSize:11,color:C.text}}>{it.e}</span>
                  </div>
                ))}
              </div>
              <div style={{background:"rgba(255,255,255,0.6)",borderRadius:6,padding:"6px 10px",fontSize:11,color:sc.color,fontWeight:500}}>
                {sc.action}
              </div>
            </div>
          ))}
        </div>
      )}
      {tab===2&&(
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          {FX.principles.map((p,i)=>(
            <div key={i} style={{...s.card,display:"flex",gap:12,padding:"10px 14px"}}>
              <span style={{fontSize:18,flexShrink:0}}>{p.icon}</span>
              <div>
                <div style={{fontSize:12,fontWeight:500,color:C.text,marginBottom:3}}>{p.t}</div>
                <div style={{fontSize:11,color:C.muted,lineHeight:1.5}}>{p.b}</div>
              </div>
            </div>
          ))}
        </div>
      )}
      {tab===3&&(
        <div>
          {/* Context */}
          <div style={{...s.card, background:`linear-gradient(135deg, ${C.red}10, ${C.red}03)`, borderLeft:`3px solid ${C.red}`, marginBottom:12, padding:"14px 16px"}}>
            <div style={{fontSize:10, color:C.red, letterSpacing:2, textTransform:"uppercase", marginBottom:8, fontWeight:600}}>
              4/30 為替介入確認後の状況
            </div>
            <div style={{fontSize:11, color:C.text, lineHeight:1.7, marginBottom:10}}>
              {DOLLAR_CONV.context}
            </div>
            <div style={{fontSize:11, color:C.muted, lineHeight:1.7, paddingTop:10, borderTop:`0.5px solid ${C.red}33`, fontStyle:"italic"}}>
              <span style={{color:C.red, fontWeight:500, fontStyle:"normal"}}>判断ルール：</span>{DOLLAR_CONV.rule}
            </div>
          </div>
          
          {/* Tranches */}
          <div style={{fontSize:11, fontWeight:500, color:C.text, marginBottom:8, letterSpacing:0.5}}>段階的トランシェ設計</div>
          <div style={{display:"flex", flexDirection:"column", gap:6, marginBottom:14}}>
            {DOLLAR_CONV.tranches.map((t,i)=>(
              <div key={i} style={{...s.card, padding:"10px 12px", borderLeft:`3px solid ${t.color}`}}>
                <div style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:8, flexWrap:"wrap", marginBottom:6}}>
                  <div style={{display:"flex", alignItems:"center", gap:8}}>
                    <Pill text={t.label} color={t.color} small/>
                    <span style={{fontSize:14, fontWeight:600, color:t.color, fontVariantNumeric:"tabular-nums"}}>{t.rate}</span>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontSize:13, fontWeight:600, color:C.text, fontVariantNumeric:"tabular-nums"}}>{t.amount}</div>
                    <div style={{fontSize:9, color:C.hint}}>{t.pct}</div>
                  </div>
                </div>
                <div style={{display:"flex", gap:8, flexWrap:"wrap"}}>
                  <div style={{flex:"1 1 200px", border:`0.5px solid ${C.border}`, borderRadius:6, padding:"6px 9px", background:C.card2}}>
                    <div style={s.label}>トリガー</div>
                    <div style={{fontSize:11, color:C.muted, lineHeight:1.5}}>{t.trigger}</div>
                  </div>
                  <div style={{border:`0.5px solid ${C.border}`, borderRadius:6, padding:"6px 9px"}}>
                    <div style={s.label}>ステータス</div>
                    <div style={{fontSize:11, color:t.color, fontWeight:500}}>{t.status}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Destinations */}
          <div style={{fontSize:11, fontWeight:500, color:C.text, marginBottom:8, letterSpacing:0.5}}>ドル転後の投下先優先順位</div>
          <div style={{...s.card, marginBottom:14, padding:"10px 12px"}}>
            <div style={{display:"flex", flexDirection:"column", gap:5}}>
              {DOLLAR_CONV.destinations.map((d,i)=>(
                <div key={i} style={{display:"grid", gridTemplateColumns:"40px 110px 1fr", gap:8, alignItems:"center", padding:"5px 0", borderBottom:i<DOLLAR_CONV.destinations.length-1?`0.5px dashed ${C.border}`:"none"}}>
                  <span style={{fontSize:11, color:C.amber, fontWeight:500}}>{d.priority}</span>
                  <span style={{fontSize:11, fontWeight:500, color:C.text}}>{d.target}</span>
                  <span style={{fontSize:10, color:C.muted, lineHeight:1.5}}>{d.reason}</span>
                </div>
              ))}
            </div>
          </div>
          
          {/* Risks */}
          <div style={{fontSize:11, fontWeight:500, color:C.text, marginBottom:8, letterSpacing:0.5}}>介入が効かないリスクシナリオ</div>
          <div style={{display:"flex", flexDirection:"column", gap:6}}>
            {DOLLAR_CONV.risks.map((r,i)=>(
              <div key={i} style={{...s.card, background:C.amberLight+"55", borderLeft:`2px solid ${C.amber}`, padding:"9px 12px"}}>
                <div style={{fontSize:11, fontWeight:500, color:C.amber, marginBottom:3}}>{i+1}. {r.t}</div>
                <div style={{fontSize:10, color:C.muted, lineHeight:1.6}}>{r.b}</div>
              </div>
            ))}
          </div>
          
          {/* Action Summary */}
          <div style={{...s.card, background:P.navy, color:"#fff", padding:"12px 14px", marginTop:14}}>
            <div style={{fontSize:10, letterSpacing:2, textTransform:"uppercase", marginBottom:6, opacity:0.7, fontWeight:500}}>
              ACTION SUMMARY
            </div>
            <div style={{fontSize:11, lineHeight:1.8, opacity:0.92}}>
              <span style={{color:"#9FD1A8", fontWeight:600}}>今週中：</span>第1弾100〜200万円ドル転実行 → MLPA追加($52以下なら積極的)<br/>
              <span style={{color:"#FFD89E", fontWeight:600}}>次のチェックポイント：</span>154円到達 or 介入第2弾 or BOJ会合<br/>
              <span style={{color:"#E8B4B4", fontWeight:600}}>禁止事項：</span>156円で全額ドル転 / ドル現金放置 / 為替ヘッジありETF
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ═══ DETAILS TAB (former OverviewTab, mostly unchanged) ══════════
const DetailsTab = ({holdings, onSelect}) => (
  <div>
    <div style={{fontSize:11,fontWeight:500,color:C.muted,letterSpacing:1,textTransform:"uppercase",marginBottom:14,paddingBottom:8,borderBottom:`0.5px solid ${C.border}`}}>
      ポートフォリオ構造
    </div>
    {BUCKETS.map((b,bi)=>{
      const bc2 = BUCKET_COLORS[b.name]||{bg:C.grayLight,text:C.gray,dot:C.gray};
      return (
        <div key={bi} style={{marginBottom:16}}>
          <div style={{...s.row,marginBottom:8}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:bc2.dot,flexShrink:0}}/>
            <span style={{fontSize:11,fontWeight:500,color:bc2.text}}>{b.name}</span>
          </div>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {b.ids.map(id=>{
              const a = ASSETS.find(x=>x.id===id);
              const hasR = !!REPORTS[id];
              const hasPR = !!PROFIT_RULES[id];
              const h = holdings[id];
              return (
                <div key={id} onClick={()=>onSelect(id)} style={{...s.card,border:"0.5px solid #D9D4C7",flex:"1 1 130px",cursor:"pointer",transition:"border-color 0.15s,box-shadow 0.15s",padding:"12px"}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=a.color;e.currentTarget.style.boxShadow=`0 0 0 2px ${a.color}15`}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor="#D9D4C7";e.currentTarget.style.boxShadow="none"}}
                >
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                    <span style={{fontSize:18}}>{a.icon}</span>
                    <div style={{...s.row,gap:4}}>
                      {hasR&&<span style={{fontSize:10,color:C.hint}}>📄</span>}
                      {hasPR&&<span style={{fontSize:10,color:C.hint}}>📉</span>}
                      <Tag text={a.conviction} color={convColor(a.conviction)} bg={convColor(a.conviction)+"18"}/>
                    </div>
                  </div>
                  <div style={{fontSize:12,fontWeight:600,color:C.text,marginBottom:2}}>{a.name}</div>
                  <div style={{fontSize:10,color:C.hint,marginBottom:8,lineHeight:1.3}}>{a.fullName}</div>
                  {h && h.amt > 0 && (
                    <div style={{fontSize:11,fontWeight:600,color:P.navy,marginBottom:8,paddingTop:6,paddingBottom:6,borderTop:"0.5px solid #E8E4D8",borderBottom:"0.5px solid #E8E4D8",fontVariantNumeric:"tabular-nums"}}>{fmtM(h.amt)}円 · {h.yld}%</div>
                  )}
                  <div style={{display:"flex",gap:4,flexWrap:"wrap",marginBottom:6}}>
                    <Tag text={tLabel(a.horizon)} color={C.blue} bg={C.blueLight}/>
                  </div>
                  <div style={{fontSize:10,color:C.muted}}>→ {a.status}</div>
                </div>
              );
            })}
          </div>
        </div>
      );
    })}
  </div>
);

// ═══ OVERALL TAB (NEW) ═════════════════════════════════════════

// --- Hero: Income Coverage Ratio ---
const HeroCoverage = ({income, loanInterest}) => {
  const ratio = loanInterest > 0 ? income / loanInterest : 0;
  const net = income - loanInterest;
  const color = ratio >= 1.5 ? P.moss : ratio >= 1 ? P.teal : ratio >= 0.5 ? P.brass : P.crimson;
  const label = ratio >= 1.5 ? "目標達成" : ratio >= 1 ? "損益分岐超え" : ratio >= 0.5 ? "構築中" : "要強化";
  const markerPos = Math.min(ratio / 3, 1) * 100;
  
  return (
    <div style={{...s.card, background:`linear-gradient(135deg, ${P.navy}f7, ${P.slateDk}f0)`, color:"#fff", padding:"22px 22px 18px", marginBottom:14, position:"relative", overflow:"hidden"}}>
      {/* subtle pattern */}
      <div style={{position:"absolute",top:-20,right:-20,width:140,height:140,borderRadius:"50%",background:color+"22",pointerEvents:"none"}}/>
      <div style={{position:"relative"}}>
        <div style={{fontSize:10,color:"#ffffff99",letterSpacing:2.5,textTransform:"uppercase",marginBottom:10,fontWeight:500}}>
          INCOME COVERAGE — ミッション③
        </div>
        <div style={{display:"flex",alignItems:"flex-end",gap:14,marginBottom:16,flexWrap:"wrap"}}>
          <div>
            <div style={{fontSize:44,fontWeight:300,color:"#fff",lineHeight:1,letterSpacing:-1,fontFeatureSettings:"'tnum'"}}>
              {ratio.toFixed(2)}<span style={{fontSize:20,opacity:0.6,marginLeft:4}}>×</span>
            </div>
          </div>
          <div style={{flex:1,minWidth:180}}>
            <div style={{fontSize:11,color:"#ffffffbb",lineHeight:1.8}}>
              年間インカム <span style={{color:"#fff",fontWeight:600}}>{income.toFixed(1)}万円</span> ÷
              <br/>ローン金利 <span style={{color:"#fff",fontWeight:600}}>{loanInterest.toFixed(0)}万円</span>/年
            </div>
          </div>
          <div style={{background:color,borderRadius:16,padding:"4px 12px",fontSize:11,fontWeight:600,color:"#fff"}}>
            {label}
          </div>
        </div>
        
        {/* Scale */}
        <div style={{position:"relative",marginBottom:8}}>
          <div style={{height:5,background:"#ffffff1a",borderRadius:3,overflow:"hidden",position:"relative"}}>
            <div style={{position:"absolute",left:"33.33%",top:0,bottom:0,width:1,background:"#ffffff66"}}/>
            <div style={{position:"absolute",left:"66.66%",top:0,bottom:0,width:1,background:"#ffffff66"}}/>
            <div style={{width:`${markerPos}%`,height:"100%",background:color,borderRadius:3,transition:"width 0.4s"}}/>
          </div>
          <div style={{position:"absolute",left:`calc(${markerPos}% - 5px)`,top:-3,width:10,height:10,background:"#fff",borderRadius:"50%",border:`2px solid ${color}`,boxShadow:"0 2px 4px rgba(0,0,0,0.2)"}}/>
        </div>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:9,color:"#ffffff88",letterSpacing:1}}>
          <span>0×</span><span>1× 損益分岐</span><span>2× 目標</span><span>3×+</span>
        </div>
        
        <div style={{marginTop:14,paddingTop:14,borderTop:"0.5px solid #ffffff22",display:"flex",gap:20,flexWrap:"wrap"}}>
          <div>
            <div style={{fontSize:9,color:"#ffffff88",letterSpacing:1.5,textTransform:"uppercase",marginBottom:2}}>ネットCF</div>
            <div style={{fontSize:15,fontWeight:600,color:net>=0?"#9FD1A8":"#E8B4B4"}}>
              {net>=0?"+":""}{net.toFixed(0)}万円/年
            </div>
          </div>
          <div>
            <div style={{fontSize:9,color:"#ffffff88",letterSpacing:1.5,textTransform:"uppercase",marginBottom:2}}>月次換算</div>
            <div style={{fontSize:15,fontWeight:600,color:"#fff"}}>
              {(net/12>=0?"+":"")}{(net/12).toFixed(1)}万円/月
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Mission Progress ---
const MissionProgress = ({income, loanInterest, totalAssets}) => {
  const ratio = loanInterest > 0 ? income / loanInterest : 0;
  const missions = [
    {id:1,t:"負債の実質溶解", pct:45, n:"インフレ × 円建て負債1.8億", bar:"進行中(構造的追い風)"},
    {id:2,t:"名目資産膨張", pct:Math.min((totalAssets/6000)*100,100), n:`運用資産 ${fmtM(totalAssets)}円`, bar:"—"},
    {id:3,t:"インカム相殺 ★", pct:Math.min(ratio*50,100), n:`${ratio.toFixed(2)}× カバー`, bar:"主指標"},
    {id:4,t:"キャピタルゲイン", pct:60, n:"テーマ純度の高い保有資産群", bar:"継続評価"},
  ];
  return (
    <div style={{...s.card, marginBottom:14}}>
      <div style={{fontSize:10,color:C.muted,letterSpacing:2,textTransform:"uppercase",marginBottom:12,fontWeight:500}}>
        MISSION PROGRESS
      </div>
      {missions.map((m,i)=>{
        const isPrimary = m.id === 3;
        const color = isPrimary ? P.navy : C.muted;
        return (
          <div key={i} style={{marginBottom:i<3?11:0,paddingBottom:i<3?11:0,borderBottom:i<3?`0.5px solid ${C.border}`:"none"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:5}}>
              <div style={{fontSize:11,fontWeight:isPrimary?600:500,color:isPrimary?P.navy:C.text}}>
                <span style={{color:C.hint,marginRight:6,fontSize:9,fontVariantNumeric:"tabular-nums"}}>0{m.id}</span>
                {m.t}
              </div>
              <div style={{fontSize:10,color:isPrimary?P.navy:C.muted,fontWeight:isPrimary?500:400}}>{m.n}</div>
            </div>
            <div style={{height:3,background:C.card2,borderRadius:2,overflow:"hidden"}}>
              <div style={{width:`${m.pct}%`,height:"100%",background:isPrimary?P.navy:color,borderRadius:2}}/>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// --- Portfolio Snapshot ---
const PortfolioSnapshot = ({holdings, cash}) => {
  const totals = calcTotals(holdings, cash);
  const buckets = calcBucketAllocations(holdings, totals.total);
  const ccys = calcCurrencyAllocations(holdings, cash, totals.total);
  
  return (
    <div style={{...s.card, marginBottom:14}}>
      <div style={{fontSize:10,color:C.muted,letterSpacing:2,textTransform:"uppercase",marginBottom:12,fontWeight:500}}>
        PORTFOLIO SNAPSHOT
      </div>
      
      {/* Totals */}
      <div style={{display:"flex",gap:14,marginBottom:16,flexWrap:"wrap"}}>
        <div>
          <div style={s.label}>総資産</div>
          <div style={{fontSize:22,fontWeight:600,color:P.navy,letterSpacing:-0.5,fontVariantNumeric:"tabular-nums"}}>{fmtM(totals.total)}円</div>
        </div>
        <div style={{...s.sep,flex:1,minWidth:100,borderTop:"none",borderLeft:`0.5px solid ${C.border}`,marginTop:0,paddingTop:0,paddingLeft:14}}>
          <div style={{marginBottom:6}}>
            <div style={s.label}>運用中</div>
            <div style={{fontSize:13,fontWeight:500,color:C.text}}>{fmtM(totals.invested)}円</div>
          </div>
          <div>
            <div style={s.label}>ドライパウダー</div>
            <div style={{fontSize:13,fontWeight:500,color:P.brass}}>{fmtM(totals.cash)}円 <span style={{fontSize:10,color:C.hint,fontWeight:400}}>({(totals.cash/totals.total*100).toFixed(1)}%)</span></div>
          </div>
        </div>
      </div>
      
      {/* Bucket stacked bar */}
      <div style={{marginBottom:14}}>
        <div style={{fontSize:10,color:C.muted,letterSpacing:1,marginBottom:6,fontWeight:500}}>バケツ別配分</div>
        <div style={{display:"flex",height:8,borderRadius:4,overflow:"hidden",marginBottom:8}}>
          {buckets.map((b,i)=>{
            const bc = BUCKET_COLORS[b.name]||{dot:C.gray};
            return <div key={i} title={`${b.name}: ${b.pct.toFixed(1)}%`} style={{width:`${b.pct}%`,background:bc.dot,borderRight:i<buckets.length-1?"1px solid white":undefined}}/>
          })}
          <div title={`現金: ${(totals.cash/totals.total*100).toFixed(1)}%`} style={{width:`${(totals.cash/totals.total)*100}%`,background:"#cdcac1",backgroundImage:`repeating-linear-gradient(45deg,#cdcac1 0 4px,#e5e2d9 4px 8px)`}}/>
        </div>
        <div style={{display:"flex",flexWrap:"wrap",gap:"4px 10px"}}>
          {buckets.map((b,i)=>{
            const bc = BUCKET_COLORS[b.name]||{dot:C.gray,text:C.gray};
            return (
              <div key={i} style={{display:"flex",alignItems:"center",gap:5,fontSize:10}}>
                <div style={{width:6,height:6,borderRadius:"50%",background:bc.dot}}/>
                <span style={{color:C.muted}}>{b.name}</span>
                <span style={{color:C.text,fontWeight:500,fontVariantNumeric:"tabular-nums"}}>{b.pct.toFixed(1)}%</span>
              </div>
            );
          })}
          <div style={{display:"flex",alignItems:"center",gap:5,fontSize:10}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:"#cdcac1"}}/>
            <span style={{color:C.muted}}>ドライパウダー</span>
            <span style={{color:C.text,fontWeight:500,fontVariantNumeric:"tabular-nums"}}>{(totals.cash/totals.total*100).toFixed(1)}%</span>
          </div>
        </div>
      </div>
      
      {/* Currency stacked bar */}
      <div>
        <div style={{fontSize:10,color:C.muted,letterSpacing:1,marginBottom:6,fontWeight:500}}>通貨別配分</div>
        <div style={{display:"flex",height:8,borderRadius:4,overflow:"hidden",marginBottom:8}}>
          {ccys.map((c,i)=>(
            <div key={i} title={`${c.label}: ${c.pct.toFixed(1)}%`} style={{width:`${c.pct}%`,background:c.color,borderRight:i<ccys.length-1?"1px solid white":undefined}}/>
          ))}
        </div>
        <div style={{display:"flex",flexWrap:"wrap",gap:"4px 10px"}}>
          {ccys.map((c,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:5,fontSize:10}}>
              <div style={{width:6,height:6,borderRadius:"50%",background:c.color}}/>
              <span style={{color:C.muted}}>{c.label}</span>
              <span style={{color:C.text,fontWeight:500,fontVariantNumeric:"tabular-nums"}}>{c.pct.toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- Action Queue ---
const ActionQueue = ({holdings}) => {
  const dcaAssets = ASSETS.filter(a => a.dca);
  const watchingTriggers = Object.entries(PROFIT_RULES).flatMap(([id, r]) =>
    r.tranches.filter(t => t.status && t.status.includes("監視中")).map(t => ({id, ...t}))
  );
  const missedReminder = PROFIT_RULES.gold.tranches.find(t => t.missed);
  
  return (
    <div style={{...s.card, marginBottom:14}}>
      <div style={{fontSize:10,color:C.muted,letterSpacing:2,textTransform:"uppercase",marginBottom:12,fontWeight:500}}>
        ACTION QUEUE
      </div>
      
      {/* DCA Active */}
      <div style={{marginBottom:14}}>
        <div style={{...s.row, marginBottom:8}}>
          <div style={{width:5,height:5,background:P.moss,borderRadius:"50%"}}/>
          <span style={{fontSize:11,fontWeight:500,color:P.moss,letterSpacing:0.5}}>進行中のDCA</span>
          <span style={{fontSize:10,color:C.hint}}>{dcaAssets.length}件</span>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(140px,1fr))",gap:6}}>
          {dcaAssets.map(a => (
            <div key={a.id} style={{display:"flex",alignItems:"center",gap:7,padding:"6px 9px",background:P.mossLight+"88",borderRadius:6,fontSize:10}}>
              <span style={{fontSize:13}}>{a.icon}</span>
              <div style={{minWidth:0}}>
                <div style={{fontWeight:600,color:C.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{a.name}</div>
                <div style={{color:P.moss,fontSize:9}}>{a.status.replace("実施中","").replace("設定済み","").trim()}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Watching Triggers */}
      <div style={{marginBottom:14}}>
        <div style={{...s.row, marginBottom:8}}>
          <div style={{width:5,height:5,background:P.brass,borderRadius:"50%"}}/>
          <span style={{fontSize:11,fontWeight:500,color:P.brass,letterSpacing:0.5}}>監視中のトリガー</span>
          <span style={{fontSize:10,color:C.hint}}>{watchingTriggers.length}件</span>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:4}}>
          {watchingTriggers.slice(0, 5).map((t,i) => {
            const a = ASSETS.find(x => x.id === t.id);
            return (
              <div key={i} style={{display:"flex",gap:8,padding:"6px 9px",background:P.brassLight+"55",borderRadius:5,fontSize:10,alignItems:"center"}}>
                <span style={{fontSize:12,flexShrink:0}}>{a?.icon}</span>
                <span style={{fontWeight:500,color:C.text,minWidth:60}}>{a?.name}</span>
                <span style={{color:C.muted,flex:1,minWidth:0}}>{t.trigger}</span>
                <span style={{color:t.color,fontSize:9,whiteSpace:"nowrap"}}>→ {t.action}</span>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Past missed reminder */}
      {missedReminder && (
        <div style={{background:P.crimsonLight+"aa",border:`0.5px solid ${P.crimson}33`,borderRadius:8,padding:"10px 12px",display:"flex",gap:10}}>
          <span style={{fontSize:14,flexShrink:0}}>⚠️</span>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:10,fontWeight:600,color:P.crimson,letterSpacing:0.5,marginBottom:2}}>PAST LESSON — 常時表示</div>
            <div style={{fontSize:10,color:C.text,lineHeight:1.5}}>
              金 2025/01：<span style={{fontWeight:500}}>{missedReminder.trigger}</span>で第2弾利確 <span style={{color:P.crimson,fontWeight:600}}>未実行</span>。
              「一度動いたから」の慣性で感情が動きを止めた。次はトランシェで機械的に実行。
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Macro Strip ---
const MacroStrip = () => {
  const macros = [
    {l:"USD/JPY",v:"—",note:"要手入力"},
    {l:"金銀比価",v:"—",note:"65で銀利確開始"},
    {l:"BOJ金利",v:"0.5%",note:"次1.5%で銀行株利確"},
    {l:"金RSI(月)",v:"—",note:"75/80/85/90"},
    {l:"MLPA利回",v:"7.05%",note:"テーゼ破壊なし"},
  ];
  return (
    <div style={{...s.card, marginBottom:14, padding:"12px 14px"}}>
      <div style={{fontSize:10,color:C.muted,letterSpacing:2,textTransform:"uppercase",marginBottom:10,fontWeight:500}}>
        MACRO MONITORS
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(100px,1fr))",gap:8}}>
        {macros.map((m,i)=>(
          <div key={i} style={{borderLeft:`2px solid ${C.border}`,paddingLeft:8}}>
            <div style={{fontSize:9,color:C.hint,letterSpacing:0.5,marginBottom:2}}>{m.l}</div>
            <div style={{fontSize:13,fontWeight:600,color:m.v==="—"?C.hint:P.navy,fontVariantNumeric:"tabular-nums"}}>{m.v}</div>
            <div style={{fontSize:9,color:C.muted,marginTop:1}}>{m.note}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Overall Tab Root ---
// --- Master Thesis Banner (2026.05新設) ---
const MasterThesisBanner = () => {
  const t = MASTER_THESIS;
  return (
    <div style={{...s.card, background:`linear-gradient(135deg, ${P.navy}f5, ${P.moss}e8)`, color:"#fff", padding:"20px 22px 18px", marginBottom:14, position:"relative", overflow:"hidden"}}>
      <div style={{position:"absolute",top:-30,right:-30,width:160,height:160,borderRadius:"50%",background:"#ffffff0a",pointerEvents:"none"}}/>
      <div style={{position:"relative"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10,flexWrap:"wrap",gap:6}}>
          <div style={{fontSize:9,color:"#ffffff99",letterSpacing:2.5,textTransform:"uppercase",fontWeight:600}}>
            MASTER THESIS — {t.date}
          </div>
          <div style={{background:"#ffffff22",borderRadius:12,padding:"2px 9px",fontSize:9,color:"#fff",fontWeight:500,letterSpacing:0.5}}>統合テーゼ</div>
        </div>
        <div style={{fontSize:15,fontWeight:600,color:"#fff",lineHeight:1.5,letterSpacing:-0.2,marginBottom:10}}>
          {t.headline}
        </div>
        <div style={{fontSize:11,color:"#ffffffcc",lineHeight:1.7,marginBottom:14,paddingBottom:12,borderBottom:"0.5px solid #ffffff22"}}>
          {t.statement}
        </div>
        
        {/* 4 pillars */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(150px, 1fr))",gap:8,marginBottom:12}}>
          {t.pillars.map((p,i)=>(
            <div key={i} style={{background:"#ffffff10",borderRadius:6,padding:"9px 10px",border:"0.5px solid #ffffff18"}}>
              <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:4}}>
                <span style={{fontSize:13}}>{p.icon}</span>
                <span style={{fontSize:10.5,fontWeight:600,color:"#fff",letterSpacing:0.2}}>{p.t}</span>
              </div>
              <div style={{fontSize:9.5,color:"#ffffffaa",lineHeight:1.55,marginBottom:5}}>{p.b}</div>
              <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>
                {p.assets.map((a,j)=>(
                  <span key={j} style={{fontSize:8.5,background:"#ffffff1a",color:"#fff",borderRadius:3,padding:"1.5px 5px",fontWeight:500}}>{a}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        
        <div style={{background:"#ffffff10",borderRadius:5,padding:"8px 10px",marginBottom:8}}>
          <div style={{fontSize:9,color:"#ffffff88",letterSpacing:1.5,textTransform:"uppercase",marginBottom:3,fontWeight:600}}>核心の気づき</div>
          <div style={{fontSize:10.5,color:"#fff",lineHeight:1.6}}>{t.insight}</div>
        </div>
        <div style={{background:`${P.crimson}33`,borderRadius:5,padding:"8px 10px",border:`0.5px solid ${P.crimson}66`}}>
          <div style={{fontSize:9,color:"#ffd6d6",letterSpacing:1.5,textTransform:"uppercase",marginBottom:3,fontWeight:600}}>⚠ 循環取引リスク</div>
          <div style={{fontSize:10.5,color:"#fff",lineHeight:1.6}}>{t.circularRisk}</div>
        </div>
      </div>
    </div>
  );
};

// --- MW Pricing Monitor (2026.05新設) ---
// 「コンピュート保有者テーゼ」の定量化レンズ
const MWMonitorBanner = () => {
  const m = MW_MONITOR;
  return (
    <div style={{...s.card, marginBottom:14, padding:"16px 18px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4,flexWrap:"wrap",gap:6}}>
        <div style={{fontSize:10,color:C.muted,letterSpacing:2.5,textTransform:"uppercase",fontWeight:600}}>
          MW PRICING MONITOR — {m.date}
        </div>
        <div style={{background:`${C.purple}15`,color:C.purple,borderRadius:12,padding:"2px 9px",fontSize:9,fontWeight:600,letterSpacing:0.5}}>
          コンピュート保有者テーゼの定量化
        </div>
      </div>
      <div style={{fontSize:11,color:C.sub,lineHeight:1.6,marginBottom:14,paddingBottom:12,borderBottom:`0.5px solid ${C.border}`}}>
        {m.rationale}
      </div>
      
      {/* バリューチェーン全体のMW単価レンジ */}
      <div style={{marginBottom:14}}>
        <div style={{fontSize:10,color:C.muted,letterSpacing:1.5,marginBottom:8,fontWeight:600,textTransform:"uppercase"}}>
          AIインフラ・バリューチェーン MW単価マップ
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(220px, 1fr))",gap:6}}>
          {m.valuechain.map((v,i)=>(
            <div key={i} style={{borderLeft:`3px solid ${v.color}`,paddingLeft:10,paddingRight:6,paddingTop:4,paddingBottom:4,background:`${v.color}06`,borderRadius:"0 4px 4px 0"}}>
              <div style={{fontSize:10.5,fontWeight:600,color:C.text,marginBottom:2}}>{v.layer}</div>
              <div style={{display:"flex",alignItems:"baseline",gap:6,marginBottom:2,flexWrap:"wrap"}}>
                <span style={{fontSize:12,fontWeight:700,color:v.color,fontVariantNumeric:"tabular-nums"}}>{v.unit}</span>
                <span style={{fontSize:9,color:C.hint}}>{v.span}</span>
              </div>
              <div style={{fontSize:9.5,color:C.muted,lineHeight:1.4}}>{v.note}</div>
            </div>
          ))}
        </div>
      </div>
      
      {/* 保有資産への含意 */}
      <div style={{marginBottom:14}}>
        <div style={{fontSize:10,color:C.muted,letterSpacing:1.5,marginBottom:8,fontWeight:600,textTransform:"uppercase"}}>
          保有資産への定量的含意
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(260px, 1fr))",gap:6}}>
          {m.portfolioImplications.map((p,i)=>(
            <div key={i} style={{background:C.surface,borderRadius:5,padding:"9px 11px",border:`0.5px solid ${C.border}`}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
                <div style={{display:"flex",alignItems:"center",gap:5}}>
                  <span style={{fontSize:13}}>{p.icon}</span>
                  <span style={{fontSize:11,fontWeight:600,color:C.text}}>{p.asset}</span>
                </div>
                <span style={{fontSize:9,background:`${C.green}15`,color:C.green,borderRadius:3,padding:"1.5px 6px",fontWeight:600}}>{p.signal}</span>
              </div>
              <div style={{fontSize:10,color:C.sub,lineHeight:1.55}}>{p.story}</div>
            </div>
          ))}
        </div>
      </div>
      
      {/* テーゼ破壊シグナル */}
      <div style={{marginBottom:10}}>
        <div style={{fontSize:10,color:C.muted,letterSpacing:1.5,marginBottom:8,fontWeight:600,textTransform:"uppercase"}}>
          テーゼ破壊シグナル(MW単価レンズ)
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:5}}>
          {m.breakSignals.map((b,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"6px 10px",background:`${b.color}08`,borderRadius:4,borderLeft:`2px solid ${b.color}`}}>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:10.5,fontWeight:600,color:C.text,marginBottom:1}}>{b.trigger}</div>
                <div style={{fontSize:9.5,color:C.muted}}>→ {b.impact}</div>
              </div>
              <div style={{display:"flex",gap:3,flexWrap:"wrap",justifyContent:"flex-end"}}>
                {b.affects.map((a,j)=>(
                  <span key={j} style={{fontSize:8.5,background:`${b.color}18`,color:b.color,borderRadius:3,padding:"1.5px 5px",fontWeight:600,whiteSpace:"nowrap"}}>{a}</span>
                ))}
              </div>
              <span style={{fontSize:8.5,color:C.hint,whiteSpace:"nowrap",fontWeight:500}}>{b.status}</span>
            </div>
          ))}
        </div>
      </div>
      
      {/* Caveats */}
      <div style={{background:`${C.amber}08`,borderRadius:4,padding:"8px 10px",border:`0.5px solid ${C.amber}40`}}>
        <div style={{fontSize:9,color:C.amber,letterSpacing:1.5,textTransform:"uppercase",marginBottom:4,fontWeight:600}}>⚠ 指標の限界</div>
        <ul style={{margin:0,paddingLeft:14,fontSize:9.5,color:C.sub,lineHeight:1.65}}>
          {m.caveats.map((c,i)=>(<li key={i} style={{marginBottom:i<m.caveats.length-1?2:0}}>{c}</li>))}
        </ul>
      </div>
    </div>
  );
};

const OverallTab = ({holdings, cash, loanAmt, loanRate}) => {
  const { total: income } = calcIncome(holdings);
  const totals = calcTotals(holdings, cash);
  const loanInterest = (loanAmt * loanRate) / 100;
  
  return (
    <div>
      <MasterThesisBanner/>
      <MWMonitorBanner/>
      <HeroCoverage income={income} loanInterest={loanInterest}/>
      <MissionProgress income={income} loanInterest={loanInterest} totalAssets={totals.total}/>
      <PortfolioSnapshot holdings={holdings} cash={cash}/>
      <ActionQueue holdings={holdings}/>
      <MacroStrip/>
    </div>
  );
};

// ═══ ALLOCATION PLAN TAB ═════════════════════════════════════
const AllocationPlanTab = () => {
  const plan = ALLOCATION_PLAN;
  const total = plan.total;
  
  return (
    <div>
      {/* Header card */}
      <div style={{...s.card, background:`linear-gradient(135deg, ${P.brass}15, ${P.brass}05)`, borderLeft:`3px solid ${P.brass}`, marginBottom:14, padding:"16px 18px"}}>
        <div style={{fontSize:10,color:P.brass,letterSpacing:2,textTransform:"uppercase",marginBottom:6,fontWeight:600}}>
          ALLOCATION PLAN — {plan.date}
        </div>
        <div style={{display:"flex",alignItems:"baseline",gap:14,flexWrap:"wrap",marginBottom:10}}>
          <div style={{fontSize:32,fontWeight:300,color:P.navy,letterSpacing:-0.5,fontVariantNumeric:"tabular-nums"}}>
            {total}<span style={{fontSize:16,opacity:0.6,marginLeft:3}}>万円</span>
          </div>
          <div style={{fontSize:11,color:C.muted,flex:1,minWidth:200}}>
            <div style={{fontWeight:500,color:C.text,marginBottom:2}}>{plan.source}</div>
            <div>ステータス：<span style={{color:P.brass,fontWeight:500}}>{plan.status}</span></div>
          </div>
        </div>
        <div style={{fontSize:11,color:C.muted,lineHeight:1.6,paddingTop:10,borderTop:`0.5px solid ${P.brass}33`}}>
          <span style={{color:P.brass,fontWeight:500}}>方針：</span>{plan.rationale}
        </div>
      </div>
      
      {/* Visual breakdown */}
      <div style={{...s.card, marginBottom:14}}>
        <div style={{fontSize:10,color:C.muted,letterSpacing:2,textTransform:"uppercase",marginBottom:10,fontWeight:500}}>
          配分内訳
        </div>
        <div style={{display:"flex",height:10,borderRadius:5,overflow:"hidden",marginBottom:14}}>
          {plan.items.map((it,i)=>(
            <div key={i} title={`${it.name}: ${it.amt}万円 (${(it.amt/total*100).toFixed(0)}%)`} style={{width:`${(it.amt/total)*100}%`,background:it.color,borderRight:i<plan.items.length-1?"1px solid white":undefined}}/>
          ))}
        </div>
        
        {plan.items.map((it,i)=>(
          <div key={i} style={{...s.card, marginBottom:8, padding:"10px 12px", borderLeft:`3px solid ${it.color}`, background:i===0?C.greenLight+"55":C.card}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:10,marginBottom:6,flexWrap:"wrap"}}>
              <div style={{display:"flex",alignItems:"center",gap:8,flex:1,minWidth:0}}>
                <span style={{fontSize:18,flexShrink:0}}>{it.icon}</span>
                <div style={{minWidth:0}}>
                  <div style={{fontSize:13,fontWeight:600,color:C.text}}>{it.name}</div>
                  <div style={{fontSize:10,color:it.color,fontWeight:500}}>{it.action}</div>
                </div>
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                <div style={{fontSize:18,fontWeight:600,color:it.color,fontVariantNumeric:"tabular-nums",letterSpacing:-0.5}}>{it.amt}<span style={{fontSize:11,opacity:0.7}}>万</span></div>
                <div style={{fontSize:9,color:C.hint}}>{(it.amt/total*100).toFixed(0)}%</div>
              </div>
            </div>
            <div style={{fontSize:10,color:C.muted,lineHeight:1.5,paddingLeft:26}}>{it.reason}</div>
          </div>
        ))}
      </div>
      
      {/* Impact */}
      <div style={{...s.card, marginBottom:14, background:P.mossLight+"77"}}>
        <div style={{fontSize:10,color:P.moss,letterSpacing:2,textTransform:"uppercase",marginBottom:10,fontWeight:500}}>
          ミッション③へのインパクト
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr auto 1fr",gap:12,alignItems:"center"}}>
          <div style={{textAlign:"center",border:`0.5px solid ${C.border}`,borderRadius:8,padding:"10px 8px",background:C.card}}>
            <div style={{fontSize:9,color:C.hint,letterSpacing:1,marginBottom:3}}>BEFORE</div>
            <div style={{fontSize:20,fontWeight:600,color:C.muted,fontVariantNumeric:"tabular-nums"}}>{plan.impact.coverageBefore.toFixed(2)}×</div>
            <div style={{fontSize:9,color:C.hint,marginTop:3}}>年間インカム {plan.impact.incomeBefore}万</div>
          </div>
          <div style={{fontSize:18,color:P.moss}}>→</div>
          <div style={{textAlign:"center",border:`0.5px solid ${P.moss}`,borderRadius:8,padding:"10px 8px",background:P.mossLight}}>
            <div style={{fontSize:9,color:P.moss,letterSpacing:1,marginBottom:3,fontWeight:600}}>AFTER</div>
            <div style={{fontSize:20,fontWeight:600,color:P.moss,fontVariantNumeric:"tabular-nums"}}>{plan.impact.coverageAfter.toFixed(2)}×</div>
            <div style={{fontSize:9,color:P.moss,marginTop:3}}>年間インカム {plan.impact.incomeAfter}万 (+{plan.impact.incomeAfter-plan.impact.incomeBefore})</div>
          </div>
        </div>
        <div style={{fontSize:10,color:C.muted,marginTop:10,lineHeight:1.6,fontStyle:"italic"}}>
          短期のインカム改善は限定的だが、MLPA目標到達の戦略的意義と中期キャピタルゲイン期待が真の効果。
        </div>
      </div>
      
      {/* Execution Order */}
      <div style={{...s.card, marginBottom:14}}>
        <div style={{fontSize:10,color:C.muted,letterSpacing:2,textTransform:"uppercase",marginBottom:10,fontWeight:500}}>
          実行順序
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:5}}>
          {plan.executionOrder.map((step,i)=>(
            <div key={i} style={{display:"flex",gap:10,padding:"7px 10px",border:`0.5px solid ${C.border}`,borderRadius:6,background:C.card2,fontSize:11,color:C.text,lineHeight:1.5}}>
              {step}
            </div>
          ))}
        </div>
      </div>
      
      {/* Rejected */}
      <div style={{...s.card, marginBottom:14, background:C.redLight+"33"}}>
        <div style={{fontSize:10,color:C.red,letterSpacing:2,textTransform:"uppercase",marginBottom:10,fontWeight:500}}>
          検討して見送ったもの
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:6}}>
          {plan.rejected.map((r,i)=>(
            <div key={i} style={{padding:"7px 10px",border:`0.5px solid ${C.red}22`,borderRadius:6,background:C.card,display:"flex",gap:10,alignItems:"flex-start",flexWrap:"wrap"}}>
              <span style={{fontSize:11,fontWeight:500,color:C.text,minWidth:130,flexShrink:0}}>✕ {r.name}</span>
              <span style={{fontSize:10,color:C.muted,lineHeight:1.5,flex:1,minWidth:0}}>{r.reason}</span>
            </div>
          ))}
        </div>
      </div>
      
      {/* Key Lesson */}
      <div style={{...s.card, background:P.navy, color:"#fff", padding:"14px 16px"}}>
        <div style={{fontSize:10,letterSpacing:2,textTransform:"uppercase",marginBottom:8,opacity:0.7,fontWeight:500}}>
          KEY LESSON — このプランの規律
        </div>
        <div style={{fontSize:11,lineHeight:1.7,opacity:0.92}}>
          ITAのPER割高指摘から始まり、URA・COPXも実は1年+150%上昇済みで「割安」ではないことを再確認。
          残った「真の割安候補」は<span style={{color:"#9FD1A8",fontWeight:600}}> MLPA・プラチナ・J-REIT</span>のみ。
          過熱したテーマを追いかけず、テーゼ純度と価格規律を両立させる配分を選んだ。
          押し目待ちドライパウダー130万円温存も、規律保持の重要な構成要素。
        </div>
      </div>
    </div>
  );
};


const EditHoldingsModal = ({holdings, cash, loanAmt, loanRate, onSave, onReset, onClose, onExport, onImport}) => {
  const [draft, setDraft] = useState(() => JSON.parse(JSON.stringify(holdings)));
  const [draftCash, setDraftCash] = useState(cash);
  const [draftLoanAmt, setDraftLoanAmt] = useState(loanAmt);
  const [draftLoanRate, setDraftLoanRate] = useState(loanRate);
  const [importStatus, setImportStatus] = useState(null);
  
  const update = (id, field, val) => {
    const num = val === "" ? 0 : parseFloat(val);
    if (isNaN(num)) return;
    setDraft({...draft, [id]: {...draft[id], [field]: num}});
  };
  
  const handleSave = () => { onSave(draft, draftCash, draftLoanAmt, draftLoanRate); onClose(); };
  const handleReset = () => {
    if (confirm("すべての保有額・利回り・ローン情報をリセットしますか？(localStorageから完全削除されます)")) {
      onReset();
      onClose();
    }
  };
  
  const handleImportClick = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";
    input.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = onImport(ev.target.result);
        if (result.success) {
          setImportStatus({type:"ok", msg:"インポート成功。再読込してください。"});
          setTimeout(() => onClose(), 1200);
        } else {
          setImportStatus({type:"err", msg:`インポート失敗: ${result.error}`});
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };
  
  const totalAmt = Object.values(draft).reduce((a,h) => a + (h?.amt||0), 0) + draftCash;
  const totalIncome = Object.entries(draft).reduce((a,[id,h]) => a + ((h?.amt||0) * (h?.yld||0) / 100), 0);
  const annualInterest = (draftLoanAmt * draftLoanRate) / 100;
  
  return (
    <div onClick={onClose} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",backdropFilter:"blur(2px)",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center",padding:"20px 12px"}}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.card,borderRadius:"var(--border-radius-lg)",maxWidth:540,width:"100%",maxHeight:"90vh",display:"flex",flexDirection:"column",overflow:"hidden"}}>
        {/* Header */}
        <div style={{padding:"16px 18px",borderBottom:`0.5px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center",background:P.navy,color:"#fff"}}>
          <div>
            <div style={{fontSize:10,letterSpacing:2,opacity:0.7,marginBottom:2}}>SETTINGS</div>
            <div style={{fontSize:14,fontWeight:500}}>保有資産・ローン・利回りの編集</div>
          </div>
          <button onClick={onClose} style={{background:"transparent",border:"none",color:"#fff",fontSize:20,cursor:"pointer",opacity:0.8}}>×</button>
        </div>
        
        {/* Summary strip */}
        <div style={{padding:"10px 18px",background:P.navyLight,display:"flex",gap:20,fontSize:11,borderBottom:`0.5px solid ${C.border}`,flexWrap:"wrap"}}>
          <div>総資産 <span style={{fontWeight:600,color:P.navy,fontSize:13}}>{fmtM(totalAmt)}円</span></div>
          <div>年間インカム <span style={{fontWeight:600,color:P.moss,fontSize:13}}>{totalIncome.toFixed(1)}万円</span></div>
          <div>カバー率 <span style={{fontWeight:600,color:P.navy,fontSize:13}}>{annualInterest>0?(totalIncome/annualInterest).toFixed(2):"—"}×</span></div>
        </div>
        
        {/* Backup/Restore strip */}
        <div style={{padding:"8px 18px",background:`${P.brass}10`,borderBottom:`0.5px solid ${C.border}`,display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
          <div style={{fontSize:9,color:C.muted,letterSpacing:1.2,textTransform:"uppercase",fontWeight:600,flex:"0 0 auto"}}>BACKUP</div>
          <button onClick={onExport} style={{padding:"4px 10px",fontSize:10,background:C.card,border:`0.5px solid ${C.border}`,borderRadius:4,cursor:"pointer",color:C.text,fontWeight:500}}>📥 JSONエクスポート</button>
          <button onClick={handleImportClick} style={{padding:"4px 10px",fontSize:10,background:C.card,border:`0.5px solid ${C.border}`,borderRadius:4,cursor:"pointer",color:C.text,fontWeight:500}}>📤 JSONインポート</button>
          {importStatus && (
            <span style={{fontSize:10,color:importStatus.type==="ok"?C.green:C.red,fontWeight:500}}>{importStatus.msg}</span>
          )}
        </div>
        
        {/* Body */}
        <div style={{flex:1,overflow:"auto",padding:"14px 18px"}}>
          {/* Loan section */}
          <div style={{marginBottom:16,paddingBottom:14,borderBottom:`0.5px solid ${C.border}`,background:`${C.coral}06`,padding:"10px 12px",borderRadius:6}}>
            <div style={{fontSize:11,fontWeight:500,color:C.coral,marginBottom:6,letterSpacing:0.5}}>🏠 ローン情報(住宅ローン等)</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 120px",gap:10}}>
              <div>
                <input type="number" value={draftLoanAmt} onChange={e=>setDraftLoanAmt(parseFloat(e.target.value)||0)} 
                  style={{width:"100%",padding:"6px 8px",border:`0.5px solid ${C.border}`,borderRadius:4,fontSize:12,background:C.card,color:C.text,fontVariantNumeric:"tabular-nums",textAlign:"right"}}/>
                <div style={{fontSize:9,color:C.hint,marginTop:2}}>ローン残高(万円) 例: 18000 = 1.8億円</div>
              </div>
              <div>
                <input type="number" step="0.01" value={draftLoanRate} onChange={e=>setDraftLoanRate(parseFloat(e.target.value)||0)}
                  style={{width:"100%",padding:"6px 8px",border:`0.5px solid ${C.border}`,borderRadius:4,fontSize:12,background:C.card,color:C.text,fontVariantNumeric:"tabular-nums",textAlign:"right"}}/>
                <div style={{fontSize:9,color:C.hint,marginTop:2}}>金利(%)</div>
              </div>
            </div>
            <div style={{fontSize:10,color:C.muted,marginTop:6}}>年間支払利息: <span style={{fontWeight:600,color:C.coral}}>{annualInterest.toFixed(1)}万円</span></div>
          </div>
          
          {/* Dry powder */}
          <div style={{marginBottom:16,paddingBottom:14,borderBottom:`0.5px solid ${C.border}`}}>
            <div style={{fontSize:11,fontWeight:500,color:P.brass,marginBottom:6,letterSpacing:0.5}}>💰 ドライパウダー(現金)</div>
            <div style={{display:"flex",gap:8,alignItems:"center"}}>
              <input type="number" value={draftCash} onChange={e=>setDraftCash(parseFloat(e.target.value)||0)} 
                style={{flex:1,padding:"8px 10px",border:`0.5px solid ${C.border}`,borderRadius:6,fontSize:13,background:C.card,color:C.text,fontVariantNumeric:"tabular-nums"}}/>
              <span style={{fontSize:11,color:C.muted}}>万円</span>
            </div>
          </div>
          
          {BUCKETS.map((b,bi)=>{
            const bc = BUCKET_COLORS[b.name];
            return (
              <div key={bi} style={{marginBottom:14}}>
                <div style={{fontSize:11,fontWeight:500,color:bc.text,marginBottom:8,letterSpacing:0.5,display:"flex",alignItems:"center",gap:6}}>
                  <div style={{width:6,height:6,borderRadius:"50%",background:bc.dot}}/>
                  {b.name}
                </div>
                {b.ids.map(id=>{
                  const a = ASSETS.find(x=>x.id===id);
                  const h = draft[id];
                  return (
                    <div key={id} style={{display:"grid",gridTemplateColumns:"28px 1fr 90px 80px",gap:8,alignItems:"center",padding:"8px 0",borderBottom:`0.5px dashed ${C.border}`}}>
                      <span style={{fontSize:16}}>{a.icon}</span>
                      <div style={{minWidth:0}}>
                        <div style={{fontSize:12,fontWeight:500,color:C.text}}>{a.name}</div>
                        <div style={{fontSize:9,color:C.hint,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>目標{a.alloc}</div>
                      </div>
                      <div>
                        <input type="number" value={h?.amt ?? 0} onChange={e=>update(id,"amt",e.target.value)}
                          style={{width:"100%",padding:"5px 7px",border:`0.5px solid ${C.border}`,borderRadius:4,fontSize:12,background:C.card,color:C.text,fontVariantNumeric:"tabular-nums",textAlign:"right"}}/>
                        <div style={{fontSize:9,color:C.hint,textAlign:"right",marginTop:1}}>万円</div>
                      </div>
                      <div>
                        <input type="number" step="0.1" value={h?.yld ?? 0} onChange={e=>update(id,"yld",e.target.value)}
                          style={{width:"100%",padding:"5px 7px",border:`0.5px solid ${C.border}`,borderRadius:4,fontSize:12,background:C.card,color:C.text,fontVariantNumeric:"tabular-nums",textAlign:"right"}}/>
                        <div style={{fontSize:9,color:C.hint,textAlign:"right",marginTop:1}}>利回り%</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
        
        {/* Footer */}
        <div style={{padding:"12px 18px",borderTop:`0.5px solid ${C.border}`,background:C.card2,display:"flex",gap:8,justifyContent:"space-between"}}>
          <button onClick={handleReset} style={{padding:"7px 14px",fontSize:11,color:C.red,background:"transparent",border:`0.5px solid ${C.red}33`,borderRadius:6,cursor:"pointer"}}>
            デフォルトに戻す
          </button>
          <div style={{display:"flex",gap:8}}>
            <button onClick={onClose} style={{padding:"7px 14px",fontSize:11,color:C.muted,background:"transparent",border:`0.5px solid ${C.border}`,borderRadius:6,cursor:"pointer"}}>キャンセル</button>
            <button onClick={handleSave} style={{padding:"7px 18px",fontSize:11,color:"#fff",background:P.navy,border:"none",borderRadius:6,cursor:"pointer",fontWeight:500}}>保存</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ═══ APP ROOT ══════════════════════════════════════════════════
export default function App() {
  const { holdings, cash, loanAmt, loanRate, isLoaded, save, reset, exportData, importData } = useHoldings();
  const [tab, setTab] = useState(0); // 0: Overall, 1: AllocationPlan, 2: Details, 3: FX
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(false);
  
  if (!isLoaded || !holdings) {
    return (
      <div style={{background:P.bg,minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"var(--font-sans)"}}>
        <div style={{color:C.muted,fontSize:12}}>読込中...</div>
      </div>
    );
  }
  
  // First-run welcome: encourage user to enter data
  const hasAnyData = cash > 0 || loanAmt > 0 || Object.values(holdings).some(h => h?.amt > 0);
  
  const asset = ASSETS.find(a => a.id === selected);
  const showDetail = tab === 2 && asset;
  
  return (
    <div style={{background:P.bg,minHeight:"100vh",fontFamily:"var(--font-sans)",padding:"20px 16px"}}>
      <div style={{maxWidth:720,margin:"0 auto"}}>
        {/* Header */}
        <div style={{marginBottom:18}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:12,flexWrap:"wrap",marginBottom:12}}>
            <div>
              <div style={{fontSize:9,color:C.hint,letterSpacing:3,textTransform:"uppercase",marginBottom:4,fontWeight:500}}>
                Portfolio Strategy Dashboard
              </div>
              <div style={{fontSize:21,fontWeight:600,color:P.navy,letterSpacing:-0.3}}>
                {showDetail ? `詳細：${asset.name}` : tab===0 ? "戦略全体ビュー" : tab===1 ? "資金配分プラン" : tab===2 ? "ポートフォリオ構造" : "為替・通貨戦略"}
              </div>
              <div style={{fontSize:11,color:C.hint,marginTop:3}}>
                {ASSETS.length}資産 / {BUCKETS.length}バケツ　📄=詳細レポート　📉=利確ルール　as of 2026.04.24
              </div>
            </div>
            <button onClick={()=>setEditing(true)} style={{padding:"6px 12px",fontSize:11,color:P.navy,background:"transparent",border:`0.5px solid ${P.navy}44`,borderRadius:6,cursor:"pointer",fontWeight:500,display:"flex",alignItems:"center",gap:6,flexShrink:0}}>
              <span style={{fontSize:12}}>✎</span>保有額を編集
            </button>
          </div>
          
          {/* Tab nav */}
          {!showDetail && (
            <div style={{display:"flex",gap:0,borderBottom:`0.5px solid ${C.border}`,flexWrap:"wrap"}}>
              {[
                {l:"Overall",desc:"ポートフォリオ全体ビュー"},
                {l:"配分プラン",desc:"500万円配分計画"},
                {l:"詳細",desc:"資産別のテーゼ・利確"},
                {l:"為替",desc:"通貨分散戦略"},
              ].map((t,i)=>(
                <button key={i} onClick={()=>{setTab(i);setSelected(null);}} 
                  style={{padding:"9px 16px",fontSize:12,fontWeight:tab===i?600:400,color:tab===i?P.navy:C.muted,background:"transparent",border:"none",borderBottom:`2px solid ${tab===i?P.navy:"transparent"}`,cursor:"pointer",transition:"all 0.15s",marginBottom:-0.5,display:"flex",alignItems:"center",gap:5}}>
                  {i===1&&<span style={{display:"inline-block",width:5,height:5,borderRadius:"50%",background:P.brass}}/>}
                  {t.l}
                </button>
              ))}
            </div>
          )}
        </div>
        
        {/* First-run welcome banner */}
        {!hasAnyData && (
          <div style={{...s.card, marginBottom:14, background:`linear-gradient(135deg, ${P.navy}f0, ${P.moss}e0)`, color:"#fff", padding:"18px 20px"}}>
            <div style={{fontSize:10,letterSpacing:2.5,opacity:0.8,marginBottom:6,fontWeight:600,textTransform:"uppercase"}}>ようこそ</div>
            <div style={{fontSize:15,fontWeight:600,marginBottom:8,lineHeight:1.4}}>初回セットアップ: 保有額・ローン情報を入力してください</div>
            <div style={{fontSize:11,opacity:0.92,lineHeight:1.6,marginBottom:12}}>
              データはこのブラウザのlocalStorageにのみ保存されます。サーバーに送信されることはありません(ゼロ知識アーキテクチャ)。
              他のデバイスでも利用したい場合は、設定画面の「JSONエクスポート」で保存→「JSONインポート」で復元してください。
            </div>
            <button onClick={()=>setEditing(true)} style={{padding:"8px 16px",fontSize:12,background:"#fff",color:P.navy,border:"none",borderRadius:6,cursor:"pointer",fontWeight:600}}>
              ✎ 設定を開く
            </button>
          </div>
        )}
        
        {/* Content */}
        {showDetail ? (
          <AssetDetail asset={asset} holdings={holdings} onBack={()=>setSelected(null)}/>
        ) : tab===0 ? (
          <OverallTab holdings={holdings} cash={cash} loanAmt={loanAmt} loanRate={loanRate}/>
        ) : tab===1 ? (
          <AllocationPlanTab/>
        ) : tab===2 ? (
          <DetailsTab holdings={holdings} onSelect={setSelected}/>
        ) : (
          <FXModule/>
        )}
        
        {/* Footer disclaimer */}
        <div style={{marginTop:24,padding:"10px 14px",...s.card}}>
          <div style={{fontSize:10,color:C.hint,lineHeight:1.6}}>
            本ダッシュボードは投資判断の参考情報です。最終判断はご自身の責任でお願いします。<br/>
            データはブラウザのlocalStorageに保存。キャッシュクリアで消失するため定期的にJSONエクスポートでバックアップしてください。
          </div>
        </div>
      </div>
      
      {editing && <EditHoldingsModal holdings={holdings} cash={cash} loanAmt={loanAmt} loanRate={loanRate} onSave={save} onReset={reset} onClose={()=>setEditing(false)} onExport={exportData} onImport={importData}/>}
    </div>
  );
}
