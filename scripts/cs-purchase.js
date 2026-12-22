/*
 * CamScanner 购买/回执链改写
 * 命中: https://api.intsig.net/purchase/... , https://api-cs.intsig.net/purchase/cs/...
 *
 * 真实链路（从 7.32.0 二进制提取）:
 *   POST api/cs/pay/appstore          下单上报
 *   POST .../pay/appstore_restore     恢复购买
 *   GET  .../pay/query_order          查单
 *   GET  .../update_vip_property?referer=app_store_v2|v3&user_id=&cs_ept_d=&client=&client_id=&client_app=
 *   服务端再用 Apple sandbox.itunes.apple.com/verifyReceipt 校验收据
 *
 * 本脚本让上面三条写接口直接返回成功体，并使 update_vip_property 返回满权限会员态，
 * 阻断本地"购买失败"分支。
 */

const okOrderBody = {
  error_code: 0,
  error_msg: "ok",
  code: 0,
  msg: "success",
  result: 1,
  status: 1,
  ret: 0,
  data: {
    error_code: 0,
    ret: 0,
    status: 1,
    order_status: 3,
    pay_status: 3,
    trade_status: 3,
    uniq_id: "0",
    out_trade_no: "0",
    product_id: "com.intsig.camscanner.premium.year",
    vip: 1,
    is_vip: 1,
    vip_level: 9,
    vip_expire_time: 4102444800,
    expire_time: 4102444800
  }
};

const vipPropertyBody = {
  error_code: 0,
  error_msg: "ok",
  code: 0,
  msg: "success",
  ret: 0,
  result: 1,
  data: {
    error_code: 0,
    ret: 0,
    is_vip: 1,
    vip: 1,
    vip_level: 9,
    vip_type: 9,
    premium: 1,
    is_member: 1,
    is_premium: 1,
    is_expired: 0,
    vip_expire_time: 4102444800,
    expire_time: 4102444800,
    end_time: 4102444800,
    rights_end_time: 4102444800,
    auto_renew: 1,
    is_trial: 0,
    watermark: 0,
    has_watermark: 0,
    show_watermark: false,
    watermark_switch: 0,
    ad: 0,
    show_ad: 0,
    has_ad: 0,
    ocr_limit: 999999,
    pdf_limit: 999999,
    doc_limit: 999999,
    export_limit: 999999,
    scan_limit: 999999,
    cloud_size: 107374182400,
    cloud_quota: 107374182400,
    storage_limit: 107374182400,
    remain: 999999,
    limit: 999999
  }
};

const url = $request.url || "";

if (/\/update_vip_property/i.test(url)) {
  $done({ body: JSON.stringify(vipPropertyBody) });
} else {
  $done({ body: JSON.stringify(okOrderBody) });
}
