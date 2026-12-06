/**
 * ============================================================================
 * Winson (李蕴成) 个人品牌介绍页 & 作品案例展示全局配置 (v8)
 * 替换微信二维码只需把你的二维码图片放到 assets/ 目录，并修改下方 contact.wechatQrImage 路径即可
 * ============================================================================
 */
window.SITE_CONFIG = {
  // 站点标识与页面标题
  brandName: "WINSON",
  domainLabel: "winson.qd.je",
  pageTitle: "WINSON · 独立软件创造者与数字产品设计",

  // 顶部极简导航（由 app.js 自动渲染）
  navLinks: [
    { label: "关于我", href: "#story" },
    { label: "案例展示", href: "#apps" },
    { label: "技术底座", href: "#craft" }
  ],
  navCta: {
    label: "联系我",
    openContact: true
  },

  // 首屏：聚焦「WINSON」的巨幕开场
  hero: {
    monogram: "WINSON · 李蕴成",
    headline: "让复杂的世界，<br><span>井然有序地运转。</span>",
    subtitle:
      "你好，我是李蕴成（Winson）。一名独立软件创造者，热衷于将繁复的现实业务，亲手打磨成清晰、可靠、顺手的数字产品。",
    primaryBtn: {
      label: "浏览作品案例 ↓",
      href: "#apps"
    },
    secondaryBtn: {
      label: "关于李蕴成",
      href: "#story"
    }
  },

  // 第二屏：Apple 官网标志性的「随滚轮逐句点亮」个人自述
  story: {
    kicker: "PORTRAIT · 关于我",
    paragraphs: [
      "真正优秀的软件，从不让人察觉背后的复杂。",
      "我是李蕴成（Winson）。从底层数据架构、核心核算逻辑到眼前的每一帧交互细节，我习惯独立完成一款产品的全链路构建。",
      "无论是承载近千人规模的多院区集团薪资核算系统，还是全天候默契流转的员工成长助手——我始终相信，克制的设计与严密的代码，能让每一次日常工作回归从容。"
    ],
    pillars: [
      {
        num: "01",
        title: "化繁为简的抽象力",
        desc: "深入理解多岗位、跨部门的真实业务脉络，把高度复杂的规则提炼成清晰稳定的自动化引擎。"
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

  // 第三屏：已落地的独立作品案例展示（点击进入脱敏交互示例）
  appsSection: {
    kicker: "SELECTED CASE STUDIES",
    title: "独立构建的数字产品案例",
    subtitle: "每一款系统均源于真实业务场景深度打磨。点击卡片即可查看业务前后对比与脱敏交互演示。",
    apps: [
      {
        id: "payroll-pro",
        badge: "ENTERPRISE PAYROLL · 集团全自动算薪案例",
        name: "薪资核算系统",
        fullName: "口腔集团千人全自动薪资核算平台",
        tagline: "覆盖近千名医护与行政多院区业绩提成、技工耗材扣减、考勤补贴与社保个税，将原本横跨 20 天的「前台→人力→财务→董事长」算薪审批链压缩至秒级精准出表。",
        accent: "#38bdf8",
        accentSecondary: "#34d399",
        iconType: "payroll",
        appUrl: "./apps/payroll.html",
        targetBlank: false,
        ctaText: "查看案例演示 ↗",
        metrics: [
          { val: "986 人", lbl: "单月自动算薪规模" },
          { val: "20 天 → 秒级", lbl: "算薪周期极致压缩" },
          { val: "零错漏", lbl: "统一规则自动出表" }
        ],
        previewRows: [
          { left: "正畸 / 种植医师序列", mid: "诊疗流水 × 技工耗材 × 阶梯提成", status: "已核算", ok: true },
          { left: "全科医护 / 咨询序列", mid: "基础岗薪 + 业绩提成 + 排班津贴", status: "已核算", ok: true },
          { left: "社保个税与实发出表", mid: "自动计提扣缴并生成全院工资表", status: "可发放", ok: false }
        ]
      },
      {
        id: "growth-hub",
        badge: "WORKFLOW SUITE · 组织数字化协同案例",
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

  // 第四屏：工程与技术底座
  craftSection: {
    kicker: "ENGINEERING",
    title: "纯粹、稳健的技术底座",
    items: [
      { title: "Python 薪资与数据引擎", sub: "多源报表清洗 · 复杂薪资规则建模 · 全集团自动算薪出表" },
      { title: "Node.js 实时任务编排", sub: "高可靠定时调度器 · 转正与考评提醒队列 · 轻量高性能服务" },
      { title: "企业微信深度集成", sub: "组织架构同步 · 入职转正自动跟进 · 主管实时通知闭环" },
      { title: "现代原生前端与图形", sub: "零臃肿依赖 · WebGL 实时光影着色器 · 极致响应速度" }
    ]
  },

  // 联系方式与底部区（弹窗支持「微信扫码」与「发送邮件」双模式）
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
