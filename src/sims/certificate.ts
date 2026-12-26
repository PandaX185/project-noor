// Draws a certificate on a canvas: Nour's face, the learner's name, what they finished, the date and a QR code back to the site.
import qrcode from 'qrcode-generator';

export interface Cert { lang: 'en' | 'ar'; name: string; what: string; kicker: string; lessons: number; accent: string; url: string; level: number; xp: number }
const S = {
  en: { head: 'Certificate of completion', this: 'This certifies that', did: 'completed', n: (k: number) => `${k} lessons`, scan: (_n: string) => 'Scan to learn it too, free', lv: (n: number, x: number) => `Level ${n} · ${x} XP`, tag: 'Computer science, from zero' },
  ar: { head: 'شهادة إتمام', this: 'نشهد أن', did: 'أتمّ', n: (k: number) => `${k} درس`, scan: (n: string) => `صوّر الكود واتعلّم زي ${n}`, lv: (n: number, x: number) => `مستوى ${n} \u200F· \u200E${x} XP`, tag: 'علوم الكمبيوتر من الصفر' },
};
const W = 1200, H = 850;
const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

function face(c: CanvasRenderingContext2D, cx: number, cy: number, accent: string) {
  c.save(); c.translate(cx, cy);
  rr(c, -110, -80, 220, 160, 44); c.fillStyle = '#071419'; c.fill(); c.lineWidth = 6; c.strokeStyle = accent; c.stroke();
  c.shadowColor = '#7be8ff'; c.shadowBlur = 22; c.fillStyle = '#7be8ff';
  rr(c, -62, -30, 26, 44, 13); c.fill(); rr(c, 36, -30, 26, 44, 13); c.fill();
  c.shadowBlur = 0; c.strokeStyle = '#7be8ff'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-30, 32); c.quadraticCurveTo(0, 56, 30, 32); c.stroke();
  c.restore();
}
function qr(c: CanvasRenderingContext2D, url: string, x: number, y: number, size: number) {
  const q = qrcode(0, 'M'); q.addData(url); q.make();
  const n = q.getModuleCount(), pad = 14, cell = (size - pad * 2) / n;
  c.fillStyle = '#fff'; rr(c, x, y, size, size, 14); c.fill(); c.fillStyle = '#0b1c22';
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) c.fillRect(Math.floor(x + pad + k * cell), Math.floor(y + pad + r * cell), Math.ceil(cell), Math.ceil(cell));
}
function fit(c: CanvasRenderingContext2D, text: string, font: (px: number) => string, max: number, start: number) {
  let px = start; c.font = font(px); while (c.measureText(text).width > max && px > 20) { px -= 2; c.font = font(px); } return px;
}

export async function renderCert(d: Cert) {
  const s = S[d.lang], rtl = d.lang === 'ar';
  const disp = '"Alexandria Variable", system-ui, sans-serif', body = '"IBM Plex Sans Arabic", system-ui, sans-serif';
  await Promise.all([document.fonts.load(`700 40px ${disp}`), document.fonts.load(`500 28px ${body}`), document.fonts.load(`600 28px ${body}`)]).catch(() => {});
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d')!; c.direction = rtl ? 'rtl' : 'ltr'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0b1c22'); g.addColorStop(1, '#14313a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // faint circuit grid
  c.strokeStyle = 'rgba(108,201,255,.07)'; c.lineWidth = 1; for (let x = 40; x < W; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 40; y < H; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  // frame
  c.strokeStyle = d.accent; c.lineWidth = 4; rr(c, 34, 34, W - 68, H - 68, 28); c.stroke();
  c.globalAlpha = .35; c.lineWidth = 2; rr(c, 50, 50, W - 100, H - 100, 20); c.stroke(); c.globalAlpha = 1;
  face(c, W / 2, 170, d.accent);
  c.fillStyle = d.accent; c.font = `700 30px ${disp}`; c.fillText(rtl ? 'نور' : 'NOUR', W / 2, 295);
  c.fillStyle = '#9dbbbd'; c.font = `500 22px ${body}`; c.fillText(s.tag, W / 2, 328);
  c.fillStyle = '#e8f1ee'; c.font = `700 46px ${disp}`; c.fillText(s.head, W / 2, 410);
  c.fillStyle = '#9dbbbd'; c.font = `500 26px ${body}`; c.fillText(s.this, W / 2, 462);
  const name = d.name.trim() || (rtl ? 'اسمك هنا' : 'Your name');
  fit(c, name, (p) => `700 ${p}px ${disp}`, 880, 68); c.fillStyle = '#fff'; c.fillText(name, W / 2, 545);
  c.strokeStyle = d.accent; c.globalAlpha = .6; c.lineWidth = 2; c.beginPath(); c.moveTo(W / 2 - 260, 568); c.lineTo(W / 2 + 260, 568); c.stroke(); c.globalAlpha = 1;
  c.fillStyle = '#9dbbbd'; c.font = `500 26px ${body}`; c.fillText(`${s.did} ${d.kicker}`, W / 2, 620);
  fit(c, d.what, (p) => `700 ${p}px ${disp}`, 900, 50); c.fillStyle = d.accent; c.fillText(d.what, W / 2, 686);
  c.fillStyle = '#9dbbbd'; c.font = `500 24px ${body}`;
  const date = new Date().toLocaleDateString(rtl ? 'ar-EG-u-nu-latn' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
  c.fillText(rtl ? `${s.n(d.lessons)}  \u200F·  ${date}` : `${s.n(d.lessons)}  ·  ${date}`, W / 2, 735);
  // seal and QR sit in opposite corners; they swap in Arabic
  const left = 90, right = W - 90 - 150, qx = rtl ? left : right, sx = rtl ? right + 75 : left + 75;
  qr(c, d.url, qx, H - 90 - 150, 150);
  c.fillStyle = '#9dbbbd'; const cap = s.scan(d.name.trim() || (rtl ? 'اسمك' : '')); fit(c, cap, (p) => `500 ${p}px ${body}`, 250, 17); c.fillText(cap, qx + 75, H - 72);
  c.beginPath(); c.arc(sx, H - 165, 62, 0, Math.PI * 2); c.fillStyle = d.accent; c.fill(); c.fillStyle = '#251800';
  c.font = `700 20px ${disp}`; c.fillText(rtl ? 'مستوى' : 'LEVEL', sx, H - 172); c.font = `700 44px ${disp}`; c.fillText(String(d.level), sx, H - 128);
  c.fillStyle = '#9dbbbd'; c.font = `500 17px ${body}`; c.fillText(`\u200E${d.xp} XP`, sx, H - 72);
  return cv;
}

export async function shareCert(cv: HTMLCanvasElement, filename: string, text: string, url: string) {
  const blob: Blob = await new Promise((ok) => cv.toBlob((b) => ok(b!), 'image/png'));
  const file = new File([blob], filename, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], text, url }); return 'shared'; } catch { return 'cancel'; } }
  return save(blob, filename);
}
export function save(blob: Blob, filename: string) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return 'saved'; }
export const downloadCert = (cv: HTMLCanvasElement, filename: string) => new Promise<string>((ok) => cv.toBlob((b) => ok(save(b!, filename)), 'image/png'));
