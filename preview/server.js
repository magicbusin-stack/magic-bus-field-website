// Local preview server for the Magic Bus field donation website.
// The real app is ASP.NET 4.5 (Vici MVC) + SQL Server; this renders the
// templates and assets without either, so the pages can be viewed and edited.
//
//   node preview/server.js   -> http://localhost:8080

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TPL = path.join(ROOT, 'template_2020');
const ASSETS = path.join(ROOT, 'web');
const PORT = Number(process.env.PORT) || 8080;

const MIME = {
  '.html': 'text/html', '.htm': 'text/html', '.css': 'text/css', '.js': 'application/javascript',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webp': 'image/webp',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.eot': 'application/vnd.ms-fontobject',
  '.otf': 'font/otf', '.mp4': 'video/mp4', '.pdf': 'application/pdf',
};

// Sample data so {{donation.*}} on thank-you pages shows something.
const sample = {
  donation: { IsCaptured: true, InternalRef: 'MB-PREVIEW-0001', Amount: 2500, GiveType: 1, CampaignID: 0,
    EmailID: 'donor@example.com', Receipt_Mobile: '9999999999', GiveDate: new Date(), MandateUpto: { Value: new Date() } },
  CURRENTURL: '', HOST_URL: '/', msg: 'Preview message', PostURL: '#', ResponseURL: '#',
  MerchantID: 'PREVIEW', TokenString: '', SchemeCode: '', AccessKey: '',
};
sample.Donation = sample.donation;

function evalExpr(expr) {
  try { return Function('ctx', `with (ctx) { return (${expr}); }`)(sample); } catch { return undefined; }
}

function renderIfs(src) {
  // Innermost-first processing of {{if}} / {{elseif}} / {{else}} / {{endif}}
  const re = /\{\{if\s+((?:(?!\}\}).)+)\}\}((?:(?!\{\{if\s)[\s\S])*?)\{\{endif\}\}/;
  let m, guard = 0;
  while ((m = re.exec(src)) && guard++ < 500) {
    const parts = m[2].split(/(\{\{elseif\s+(?:(?!\}\}).)+\}\}|\{\{else\}\})/);
    let out = '', cond = evalExpr(m[1]), chosen = false;
    if (cond) { out = parts[0]; chosen = true; }
    for (let i = 1; i < parts.length && !chosen; i += 2) {
      const tag = parts[i], body = parts[i + 1] || '';
      if (tag === '{{else}}' || evalExpr(tag.slice(9, -2))) { out = body; chosen = true; }
    }
    src = src.slice(0, m.index) + out + src.slice(m.index + m[0].length);
  }
  return src;
}

function renderField(_, spec) {
  const [name, cls = '', ...rest] = spec.split(':');
  if (/hidden/i.test(cls) || name === 'CauseDetails') return `<input type="hidden" name="${name}" id="${name}">`;
  if (name === 'Title') return `<select name="Title" id="Title" class="${cls}"><option>Mr.</option><option>Ms.</option><option>Mrs.</option><option>Dr.</option></select>`;
  if (name === 'State') return `<select name="State" id="State" class="${cls}"><option value="">Select State</option><option>Maharashtra</option><option>Karnataka</option><option>Delhi</option></select>`;
  return `<input type="text" name="${name}" id="${name}" class="${cls}" placeholder="${name.replace(/([a-z])([A-Z])/g, '$1 $2')}">`;
}

function renderVars(src) {
  return src.replace(/\{\{([^@{}][^{}]*?)\}\}/g, (_, e) => {
    const [expr, fmt] = e.split('`');
    const v = evalExpr(expr.trim());
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    if (typeof v === 'number' && fmt && fmt.includes('.00')) return v.toFixed(2);
    return v == null ? '' : String(v);
  });
}

