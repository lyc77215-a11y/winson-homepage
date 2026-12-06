/**
 * ============================================================================
 * WINSON (李蕴成) 个人品牌介绍页 & 30 院区口腔集团数字化自研矩阵配置 (v10)
 * 已严格脱敏：不暴露具体人员精确数、内部好评单价、细则计提公式及底层数据对接细节
 * ============================================================================
 */
window.SITE_CONFIG = {
  brandName: "WINSON",
  domainLabel: "winson.qd.je",
  pageTitle: "WINSON · 独立软件创造者与数字产品设计",

  navLinks: [
    { label: "关于我", href: "#story" },
    { label: "案例展示", href: "#apps" },
    { label: "技术底座", href: "#craft" }
  ],
  navCta: {
    label: "联系我",
    openContact: true
  },

  hero: {
    monogram: "WINSON · 李蕴成",
    headline: "让复杂的世界，<br><span>井然有序地运转。</span>",
    subtitle:
      "你好，我是李蕴成（Winson）。一名独立软件创造者，热衷于将 30 个院区、近千人规模的繁复业务，亲手打磨成清晰、可靠、顺手的数字产品。",
    primaryBtn: {
      label: "浏览作品案例 ↓",
      href: "#apps"
    },
    secondaryBtn: {
      label: "关于李蕴成",
      href: "#story"
    }
  },

  story: {
    kicker: "PORTRAIT · 关于我",
    paragraphs: [
      "真正优秀的软件，从不让人察觉背后的复杂。",
      "我是李蕴成（Winson）。从底层数据架构、核心业务规则到眼前的每一帧交互细节，我习惯独立完成一款产品的全链路构建。",
      "围绕拥有 30 个院区、近千人规模的大型口腔医疗集团，我从零搭建了薪资核算、提成手工、门店经营分析与员工成长协同四套自研系统——我始终相信，克制的设计与严密的代码，能让每一次日常工作回归从容。"
    ],
    pillars: [
      {
        num: "01",
        title: "化繁为简的抽象力",
        desc: "深入理解 30 个院区、近千人跨岗位的真实业务脉络，把高度复杂的规则提炼成清晰稳定的自动化引擎。"
      },
      {
        num: "02",
        title: "端到端独立交付",
        desc: "一人贯通需求梳理、数据库建模、后端调度服务与高质感前端界面，沟通零损耗，迭代快而准。"
      },
      {
        num: "03",
        title: "经得起凝视的细节",
        desc: "不仅追求计算结果分毫不差，同样在意每一次点击、切换与反馈时的流畅手感与视觉秩序。"
      }
    ]
  },

  appsSection: {
    kicker: "SELECTED CASE STUDIES · 四大自研产品矩阵",
    title: "独立构建的数字产品案例",
    subtitle: "服务 30 个院区、近千人规模的薪酬、提成、经营分析与人事协同全链路。点击任意卡片查看脱敏案例演示。",
    apps: [
      {
        id: "payroll-pro",
        badge: "01 · ENTERPRISE PAYROLL · 30 院区全自动算薪",
        name: "薪资核算系统",
        fullName: "口腔集团近千人全自动薪资核算平台",
        tagline: "覆盖 30 个院区、近千名医生、护士、医助、洁牙师与行政全序列，将原本横跨 20 天的「前台→人力→财务→董事长」四级算薪审批链压缩至秒级精准出表。",
        accent: "#38bdf8",
        accentSecondary: "#34d399",
        iconType: "payroll",
        appUrl: "./apps/payroll.html",
        targetBlank: false,
        ctaText: "查看案例演示 ↗",
        metrics: [
          { val: "30 院区", lbl: "近千人全员算薪覆盖" },
          { val: "20 天 → 秒级", lbl: "前置算薪极致压缩" },
          { val: "全序列", lbl: "医生/护士/医助/洁牙师" }
        ],
        previewRows: [
          { left: "医生序列（种植/正畸/全科）", mid: "多院区业绩与规则自动核算", status: "已核算", ok: true },
          { left: "护士 / 医助 / 洁牙师", mid: "底薪 + 专项激励自动汇入 + 津贴", status: "已核算", ok: true },
          { left: "四级审批与发薪出表", mid: "统一口径出表，护航财务与董事长终审", status: "可发放", ok: false }
        ]
      },
      {
        id: "commission-hub",
        badge: "02 · INCENTIVE & COMMISSION · 医护激励与提成核算",
        name: "提成手工系统",
        fullName: "护士与洁牙师好评激励及项目提成核算",
        tagline: "服务 30 个院区护士、医助与洁牙师的日常专项激励管理：统一登记患者好评奖励与洁牙项目提成，规则后台灵活配置，月底自动汇总同步至薪资系统。",
        accent: "#10b981",
        accentSecondary: "#34d399",
        iconType: "commission",
        appUrl: "./apps/commission.html",
        targetBlank: false,
        ctaText: "查看案例演示 ↗",
        metrics: [
          { val: "好评激励", lbl: "自动核验去重归属" },
          { val: "项目提成", lbl: "规则灵活配置自动算" },
          { val: "直连发薪", lbl: "月底自动汇总同步" }
        ],
        previewRows: [
          { left: "护士 / 医助好评激励", mid: "患者好评规范登记与自动去重核验", status: "已核算", ok: true },
          { left: "洁牙师专项提成核算", mid: "口碑好评与洁牙项目统一归集核算", status: "已核算", ok: true },
          { left: "月度个人提成汇总单", mid: "告别群截图翻记录，自动同步薪资表", status: "已对接", ok: false }
        ]
      },
      {
        id: "clinic-bi",
        badge: "03 · CLINIC BI & ANALYTICS · 门店经营分析",
        name: "门店经营管理系统",
        fullName: "基于 e看牙 数据的 30 院区经营分析看板",
        tagline: "对接口腔行业 e看牙 业务数据，跨 30 个院区自动生成自有经营结构看板，直观呈现每个院区种植牙、全口修复、补牙、正畸与洁牙等核心项目分布态势。",
        accent: "#a855f7",
        accentSecondary: "#c084fc",
        iconType: "clinic-bi",
        appUrl: "./apps/clinic-bi.html",
        targetBlank: false,
        ctaText: "查看案例演示 ↗",
        metrics: [
          { val: "e看牙 赋能", lbl: "自有经营决策看板" },
          { val: "30 院区", lbl: "项目结构横向对比" },
          { val: "5 大类目", lbl: "种牙/全口/补牙/正畸/洁牙" }
        ],
        previewRows: [
          { left: "种植牙 / 全口修复", mid: "高价值核心项目占比与院区态势", status: "实时洞察", ok: true },
          { left: "补牙 / 正畸 / 洁牙保健", mid: "各院区基础与专项诊疗分布监测", status: "实时洞察", ok: true },
          { left: "多院区经营结构对比", mid: "统一类目口径，辅助排班与运营决策", status: "一目了然", ok: false }
        ]
      },
      {
        id: "growth-hub",
        badge: "04 · WORKFLOW SUITE · 组织数字化协同",
        name: "员工成长助手",
        fullName: "企业微信入职、转正提醒与考核平台",
        tagline: "无缝衔接企业微信生态，覆盖新员工入职建档、试用期到期双向提醒员工与 HR 办理转正、每日 09:00 考核判分与晚间日报汇总。",
        accent: "#f59e0b",
        accentSecondary: "#fde68a",
        iconType: "growth",
        appUrl: "./apps/growth.html",
        targetBlank: false,
        ctaText: "查看案例演示 ↗",
        metrics: [
          { val: "09:00", lbl: "每日准时出题判分" },
          { val: "双向提醒", lbl: "员工 & HR 转正节点" },
          { val: "4 合 1", lbl: "入职 · 转正 · 考核 · 日报" }
        ],
        previewRows: [
          { left: "新员工入职与转正提醒", mid: "资料归档 + 转正前双向提醒员工与 HR", status: "运行中", ok: true },
          { left: "09:00 每日业务考核", mid: "自动派卷、判分并推送主管", status: "准时触发", ok: true },
          { left: "晚间团队日报中枢", mid: "全员进度聚合与归档同步", status: "运行中", ok: true }
        ]
      }
    ]
  },

  craftSection: {
    kicker: "ENGINEERING",
    title: "纯粹、稳健的技术底座",
    items: [
      { title: "Python 薪资与经营数据引擎", sub: "30 院区复杂算薪建模 · 经营结构聚合分析 · 提成自动汇总" },
      { title: "Node.js 实时任务编排", sub: "高可靠定时调度器 · 转正与考评提醒队列 · 轻量高性能服务" },
      { title: "企业微信深度集成", sub: "组织架构同步 · 入职转正自动跟进 · 主管实时通知闭环" },
      { title: "现代原生前端与图形", sub: "零臃肿依赖 · WebGL 实时光影着色器 · 极致响应速度" }
    ]
  },

  contact: {
    headline: "期待与你交流。",
    subline: "无论是探讨产品合作、系统定制，还是单纯聊聊软件工程与设计，欢迎扫码加微信或直接发邮件联系。",
    wechatQrImage: "./assets/wechat-qr.jpg",
    wechatTip: "微信扫一扫 / 手机端长按识别",
    wechatSubTip: "请注明来意（产品合作 / 技术交流）",
    email: "hello@winson.qd.je",
    github: "https://github.com/lyc77215-a11y/winson-homepage",
    copyright: "© 2026 WINSON · winson.qd.je"
  }
};
