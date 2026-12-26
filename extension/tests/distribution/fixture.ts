// Synthetic page served by route.fulfill, including the illustration and all assets.
export const fixture = `<!doctype html><html lang="en"><meta charset="utf-8">
<style>
 *{box-sizing:border-box}
 body{margin:0;background:#fbf4df;color:#113e38;font:20px/1.5 system-ui}
 header{margin:68px 7%}
 small{font-weight:700;letter-spacing:3px;font-size:15px}
 h1{font:normal 76px/1.02 Georgia;letter-spacing:-3px;margin:16px 0 24px}
 svg{position:fixed;bottom:0;width:100%;height:auto;z-index:-1}
 img{position:absolute;top:58px;right:7%;border-radius:12px;box-shadow:0 15px 36px #15383140}
 section{position:fixed;left:5%;width:90%;bottom:52px;padding:40px;background:white;
 border-radius:20px;display:flex;justify-content:space-between;align-items:center;gap:16px}
 strong{font:bold 32px Georgia;display:block;margin-bottom:8px}
 #onetrust-button-group{display:flex;gap:16px;align-items:center;padding:8px}
 button{font:bold 18px system-ui;background:white;color:#164c8d;border:2px solid #164c8d;
 border-radius:8px;padding:15px 24px;min-width:190px}
 #onetrust-accept-btn-handler{background:#164c8d;color:white}
 @media(max-width:1100px){section{flex-direction:column;bottom:16px;padding:20px}header{display:none}}
</style>
<header><small>LIGHT PATTERNS &nbsp; / &nbsp; SAMPLE BANNER</small>
<h1>Equal weight.<br>Your choice.</h1>
Open the extension on a reviewed page.<br>Both options keep their original actions.</header>
<svg viewBox="0 0 1280 540" aria-hidden="true">
<circle cx="655" cy="138" r="108" fill="#ffba63"/>
<path d="M0 140Q190 84 390 173T781 143T1280 89V540H0" fill="#e69a67"/>
<path d="M0 250Q205 122 480 204T854 188T1280 124V540H0" fill="#78aa95"/>
<path d="M0 180Q141 170 410 243T956 224T1280 156V540H0" fill="#338075"/>
<path d="M0 286Q485 200 660 280T1280 218V540H0" fill="#103f3b"/>
<path d="M480 80q15 0 20 10q3 -11 15 -15 M512 48q10 0 15 8q5 -9 13 -10" fill="none" stroke="#103f3b" stroke-width="3"/>
</svg>
<section><div><strong>Cookie preferences</strong>May we use optional analytics cookies?</div>
<div id="onetrust-button-group">
<button id="onetrust-reject-all-handler">Reject All</button>
<button id="onetrust-accept-btn-handler">Accept Cookies</button>
</div></section>
<script>
window.events = 0;
window.original = [...document.querySelectorAll('button')];
const record = () => window.events++;
original.forEach(b => b.onclick = record);
window.intact = () => original.every((b,i) => b === document.querySelectorAll('button')[i] && b.onclick === record);
</script>`;