function stripLive(html) {
  return html
    // retired pages force-redirect (to the live campaign page or example.com) on load
    .replace(/window\.location\.href\s*=\s*"https?:\/\/[^"]*";?/g, '/* redirect disabled in preview */')
    // keep analytics/ad pixels from recording local preview hits
    .replace(/<script[^>]*googletagmanager[^>]*><\/script>/gi, '')
    .replace(/<script>(?:(?!<\/script>)[\s\S])*?(gtag\(|GTM-|fbq\()(?:(?!<\/script>)[\s\S])*?<\/script>/gi, '')
    .replace(/<noscript>(?:(?!<\/noscript>)[\s\S])*?googletagmanager[\s\S]*?<\/noscript>/gi, '')
    // the submit button calls this conversion helper, which lived in a stripped tracking script
    .replace(/<\/head>/i, '<script>function gtag_report_conversion(){return false;}</script></head>')
    .replace(/<\/body>/i, PROMESH_STUB + '</body>');
}

// The real server adds $ProMesh.ValidateForm to every page. The preview has no backend,
// so this stand-in runs the same checks the backend is known to make, in the browser.
const PROMESH_STUB = `<script>
if (!window.$ProMesh) window.$ProMesh = { ValidateForm: function ($form, cb) {
  var v = function (n) { return jQuery.trim($form.find("[name='" + n + "']").val() || ""); };
  var msgs = [], add = function (m, n) { msgs.push({ Message: m, ControlNames: [n] }); };
  if (!v("FirstName")) add("First name must be provided.", "FirstName");
  if (!/^\\S+@\\S+\\.\\S+$/.test(v("EmailAddress"))) add("A valid email address must be provided.", "EmailAddress");
  if (!/^\\d{10}$/.test(v("Mobile").replace(/\\D/g, "").slice(-10))) add("A valid mobile number must be provided.", "Mobile");
  if (parseFloat(v("DonationAmount")) > 10000 && !/^[A-Z]{5}\\d{4}[A-Z]$/i.test(v("PANNumber")))
    add("Please provide your PAN Number. PAN Number is required for donations greater than INR. 10,000.00.", "PANNumber");
  setTimeout(function () { cb({ Success: !msgs.length, Messages: msgs }); }, 150);
} };
</script>`;

function render(dir, viewFile, masterName = 'master.htm') {
  let view = fs.readFileSync(path.join(dir, viewFile), 'utf8');
  const bodyM = view.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  if (bodyM) view = bodyM[1];
  let masterPath = path.join(dir, masterName);
  if (!fs.existsSync(masterPath)) masterPath = path.join(TPL, masterName);
  let html = fs.existsSync(masterPath) ? fs.readFileSync(masterPath, 'utf8').replace('{{@VIEW}}', () => view) : view;
  html = renderIfs(html);
  html = html.replace(/\$\[\[([^\]]+)\]\]?/g, renderField);
  html = renderVars(html);
  html = html.replace(/(["'(])~\//g, '$1/');
  return stripLive(html);
}

function pageIndex() {
  const cdir = path.join(TPL, 'campaign_pages');
  const campaigns = fs.existsSync(cdir) ? fs.readdirSync(cdir).filter(d => fs.existsSync(path.join(cdir, d, 'index.htm'))) : [];
  const pages = fs.readdirSync(TPL).filter(f => f.endsWith('.htm') && !/master/i.test(f));
  const li = (href, t) => `<li><a href="${href}">${t}</a></li>`;
  return `<!doctype html><meta charset="utf-8"><title>Preview pages</title>
<style>body{font:15px/1.6 system-ui;max-width:720px;margin:40px auto;padding:0 20px}h2{margin-top:28px}</style>
<h1>Local preview: Magic Bus field donation website</h1>
<p>Templates rendered without the .NET backend or database. Proceed to pay opens a sample payment step instead of the real gateway.</p>
<h2>Main pages</h2><ul>${pages.map(p => li('/page/' + p, p)).join('')}</ul>
${campaigns.length ? '<h2>Campaign pages</h2><ul>' + campaigns.map(c => li('/campaign/' + encodeURIComponent(c), c)).join('') + '</ul>' : ''}`;
}

function send(res, code, body, type = 'text/html; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const inr = n => '\u20b9' + Number(n || 0).toLocaleString('en-IN');

// Stands in for Worldline's secure payment window, which the live site opens after "Proceed to pay".
function paymentPreview(f) {
  const amt = Number(f.get('DonationAmount')) || 0;
  const name = [f.get('FirstName'), f.get('LastName')].filter(Boolean).join(' ');
  // PaymentMode 3 = one-time; for monthly the live page sends 5 (Net Banking) or 7 (UPI)
  const mode = f.get('PaymentMode') || '3', monthly = mode !== '3';
  const per = { 1: 'month', 2: 'quarter', 3: 'half-year', 4: 'year' }[f.get('Frequency')] || 'month';
  const q = s => `amt=${amt}&status=${s}${monthly ? '&monthly=1' : ''}`;
  const opt = (icon, t, d, on) => `<label class="pp-opt${on ? ' on' : ''}"><input type="radio" name="m"${on ? ' checked' : ''}><i class="${icon}"></i><span><b>${t}</b><small>${d}</small></span></label>`;
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Payment (preview)</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
<style>
*{box-sizing:border-box}body{margin:0;font-family:"Plus Jakarta Sans",system-ui,sans-serif;background:rgba(24,24,27,.55);min-height:100vh;display:grid;place-items:center;padding:16px;color:#18181B}
.pp{width:100%;max-width:420px;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.3)}
.pp-note{background:#FFF7D6;color:#6B5300;font-size:12.5px;padding:10px 16px;line-height:1.45}
.pp-head{display:flex;align-items:center;gap:12px;padding:16px;border-bottom:1px solid #eee}.pp-head img{width:40px}
.pp-head b{display:block;font-size:15px}.pp-head small{color:#71717A;font-size:12.5px}.pp-amt{margin-left:auto;font-size:20px;font-weight:800}
.pp-who{padding:10px 16px;font-size:12.5px;color:#52525B;background:#FAFAF9;border-bottom:1px solid #eee}
.pp-body{padding:14px 16px;display:grid;gap:8px}.pp-body h3{margin:4px 0;font-size:13px;color:#71717A;font-weight:700}
.pp-opt{display:flex;align-items:center;gap:12px;padding:12px;border:1px solid #E7E3DC;border-radius:12px;cursor:pointer}
.pp-opt input{display:none}.pp-opt i{width:22px;text-align:center;font-size:18px;color:#52525B}.pp-opt b{display:block;font-size:14px}.pp-opt small{color:#71717A;font-size:12px}
.pp-opt.on{border-color:#E12228;background:#FDECEC}.pp-opt.on i{color:#E12228}
.pp-foot{padding:14px 16px 18px;display:grid;gap:8px}
.pp-btn{display:block;text-align:center;padding:13px;border-radius:12px;font-weight:800;text-decoration:none;font-size:15px}
.pay{background:#E12228;color:#fff}.fail{color:#52525B;border:1px solid #E7E3DC;font-size:13.5px;font-weight:700}
.pp-secure{text-align:center;font-size:11.5px;color:#71717A}
</style>
<div class="pp">
  <div class="pp-note"><b>Preview only.</b> ${monthly ? "On the live site the gateway's secure page opens here so the donor can approve the repeat payment by " + (mode === '7' ? 'UPI' : 'Net Banking') + "." : "On the live site this is Worldline's secure payment window. It opens over the form with every payment method Worldline offers."} Choose a result below to see what the donor sees next.</div>
  <div class="pp-head"><img src="/assets/revamp/images/logo.png" alt=""><span><b>Magic Bus India Foundation</b><small>${monthly ? 'Repeat donation, every ' + per : 'Donation'}</small></span><span class="pp-amt">${esc(inr(amt))}${monthly ? '<small style="display:block;font-size:12px;color:#71717A;text-align:right">per ' + per + '</small>' : ''}</span></div>
  <div class="pp-who">${esc(name)} &middot; ${esc(f.get('Mobile'))} &middot; ${esc(f.get('EmailAddress'))}</div>
  <div class="pp-body">${monthly ? `<h3>Set up repeat payment</h3>
    ${mode === '7'
      ? opt('fas fa-mobile-screen-button', 'UPI', 'Approve the repeat payment in your UPI app', true)
      : opt('fas fa-building-columns', 'Net Banking', 'Approve the repeat payment with your bank', true)}` : `<h3>Pay with</h3>
    ${opt('fas fa-mobile-screen-button', 'UPI', 'Google Pay, PhonePe, Paytm, BHIM or any UPI app', true)}
    ${opt('far fa-credit-card', 'Debit or credit card', 'Visa, Mastercard, RuPay', false)}
    ${opt('fas fa-building-columns', 'Net banking', 'All major Indian banks', false)}
    ${opt('fas fa-wallet', 'Wallets', 'Paytm and other wallets', false)}`}
  </div>
  <div class="pp-foot">
    <a class="pp-btn pay" href="/page/donationthankyou.htm?${q('ok')}">${monthly ? 'Set up ' + esc(inr(amt)) + ' per ' + per : 'Pay ' + esc(inr(amt))} (preview: succeeds)</a>
    <a class="pp-btn fail" href="/page/donationfailed.htm?${q('fail')}">Preview: payment fails</a>
    <div class="pp-secure"><i class="fas fa-lock"></i> Secured by Worldline</div>
  </div>
</div>
<script>document.querySelectorAll('.pp-opt').forEach(function(l){l.onclick=function(){document.querySelectorAll('.pp-opt').forEach(function(x){x.classList.toggle('on',x===l)})}})</script>`;
}

http.createServer((req, res) => {
  let p, q;
  try { const u = new URL(req.url, 'http://x'); p = decodeURIComponent(u.pathname); q = u.searchParams; } catch { return send(res, 400, 'Bad URL'); }
  if (req.method === 'POST' && p === '/') {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 1e6) req.destroy(); });
    req.on('end', () => send(res, 200, paymentPreview(new URLSearchParams(body))));
    return;
  }
  // a donation finished in the preview: show its real amount as a completed donation
  const amt = Number(q.get('amt'));
  sample.donation.Amount = amt > 0 ? amt : 2500;
  sample.donation.GiveType = amt > 0 && !q.get('monthly') ? 0 : 1;
  try {
    if (p === '/') return send(res, 200, render(TPL, 'index.htm'));
    if (p === '/__pages') return send(res, 200, pageIndex());
    let m;
    if ((m = p.match(/^\/page\/([^/]+\.htm)$/))) {
      const master = /thankyou|failed/i.test(m[1]) ? 'msg_master.htm' : 'master.htm';
      return send(res, 200, render(TPL, m[1], master));
    }
    if ((m = p.match(/^\/campaign\/([^/]+)\/?$/))) {
      const dir = path.join(TPL, 'campaign_pages', m[1]);
      if (!dir.startsWith(TPL) || !fs.existsSync(path.join(dir, 'index.htm'))) return send(res, 404, 'No such campaign');
      return send(res, 200, render(dir, 'index.htm'));
    }
    const file = path.normalize(path.join(ASSETS, p));
    if (file.startsWith(ASSETS) && fs.existsSync(file) && fs.statSync(file).isFile()) {
      return send(res, 200, fs.readFileSync(file), MIME[path.extname(file).toLowerCase()] || 'application/octet-stream');
    }
    send(res, 404, 'Not found: ' + p, 'text/plain');
  } catch (e) {
    send(res, 500, String(e.stack), 'text/plain');
  }
}).listen(PORT, () => console.log(`Preview: http://localhost:${PORT}/  (page list: /__pages)`));
