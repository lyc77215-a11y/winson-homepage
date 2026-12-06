/**
 * ============================================================================
 * 网站全局配置文件 (上传 GitHub 后直接修改此文件即可更换品牌名、域名与全部文案)
 * ============================================================================
 */
window.SITE_CONFIG = {
  // 你的域名或品牌名称（显示在左上角 Logo、网页标题与底部巨幅传送门）
  brandName: "WINSON.QD.JE",

  // 网页浏览器标签栏标题
  pageTitle: "Winson 个人主页 — winson.qd.je",

  // 顶部导航栏链接
  navLinks: [
    { label: "核心理念", href: "#vision" },
    { label: "数字造物", href: "#craft" },
    { label: "立即连接", href: "#contact" }
  ],
  navCta: {
    label: "开启探索 ↓",
    href: "#vision"
  },

  // 首屏 Hero 文案
  hero: {
    eyebrow: "LIQUID INTELLIGENCE · NEXT-GEN DIGITAL CRAFT",
    headline: "BORN TO<br>FLOW.",
    subheadline: "液态水银奇点 · 以流动重塑数字边界",
    description:
      "打破静态网页的冰冷平面。每一次光标掠过都会实时牵引液态金属的引力场；点击或拖拽右侧流体巨核，即刻引爆漫天镜面水珠。",
    primaryBtn: "按住 / 点击 · 引爆水珠",
    secondaryBtn: {
      label: "向下潜入视界 →",
      href: "#vision"
    },
    canvasHint: "拖拽右侧水银巨核 或 点击按钮触发流体散射"
  },

  // 滚轮速度感应跑马灯词汇
  marqueeWords: [
    "BORN TO FLOW",
    "REAL-TIME FLUID PHYSICS",
    "NEXT-GEN DIGITAL REALITY",
    "CRAFTED FOR VISIONARIES"
  ],

  // 第二屏：核心能力 / 品牌介绍（支持 3D 倾斜与鼠标聚光灯卡片）
  visionSection: {
    kicker: "CORE PHILOSOPHY",
    title: "不止于视觉惊艳，更是一个实时呼吸的数字世界。",
    subtitle:
      "向下滚动时，镜头将平滑推进并穿越液态奇点。整站零预制视频负重，毫秒级响应每一次指尖交互。",
    cards: [
      {
        span: 7,
        badge: "01 · FLUID ARCHITECTURE",
        title: "实时光线步进 · 纯粹镜面金属质感",
        body: "基于原生 GPU 距离场光线步进（SDF Raymarching）与三色波长色散反射实时演算。无需加载数十兆的视频文件，全球任意网络打开域名第一帧即刻满血呈现。",
        metrics: [
          { value: "60+ FPS", label: "原生硬件加速" },
          { value: "< 50ms", label: "首屏极速唤醒" },
          { value: "0 MB", label: "重型视频依赖" }
        ]
      },
      {
        span: 5,
        badge: "02 · MAGNETIC FIELD",
        title: "磁流体引力交互",
        body: "未点击时画面同样充满生命力——光标划过之处，液态铬金属将顺着物理阻尼向你的指尖延伸牵引，带来如真实水银般的触觉反馈。"
      },
      {
        span: 5,
        badge: "03 · CINEMA OVERDRIVE",
        title: "宽银幕高潮叙事",
        body: "触发蓄力散射瞬间，界面文字优雅虚化退场，2.35:1 电影院画幅黑边与低频合成声波同步介入，将全部注意力聚焦于漫天悬浮水珠。"
      },
      {
        span: 7,
        badge: "04 · SEAMLESS JOURNEY",
        title: "一镜到底滚轮推进 · 3D 聚光灯视界",
        body: "告别首屏与内容页割裂的传统模板。滚轮滑动实时驱动三维摄像机景深推进，配合跟随光标折射的毛玻璃聚光卡片与动能字幕，构建浑然一体的品牌主场。"
      }
    ]
  },

  // 第三屏：精选项目 / 服务模块（可替换为你自己的作品、产品或业务入口）
  craftSection: {
    kicker: "SELECTED WORKS & CAPABILITIES",
    title: "为先锋创意、AI 产品与独立品牌打造标志性入口",
    items: [
      {
        index: "01",
        tag: "INTERACTIVE BRANDING",
        title: "先锋品牌旗舰站",
        desc: "让访客输入域名的前 3 秒就记住你的审美高度与技术实力。",
        linkText: "Explore →",
        href: "#contact"
      },
      {
        index: "02",
        tag: "AI & NEXT-GEN PRODUCT",
        title: "下一代 AI 与智能体门户",
        desc: "以有生命力的流体形态诠释智能内核，告别千篇一律的模板页面。",
        linkText: "Explore →",
        href: "#contact"
      },
      {
        index: "03",
        tag: "CREATIVE LAB",
        title: "数字艺术与实验交互空间",
        desc: "实时着色器、微交互声效与丝滑视差编排，赋予每一次点击仪式感。",
        linkText: "Explore →",
        href: "#contact"
      }
    ]
  },

  // 底部巨幅域名传送门与联系方式
  footer: {
    kicker: "ENTER THE FLOW",
    subtitle: "准备好开启新的连接了吗？随时与我们取得联系。",
    ctaLabel: "即刻发起对话 ✦",
    ctaHref: "mailto:hello@winson.qd.je",
    copyright: "© 2026 All Rights Reserved. Powered by Real-Time WebGL."
  }
};
