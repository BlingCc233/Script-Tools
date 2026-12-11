// ==UserScript==
// @name         X → 微博皮肤 (Weibo Style for X)
// @namespace    https://github.com/wbx/x-weibo-style
// @version      3.0.0
// @description  把 X 换成微博外观：标题/图标/顶部导航/左侧导航/搜索框/配色/卡片信息流/转发评论赞/时间格式，并汉化界面。适配 2025 新版 X（Tailwind + CSS 变量）。
// @author       you
// @match        https://x.com/*
// @match        https://twitter.com/*
// @run-at       document-start
// @noframes
// @grant        GM_addStyle
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @connect      weibo.com
// ==/UserScript==

(function () {
  'use strict';

  const TOP_H = 60;
  const NAV_W = 196;
  const OR = '#ff8200', OR_H = '#e67500', OR_P = '#cc6800', OR_L = '#fff5eb';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ============================== 图标 ============================== */
  const LOGO_SVG = `<svg viewBox="0 0 64 64" width="34" height="34" aria-hidden="true"><path d="M27 56C13 56 3 49 3 39c0-5 3-11 9-17 8-8 17-11 20-8 1.5 1.5 1.6 4 .6 7 5-2 9.5-2 11.4.4 1 1.4 1 3.4 0 5.6 4.6 1.4 8 4.4 8 8.6C52 45 41 56 27 56z" fill="#E6162D"/><ellipse cx="25" cy="41" rx="15" ry="10" fill="#fff"/><ellipse cx="24" cy="42" rx="6.5" ry="5.2" fill="#000"/><circle cx="26.5" cy="40.5" r="1.7" fill="#fff"/><path d="M43 10a16 16 0 0 1 14 19" stroke="#FF9933" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M42 19a7 7 0 0 1 6 8.5" stroke="#FF9933" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
  const LOGO_DATA_URL = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(LOGO_SVG.replace('width="34" height="34"', 'xmlns="http://www.w3.org/2000/svg"'));

  const P = {
    home: '<path d="M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5"/>',
    hot: '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5 1 1.5 1.5 2 2.5 2C12 7.5 11.5 5 12 3z"/>',
    explore: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    notify: '<path d="M18 16v-5a6 6 0 0 0-12 0v5l-2 2h16z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    msg: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    fav: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    hist: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    set: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  };
  const icon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[k]}</svg>`;

  // 替换 X 雪碧图里的图标为微博风格（赞=大拇指，转发=箭头，评论=方气泡，认证=橙色 V）
  const SL = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  const SYMBOLS = {
    'icon-heart': `<path ${SL} d="M7 10v11H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h3zm0 0l4-7a2.5 2.5 0 0 1 2.7 3L13 10h6a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.8 21H7"/>`,
    'icon-heart-filled': `<path fill="currentColor" d="M2 10h4v12H2zM8 21V10l4.5-7.5c1.6-.4 3 1 2.6 2.6L14 9.5h5.5a2.5 2.5 0 0 1 2.4 3l-1.4 6.6A2.5 2.5 0 0 1 18 21z"/>`,
    'icon-heart-fill': null, // 同上
    'icon-repost': `<path ${SL} d="M14 5l7 7-7 7v-4c-5 0-8.5 1.5-11 5 1-5 4-10 11-11z"/>`,
    'icon-reply': `<path ${SL} d="M4 5h16v11H10l-6 4z"/>`,
    'icon-verified-premium-color': '<circle cx="12" cy="12" r="10" fill="#ffa200"/><path d="M7.5 8l4.5 9 4.5-9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  SYMBOLS['icon-heart-fill'] = SYMBOLS['icon-heart-filled'];
  function patchSymbols() {
    for (const id in SYMBOLS) {
      const s = document.getElementById(id);
      if (!s || s.getAttribute('data-wbx') === '1') continue;
      s.setAttribute('viewBox', '0 0 24 24');
      s.innerHTML = SYMBOLS[id];
      s.setAttribute('data-wbx', '1');
    }
  }

  /* ============================== CSS ============================== */
  GM_addStyle(`
/* ---------- 1. 设计令牌：直接改 X 的 CSS 变量 ---------- */
:root, [data-theme], .light-theme, .dark-theme {
  --x-blue-000: ${OR_L} !important; --x-blue-050: #ffecd9 !important; --x-blue-100: #ffe0c2 !important;
  --x-blue-200: #ffc692 !important; --x-blue-300: #ffad61 !important; --x-blue-400: #ff9a33 !important;
  --x-blue-500: ${OR} !important; --x-blue-600: ${OR_H} !important; --x-blue-700: ${OR_P} !important;
  --x-magenta-400: #ff9a33 !important; --x-magenta-500: ${OR} !important; --x-magenta-600: ${OR_H} !important;
  --x-green-400: #ff9a33 !important; --x-green-500: ${OR} !important; --x-green-600: ${OR_H} !important;
  --x-fg-brand: #eb7350 !important; --x-brand-subtle: #eb7350 !important;
  --x-btn-brand: ${OR} !important; --x-btn-brand-hover: ${OR_H} !important; --x-btn-brand-pressed: ${OR_P} !important;
  --x-fg-subscribe: ${OR} !important; --x-bg-subscribe: ${OR_L} !important;
  --x-font-brand: "Helvetica Neue", Helvetica, Arial, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei" !important;
}
:root, [data-theme=light], .light-theme {
  --x-fg-primary: #333 !important; --x-fg-secondary: #808080 !important; --x-fg-tertiary: #b2b2b2 !important;
  --x-btn-primary: ${OR} !important; --x-btn-primary-hover: ${OR_H} !important; --x-btn-primary-pressed: ${OR_P} !important;
  --x-border-divider: #f0f0f0 !important; --x-hover-faint: transparent !important;
  --x-bg-secondary: #f1f2f5 !important;
}

/* ---------- 2. 页面底色 & 顶部留位 ---------- */
html, body { background: #f1f2f5 !important; }
body { padding-top: ${TOP_H}px !important; }
main { border-left: 0 !important; border-right: 0 !important; background: transparent !important; }

/* ---------- 3. 顶部栏（z-index 低于 X 的弹窗/看图层） ---------- */
.wbx-ui, .wbx-ui * { box-sizing: border-box; font-family: "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", sans-serif; }
.wbx-ui a { text-decoration: none; cursor: pointer; }
.wbx-ui svg { flex-shrink: 0; }
#wbx-top { position: fixed; top: 0; left: 0; right: 0; height: ${TOP_H}px; z-index: 30; background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.06); }
#wbx-top .in { max-width: 1280px; height: 100%; margin: 0 auto; padding: 0 20px; display: flex; align-items: center; gap: 28px; }
#wbx-top .logo { display: flex; align-items: center; gap: 6px; color: #333; }
#wbx-top .logo b { font-size: 22px; letter-spacing: 2px; }
#wbx-top form { position: relative; width: 300px; height: 36px; margin: 0; }
#wbx-top form input { width: 100%; height: 100%; border: 1px solid transparent; border-radius: 18px; background: #f1f2f5; padding: 0 14px 0 38px; font-size: 13px; color: #333; outline: none; transition: .15s; }
#wbx-top form input::placeholder { color: #939393; }
#wbx-top form input:focus { background: #fff; border-color: ${OR}; }
#wbx-top form svg { position: absolute; left: 13px; top: 50%; width: 16px; height: 16px; transform: translateY(-50%); color: #939393; pointer-events: none; }
#wbx-top .nav { display: flex; margin-left: auto; }
#wbx-top .nav a { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; width: 62px; height: ${TOP_H}px; color: #636363; font-size: 12px; }
#wbx-top .nav a svg { width: 24px; height: 24px; margin-bottom: 3px; }
#wbx-top .nav a:hover, #wbx-top .nav a.on { color: ${OR}; }
#wbx-top .nav a.on::after { content: ""; position: absolute; bottom: 0; left: 20px; right: 20px; height: 3px; border-radius: 2px; background: ${OR}; }
#wbx-top .nav a i { position: absolute; top: 7px; left: 34px; min-width: 16px; height: 16px; padding: 0 4px; border-radius: 8px; background: #f33; color: #fff; font-size: 11px; font-style: normal; line-height: 16px; text-align: center; }
#wbx-top .post { display: flex; align-items: center; gap: 6px; height: 34px; padding: 0 20px; border-radius: 17px; background: ${OR}; color: #fff; font-size: 14px; font-weight: 600; white-space: nowrap; }
#wbx-top .post:hover { background: ${OR_H}; }
#wbx-top .post svg { width: 16px; height: 16px; }
@media (max-width: 1100px) { #wbx-top .nav a span { display: none; } #wbx-top .nav a { width: 46px; } #wbx-top form { width: 220px; } }

/* ---------- 4. 左侧导航（替换 X 侧栏） ---------- */
[data-wbx-xside] > * { visibility: hidden !important; }
#wbx-nav { position: fixed; top: ${TOP_H + 12}px; z-index: 25; width: ${NAV_W}px; background: #fff; border-radius: 8px; padding: 10px 0; display: none; }
#wbx-nav .h { padding: 8px 20px 6px; font-size: 13px; color: #939393; }
#wbx-nav a { display: flex; align-items: center; gap: 12px; height: 44px; padding: 0 20px; color: #333; font-size: 15px; border-left: 3px solid transparent; }
#wbx-nav a svg { width: 20px; height: 20px; color: #666; }
#wbx-nav a:hover { background: ${OR_L}; }
#wbx-nav a.on { color: ${OR}; font-weight: 600; background: ${OR_L}; border-left-color: ${OR}; }
#wbx-nav a.on svg { color: ${OR}; }
#wbx-nav hr { border: 0; border-top: 1px solid #f0f0f0; margin: 8px 16px; }
#wbx-nav.compact { width: 60px; }
#wbx-nav.compact a { padding: 0; justify-content: center; }
#wbx-nav.compact a span, #wbx-nav.compact .h, #wbx-nav.compact hr { display: none; }

/* ---------- 5. 中间栏：吸顶头 / 发布框 / 卡片 ---------- */
main header.sticky { top: ${TOP_H}px !important; background: #fff !important; border-radius: 0 0 8px 8px; margin-bottom: 10px; }
main header [role="tablist"] { border-bottom: 0 !important; }
main header [role="tab"][aria-selected="true"] span { color: ${OR} !important; font-weight: 700 !important; }
main header [role="tab"] > span:last-child { background: ${OR} !important; height: 3px !important; left: 30% !important; right: 30% !important; }
main div:has(> form):not(header *) { background: #fff !important; border-radius: 8px; border-bottom: 0 !important; margin-bottom: 10px; }

main section ul > li { padding-bottom: 10px !important; }
main section ul > li > [role="article"] {
  background: #fff !important; border-radius: 8px !important; border-bottom: 0 !important; overflow: hidden;
  padding: 16px 20px 0 !important;
}
main section ul > li > [role="article"]::before { display: none !important; }
main [role="article"] [id$="-text"], main [role="article"] div[lang] { color: #333 !important; font-size: 15px !important; line-height: 24px !important; }
main [role="article"] div[lang] a { color: #eb7350 !important; }
main [role="article"] [id$="-author"] a > div { font-weight: 700 !important; color: #333 !important; }
/* 微博不显示 @handle */
main [role="article"] [id$="-author"] > span:last-child { display: none !important; }
main [role="article"] a[id$="-time"] { font-size: 12px !important; color: #939393 !important; }
/* 引用的帖子：微博式灰底转发框 */
main [data-slot="embedded-tweet-frame"] { background: #f7f7f7 !important; border: 0 !important; border-radius: 4px !important; }
/* 去掉 Grok 按钮 */
span:has(> button[aria-label="Explain this post"]), button[aria-label="Explain this post"], button[aria-label="Grok actions"] { display: none !important; }

/* ---------- 6. 互动栏：微博式 转发 | 评论 | 赞 ---------- */
[role="group"][id$="-counts"] {
  height: 42px !important; min-height: 42px !important; border-top: 1px solid #f0f0f0;
  margin: 8px 0 0 calc(-48px - 20px) !important; width: calc(100% + 48px + 40px) !important;
}
[role="group"][id$="-counts"] > div:not([data-engagement-action]) { display: none !important; }
[role="group"][id$="-counts"] > [data-engagement-action] { flex: 1 1 0 !important; display: flex !important; justify-content: center !important; position: relative; }
[role="group"][id$="-counts"] > [data-engagement-action="retweet"] { order: 1; }
[role="group"][id$="-counts"] > [data-engagement-action="reply"] { order: 2; }
[role="group"][id$="-counts"] > [data-engagement-action="like"] { order: 3; }
[role="group"][id$="-counts"] > [data-engagement-action="reply"]::before,
[role="group"][id$="-counts"] > [data-engagement-action="like"]::before { content: ""; position: absolute; left: 0; top: 12px; bottom: 12px; border-left: 1px solid #f0f0f0; }
[role="group"][id$="-counts"] .x-engagement-pill { font-size: 13px !important; color: #808080; gap: 4px; }
[role="group"][id$="-counts"] .x-engagement-pill svg { width: 18px !important; height: 18px !important; }
[role="group"][id$="-counts"] .x-animated-count-visual { font-size: 13px !important; }
[role="group"][id$="-counts"] [aria-pressed="true"] .x-engagement-pill { color: ${OR} !important; }
[data-engagement-action="retweet"] .x-engagement-pill:not(:has(.x-animated-count-visual))::after { content: "转发"; margin-inline-start: 4px; }
[data-engagement-action="reply"] .x-engagement-pill:not(:has(.x-animated-count-visual))::after { content: "评论"; margin-inline-start: 4px; }
[data-engagement-action="like"] .x-engagement-pill:not(:has(.x-animated-count-visual))::after { content: "赞"; margin-inline-start: 4px; }

/* ---------- 7. 右侧栏 ---------- */
aside > div > div.sticky { top: ${TOP_H}px !important; }
aside div:has(> div > form[role="search"]) { display: none !important; }
aside section:has(a[href*="premium_sign_up"]), aside nav[aria-label="Footer"] { display: none !important; }
aside section.rounded-2xl { border: 0 !important; border-radius: 8px !important; background: #fff !important; }
aside section h2 { font-size: 16px !important; }

/* ---------- 8. 其它 X 痕迹 ---------- */
[data-slot="xds-dock"] { display: none !important; }
::-webkit-scrollbar { width: 8px; height: 8px; }
::-webkit-scrollbar-thumb { background: #d0d0d5; border-radius: 4px; }
::-webkit-scrollbar-track { background: transparent; }
`);

  /* ============================== 汉化 ============================== */
  const DICT = new Map(Object.entries({
    'Home': '首页', 'Explore': '发现', 'Notifications': '消息', 'Messages': '私信', 'Chat': '私信',
    'Lists': '分组', 'Bookmarks': '收藏', 'Communities': '超话', 'Premium': '会员', 'Profile': '我',
    'More': '更多', 'Post': '发微博', 'Calls': '通话', 'History': '浏览记录', 'Creator Studio': '创作者中心',
    'Articles': '文章', 'Grok': 'Grok', 'Jobs': '招聘', 'Spaces': '直播间',
    'For you': '推荐', 'Following': '关注', 'Follow': '关注', 'Followers': '粉丝', 'Unfollow': '取消关注',
    'Follows you': '关注了你', 'Follow back': '回关', 'Verified Followers': '认证粉丝',
    'Reply': '评论', 'Repost': '转发', 'Reposts': '转发', 'Quote': '引用', 'Quotes': '引用',
    'Like': '赞', 'Likes': '赞', 'Views': '阅读', 'Bookmark': '收藏', 'Share': '分享', 'Undo repost': '取消转发',
    'View quotes': '查看引用', 'Relevant': '按热度', 'Recent': '按时间',
    'Posts': '微博', 'Replies': '评论', 'Media': '图片/视频', 'Highlights': '精选',
    'Show more': '展开', 'Show less': '收起', 'Show': '显示', 'Show more replies': '查看更多评论',
    'Show replies': '查看评论', 'Show translation': '显示翻译', 'Translate post': '翻译微博',
    "What's happening": '微博热搜', 'What’s happening': '微博热搜', 'Trending': '热搜', 'Trending now': '热搜榜',
    'Who to follow': '可能感兴趣的人', 'You might like': '可能感兴趣的人', 'Relevant people': '相关用户',
    "Today's News": '今日新闻', 'Today’s News': '今日新闻', 'News': '新闻', 'Entertainment': '娱乐',
    'Sports': '体育', 'Technology': '科技', 'Politics': '时政', 'Business & finance': '财经', 'Gaming': '游戏',
    'Music': '音乐', 'Science': '科学', 'Celebrity': '明星', 'Only on X': '独家', 'LIVE': '直播中', 'Live': '直播',
    'Subscribe to Premium': '开通会员', 'Subscribe': '开通', 'Get verified': '获取认证',
    "What's happening?": '有什么新鲜事想分享给大家？', 'What is happening?!': '有什么新鲜事想分享给大家？',
    'What’s happening?': '有什么新鲜事想分享给大家？', 'Post your reply': '发布你的评论',
    'Add another post': '继续写', 'Everyone can reply': '所有人可评论', 'Replying to': '回复给',
    'Edit profile': '编辑个人资料', 'Settings': '设置', 'Settings and privacy': '设置与隐私', 'Log out': '退出登录',
    'Promoted': '推广', 'Ad': '广告', 'Pinned': '置顶', 'Retry': '重试', 'Latest': '实时', 'Top': '热门',
    'People': '用户', 'Photos': '图片', 'Videos': '视频', 'Mentions': '@我的', 'All': '全部', 'Verified': '认证',
    'Drafts': '草稿箱', 'Cancel': '取消', 'Save': '保存', 'Delete': '删除', 'Copy link': '复制链接',
    'Close': '关闭', 'Back': '返回', 'Next': '下一步', 'Dismiss': '忽略', 'Not interested': '不感兴趣',
    'Show all': '查看全部', 'See new posts': '查看新微博', 'Parody account': '恶搞账号', 'Everyone': '所有人',
    // 中文版 X
    '主页': '首页', '探索': '发现', '通知': '消息', '书签': '收藏', '社群': '超话', '列表': '分组',
    '个人资料': '我', '发帖': '发微博', '帖子': '微博', '为你推荐': '推荐', '正在关注': '关注',
    '关注者': '粉丝', '回复': '评论', '转帖': '转发', '喜欢': '赞', '撤销转帖': '取消转发', '聊天': '私信',
    '有什么新鲜事？': '有什么新鲜事想分享给大家？', '有什么新鲜事？!': '有什么新鲜事想分享给大家？',
    '有什么新鲜事?!': '有什么新鲜事想分享给大家？', '发布你的回复': '发布你的评论',
    '有什么新鲜事': '微博热搜', '推荐关注': '可能感兴趣的人', '显示更多': '展开', '媒体': '图片/视频',
  }));
  const RX = [
    [/^Show (\d[\d,]*) posts?$/, '查看 $1 条新微博'], [/^显示 ?(\d[\d,]*) ?(条|个)?帖子$/, '查看 $1 条新微博'],
    [/^(.+) reposted$/, '$1 转发了'], [/^(.+?) ?已转帖$/, '$1 转发了'],
    [/^([\d.,]+[KMB万亿]?) posts?$/i, '$1 条微博'], [/^([\d.,]+[KMB万亿]?) ?(条|个)?帖子$/, '$1 条微博'],
    [/^Trending in (.+)$/, '$1 热搜'], [/^Joined (.+)$/, '$1 加入'],
    [/^(\d+)h ago$/, '$1小时前'], [/^(\d+)m ago$/, '$1分钟前'], [/^(\d+)d ago$/, '$1天前'],
    [/^Show (\d[\d,]*) replies$/, '查看 $1 条评论'],
  ];
  // 帖子正文 / 用户名 / handle / 输入区 不翻译
  const SKIP = '[id$="-text"],[id$="-author"],div[lang],div[dir="auto"],span[dir="ltr"],[contenteditable],textarea,input,script,style,code,pre,.wbx-ui,a[id$="-time"]';

  const one = (t) => {
    const d = DICT.get(t); if (d && d !== t) return d;
    for (const [re, rep] of RX) if (re.test(t)) return t.replace(re, rep);
    return null;
  };
  function tr(str, el) {
    const t = str.trim();
    if (!t || t.length > 140) return null;
    if (el && el.closest('form button.bg-btn-primary, form [data-slot="xds-button"].bg-btn-primary')) {
      if (/^(Post|Post all|发帖|发微博)$/.test(t)) return str.replace(t, '发送');
      if (/^(Reply|回复)$/.test(t)) return str.replace(t, '评论');
    }
    const r = one(t); if (r) return str.replace(t, r);
    if (t.includes(' · ')) {
      let ch = false;
      const o = t.split(' · ').map((p) => { const x = one(p.trim()); if (x) { ch = true; return x; } return p; }).join(' · ');
      if (ch) return str.replace(t, o);
    }
    return null;
  }
  function trText(n) {
    const el = n.parentElement;
    if (!el || el.closest(SKIP)) return;
    const r = tr(n.nodeValue, el);
    if (r !== null && r !== n.nodeValue) n.nodeValue = r;
  }
  function trTree(root) {
    if (root.nodeType === 3) return trText(root);
    if (root.nodeType !== 1) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) trText(n);
    const ph = (e) => { const v = e.getAttribute('placeholder'); const r = v && tr(v, null); if (r && r !== v) e.setAttribute('placeholder', r); };
    if (root.hasAttribute && root.hasAttribute('placeholder')) ph(root);
    root.querySelectorAll('[placeholder]').forEach(ph);
  }

  // 时间：3h → 3小时前，Dec 11 → 12月11日
  const MON = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
  function wbTime(t) {
    let m;
    if ((m = t.match(/^(\d+)s$/))) return '刚刚';
    if ((m = t.match(/^(\d+)m$/))) return `${m[1]}分钟前`;
    if ((m = t.match(/^(\d+)h$/))) return `${m[1]}小时前`;
    if ((m = t.match(/^(\d+)d$/))) return `${m[1]}天前`;
    if ((m = t.match(/^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/)) && MON[m[1]]) return `${m[3]}-${String(MON[m[1]]).padStart(2, '0')}-${m[2].padStart(2, '0')}`;
    if ((m = t.match(/^([A-Z][a-z]{2}) (\d{1,2})$/)) && MON[m[1]]) return `${MON[m[1]]}月${m[2]}日`;
    return null;
  }
  function fixTimes() {
    for (const a of $$('a[id$="-time"]')) {
      const n = a.firstChild;
      if (!n || n.nodeType !== 3 || a.childNodes.length !== 1) continue;
      const r = wbTime(n.nodeValue.trim());
      if (r && r !== n.nodeValue) n.nodeValue = r;
    }
  }

  /* ============================== 标题 / 图标 ============================== */
  const TITLE_HOME = '微博-随时随地发现新鲜事';
  function fixTitle() {
    const t = document.title;
    if (!t || t.endsWith('_微博') || t.endsWith(' - 微博') || t.endsWith(TITLE_HOME)) return;
    let nt;
    if (/^(X|Twitter)$/.test(t)) nt = TITLE_HOME;
    else {
      const m = t.match(/^(\(\d+\+?\)\s*)?(.*?)\s*\/\s*(X|Twitter)$/);
      if (!m) return;
      const pre = m[1] || '';
      let body = DICT.get(m[2]) || m[2];
      body = body.replace(/ on (X|Twitter): /, '的微博：').replace(/\s*在 ?(X|Twitter) ?上[:：]\s*/, '的微博：');
      const prof = body.match(/^(.*) \((@\w+)\)$/);
      nt = body === '首页' ? pre + TITLE_HOME : prof ? `${pre}${prof[1]}的微博_微博` : `${pre}${body} - 微博`;
    }
    if (nt !== t) document.title = nt;
  }
  let favUrl = GM_getValue('wbx_favicon', '') || LOGO_DATA_URL;
  function fixFavicon() {
    if (!document.head) return;
    $$('link[rel~="icon"],link[rel="apple-touch-icon"],link[rel="mask-icon"]', document.head).forEach((l) => { if (l.id !== 'wbx-fav') l.remove(); });
    let l = document.getElementById('wbx-fav');
    if (!l) { l = document.createElement('link'); l.id = 'wbx-fav'; l.rel = 'icon'; document.head.appendChild(l); }
    if (l.href !== favUrl) l.href = favUrl;
  }
  if (!GM_getValue('wbx_favicon', '')) {
    try {
      GM_xmlhttpRequest({
        method: 'GET', url: 'https://weibo.com/favicon.ico', responseType: 'blob',
        onload(res) {
          if (res.status !== 200 || !res.response) return;
          const fr = new FileReader();
          fr.onload = () => { if (typeof fr.result === 'string' && fr.result.startsWith('data:')) { favUrl = fr.result.replace(/^data:[^;]*;/, 'data:image/x-icon;'); GM_setValue('wbx_favicon', favUrl); fixFavicon(); } };
          fr.readAsDataURL(res.response);
        },
      });
    } catch (e) { /* 用内置 SVG */ }
  }

  /* ============================== 导航 ============================== */
  const primaryNav = () => $('nav[aria-label="Primary"]');
  function profilePath() {
    const n = primaryNav(); if (!n) return null;
    const a = n.querySelector('a[aria-label="Profile"]') ||
      [...n.querySelectorAll('a[href]')].find((x) => /^\/[A-Za-z0-9_]+$/.test(x.pathname) && !['/home', '/explore', '/notifications'].includes(x.pathname));
    return a ? a.pathname : null;
  }
  // 点 X 自己的链接实现无刷新跳转
  function go(path, after) {
    if (!path) return;
    const pick = (list) => list.find((a) => a.pathname === path && !a.closest('.wbx-ui'));
    const n = primaryNav();
    const a = (n && pick([...n.querySelectorAll('a[href]')])) || pick($$('a[href]'));
    if (a) a.click(); else location.assign(path);
    if (after) setTimeout(after, 500);
  }
  const homeTabs = () => $$('main header [role="tablist"] [role="tab"]');
  const homeTabIdx = () => homeTabs().findIndex((t) => t.getAttribute('aria-selected') === 'true');
  const isMe = (p) => { const pp = profilePath(); return !!pp && ('/' + p.split('/')[1]).toLowerCase() === pp.toLowerCase(); };

  const TOP = [
    { k: 'home', t: '首页', p: '/home', m: (p) => p === '/home' || p === '/' },
    { k: 'hot', t: '热门', p: '/explore/tabs/trending', m: (p) => p.startsWith('/explore/tabs/trending') },
    { k: 'explore', t: '发现', p: '/explore', m: (p) => (p.startsWith('/explore') && !p.startsWith('/explore/tabs/trending')) || p.startsWith('/search') },
    { k: 'notify', t: '消息', p: '/notifications', m: (p) => p.startsWith('/notifications') },
    { k: 'msg', t: '私信', p: '/i/chat', m: (p) => p.startsWith('/i/chat') || p.startsWith('/messages') },
    { k: 'me', t: '我', p: null, m: isMe },
  ];
  const LEFT = [
    { h: '首页' },
    { k: 'home', t: '推荐', fn: () => go('/home', () => homeTabs()[0] && homeTabs()[0].click()), m: (p) => p === '/home' && homeTabIdx() !== 1 },
    { k: 'star', t: '关注的人', fn: () => go('/home', () => homeTabs()[1] && homeTabs()[1].click()), m: (p) => p === '/home' && homeTabIdx() === 1 },
    { k: 'list', t: '分组', fn: () => go(`${profilePath() || ''}/lists`), m: (p) => /\/lists/.test(p) },
    { hr: 1 },
    { k: 'notify', t: '消息', fn: () => go('/notifications'), m: (p) => p.startsWith('/notifications') },
    { k: 'msg', t: '私信', fn: () => go('/i/chat'), m: (p) => p.startsWith('/i/chat') || p.startsWith('/messages') },
    { k: 'fav', t: '我的收藏', fn: () => go('/i/bookmarks'), m: (p) => p.startsWith('/i/bookmarks') },
    { k: 'hist', t: '浏览记录', fn: () => go('/i/history'), m: (p) => p.startsWith('/i/history') },
    { k: 'me', t: '我的主页', fn: () => go(profilePath()), m: isMe },
    { hr: 1 },
    { k: 'set', t: '设置', fn: () => go('/settings'), m: (p) => p.startsWith('/settings') },
  ];

  function build() {
    if (!document.body) return;
    if (!document.getElementById('wbx-top')) {
      const bar = document.createElement('div');
      bar.id = 'wbx-top'; bar.className = 'wbx-ui';
      bar.innerHTML = `<div class="in"><a class="logo">${LOGO_SVG}<b>微博</b></a>
        <form autocomplete="off">${icon('search')}<input type="search" placeholder="搜索微博"></form>
        <nav class="nav">${TOP.map((x) => `<a data-k="${x.k}" title="${x.t}">${icon(x.k)}<span>${x.t}</span></a>`).join('')}</nav>
        <a class="post">${icon('pen')}发微博</a></div>`;
      document.body.appendChild(bar);
      bar.querySelector('.logo').onclick = () => go('/home');
      bar.querySelectorAll('.nav a').forEach((a) => { const it = TOP.find((x) => x.k === a.dataset.k); a.onclick = () => go(it.p || profilePath()); });
      bar.querySelector('.post').onclick = () => { const b = $('#sidebar-compose-post'); if (b) b.click(); else go('/compose/post'); };
      const f = bar.querySelector('form');
      f.onsubmit = (e) => { e.preventDefault(); const q = f.querySelector('input').value.trim(); if (q) location.assign(`/search?q=${encodeURIComponent(q)}&src=typed_query`); };
    }
    if (!document.getElementById('wbx-nav')) {
      const nav = document.createElement('div');
      nav.id = 'wbx-nav'; nav.className = 'wbx-ui';
      nav.innerHTML = LEFT.map((x, i) => x.h ? `<div class="h">${x.h}</div>` : x.hr ? '<hr>' : `<a data-i="${i}" title="${x.t}">${icon(x.k)}<span>${x.t}</span></a>`).join('');
      document.body.appendChild(nav);
      nav.querySelectorAll('a').forEach((a) => { a.onclick = () => LEFT[+a.dataset.i].fn(); });
    }
  }

  function layout() {
    // 隐藏 X 侧栏内容，用其占位来定位我们的左侧栏
    const pn = primaryNav();
    const side = pn && (pn.closest('.sticky') || pn.parentElement && pn.parentElement.parentElement);
    const nav = $('#wbx-nav');
    if (side) side.setAttribute('data-wbx-xside', '');
    if (nav) {
      const r = side ? side.getBoundingClientRect() : null;
      if (r && r.width > 0) {
        const compact = r.width < NAV_W + 16;
        nav.classList.toggle('compact', compact);
        nav.style.left = `${Math.max(8, r.right - (compact ? 60 : NAV_W) - 8)}px`;
        nav.style.display = 'block';
      } else nav.style.display = 'none';
    }
    // 高亮 & 未读数
    const p = location.pathname;
    $$('#wbx-top .nav a').forEach((a) => a.classList.toggle('on', TOP.find((x) => x.k === a.dataset.k).m(p)));
    $$('#wbx-nav a').forEach((a) => a.classList.toggle('on', !!LEFT[+a.dataset.i].m(p)));
    const badge = (path) => {
      const a = pn && [...pn.querySelectorAll('a[href]')].find((x) => x.pathname === path);
      const s = a && a.querySelector('span.absolute');
      return s ? (s.textContent || '').trim() : '';
    };
    const setBadge = (k, v) => {
      const a = $(`#wbx-top .nav a[data-k="${k}"]`); if (!a) return;
      let i = a.querySelector('i');
      if (!v) { if (i) i.remove(); return; }
      if (!i) { i = document.createElement('i'); a.appendChild(i); }
      if (i.textContent !== v) i.textContent = v;
    };
    setBadge('notify', badge('/notifications'));
    setBadge('msg', badge('/i/chat'));
    const inp = $('#wbx-top input');
    if (inp && p.startsWith('/search') && document.activeElement !== inp) {
      const q = new URLSearchParams(location.search).get('q'); if (q && inp.value !== q) inp.value = q;
    }
  }

  /* ============================== 调度 ============================== */
  const pending = new Set();
  let timer = 0;
  const schedule = () => { if (!timer) timer = setTimeout(flush, 60); };
  function flush() {
    timer = 0;
    try {
      build();
      patchSymbols();
      for (const n of pending) if (n.isConnected) trTree(n);
      pending.clear();
      fixTimes(); fixTitle(); fixFavicon(); layout();
    } catch (e) { console.warn('[微博皮肤]', e); }
  }
  new MutationObserver((ms) => {
    for (const m of ms) {
      const t = m.target;
      if (t.nodeType === 1 && t.closest('.wbx-ui')) continue;
      if (m.type === 'childList') m.addedNodes.forEach((n) => pending.add(n));
      else pending.add(t);
    }
    schedule();
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-selected'] });

  document.addEventListener('DOMContentLoaded', () => { pending.add(document.body); schedule(); });
  window.addEventListener('resize', layout);
  setInterval(() => { try { fixTitle(); fixFavicon(); layout(); fixTimes(); patchSymbols(); } catch (e) { /* ignore */ } }, 1000);
})();
