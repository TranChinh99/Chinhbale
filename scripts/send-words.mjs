// Gửi từ vựng trong ngày tới app ntfy (chạy bởi GitHub Actions theo lịch).
// Mỗi ngày lấy "wordsPerDay" từ tiếp theo trong danh sách, chia đều cho 3 lần gửi (sáng, trưa, tối).
import fs from "node:fs";
const cfg = JSON.parse(fs.readFileSync("notify-config.json", "utf8"));
const words = [];
for (const f of ["data/vocab-basic.txt", "data/vocab-toeic-a.txt", "data/vocab-toeic-b.txt", "data/vocab-3000.txt", "data/vocab-part7.txt"]) {
  let level = 1;
  for (const line of fs.readFileSync(f, "utf8").split("\n")) {
    if (!line.trim()) continue;
    if (line.startsWith("#")) { level = +line.split("|")[1]; continue; }
    const [w, ipa, pos, vn, ex] = line.split("|");
    words.push({ w, ipa, pos, vn, ex, level });
  }
}
const list = words.map((x, i) => ({ ...x, i })).sort((a, b) => ((a.level < cfg.level) - (b.level < cfg.level)) || (a.level - b.level) || (a.i - b.i));
// Giờ Việt Nam (UTC+7)
const now = new Date(Date.now() + 7 * 3600e3);
const dayIndex = Math.max(0, Math.floor((now - new Date(cfg.startDate + "T00:00:00Z")) / 864e5));
const hour = now.getUTCHours();
const slot = process.env.SLOT !== undefined && process.env.SLOT !== "" ? +process.env.SLOT : hour < 10 ? 0 : hour < 16 ? 1 : 2;
const per = Math.ceil(cfg.wordsPerDay / 3);
const start = (dayIndex * cfg.wordsPerDay + slot * per) % list.length;
const count = Math.max(0, Math.min(per, cfg.wordsPerDay - slot * per));
if (!count) { console.log("Không có từ cho lượt này."); process.exit(0); }
const pick = Array.from({ length: count }, (_, i) => list[(start + i) % list.length]);
const message = pick.map(x => `${x.w} ${x.ipa} (${x.pos}) – ${x.vn}\n   ${x.ex}`).join("\n\n");
const title = `RoadTo900 – ${["Sáng", "Trưa", "Tối"][slot]}: ${count} từ mới (ngày ${dayIndex + 1})`;
const res = await fetch("https://ntfy.sh/", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ topic: cfg.topic, title, message, tags: ["books"], click: cfg.appUrl, priority: 3 })
});
console.log(res.status, title);
console.log(message);
if (!res.ok) process.exit(1);
