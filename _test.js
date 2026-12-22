// 本地用 node 跑三个脚本，验证不抛异常且输出符合预期
const fs = require("fs");
const path = require("path");

function run(file, body, url) {
  const code = fs.readFileSync(path.join(__dirname, "scripts", file), "utf8");
  let captured = null;
  const fn = new Function("$response", "$request", "$done", code);
  fn({ body, status: 200, headers: {} }, { url: url || "https://api-cs.intsig.net/x" }, (o) => { captured = o; });
  return captured;
}

let fails = 0;
function check(name, cond, extra) {
  console.log((cond ? "PASS " : "FAIL ") + name + (cond ? "" : "  -> " + extra));
  if (!cond) fails++;
}

// core: 会员态
let r = run("cs-core.js", JSON.stringify({
  ret: 0,
  data: { is_vip: false, vip: 0, vip_level: 0, vip_expire_time: 1700000000, is_member: false, user: { premium: false, remark: "hi" } }
}));
let o = JSON.parse(r.body);
check("core.is_vip -> 1", o.data.is_vip === 1, JSON.stringify(o));
check("core.vip_level -> 9", o.data.vip_level === 9, JSON.stringify(o));
check("core.expire -> 4102444800", o.data.vip_expire_time === 4102444800, o.data.vip_expire_time);
check("core.nested premium", o.data.user.premium === 1, JSON.stringify(o.data.user));
check("core 保留无关字段", o.data.user.remark === "hi", JSON.stringify(o.data.user));

// core: 非 JSON 兜底
r = run("cs-core.js", '{"is_vip":false,"vip":0}');
check("core 兜底不炸", typeof r.body === "string" && r.body.length > 0, r.body);

// purchase: 下单 + update_vip_property
r = run("cs-purchase.js", "{}", "https://api.intsig.net/purchase/cs/pay/appstore");
o = JSON.parse(r.body);
check("purchase 下单成功", o.error_code === 0 && o.data.order_status === 3, r.body.slice(0, 120));

r = run("cs-purchase.js", "{}", "https://api.intsig.net/update_vip_property?referer=app_store_v3&user_id=1");
o = JSON.parse(r.body);
check("purchase vip属性 is_vip", o.data.is_vip === 1 && o.data.vip_level === 9, r.body.slice(0, 120));
check("purchase 无水印", o.data.has_watermark === 0 && o.data.watermark === 0, r.body.slice(0, 160));

// ads
r = run("cs-ads.js", JSON.stringify({ code: 0, data: { ad_list: [{ id: 1 }], show_ad: true, ad_num: 3, title: "keep" } }));
o = JSON.parse(r.body);
check("ads 清空", o.data.ad_list.length === 0 && o.data.show_ad === false && o.data.ad_num === 0, JSON.stringify(o));
check("ads 保留非广告字段", o.data.title === "keep", JSON.stringify(o));

r = run("cs-ads.js", "");
check("ads 空包兜底", JSON.parse(r.body).data.length === 0, r.body);

// quota
r = run("cs-ocr-quota.js", JSON.stringify({
  data: { ocr_count: 0, recognize_count: 0, limit: 5, remain_quota: 1, total_point: 0, is_trial: true, expire_time: 1700000000, watermark: 1, name: "x" }
}));
o = JSON.parse(r.body);
check("quota 次数", o.data.ocr_count === 999999 && o.data.limit === 999999, JSON.stringify(o.data));
check("quota trial 关闭", o.data.is_trial === 0, o.data.is_trial);
check("quota 去水印", o.data.watermark === 0, o.data.watermark);
check("quota 保留无关字段", o.data.name === "x", o.data.name);

// 大 JSON 深嵌套不超 depth
let deep = { a: {} }, cur = deep.a;
for (let i = 0; i < 30; i++) { cur.b = {}; cur = cur.b; }
cur.is_vip = false;
r = run("cs-core.js", JSON.stringify(deep));
check("core 深嵌套不抛", typeof r.body === "string", r.body);

console.log(fails === 0 ? "\nALL PASS" : `\n${fails} FAIL`);
process.exit(fails === 0 ? 0 : 1);
