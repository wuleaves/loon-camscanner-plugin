/*
 * 广告 / 运营弹窗 / 会员墙 全清
 * 命中: api-cs.intsig.net /api/...、open.camscanner.com/sync/ad/...、data.camscanner.com/ad/...
 *
 * 处理策略:
 *   1. 空结果直接回 {"code":0,"data":[],"list":[]}，App 走空态分支不报错
 *   2. 已知广告字段强制置 0 / 空数组
 *   3. 递归扫 ads / banners / popup / guide / paywall 键
 */

const EMPTY = {
  error_code: 0,
  error_msg: "ok",
  code: 0,
  ret: 0,
  status: 1,
  msg: "success",
  result: 1,
  data: [],
  list: [],
  items: [],
  ad_list: [],
  banner_list: [],
  popup_list: [],
  ads: [],
  size: 0,
  total: 0
};

const AD_KEYS = ["ad", "ads", "adlist", "ad_list", "ad_num", "adnum", "ad_count", "adcount",
                 "ad_duration", "ad_switch", "ad_enable", "ad_status", "ad_state",
                 "banner", "banners", "bannerlist",
                 "popup", "popups", "popuplist", "pop_list", "splash", "splashad",
                 "interstitial", "nativead", "rewarded", "guide", "guides",
                 "guidestep", "paywall", "upsell", "promotion", "promotions",
                 "activity", "activities", "tasklist", "callout"];

function low(s) { return String(s).toLowerCase(); }

function strip(node, depth) {
  if (depth > 9 || node === null || typeof node !== "object") return node;
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) node[i] = strip(node[i], depth + 1);
    return node;
  }
  for (const k of Object.keys(node)) {
    const v = node[k], lk = low(k);
    const isAdKey = AD_KEYS.indexOf(lk) !== -1 || /^(show|is|has|need|enable)_?(ad|ads|banner|popup|interstitial|splash|paywall|guide|promotion)$/.test(lk);
    if (isAdKey) {
      if (Array.isArray(v)) node[k] = [];
      else if (typeof v === "object" && v !== null) node[k] = {};
      else if (typeof v === "number") node[k] = 0;
      else if (typeof v === "boolean") node[k] = false;
      else if (typeof v === "string") node[k] = "";
      continue;
    }
    if (v !== null && typeof v === "object") node[k] = strip(v, depth + 1);
  }
  return node;
}

const body = $response.body;
if (!body) {
  $done({ body: JSON.stringify(EMPTY) });
} else {
  let out;
  try { out = JSON.stringify(strip(JSON.parse(body), 0)); }
  catch (e) { out = body; }
  $done({ body: out });
}
