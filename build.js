/* ============================================================
   Build-Skript: verschlüsselt die komplette App (App + Wissensbasis
   + BPMN-Diagramm) mit AES-256-GCM zu docs/index.html (Lock-Screen).
   Aufruf:  node build.js "<CODE>"
   Der Code wird NICHT gespeichert – nur zum Verschlüsseln verwendet.
   ============================================================ */
const fs = require('fs'), crypto = require('crypto'), path = require('path');

const pw = process.argv[2];
if (!pw) { console.error('Bitte Code als Argument übergeben: node build.js "<CODE>"'); process.exit(1); }

const root = __dirname;
const docs = path.join(root, 'docs');
fs.mkdirSync(docs, { recursive: true });

/* 1) Plaintext-App self-contained machen (kb.js + diagram.bpmn inline) */
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const kb   = fs.readFileSync(path.join(root, 'kb.js'), 'utf8');
const bpmn = fs.readFileSync(path.join(root, 'diagram.bpmn'), 'utf8');

const fetchMarker = "const r=await fetch('diagram.bpmn');if(!r.ok)throw new Error('BPMN '+r.status);await viewer.importXML(await r.text());";
const kbMarker = '<script src="kb.js"></script>';
if (!html.includes(fetchMarker)) { console.error('FEHLER: Fetch-Marker nicht gefunden'); process.exit(1); }
if (!html.includes(kbMarker))    { console.error('FEHLER: kb.js-Marker nicht gefunden'); process.exit(1); }

html = html.replace(fetchMarker, "await viewer.importXML(window.__BPMN__);");
html = html.replace(kbMarker, `<script>window.__BPMN__=${JSON.stringify(bpmn)};</script>\n<script>\n${kb}\n</script>`);

/* 2) Verschlüsseln (PBKDF2-SHA256 → AES-256-GCM) */
const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12), ITER = 250000;
const key = crypto.pbkdf2Sync(pw, salt, ITER, 32, 'sha256');
const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([cipher.update(Buffer.from(html, 'utf8')), cipher.final()]);
const tag = cipher.getAuthTag();
const payload = Buffer.concat([ct, tag]);   // Web Crypto erwartet ciphertext||tag
const b64 = b => b.toString('base64');

