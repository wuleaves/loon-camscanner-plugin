/*
 * CamScanner (com.intsig.CamScannerLite) 7.32.0 — 服务端 JSON 会员态改写
 * Loon: http-response 脚本
 * 命中: api.intsig.net / api-cs.intsig.net / api-cs-cn / cs8 / v3.camscanner.com
 *
 * 设计: 只动"会员态 / 权益 / 用量配额"这三类字段，不吞包体，
 *      对未知 schema 做递归处理，任何键名命中即改写。
 */

const VIP_TRUE  = ["vip", "isvip", "is_vip", "isvipuser", "is_vip_user", "svip", "is_svip",
                   "premium", "is_premium", "ispremium", "member", "is_member", "ismember",
                   "paid", "is_paid", "ispayed", "payed", "is_paid_user", "subscribed",
                   "is_subscribed", "vipuser", "is_vip_member"];
const VIP_FALSE = ["vip_expired", "is_vip_expired", "isexpired", "expired", "trial_expired",
                   "need_pay", "need_purchase", "is_free", "isfree", "istrial", "is_trial",
                   "ad", "show_ad", "showad", "has_ad", "is_ad", "ad_enable", "adswitch"];
const VIP_LEVEL = ["vip_level", "viplevel", "vip_type", "viptype", "member_level", "premium_type",
                   "user_level", "level", "grade", "vip_grade"];
const VIP_TIME  = ["vip_expire", "vip_expire_time", "vip_end_time", "viptime", "vip_deadline",
                   "expire_time", "expiretime", "end_time", "endtime", "expired_at",
                   "vip_end_date", "member_expire_time", "subscription_expire_time",
                   "vip_expire_at", "rights_end_time"];
const QUOTA     = ["limit", "quota", "remain", "remain_count", "left", "left_count",
                   "max_count", "total", "max", "usable", "available", "count_limit",
                   "free_count", "free_times", "day_limit", "month_limit", "ocr_limit",
                   "watermark", "has_watermark", "show_watermark", "is_watermark"];

const TIME_FUTURE = 4102444800; // 2100-01-01

function lower(k) { return String(k).toLowerCase(); }

function hit(k, list) { return list.indexOf(lower(k)) !== -1; }

function walk(node, depth) {
  if (depth > 9 || node === null || typeof node !== "object") return node;
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) node[i] = walk(node[i], depth + 1);
    return node;
  }
  for (const key of Object.keys(node)) {
    const v = node[key];
    const lk = lower(key);
    if (v !== null && typeof v === "object") { node[key] = walk(v, depth + 1); continue; }

    if (hit(key, VIP_TRUE))                      { node[key] = 1; continue; }
    if (hit(key, VIP_FALSE))                     { node[key] = 0; continue; }
    if (hit(key, VIP_LEVEL))                     { node[key] = (typeof v === "string") ? "9" : 9; continue; }
    if (hit(key, VIP_TIME))                      { node[key] = (typeof v === "string") ? String(TIME_FUTURE) : TIME_FUTURE; continue; }
    if (hit(key, QUOTA)) {
      if (typeof v === "boolean") { node[key] = false; continue; }
      if (typeof v === "number")  { node[key] = (lk.indexOf("limit") > -1 || lk.indexOf("total") > -1 || lk.indexOf("max") > -1) ? 999999 : 999999; continue; }
      if (typeof v === "string")  { node[key] = "999999"; continue; }
      continue;
    }
    if (/^vip|^premium|^svip/.test(lk) && (typeof v === "boolean")) { node[key] = 1; continue; }
    node[key] = walk(v, depth + 1);
  }
  return node;
}

let body = $response.body;
if (body === undefined || body === null || body.length === 0) { $done({}); }

let out;
try {
  const obj = JSON.parse(body);
  out = JSON.stringify(walk(obj, 0));
} catch (e) {
  // 非严格 JSON（PAG/JSONP/wrapper）: 走正则兜底
  out = body.replace(/("(?:is_?vip|is_?member|ispremium|is_?premium|isvip|vip)"\s*:\s*)(false|0|"0")/gi, '$1true')
             .replace(/("(?:vip_?expire[^"]*|expire_?time|end_?time)"\s*:\s*)("?\d{4,}"?)/gi, '$1"' + TIME_FUTURE + '"');
}
$done({ body: out });
