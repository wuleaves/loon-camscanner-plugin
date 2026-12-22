# CamScanner Loon Plugin (扫描全能王 7.32.0)

Loon 插件：扫描全能王 去广告 / 会员字段改写 / OCR 配额解锁。

## 安装

1. Loon → 配置 → 插件 → 右上角 `+`
2. 填入原始链接（把 `OWNER/REPO` 换成你的仓库）：

```
https://raw.githubusercontent.com/wuleaves/loon-camscanner-plugin/main/CamScanner.plugin
```

3. 点「安装」，然后在「MitM」里信任证书。
4. 冷启动 App（后台划掉再打开）。

## 文件

| 文件 | 作用 |
|---|---|
| `CamScanner.plugin` | 插件主文件，规则 + URL Rewrite + 脚本 + MitM |
| `scripts/cs-core.js` | 会员状态 / VIP 等级 / 到期时间 / 配额改写 |
| `scripts/cs-purchase.js` | 内购订单与 `update_vip_property` 回包伪造 |
| `scripts/cs-ads.js` | 广告接口清空（banner / 插屏 / 开屏 / 推广位） |
| `scripts/cs-ocr-quota.js` | OCR 次数、页数、云空间、水印开关 |
| `_test.js` | Node 本地回归测试（17 条断言） |

## 本地测试

```bash
node _test.js
# ALL PASS
```

## 覆盖的域名

规则拦截：`log.intsig.net` `bug-report.intsig.net` `app.adjust.com` `appsflyer.com`
`api-adservices.apple.com` `fengkongcloud.com` `datarangers.com` `.com.cn`
`oceanengine.com` `firebaselogging.googleapis.com` `crashlyticsreports-pa.googleapis.com`

MitM：`api.intsig.net` `api-cs.intsig.net` `api-cs-cn/-bak/-corp.intsig.net` `cs1/cs2/cs8/d82/d2100.intsig.net`
`mo*.camscanner.com` `v3.camscanner.com` `open.camscanner.com` `data.camscanner.com`

## 说明

会员状态由服务端 JSON 下发，插件在响应体层改写字段（`is_vip` / `vip_level` / `expire` /
`watermark` / 各类 `*_quota`），按 key 名族匹配，不依赖固定 schema，兼容版本变动。
字段一律写整型 `1` / `0`，因为 App 侧按 `NSNumber` 解析。

## 免责

仅用于本机学习研究。
