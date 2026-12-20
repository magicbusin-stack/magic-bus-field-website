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
    .replace(/<\/head>/i, '<script>function gtag_report_conversion(){return false;}</script></head>');
}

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
<p>Templates rendered without the .NET backend or database. Forms don't submit.</p>
<h2>Main pages</h2><ul>${pages.map(p => li('/page/' + p, p)).join('')}</ul>
${campaigns.length ? '<h2>Campaign pages</h2><ul>' + campaigns.map(c => li('/campaign/' + encodeURIComponent(c), c)).join('') + '</ul>' : ''}`;
}

function send(res, code, body, type = 'text/html; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { return send(res, 400, 'Bad URL'); }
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
