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
    text: "香港 · 欢迎交流",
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
    { label: "关于我", href: "#vision" },
    { label: "作品", href: "#craft" }
  ],
  navCta: {
    label: "发邮件 ✦",
    href: "#contact",
    openContact: true
  },

  // 首屏 Hero 个人宣言文案
  hero: {
    eyebrow: "WINSON · 李蕴成",
    headline: "BORN TO<br>FLOW.",
    subheadline: "做 AI 工具与企业微信自动化的独立创造者",
    description:
      "这是我的个人主页。首屏这颗水银巨核是实时渲染的，拖一拖、按住它就能引爆水珠。有事直接发邮件找我。",
    primaryBtn: "按住 / 点击 · 引爆水珠",
    secondaryBtn: {
      label: "看看我做过的东西 ↓",
      href: "#craft"
    },
    canvasHint: "拖拽水银巨核 · 或点击左侧切换不同金属光谱"
  },

  // 滚轮速度感应跑马灯词汇
  marqueeWords: [],

  // 第二屏：关于我
  visionSection: {
    kicker: "ABOUT",
    title: "关于我",
    subtitle: "李蕴成，Winson。喜欢把 AI 和自动化用在真实的工作里，让重复的事自己跑起来。",
    cards: [
      {
        span: 12,
        badge: "ABOUT",
        title: "李蕴成 · Winson",
        body: "在香港，做 AI 工具与企业微信自动化。喜欢把重复的工作交给程序，让自己有时间做更有意思的东西。这个站就是我的个人名片，上面那颗水银也是我自己做的。",
        tags: ["AI 工具", "企业微信自动化", "WebGL", "Python", "Node.js"]
      }
    ]
  },

  // 第三屏：做过的东西（真实项目）
  craftSection: {
    kicker: "WORKS",
    title: "做过的东西",
    subtitle: "不多，都是真的。",
    items: [
      {
        index: "01",
        tag: "PERSONAL SITE",
        title: "winson.qd.je — 液态水银个人主页",
        year: "2026",
        role: "设计 & 开发",
        spectrum: "chrome",
        desc: "这个网站本身。实时 WebGL 水银奇点，可拖拽、可引爆，部署在 Firebase Hosting 上。",
        summary:
          "我的个人主页。首屏是一颗实时渲染的液态水银巨核，用 WebGL 距离场光线步进算出来，不是视频。拖动会散成水珠，松手重新聚合，手机上会自动降画质保流畅。代码在 GitHub 上，推送即自动部署。",
        highlights: [
          { value: "60 FPS", label: "自适应稳帧" },
          { value: "0", label: "第三方依赖" },
          { value: "HTTPS", label: "Firebase 自动部署" }
        ],
        stack: ["WebGL", "GLSL", "Firebase Hosting", "GitHub Actions"],
        image: "",
        liveUrl: "#top",
        liveLabel: "你正在看的就是 ↗",
        repoUrl: "https://github.com/lyc77215-a11y/winson-homepage",
        linkText: "查看详情 ↗"
      },
      {
        index: "02",
        tag: "WECHAT WORK · 企业微信自动化",
        title: "员工成长助手",
        year: "2026",
        role: "设计 & 开发",
        spectrum: "gold",
        desc: "企业微信新员工入职、每日考试与日报系统：入职资料归档、每天 09:00 考试、成绩推送给主管。",
        summary:
          "一套企业微信自动化系统：新员工入职跟进与资料归档、每天 09:00 营销考试并把成绩推送给主管、日报汇总同步。三个模块、16 个定时任务，代码与面板都已落地，正在等服务器部署上线。",
        highlights: [
          { value: "09:00", label: "每日考试" },
          { value: "3", label: "入职 / 考试 / 日报" },
          { value: "16", label: "定时任务" }
        ],
        stack: ["Python", "Node.js", "SQLite", "企业微信"],
        image: "",
        liveUrl: "#contact",
        liveLabel: "发邮件聊聊 →",
        repoUrl: "",
        linkText: "查看详情 ↗"
      }
    ]
  },

  // 全息个人名片与快捷联系弹窗配置（修改成你自己的邮箱、微信号和社交链接）
  contactModal: {
    badge: "CONTACT",
    headline: "随时发邮件找我。",
    subline:
      "不用加微信，直接发邮件就行，我看到会回。",
    email: "hello@winson.qd.je",
    wechat: "",
    wechatQrImage: "", // 可选：填入微信二维码图片路径（如 "./wechat-qr.png"），不填则自动隐藏二维码框
    location: "香港 · UTC+8",
    socials: [],
    // 可选：填入 Formspree 等免后端表单接收地址（如 "https://formspree.io/f/xxxxxx"）
    // 留空时点击发送会自动为你整理好内容并支持一键复制或唤起邮件客户端
    formEndpoint: ""
  },

  // 底部巨幅域名传送门文案
  footer: {
    kicker: "WINSON.QD.JE",
    subtitle: "这是我的个人主页，首屏的水银是实时渲染的。",
    ctaLabel: "发邮件联系我 ✦",
    copyright: "© 2026 Winson · winson.qd.je"
  }
};
