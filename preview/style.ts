export default `
:root{--bg:#fff;--fg:#17171b;--soft:#66666f;--line:#17171b1c;--fill:#17171b0d;color-scheme:light}
:root[data-mode=dark]{--bg:#0d0e12;--fg:#ececf1;--soft:#9c9ca8;--line:#ffffff24;--fill:#ffffff14;color-scheme:dark}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 "Avenir Next",Avenir,"Segoe UI",system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow-x:clip}
h1,h2,h3,p,figure,pre{margin:0}h1,h2{font-weight:700;letter-spacing:-.025em;line-height:1.08;text-wrap:balance}h1{font-size:clamp(2rem,4vw,3rem)}h2{font-size:clamp(1.6rem,3vw,2.4rem)}h3{font-size:.95rem;font-weight:600}
button,input{font:inherit;color:inherit}button{cursor:pointer;border:0;background:none}:focus-visible{outline:3px solid var(--accent,#5a45c9);outline-offset:2px}
header{display:flex;align-items:baseline;gap:1.25rem;padding:1.5rem clamp(1rem,3vw,2.5rem)}header p{color:var(--soft)}.mode{margin-left:auto;padding:.4rem .9rem;border-radius:99px;background:var(--fill)}
#app{overflow-x:clip}.seat{width:100%;aspect-ratio:1;position:relative}
.lineup{display:flex;padding:0 clamp(0rem,3vw,2.5rem);gap:.5rem}
.ground{flex:1;min-width:0;background:var(--l);padding:clamp(1.5rem,5vw,5rem) clamp(.5rem,1.6vw,1.75rem) 1.25rem;border-radius:1.5rem;text-align:left;transition:flex .5s cubic-bezier(.2,.8,.2,1)}[data-mode=dark] .ground{background:var(--d)}
.ground:hover{flex:1.25}.ground .seat{max-width:20rem;margin:auto}.who{display:block;margin-top:1.75rem;line-height:1.25}.who strong{display:block;font-size:1.35rem;letter-spacing:-.02em}.who span{color:var(--soft)}
.stage{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);margin:5rem clamp(0rem,3vw,2.5rem) 0;border-radius:1.5rem;background:var(--l);scroll-margin-top:1rem;transition:background .5s}[data-mode=dark] .stage{background:var(--d)}
.view{display:flex;flex-direction:column;min-height:38rem;position:sticky;top:0;align-self:start}.stage>*{min-width:0}.actor{flex:1;min-width:0;display:grid;place-items:center;padding:3rem 1rem}.actor .seat{aspect-ratio:auto}
.stills{display:flex;align-items:end;gap:1.5rem;padding:0 2rem 1.75rem}.stills figure{display:grid;justify-items:center;gap:.35rem}figcaption{font-size:.85rem;color:var(--soft)}
.panel{padding:2rem clamp(1rem,2.5vw,2rem);display:grid;gap:1.4rem;align-content:start}.field{display:grid;gap:.5rem;min-width:0}.row{display:flex;gap:.5rem;align-items:center;flex-wrap:wrap}.between{justify-content:space-between}
.choices{display:flex;flex-wrap:wrap;gap:.35rem}.choices button,.row>button{padding:.4rem .85rem;border-radius:99px;background:var(--fill);font-size:.95rem;transition:background .15s}.choices button:hover,.row>button:hover{background:var(--line)}.choices button[aria-pressed=true]{background:var(--accent,#333);color:#fff}
input[type=text]{flex:1;min-width:9rem;padding:.6rem .9rem;border-radius:.8rem;border:1px solid var(--line);background:var(--bg)}input[type=range]{width:100%;accent-color:var(--accent)}
.facts{color:var(--soft);font-size:.95rem;min-height:1.5em}pre{background:#15161c;color:#e9e9f2;padding:1rem 1.1rem;border-radius:.9rem;overflow:auto;font:.86rem/1.6 ui-monospace,"SF Mono",Menlo,monospace}
.part{padding:6rem clamp(1rem,3vw,2.5rem) 0}.part:last-child{padding-bottom:5rem}.lead{color:var(--soft);max-width:38rem;margin:.6rem 0 0}
.matrix{display:grid;gap:.5rem;margin-top:2rem}.strip{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:clamp(.5rem,2vw,2rem);background:var(--l);border-radius:1.25rem;padding:clamp(1.2rem,2.6vw,2.4rem) clamp(.8rem,2vw,2rem) 1rem}[data-mode=dark] .strip{background:var(--d)}.strip figcaption{text-align:center;margin-top:.9rem}
.families{display:grid;gap:3rem;margin-top:2.25rem}.family h3{font-size:1.35rem;margin-bottom:1rem}.crowd{display:grid;grid-template-columns:repeat(auto-fill,minmax(6.6rem,1fr));gap:1.6rem 1.4rem}.crowd figcaption{text-align:center;margin-top:.4rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.crowd b{color:var(--fg)}
.themes{display:grid;grid-template-columns:repeat(auto-fit,minmax(14.5rem,1fr));gap:.75rem;margin:2.25rem 0 1rem}
.theme{background:var(--bg);color:var(--fg);font-family:var(--font);border-radius:var(--r);padding:1.25rem;display:flex;flex-direction:column;gap:1rem;min-height:27rem;box-shadow:inset 0 0 0 1px #8883}.tag{color:var(--soft);font-size:.9rem}
.mine{align-self:end;max-width:85%;padding:.6rem .95rem;border-radius:var(--r);background:var(--brand);color:var(--on)}.agent{margin-top:auto}.agent .seat{width:min(62%,11rem);margin:2rem 0 1.1rem .4rem}
.say{background:var(--card);border-radius:var(--r);box-shadow:var(--shadow);padding:.85rem 1rem;min-height:8.4rem}.say b{font-size:.95rem}.line{min-height:3em}.ask{display:flex;gap:.5rem;margin-top:.6rem}.ask[hidden]{display:none}.ask button{padding:.42rem 1rem;border-radius:min(var(--r),99px)}.yes{background:var(--brand);color:var(--on)}.no{box-shadow:inset 0 0 0 1px currentColor}
.hundred{display:grid;grid-template-columns:repeat(auto-fill,minmax(3.6rem,1fr));gap:1.3rem 1.1rem;margin:2.25rem 0 1.25rem}
@media(max-width:820px){.lineup{overflow-x:auto;scroll-snap-type:x mandatory;padding-inline:1rem}.ground{flex:0 0 62%;scroll-snap-align:center}.ground:hover{flex:0 0 62%}.stage{grid-template-columns:1fr;border-radius:0}.view{position:static;min-height:26rem}.strip{grid-template-columns:repeat(4,1fr)}header{flex-wrap:wrap}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
`;