/* 3) Lock-Screen-Loader schreiben */
const loader = `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="robots" content="noindex, nofollow" />
<title>Neurakey · Geschützter Bereich</title>
<link rel="icon" type="image/svg+xml" href="favicon.svg" />
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Mulish:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
  :root{--bg:#0E0F0F;--surface:#161717;--surface2:#1C1D1D;--ink:#F4F5F9;--ink-dim:#9AA0A6;--muted:#747980;--line:rgba(244,245,249,.14);--blue:#2273EE;--violet:#6E8BFF;--blue-bright:#3898EC;--red:#ff6b6b}
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{height:100%}
  body{background:var(--bg);color:var(--ink);font-family:Mulish,-apple-system,system-ui,sans-serif;-webkit-font-smoothing:antialiased;display:grid;place-items:center;min-height:100vh;min-height:100dvh;
    background-image:radial-gradient(900px 520px at 22% -8%,rgba(34,115,238,.18),transparent 60%),radial-gradient(820px 640px at 96% 112%,rgba(110,139,255,.16),transparent 60%),radial-gradient(circle at center,rgba(244,245,249,.05) 1px,transparent 1.5px);background-size:auto,auto,26px 26px}
  .card{width:min(92vw,400px);background:linear-gradient(180deg,rgba(28,29,29,.85),rgba(18,19,19,.85));border:1px solid var(--line);border-radius:20px;padding:34px 30px 30px;box-shadow:0 24px 70px rgba(0,0,0,.55);backdrop-filter:blur(10px);text-align:center}
  .logo{width:60px;height:60px;border-radius:16px;margin:0 auto 20px;background:linear-gradient(135deg,var(--blue),var(--violet));display:grid;place-items:center;box-shadow:0 8px 26px rgba(34,115,238,.45)}
  .logo svg{width:38px;height:38px}
  h1{font-size:20px;font-weight:800;letter-spacing:-.01em;margin-bottom:8px}
  p{font-size:13.5px;color:var(--ink-dim);line-height:1.55;margin-bottom:22px}
  .field{position:relative;margin-bottom:14px}
  input{width:100%;background:var(--surface2);border:1px solid var(--line);border-radius:12px;color:var(--ink);font-family:Mulish;font-size:16px;letter-spacing:.08em;text-align:center;padding:14px 16px;outline:none;transition:border-color .2s}
  input:focus{border-color:var(--blue)}
  input.err{border-color:var(--red);animation:shake .4s}
  @keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
  button{width:100%;background:var(--blue);border:none;border-radius:12px;color:#fff;font-family:Mulish;font-weight:700;font-size:15px;padding:14px;cursor:pointer;transition:background .2s;display:flex;align-items:center;justify-content:center;gap:9px}
  button:hover{background:var(--blue-bright)}
  button:disabled{opacity:.6;cursor:default}
  .err-msg{color:var(--red);font-size:12.5px;margin-top:13px;min-height:16px;font-weight:600}
  .foot{margin-top:22px;font-size:11px;color:var(--muted)}
  .spin{width:16px;height:16px;border:2px solid rgba(255,255,255,.4);border-top-color:#fff;border-radius:50%;animation:sp .7s linear infinite;display:none}
  button.loading .spin{display:block}
  button.loading .lbl{display:none}
  @keyframes sp{to{transform:rotate(360deg)}}
</style>
</head>
<body>
  <div class="card">
    <div class="logo"><svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg"><path fill="#fff" d="M430.4042553191,173.6387023049v55.5520416954c0,15.2160416606-12.4117925642,27.6278342248-27.6544147849,27.6278342248h-55.5520416954c-15.3795121055,0-27.8989559384,12.5194438329-27.8989559384,27.9255364986v44.4214321305c0,13.7182270959-11.159848181,24.8501656887-24.8501656886,24.8501656887h-47.2243521988c-13.7182270959,0-24.8780752768-11.1319385928-24.8780752768-24.8501656887v-44.4214321305c0-15.4060926657-12.5207728609-27.9255364986-27.8989559384-27.9255364986h-27.7899756418c-15.3781830775,0-27.8989559384,12.5194438329-27.8989559384,27.9255364986v27.7633950815c0,7.5661564481-6.178651208,13.744807656-13.744807656,13.744807656h-41.6730022106c-7.5927370082,0-13.744807656-6.178651208-13.744807656-13.744807656v-41.6716731825c0-7.566156448,6.1520706478-13.746136684,13.744807656-13.746136684h27.7633950816c15.4060926656,0,27.9268655265-12.5194438329,27.9268655265-27.8989559384v-36.1176651382c0-10.642856286,8.6546303864-19.2988157003,19.2974866723-19.2988157003h44.4480126907c10.6415272579,0,19.2974866723,8.6559594144,19.2974866723,19.2988157003v36.1176651382c0,15.3795121055,12.5207728609,27.8989559384,27.9268655266,27.8989559384h41.6437635944c15.4060926657,0,27.9255364985-12.5194438329,27.9255364985-27.8989559384v-55.5520416954c0-15.2426222207,12.4117925643-27.6544147849,27.6278342248-27.6544147849h55.5520416954c15.2426222207,0,27.6544147849,12.4117925642,27.6544147849,27.6544147849Z"/></svg></div>
    <h1>Geschützter Bereich</h1>
    <p>Dieser Workflow ist vertraulich. Bitte gib den Zugangscode ein, um fortzufahren.</p>
    <form id="f">
      <div class="field"><input id="code" type="password" placeholder="Zugangscode" autocomplete="off" autofocus /></div>
      <button type="submit" id="btn"><span class="lbl">Entsperren</span><span class="spin"></span></button>
    </form>
    <div class="err-msg" id="err"></div>
    <div class="foot">© 2026 neurakey</div>
  </div>
<script>
  const SALT="${b64(salt)}",IV="${b64(iv)}",CT="${b64(payload)}",ITER=${ITER};
  function b64d(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
  const f=document.getElementById('f'),inp=document.getElementById('code'),btn=document.getElementById('btn'),err=document.getElementById('err');
  f.addEventListener('submit',async e=>{
    e.preventDefault(); const pw=inp.value; if(!pw)return;
    btn.classList.add('loading'); btn.disabled=true; err.textContent='';
    try{
      const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);
      const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64d(SALT),iterations:ITER,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
      const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64d(IV)},key,b64d(CT));
      const html=new TextDecoder().decode(pt);
      document.open();document.write(html);document.close();
    }catch(ex){
      btn.classList.remove('loading'); btn.disabled=false;
      inp.classList.add('err'); err.textContent='Falscher Code. Bitte erneut versuchen.';
      inp.value=''; inp.focus(); setTimeout(()=>inp.classList.remove('err'),500);
    }
  });
</script>
</body>
</html>`;

fs.writeFileSync(path.join(docs, 'index.html'), loader);

/* 4) nicht-sensible Assets nach docs kopieren */
['favicon.svg', 'logo-white.svg', 'robots.txt'].forEach(f => {
  try { fs.copyFileSync(path.join(root, f), path.join(docs, f)); } catch(e){}
});
fs.writeFileSync(path.join(docs, 'CNAME'), 'ai-workflows.neurakey.de');

console.log('✅ docs/index.html erstellt (' + Math.round(loader.length/1024) + ' KB, verschlüsselt)');
