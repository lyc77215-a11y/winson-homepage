/**
 * ============================================================================
 * 个人独立主页 & 创意作品集全局配置文件
 * (上传 GitHub 后直接修改此文件即可更换你的名字、域名、作品集、微信号与社交链接)
 * ============================================================================
 */
window.SITE_CONFIG = {
  // 你的域名、个人代号或工作室名称（显示在左上角、网页标题与底部巨幕）
  brandName: "WINSON.QD.JE",

  // 网页浏览器标签栏标题
  pageTitle: "Winson 个人主页 — winson.qd.je",

  // 默认性能渲染模式: "auto" (智能稳帧推荐) | "ultra" (极致超采) | "eco" (省电流畅)
  performanceMode: "auto",
  // 是否在右上角导航栏显示画质模式切换胶囊
  showPerfToggle: true,

  // 默认液态水银光谱材质: "chrome" (冰蓝铬银) | "gold" (黑曜流金) | "titanium" (赛博钛紫) | "emerald" (量子翡翠)
  defaultSpectrum: "chrome",

  // 首屏实时在线状态与本地时区呼吸灯
  statusBadge: {
    enabled: true,
    text: "档期开放 · 欢迎项目共创与技术交流",
    showLocalTime: true
  },

  // 首屏水银材质切换器选项
  spectrumOptions: [
    { key: "chrome", label: "冰蓝铬银", dot: "#4f8ff7" },
    { key: "gold", label: "黑曜流金", dot: "#f59e0b" },
    { key: "titanium", label: "赛博钛紫", dot: "#a855f7" },
    { key: "emerald", label: "量子翡翠", dot: "#10b981" }
  ],

  // 顶部导航栏链接
  navLinks: [
    { label: "关于与实力", href: "#vision" },
    { label: "精选作品", href: "#craft" },
    { label: "联系名片", href: "#contact", openContact: true }
  ],
  navCta: {
    label: "联系我 ✦",
    href: "#contact",
    openContact: true
  },

  // 首屏 Hero 个人宣言文案
  hero: {
    eyebrow: "INDEPENDENT CREATOR · DESIGN & ENGINEERING",
    headline: "BORN TO<br>FLOW.",
    subheadline: "游走于算法与美学之间 · 构建有生命力的数字作品",
    description:
      "专注于前沿 Web 交互、AI 原生应用与独立产品研发。每一次光标掠过都会实时牵引液态金属引力场；点击下方切换水银光谱，或长按引爆漫天镜面水珠。",
    primaryBtn: "按住 / 点击 · 引爆水珠",
    secondaryBtn: {
      label: "浏览代表作品 ↓",
      href: "#craft"
    },
    canvasHint: "拖拽水银巨核 · 或点击左侧切换不同金属光谱"
  },

  // 滚轮速度感应跑马灯词汇
  marqueeWords: [
    "CREATIVE ENGINEERING",
    "AI NATIVE PRODUCTS",
    "REAL-TIME SHADER ART",
    "BUILT FOR SPEED & BEAUTY"
  ],

  // 第二屏：关于我 & 技术兵器库（支持 3D 倾斜、指标与技能徽章墙）
  visionSection: {
    kicker: "ABOUT & CAPABILITIES",
    title: "审美在线，工程扎实，让每一个想法高速落地。",
    subtitle:
      "兼具视觉动效审美与全栈工程能力。告别臃肿模板与卡顿特效，用精炼的代码打造一眼难忘的数字体验。",
    cards: [
      {
        span: 7,
        badge: "01 · ENGINEERING CRAFT",
        title: "设计驱动的全栈独立创造者",
        body: "从交互概念手稿、实时着色器研发到前后端架构落地，独立完成从 0 到 1 的完整产品闭环。坚持“炫酷造型与满帧丝滑兼得”的工程标准，让手机与电脑访问同样轻盈流畅。",
        metrics: [
          { value: "60 FPS", label: "全端自适应稳帧" },
          { value: "< 50ms", label: "首屏极速唤醒" },
          { value: "0 → 1", label: "设计研发全闭环" }
        ]
      },
      {
        span: 5,
        badge: "02 · TECH ARSENAL",
        title: "核心技术栈与创作工具",
        body: "长期深耕现代前端图形交互、AI 智能体工作流与高性能边缘部署：",
        tags: [
          "WebGL / GLSL",
          "Three.js",
          "TypeScript",
          "React / Next.js",
          "AI Agent / LLM",
          "Node.js / Python",
          "UI / 动效设计",
          "Cloudflare / Vercel"
        ]
      },
      {
        span: 5,
        badge: "03 · INTERACTIVE SOUL",
        title: "细节控与微交互直觉",
        body: "好产品不仅能用，更应该让人愿意把玩。无论是磁流体阻尼手感、多光谱联动反馈，还是克制的低频合成音效，都只为传递独特的数字质感。"
      },
      {
        span: 7,
        badge: "04 · WORKFLOW & COLLABORATION",
        title: "透明高效的创造流程",
        body: "需求对齐 → 交互原型快验 → 高标准工程实现 → 全球 CDN 极速上线。无论是独立产品孵化、品牌旗舰站定制还是前沿技术探索，都能快速响应交付。"
      }
    ]
  },

  // 第三屏：精选代表作（鼠标悬停自动切换背景 3D 水银光谱，点击弹出沉浸式作品详情抽屉！）
  craftSection: {
    kicker: "SELECTED WORKS",
    title: "精选代表作与实验项目",
    subtitle: "将光标悬停在项目上可预览专属液态金属光谱，点击任意项目展开详细档案。",
    items: [
      {
        index: "01",
        tag: "AI NATIVE WORKSPACE",
        title: "AetherFlow 智能体协作画布",
        year: "2026",
        role: "产品设计 & 全栈开发",
        spectrum: "chrome",
        desc: "面向创作者的多模态 AI 工作流空间，支持节点式实时流式推理与灵感归档。",
        summary:
          "打破传统聊天框的单向线性局限，将大语言模型、图像生成与代码沙箱整合进无限缩放的自由画布。采用流式增量渲染与本地优先存储架构，即使百个节点同屏依然保持 60fps 丝滑缩放。",
        highlights: [
          { value: "3.2x", label: "创作流效率提升" },
          { value: "< 120ms", label: "节点交互延迟" },
          { value: "100%", label: "响应式多端适配" }
        ],
        stack: ["TypeScript", "Next.js", "LLM Streaming", "Canvas Engine", "Tailwind"],
        image: "", // 可填入你的作品截图路径，例如 "./assets/project-1.jpg"，留空自动生成流光海报
        liveUrl: "#contact",
        liveLabel: "预约演示 / 交流 →",
        repoUrl: "",
        linkText: "查看详情 ↗"
      },
      {
        index: "02",
        tag: "LUXURY BRAND FLAGSHIP",
        title: "Aurum 曜金数字艺术展厅",
        year: "2026",
        role: "创意指导 & WebGL 研发",
        spectrum: "gold",
        desc: "基于实时光线步进与物理光学反射打造的先锋品牌线上沉浸式旗舰展厅。",
        summary:
          "无需预加载几十兆的视频素材，纯靠不到 20KB 的手写片元着色器实时渲染黑曜熔金质感与镜头景深推进。配合滚动叙事编排，帮助独立品牌在访客点开域名的前 3 秒建立强烈记忆点。",
        highlights: [
          { value: "0 MB", label: "重型视频依赖" },
          { value: "98+", label: "性能体验评分" },
          { value: "2.4x", label: "访客平均停留时长" }
        ],
        stack: ["WebGL", "GLSL Raymarching", "Procedural Audio", "Zero-Dependency"],
        image: "",
        liveUrl: "#top",
        liveLabel: "体验当前引擎 ↗",
        repoUrl: "",
        linkText: "查看详情 ↗"
      },
      {
        index: "03",
        tag: "CREATIVE TOOLKIT",
        title: "PrismSynth 赛博音频视觉合成器",
        year: "2025",
        role: "独立开源作者",
        spectrum: "titanium",
        desc: "在浏览器内实时运行的 WebAudio 合成器与频谱着色器联动实验空间。",
        summary:
          "利用浏览器原生 WebAudio API 实时合成亚低频脉冲与泛音列，并将音频 FFT 频谱数据毫秒级映射至三维几何形变与钛紫镀膜色散，让每一次按键都成为一场视听通感演出。",
        highlights: [
          { value: "WebAudio", label: "原生实时合成" },
          { value: "60Hz", label: "频谱色散同步" },
          { value: "Open", label: "模块化架构" }
        ],
        stack: ["WebAudio API", "GLSL", "JavaScript", "Reactive UI"],
        image: "",
        liveUrl: "#contact",
        liveLabel: "探讨技术细节 →",
        repoUrl: "",
        linkText: "查看详情 ↗"
      },
      {
        index: "04",
        tag: "EDGE INFRASTRUCTURE",
        title: "PulseEdge 极速边缘状态监控面板",
        year: "2025",
        role: "架构与界面开发",
        spectrum: "emerald",
        desc: "轻量级全球节点延迟监测与个人服务在线状态看板，一键部署于边缘网络。",
        summary:
          "专为独立开发者与小型团队设计的极简高颜值服务状态页。依托边缘函数定时拨测与零依赖静态前端，首屏体积不足 30KB，支持自定义域名与异常即时推送。",
        highlights: [
          { value: "28 KB", label: "整站极限体积" },
          { value: "Global", label: "边缘节点测速" },
          { value: "99.9%", label: "全年稳定运行" }
        ],
        stack: ["Cloudflare Workers", "HTML5 / CSS3", "SVG Telemetry", "Edge KV"],
        image: "",
        liveUrl: "#contact",
        liveLabel: "获取同款方案 →",
        repoUrl: "",
        linkText: "查看详情 ↗"
      }
    ]
  },

  // 全息个人名片与快捷联系弹窗配置（修改成你自己的邮箱、微信号和社交链接）
  contactModal: {
    badge: "DIRECT CONNECTION",
    headline: "很高兴认识你，随时聊聊。",
    subline:
      "无论是项目合作、定制开发、产品共创，还是单纯想交流设计与技术，都可以通过以下方式直接找到我：",
    email: "hello@winson.qd.je",
    wechat: "YourWeChat_ID",
    wechatQrImage: "", // 可选：填入微信二维码图片路径（如 "./wechat-qr.png"），不填则自动隐藏二维码框
    location: "中国 · UTC+8 · 支持远程协作",
    socials: [
      { label: "GitHub", href: "https://github.com" },
      { label: "X / Twitter", href: "https://x.com" },
      { label: "小红书", href: "#" },
      { label: "Bilibili", href: "#" }
    ],
    // 可选：填入 Formspree 等免后端表单接收地址（如 "https://formspree.io/f/xxxxxx"）
    // 留空时点击发送会自动为你整理好内容并支持一键复制或唤起邮件客户端
    formEndpoint: ""
  },

  // 底部巨幅域名传送门文案
  footer: {
    kicker: "READY TO CREATE TOGETHER",
    subtitle: "好点子值得配上一流的呈现。点击下方按钮打开我的数字名片，即刻建立连接。",
    ctaLabel: "打开个人名片 · 立即联系 ✦",
    copyright: "© 2026 Crafted with Real-Time WebGL & Adaptive Engine."
  }
};
