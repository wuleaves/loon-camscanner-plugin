/*
 * OCR / 翻译 / 转 Word-Excel-PPT / AI 助手的额度解锁
 * 命中: api-cs.intsig.net/api/... , cs-ai-center*.camscanner.com/ai_center/...
 *
 * 二进制里可见的失败点: "recognize count:%lu,total point:%lu"、
 *   "TextRecognition"、"ocr_task"、"translation supporting 60+ languages"、
 *   "OCR translation supporting"
 * 额度字段在各版本间改名，用键名族匹配 + 递归兜底。
 */

const VIP_TIME = 4102444800;

const COUNT_KEYS = ["recognize_count", "recognize_num", "ocr_count", "ocr_num", "ocr_times",
                    "left_count", "remain_count", "free_count", "used_count", "total_point",
                    "point", "points", "balance", "credit", "credits", "coin", "coins",
                    "quota", "quota_left", "remain_quota", "usable_count", "available_count",
                    "trans_count", "trans_num", "translate_count", "word_count", "pdf_count",
                    "export_count", "convert_count", "doc_point", "ai_point"];
const LIMIT_KEYS = ["limit", "count_limit", "day_limit", "month_limit", "max_count",
                    "total", "max", "ocr_limit", "trans_limit", "export_limit",
                    "daily_limit", "free_limit"];
const FLAG_KEYS  = ["is_vip", "isvip", "vip", "premium", "is_premium", "is_member",
                    "member", "unlimited", "is_unlimited", "forever", "is_forever",
                    "expired", "is_expired", "trial", "is_trial", "need_pay",
                    "need_purchase", "pay_required", "vip_required"];
const TIME_KEYS  = ["expire_time", "end_time", "vip_expire_time", "expired_at",
                    "rights_end_time", "deadline", "expire", "valid_until"];
const WATER_KEYS = ["watermark", "has_watermark", "show_watermark", "watermark_type",
                    "is_watermark", "water_mark"];

function low(s) { return String(s).toLowerCase(); }

function walk(n, d) {
  if (d > 10 || n === null || typeof n !== "object") return n;
  if (Array.isArray(n)) { for (let i = 0; i < n.length; i++) n[i] = walk(n[i], d + 1); return n; }
  for (const k of Object.keys(n)) {
    const v = n[k], lk = low(k);
    if (v !== null && typeof v === "object") { n[k] = walk(v, d + 1); continue; }
    if (COUNT_KEYS.indexOf(lk) !== -1 || LIMIT_KEYS.indexOf(lk) !== -1) {
      n[k] = (typeof v === "string") ? "999999" : 999999; continue;
    }
    if (WATER_KEYS.indexOf(lk) !== -1) {
      n[k] = (typeof v === "string") ? "0" : (typeof v === "number" ? 0 : false); continue;
    }
    if (TIME_KEYS.indexOf(lk) !== -1) {
      n[k] = (typeof v === "string") ? String(VIP_TIME) : VIP_TIME; continue;
    }
    if (FLAG_KEYS.indexOf(lk) !== -1) {
      const neg = /expired|need_pay|need_purchase|pay_required|vip_required|trial/.test(lk);
      n[k] = neg ? 0 : 1;
    }
  }
  return n;
}

const b = $response.body;
if (!b) { $done({}); }
else {
  let o;
  try { o = JSON.stringify(walk(JSON.parse(b), 0)); } catch (e) { o = b; }
  $done({ body: o });
}
