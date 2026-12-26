const test = require("node:test");
const assert = require("node:assert/strict");
const { MongoDatabase } = require("@twikoojs/common");
const handler = require("../api");

const keys = { TURNSTILE_SITE_KEY: "test-site", TURNSTILE_SECRET_KEY: "test-secret" };

for (const [title, settings, expected] of [
  ["旧配置保留 Turnstile", keys, "Turnstile"],
  ["只有站点密钥时不启用", { TURNSTILE_SITE_KEY: "test-site" }, undefined],
  ["尊重手动关闭", { ...keys, CAPTCHA_PROVIDER: "" }, ""],
  ["尊重其他验证码设置", { ...keys, CAPTCHA_PROVIDER: "Cap" }, "Cap"],
  ["兼容空数据库", null, undefined]
]) {
  test(title, async (t) => {
    t.mock.method(MongoDatabase.prototype, "init", async () => {});
    t.mock.method(MongoDatabase.prototype, "getConfig", async () => Object.freeze(settings));
    const req = { method: "POST", headers: {}, body: { event: "GET_CONFIG" } };
    let result;
    await handler(req, {
      status() { return this; },
      setHeader() {},
      json(data) { result = data; }
    });

    assert.equal(result.code, 0);
    assert.equal(result.config.CAPTCHA_PROVIDER, expected);
    assert.equal(result.config.TURNSTILE_SITE_KEY, expected === "Turnstile" ? "test-site" : undefined);
    assert.ok(!Object.hasOwn(result.config, "TURNSTILE_SECRET_KEY"));
  });
}
