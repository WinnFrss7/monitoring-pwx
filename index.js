const https = require("https");
const fs = require("fs");
const screenshot = require("screenshot-desktop");

const WEBHOOK_URL = "https://discord.com/api/webhooks/1507710846673879092/_9exESxs68gb4kURbpHlWrHknYTkJtCi6edEwNs-rHnACkY5w1CujVKqkSrE9eqJ0p_y";
const BOT_NAME = "Fishing Bot #1";

async function sendAlert() {
  // 1. Take screenshot
  const imgPath = "screen.png";
  await screenshot({ filename: imgPath });

  // 2. Prepare form-data boundary (for file upload)
  const boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW";

  const payload = {
    content: "@everyone",
    embeds: [
      {
        title: "🎣 Bait Empty Alert",
        description: `${BOT_NAME} stopped due to empty bait.`,
        color: 16760576,
        image: {
          url: "attachment://screen.png"
        },
        timestamp: new Date().toISOString()
      }
    ]
  };

  const fileBuffer = fs.readFileSync(imgPath);

  const body = Buffer.concat([
    Buffer.from(
      `--${boundary}\r\n` +
      `Content-Disposition: form-data; name="payload_json"\r\n\r\n` +
      `${JSON.stringify(payload)}\r\n`
    ),

    Buffer.from(
      `--${boundary}\r\n` +
      `Content-Disposition: form-data; name="files[0]"; filename="screen.png"\r\n` +
      `Content-Type: image/png\r\n\r\n`
    ),

    fileBuffer,
    Buffer.from(`\r\n--${boundary}--`)
  ]);

  const url = new URL(WEBHOOK_URL);

  const options = {
    hostname: url.hostname,
    path: url.pathname + url.search,
    method: "POST",
    headers: {
      "Content-Type": `multipart/form-data; boundary=${boundary}`,
      "Content-Length": body.length
    }
  };

  const req = https.request(options, (res) => {
    console.log(`[${BOT_NAME}] Alert sent | ${res.statusCode}`);
  });

  req.on("error", (err) => {
    console.error("Error:", err.message);
  });

  req.write(body);
  req.end();
}

sendAlert();