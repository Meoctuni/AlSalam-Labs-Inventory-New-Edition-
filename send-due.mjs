// Sender. Runs in GitHub Actions every 5 minutes (free for public repos).
// Reads /push (device token + alert slots uploaded by each device), sends the slot that became due, once.
// Secrets come only from environment variables set from GitHub Actions secrets. Nothing secret is in this file.
import admin from "firebase-admin";
const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
admin.initializeApp({ credential: admin.credential.cert(sa), databaseURL: process.env.DB_URL });
const db = admin.database(), fcm = admin.messaging();
const now = Date.now();
const WINDOW = 90 * 60 * 1000;               // a slot is still sent if the job ran up to 90 minutes late
const snap = await db.ref("push").get();
const all = snap.val() || {};
let devices = 0, sent = 0, dead = 0, failed = 0;
for (const [uid, devs] of Object.entries(all)) {
  for (const [id, d] of Object.entries(devs || {})) {
    devices++;
    if (!d || !d.token) continue;
    const last = d.lastSent || 0;
    const due = (d.slots || []).filter(s => s && s.ts <= now && s.ts > now - WINDOW && s.ts > last);
    if (!due.length) continue;
    const s = due[due.length - 1];           // one message even if several slots are due
    try {
      await fcm.send({
        token: d.token,
        data: { title: String(s.title || "Al-Salam Lab"), body: String(s.body || ""), tag: "al" + s.ts },
        webpush: { headers: { Urgency: "high", TTL: "3600" } }
      });
      await db.ref(`push/${uid}/${id}/lastSent`).set(s.ts);
      sent++;
    } catch (e) {
      const code = String(e.code || e.message);
      if (/registration-token-not-registered|invalid-registration-token|invalid-argument/.test(code)) {
        await db.ref(`push/${uid}/${id}`).remove(); dead++;
      } else { failed++; console.log("send failed:", code); }
    }
  }
}
console.log(JSON.stringify({ devices, sent, dead, failed }));
process.exit(0);
