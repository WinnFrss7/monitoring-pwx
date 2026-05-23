const https = require("https");
const fs = require("fs");
const screenshot = require("screenshot-desktop");

const WEBHOOK_URL = "https://discord.com/api/webhooks/1507710846673879092/_9exESxs68gb4kURbpHlWrHknYTkJtCi6edEwNs-rHnACkY5w1CujVKqkSrE9eqJ0p_y";
const BOT_NAME = "Fishing Bot #1";

// 30 minutes
const INTERVAL = 30 * 60 * 1000;

async function sendScreenshot() {
  try {
    const file = "monitor.png";

    // take screenshot
    await screenshot({ filename: file });

    const image = fs.readFileSync(file);

    const boundary = "----monitorBoundary7MA4YWxkTrZu0gW";

    const payload = {
      content: `📡 Monitoring update: **${BOT_NAME}**`,
      embeds: [
        {
          title: "🖥️ VM Status Snapshot",
          description: "Automated 30-minute health check screenshot.",
          color: 3447003,
          image: {
            url: "attachment://monitor.png"
          },
          timestamp: new Date().toISOString()
        }
      ]
    };

    const body = Buffer.concat([
      Buffer.from(
        `--${boundary}\r\n` +
        `Content-Disposition: form-data; name="payload_json"\r\n\r\n` +
        `${JSON.stringify(payload)}\r\n`
      ),

      Buffer.from(
        `--${boundary}\r\n` +
        `Content-Disposition: form-data; name="files[0]"; filename="monitor.png"\r\n` +
        `Content-Type: image/png\r\n\r\n`
      ),

      image,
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
      console.log(`[MONITOR] Sent | ${res.statusCode}`);
    });

    req.on("error", (err) => {
      console.error("[MONITOR] Error:", err.message);
    });

    req.write(body);
    req.end();

  } catch (err) {
    console.error("[MONITOR] Screenshot failed:", err.message);
  }
}

// run immediately once
sendScreenshot();

// repeat every 30 minutes
setInterval(sendScreenshot, INTERVAL);

console.log("Monitoring started... every 30 minutes");