// Uso: node genera.js contenuti/<file>.json
// Crea il PDF del carosello (formato principale) e le stesse pagine in PNG per i social che non accettano PDF.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const src = process.argv[2];
if (!src) { console.error('Uso: node genera.js contenuti/<file>.json'); process.exit(1); }
const c = JSON.parse(fs.readFileSync(src, 'utf8'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const ricco = s => esc(s).replace(/\*\*([\s\S]+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
const file = f => 'data:' + (f.endsWith('png') ? 'image/png' : 'font/woff2') + ';base64,' + fs.readFileSync(path.join(__dirname, 'assets', f)).toString('base64');
const css = [400, 500, 600, 700, 800].map(w => `@font-face{font-family:Poppins;font-weight:${w};src:url(${file(`poppins-latin-${w}-normal.woff2`)})}`).join('') + `
@page{size:1080px 1350px;margin:0}*{box-sizing:border-box;margin:0}
body{font-family:Poppins;-webkit-print-color-adjust:exact}
.s{position:relative;width:1080px;height:1350px;overflow:hidden;page-break-after:always;padding:0 96px}
.s:last-child{page-break-after:auto}
.scura{background:radial-gradient(circle at 30% 20%,#12384a 0,#0f2f3c 40%,#0b232e 70%,#071820 100%);color:#fff}
.chiara{background:#f6f1e6;color:#2e3e55}
.logo{position:absolute;left:724px;top:1176px;width:250px}
.occhiello{position:absolute;top:110px;left:96px;height:46px;line-height:46px;border-left:10px solid #8e1f17;padding-left:22px;color:#ad9a64;font-weight:600;font-size:30px;letter-spacing:4px;text-transform:uppercase}
.barra{position:absolute;width:62px;border-radius:31px;background:linear-gradient(#7f1f1a,#a1412e);transform:rotate(28.3deg)}
.cop{position:absolute;top:250px;height:470px;left:96px;right:96px;display:flex;flex-direction:column;justify-content:flex-end}
.num{font-weight:800;font-size:262px;line-height:210px;color:#ad9a64;margin-bottom:40px}
.cop h1{font-weight:800;font-size:100px;line-height:104px;letter-spacing:-2px;text-transform:uppercase}
.pill{position:absolute;left:0;height:120px;line-height:120px;padding:0 100px 0 96px;border-radius:0 60px 60px 0;font-weight:800;white-space:nowrap}
.oro{background:#ad9a64;color:#fff}.bianca{background:#fff;color:#2e3e55}
.piede{position:absolute;left:96px;top:1200px;font-weight:600;font-size:24px;letter-spacing:2px}
.n{position:absolute;top:110px;left:96px;font-weight:800;font-size:314px;line-height:226px;color:#932921;letter-spacing:-6px}
.testo{position:absolute;top:400px;left:96px;right:96px}
.et{font-weight:700;font-size:30px;line-height:38px;letter-spacing:5px;color:#9a8020;text-transform:uppercase}
.testo h2{font-weight:800;font-size:76px;line-height:82px;letter-spacing:-1.5px;margin-top:24px}
.riga{width:140px;height:10px;border-radius:5px;background:#ad9a64;margin:54px 0 48px}
.testo p{font-size:39px;line-height:55px}.testo b{color:#8e1f17;font-weight:700}
.fin{position:absolute;top:212px;left:96px;right:96px}
.fin h2{font-weight:800;font-size:84px;line-height:88px;letter-spacing:-2px}.fin h2 b{color:#ad9a64;font-weight:800}
.fin p{font-size:38px;line-height:55px;margin-top:48px;color:#dce6e8}
.firma{position:absolute;left:96px;top:1180px;font-weight:500;font-size:25px;line-height:35px;color:#dce6e8}.firma span{color:#ad9a64}`;
const logo = f => `<img class="logo" src="${file(f)}">`;
const tot = c.slide.length + 2, k = c.copertina, z = c.chiusura;
const html = `<!DOCTYPE html><html lang="it"><meta charset="utf-8"><style>${css}</style>
<div class="s scura"><div class="barra" style="left:821px;top:520px;height:640px"></div><div class="occhiello">${esc(k.occhiello)}</div>
<div class="cop">${k.numero ? `<div class="num">${esc(k.numero)}</div>` : ''}<h1>${ricco(k.titolo)}</h1></div>
<div class="pill oro" style="top:760px;font-size:${k.corpoFasce || 54}px">${esc(k.fascia1).toUpperCase()}</div>
<div class="pill bianca" style="top:892px;font-size:${k.corpoFasce || 54}px">${esc(k.fascia2).toUpperCase()}</div>
<div class="piede" style="color:#ad9a64">SCORRI <svg width="26" height="16" viewBox="0 0 26 16" fill="none" stroke="#ad9a64" stroke-width="2"><path d="M0 8h24M18 2l6 6-6 6"/></svg></div>${logo('logo.png')}</div>
${c.slide.map((s, i) => `<div class="s chiara"><div class="n">${String(i + 1).padStart(2, '0')}</div><div class="testo"><div class="et">${esc(c.etichetta)}</div><h2>${ricco(s.titolo)}</h2><div class="riga"></div><p>${ricco(s.testo)}</p></div>
<div class="piede" style="color:#8e1f17">${i + 2}/${tot}</div>${logo('logo.png')}</div>`).join('')}
<div class="s scura"><div class="barra" style="left:905px;top:-220px;height:660px"></div><div class="occhiello">In sintesi</div>
<div class="fin"><h2>${ricco(z.titolo)}</h2><p>${ricco(z.testo)}</p></div>
<div class="pill oro" style="top:740px;font-size:40px;font-weight:700;padding-right:300px">${esc(z.cta1)}</div>
<div class="pill bianca" style="top:886px;font-size:40px;font-weight:700;padding-right:215px">${esc(z.cta2)}</div>
<div class="firma">Massimo Alfarano · Studio Primi – Barletta<br><span>www.studioprimi.it</span></div>${logo('logo.png')}</div></html>`;
(async () => {
  const out = path.join(__dirname, 'output', c.id); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  // Blocca l'uscita se un testo non sta nella slide.
  const err = await p.evaluate(() => [...document.querySelectorAll('.s')].flatMap((s, i) => {
    const o = s.getBoundingClientRect(), e = [], r = q => { const x = s.querySelector(q); return x && x.getBoundingClientRect(); };
    const t = r('.testo'); if (t && t.bottom - o.top > 1130) e.push('testo troppo lungo');
    const f = r('.fin'); if (f && f.bottom - o.top > 710) e.push('chiusura troppo lunga');
    const h = s.querySelector('.cop'); if (h && h.firstElementChild.getBoundingClientRect().top - o.top < 180) e.push('titolo copertina troppo lungo');
    for (const x of s.querySelectorAll('.pill')) if (x.getBoundingClientRect().right > 1010) e.push('fascia troppo lunga');
    const fh = s.querySelector('.fin h2'); if (fh) { const g = document.createRange(); g.selectNodeContents(fh); if (g.getBoundingClientRect().right > 830) e.push('titolo di chiusura sopra la barra rossa'); }
    for (const x of s.querySelectorAll('h1,h2,p')) if (x.scrollWidth > x.clientWidth) e.push('parola troppo larga');
    return e.map(m => `slide ${i + 1}: ${m}`); }));
  if (err.length) { console.error(err.join('\n')); await b.close(); process.exit(1); }
  const el = await p.$$('.s');
  for (let i = 0; i < el.length; i++) await el[i].screenshot({ path: path.join(out, `slide_${String(i + 1).padStart(2, '0')}.png`) });
  await p.pdf({ path: path.join(out, `${c.id}.pdf`), width: '1080px', height: '1350px', printBackground: true });
  const d = c.didascalie;
  fs.writeFileSync(path.join(out, 'testi.md'), `# ${c.id}\n\nStato: ${c.stato || 'BOZZA DA APPROVARE'}\n\n` + Object.entries(d).map(([s, t]) => `## ${s}\n\n${t}\n`).join('\n') + (c.note ? `\n## Da verificare\n\n${c.note.map(n => '- ' + n).join('\n')}\n` : ''));
  await b.close(); console.log(`${el.length} slide in ${out}`);
})();
