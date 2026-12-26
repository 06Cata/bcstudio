export const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;600;800&family=Noto+Sans+TC:wght@400;700;900&display=swap');
:root{--cream:#F2EFE9;--paper:#FBF9F4;--ink:#111;--muted:#6B665E;--accent:#C8371F}
*{box-sizing:border-box}body{margin:0;background:var(--cream);color:var(--ink);font-family:'Archivo','Noto Sans TC',sans-serif;line-height:1.6}
a{color:inherit}.display{font-family:'Anton','Archivo','Noto Sans TC',sans-serif;letter-spacing:.01em;line-height:.95;text-transform:uppercase}
.wrap{max-width:1180px;margin:0 auto;padding:0 20px}
header{position:sticky;top:0;background:var(--cream);border-bottom:2px solid var(--ink);z-index:20}
header .wrap{display:flex;align-items:center;gap:18px;height:60px}
.logo{font-family:'Anton';font-size:26px;letter-spacing:.05em;text-decoration:none}
nav{display:flex;gap:16px;margin-left:auto;font-size:14px;font-weight:600}nav a{text-decoration:none}
.lang{border:2px solid var(--ink);padding:4px 10px;text-decoration:none;font-weight:800;font-size:13px;background:#fff}
.hero{padding:64px 0 40px}.hero h1{font-size:clamp(52px,9vw,118px);margin:10px 0}.hero p{max-width:640px;font-size:18px}
.kicker{font-weight:800;letter-spacing:.2em;font-size:12px}.btn{display:inline-block;background:var(--ink);color:#fff;padding:12px 20px;text-decoration:none;font-weight:800;margin:6px 8px 0 0}.btn.ghost{background:transparent;color:var(--ink);border:2px solid var(--ink)}
section{padding:44px 0}.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.grid2{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.card{background:var(--paper);border:2px solid var(--ink);padding:22px}.card h3{font-size:26px;margin:0 0 8px}.num{font-family:'Anton';font-size:56px}
.black{background:var(--ink);color:var(--cream)}.black .display{color:var(--cream)}.black .card{background:#1c1c1c;border-color:var(--cream);color:var(--cream)}
h2.display{font-size:clamp(38px,6vw,72px);margin:0 0 18px}
.small{font-size:13px;color:var(--muted);line-height:1.7}.black .small{color:#b9b3a8}
details{border-top:1px solid #ccc;padding:14px 0}summary{cursor:pointer;font-weight:800}
.price{font-family:'Anton';font-size:40px}.thumb{height:180px;background:linear-gradient(135deg,#d8d2c4,#8f887a);display:flex;align-items:flex-end;padding:14px;font-family:'Anton';font-size:28px;color:#fff}
footer{border-top:2px solid var(--ink);padding:36px 0 48px}
input,textarea,select{width:100%;padding:10px;border:2px solid var(--ink);background:#fff;font:inherit;margin:4px 0 12px}
label{font-weight:800;font-size:13px}button{cursor:pointer;background:var(--ink);color:#fff;border:0;padding:12px 18px;font-weight:800}
table{width:100%;border-collapse:collapse;background:#fff}td,th{border:1px solid #ccc;padding:8px;text-align:left;font-size:14px}
.seo-panel{position:fixed;top:0;right:0;width:min(420px,92vw);height:100%;background:#fff;border-left:3px solid var(--ink);padding:20px;overflow:auto;z-index:50;box-shadow:-8px 0 24px rgba(0,0,0,.2)}
.seo-panel[hidden]{display:none}.score{font-family:'Anton';font-size:64px}.pass{color:#1a7a2e}.fail{color:var(--accent)}
@media(max-width:760px){.grid3,.grid2{grid-template-columns:1fr}nav{display:none}}
/* v2: editorial variation (de-AI) — sections do not all look the same */
.hero .sub{font-size:22px;font-weight:600;max-width:720px}
.rule-dash{border-top:2px dashed var(--ink)}
.rule-dot{border-top:3px dotted var(--accent)}
.rule-thick{border-top:6px solid var(--ink)}
.stagger1{transform:translateY(10px)}.stagger2{transform:translateY(-6px)}
@media(max-width:760px){.stagger1,.stagger2{transform:none}}
.langswitch{display:flex;gap:4px;margin-left:8px}.langswitch a{border:2px solid var(--ink);padding:3px 8px;text-decoration:none;font-weight:800;font-size:12px;background:#fff}.langswitch a.on{background:var(--ink);color:#fff}
/* v2.5: visible 後台 / Admin button in the header (all languages, desktop
   and mobile). Sits outside <nav> because nav is hidden on mobile. Biga
   editorial: solid ink block, no generic blue button. */
.adminbtn{display:inline-block;background:var(--ink);color:#fff;padding:5px 12px;text-decoration:none;font-weight:800;font-size:13px;letter-spacing:.05em;border:2px solid var(--ink);white-space:nowrap}
@media(max-width:760px){.adminbtn{padding:4px 8px;font-size:12px}header .wrap{gap:10px}.langswitch a{padding:3px 5px}.logo{font-size:22px}}
.drop{position:relative;display:inline-block}.dropmenu{display:none;position:absolute;top:100%;left:0;background:#fff;border:2px solid var(--ink);min-width:180px;z-index:30}.dropmenu a{display:block;padding:8px 12px}.drop:hover .dropmenu,.drop:focus-within .dropmenu{display:block}
fieldset{border:2px solid var(--ink);margin:4px 0 12px;padding:12px}legend{font-weight:800;font-size:13px}
.check{display:block;font-weight:400;font-size:14px;margin:2px 0}
.black fieldset{border-color:var(--cream)}.black input,.black textarea,.black select{background:#fff;color:var(--ink)}
`;
