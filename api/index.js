const { MongoDatabase } = require("@twikoojs/common");
const { createVercelFunc } = require("twikoo-vercel");

class TwikooDatabase extends MongoDatabase {
  async getConfig() {
    const config = await super.getConfig();
    // 旧版只有 Turnstile 密钥。新版已选择或关闭验证码时，以后台设置为准。
    if (
      config?.CAPTCHA_PROVIDER === undefined &&
      config?.TURNSTILE_SITE_KEY &&
      config.TURNSTILE_SECRET_KEY
    ) {
      return { ...config, CAPTCHA_PROVIDER: "Turnstile" };
    }
    return config;
  }
}

module.exports = createVercelFunc({
  database: new TwikooDatabase({ uri: process.env.MONGODB_URI ?? "" })
});
module.exports.default = module.exports;
