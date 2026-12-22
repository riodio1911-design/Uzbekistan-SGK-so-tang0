/* KHUNG · Lớp II: CSS lớp học số + trình chiếu (chủ đề, chuyển cảnh, hiệu ứng chữ, bố cục, phông, hiệu ứng nền, ảnh nền,
   20 kiểu slide, bảng vẽ, ghi chú, QR, đồng hồ, lớp trực tiếp). Viết lại từ CSS của bản mẫu cho khung dùng chung; chèn một lần vào <head>. */
(() => {
'use strict';
const css = `#main .cls{max-width:1480px;margin:0 auto;display:flex;flex-direction:column}
.clbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 16px;border-bottom:1px solid var(--line);background:var(--paper)}
.clbar select{width:auto;max-width:300px;padding:7px 10px;font-size:14px}
.clbar .sp,.wrow .sp,.ps-bar .sp{flex:1}
.cllogo{font:800 16px Montserrat;color:var(--acc)}
.clgrid{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:0;align-items:start}
.clplan{padding:12px 18px 60px;min-width:0}
.clside{border-left:1px solid var(--line);display:flex;flex-direction:column;background:var(--paper);position:sticky;top:0;max-height:calc(100vh - var(--top,52px));min-width:0}
.cltabs{display:flex;border-bottom:1px solid var(--line)}
.cltabs button{flex:1;border:0;background:none;padding:12px 6px;font:700 13px Montserrat;color:var(--mut);border-bottom:3px solid transparent}
.cltabs button[aria-selected=true]{color:var(--acc);border-color:var(--acc)}
#clpane{overflow:auto;padding:12px 14px 40px;flex:1}
.vtabs{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:10px}
.vtab{border:1px solid var(--line);background:var(--paper);border-radius:10px 10px 0 0;padding:8px 14px;font:700 13px Montserrat;color:var(--mut)}
.vtab[aria-pressed=true]{background:var(--acc);color:#fff;border-color:var(--acc)}
.vhead{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.vname{max-width:340px;font:700 18px Montserrat}
.vhead b.over{color:var(--rk)}
.stage{border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:12px 0;background:var(--paper)}
.sthead{display:flex;gap:10px;align-items:center;margin-bottom:6px}
.sthead b{font:700 15px Montserrat;flex:1}
.stn{width:28px;height:28px;border-radius:50%;background:var(--acc);color:#fff;display:grid;place-items:center;font:800 13px Montserrat}
.mins{width:64px;display:inline-block;padding:4px 6px}
.picks{display:flex;flex-direction:column;gap:4px;margin:6px 0;max-height:240px;overflow:auto}
.picks label{display:flex;gap:8px;align-items:flex-start;font-size:13.5px;padding:4px 6px;border-radius:8px;cursor:pointer}
.picks label:hover{background:var(--accbg)}
.picks input{margin-top:3px}
.stnote{min-height:44px;font-size:13.5px;margin-top:6px}
.sqs{background:var(--accbg);border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13.5px}
.sqi{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:4px 0;border-top:1px solid var(--line)}
.subrow{border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin:0 0 8px}
.subrow summary{cursor:pointer}
.clrow{display:grid;grid-template-columns:1.2fr .8fr .5fr 2fr auto;gap:6px;margin:0 0 6px}
.clrow select{padding:6px}
.lkgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
.lksw{display:flex;gap:8px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:6px;background:var(--paper);font-size:13px;color:var(--ink);text-align:left}
.lksw i{width:44px;height:28px;border-radius:6px;background:var(--ps-bg);box-shadow:inset 0 -8px 0 var(--ps-ac);border:1px solid #0002}
.lksw[aria-pressed=true]{border-color:var(--acc);box-shadow:0 0 0 2px var(--acc)}
@media(max-width:900px){.clgrid{grid-template-columns:1fr;overflow:auto}.clplan{overflow:visible}.clside{border-left:0;border-top:1px solid var(--line)}.clrow{grid-template-columns:1fr 1fr}}
/* ▶ presentation */
.pres{position:fixed;inset:0;z-index:60;background:var(--ps-bg);color:var(--ps-ink);font-family:var(--ps-font,Arimo);overflow:hidden;outline:none}
.pres.blk .ps-stage{opacity:0}
.pres-th-samarkand{--ps-bg:#0f2a4d;--ps-ink:#f4ead2;--ps-ac:#d9a441;--ps-mut:#b8c4d6;--ps-h:Lora;--ps-card:#16365f}
.pres-th-paper{--ps-bg:#fbfaf6;--ps-ink:#1d1d1b;--ps-ac:#168b9c;--ps-mut:#5d6466;--ps-h:Lora;--ps-card:#fff}
.pres-th-chalk{--ps-bg:#24392f;--ps-ink:#f1f3ea;--ps-ac:#f5d76e;--ps-mut:#c9d3c4;--ps-h:Caveat;--ps-font:Caveat;--ps-card:#2c463a}
.pres-th-turq{--ps-bg:#0d7d8c;--ps-ink:#ffffff;--ps-ac:#ffd166;--ps-mut:#d4f1f4;--ps-h:Montserrat;--ps-card:#0f8fa0}
.pres-th-silk{--ps-bg:#f6ece4;--ps-ink:#3a2420;--ps-ac:#b4435a;--ps-mut:#7a5d55;--ps-h:Lora;--ps-card:#fff8f3}
.pres-th-night{--ps-bg:#0b1020;--ps-ink:#e8ecf6;--ps-ac:#8ab4ff;--ps-mut:#9aa6c0;--ps-h:Montserrat;--ps-card:#141b33}
.pres-th-modern{--ps-bg:#ffffff;--ps-ink:#111;--ps-ac:#e4572e;--ps-mut:#555;--ps-h:Montserrat;--ps-card:#f4f4f4}
.pres-th-contrast{--ps-bg:#000;--ps-ink:#fff;--ps-ac:#ffe600;--ps-mut:#fff;--ps-h:Montserrat;--ps-card:#111}
.pres-th-samarkand .ps-slide{background:radial-gradient(circle at 50% -20%,#1d4a80 0,transparent 60%),repeating-linear-gradient(45deg,#ffffff06 0 2px,transparent 2px 14px)}
.pres-th-samarkand .ps-slide::before,.pres-th-samarkand .ps-slide::after{content:"";position:absolute;left:0;right:0;height:14px;background:repeating-linear-gradient(90deg,var(--ps-ac) 0 18px,#1d4a80 18px 22px,#2f7fc1 22px 40px,#1d4a80 40px 44px)}
.pres-th-samarkand .ps-slide::before{top:0}.pres-th-samarkand .ps-slide::after{bottom:0}
.pres-th-night .ps-slide{background:radial-gradient(1px 1px at 20% 30%,#fff 50%,transparent),radial-gradient(1px 1px at 70% 20%,#fff 50%,transparent),radial-gradient(1.5px 1.5px at 85% 70%,#fff 50%,transparent),radial-gradient(1px 1px at 35% 80%,#fff 50%,transparent),radial-gradient(circle at 50% 120%,#1b2a5a,transparent 70%)}
.pres-th-modern .ps-slide{background:linear-gradient(90deg,var(--ps-ac) 0 14px,transparent 14px)}
.pres-th-silk .ps-slide{background:radial-gradient(circle at 100% 0,#efd3c7 0,transparent 45%),radial-gradient(circle at 0 100%,#ecd9cf 0,transparent 40%)}
.pres-th-chalk .ps-slide{background:radial-gradient(ellipse at 50% 50%,#2c463a,#1c2e25);box-shadow:inset 0 0 0 14px #6b4a2b}
.pres-th-paper .ps-slide{background:linear-gradient(#fbfaf6,#f3efe4)}
.ps-stage{position:absolute;inset:0 0 52px;transition:opacity .3s;perspective:1400px}
.ps-slide{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:6vh 9vw;gap:2vh;overflow:hidden}
/* a slide taller than the screen scrolls inside its frame instead of being cut at the top and bottom edges */
.ps-slide{overflow-x:hidden;overflow-y:auto;justify-content:safe center;overscroll-behavior:contain;scrollbar-width:thin}
/* ⭐ authored model lessons */
.ls-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:1.4vw;width:min(1150px,94%);text-align:left}
.ls-grid.n2{grid-template-columns:repeat(2,1fr)}.ls-grid.n3{grid-template-columns:repeat(3,1fr)}.ls-grid.n4{grid-template-columns:repeat(4,1fr)}.ls-grid.n5{grid-template-columns:repeat(5,1fr)}
@media(max-width:900px){.ls-grid.n4,.ls-grid.n5{grid-template-columns:repeat(2,1fr)}}@media(max-width:700px){.ls-grid.n2,.ls-grid.n3{grid-template-columns:1fr}}
.ls-card{position:relative;background:var(--ps-card);border:1px solid color-mix(in srgb,var(--ps-ac) 30%,transparent);border-radius:14px;padding:12px 16px}
.ls-card b{display:block;color:var(--ps-ac);font:700 clamp(15px,1.45vw,21px)/1.3 Montserrat;margin-bottom:6px}
.ls-card p,.ls-card li{margin:0;font-size:clamp(14px,1.3vw,19px);line-height:1.45}.ls-card ol{margin:6px 0 0;padding-left:1.2em}
.ls-card small{display:block;margin-top:6px;color:var(--ps-mut);font-size:12px}
.ls-ic{float:right;font:800 clamp(18px,2vw,28px) Montserrat;color:var(--ps-ac);opacity:.8;margin-left:8px}
.ls-cimg{width:100%;max-height:22vh;object-fit:cover;border-radius:10px;margin-bottom:8px}
.ls-q{max-width:min(1000px,92%)}.ls-orig{margin:0;font-family:Lora,serif;font-style:italic;font-size:clamp(19px,2.15vw,32px);line-height:1.45;white-space:pre-line}
.ls-orig.sm{font-size:clamp(15px,1.5vw,22px);margin:4px 0}
.ls-tr{margin:1.2vh auto 0;color:var(--ps-mut);font-size:clamp(14px,1.45vw,21px);line-height:1.45;white-space:pre-line;max-width:62ch}.ls-tr.sm{font-size:clamp(13px,1.2vw,17px);margin:4px 0 0}
.ls-ask{font-size:clamp(15px,1.5vw,22px)}
.ls-two{display:grid;grid-template-columns:1fr 1fr;gap:1.6vw;width:min(1150px,94%);text-align:left}
@media(max-width:700px){.ls-two{grid-template-columns:1fr}}
.ls-tbl td,.ls-tbl th{text-align:left;vertical-align:top}
.ls-tbl td:first-child{width:22%}.ls-tbl td:not(:first-child),.ls-tbl th:not(:first-child){width:auto}.ls-tbl td.ls-o{font-family:Lora,serif;font-style:italic;white-space:pre-line}
.ls-gal{display:flex;gap:1.2vw;justify-content:center;width:min(1150px,94%)}
.ls-gal figure,.ls-one figure{margin:0;flex:1;min-width:0}.ls-gal img{width:100%;height:min(34vh,30vw);object-fit:cover;border-radius:10px;box-shadow:0 8px 24px #0004}
.ls-one img{max-width:min(900px,80vw);max-height:52vh;border-radius:12px;box-shadow:0 8px 24px #0004}
.ls-gal figcaption,.ls-one figcaption,.ls-vid figcaption{font-size:clamp(12px,1.05vw,15px);color:var(--ps-mut);margin-top:6px;line-height:1.35}
.ls-gal figcaption small,.ls-one figcaption small,.ls-vid figcaption small{display:block;opacity:.85;font-size:11px;margin-top:2px}
.ls-vid{margin:0}.ls-vid video{max-width:min(960px,82vw);max-height:56vh;border-radius:12px;background:#000}
.ls-flow li small{white-space:normal}
.ps-slide h1,.ps-slide h2{font-family:var(--ps-h);margin:0;color:var(--ps-ink)}
.ps-big{font-size:clamp(34px,6vw,84px);line-height:1.1;font-weight:700}
.ps-slide h2{font-size:clamp(26px,3.6vw,52px)}
.ps-kicker{font:700 clamp(13px,1.3vw,18px) Montserrat;letter-spacing:.12em;text-transform:uppercase;color:var(--ps-ac)}
.pres-th-chalk .ps-kicker{font-family:Caveat;font-size:clamp(20px,2vw,30px);text-transform:none;letter-spacing:0}
.ps-sub{font-size:clamp(17px,1.8vw,26px);color:var(--ps-mut);margin:0;max-width:60ch}
.ps-q{font-size:clamp(24px,3vw,46px);line-height:1.3;margin:0;max-width:30ch;font-weight:600}
.ps-quote{font-family:Lora,serif;font-style:italic;font-size:clamp(24px,3vw,44px);line-height:1.35;margin:0;max-width:32ch}
.ps-quote.sm{font-size:clamp(18px,2vw,28px)}
.pres-th-chalk .ps-q,.pres-th-chalk .ps-quote,.pres-th-chalk .ps-text{font-family:Caveat;font-style:normal;font-size:clamp(28px,3.4vw,52px)}
.ps-text{white-space:pre-wrap;text-align:left;font-size:clamp(18px,2.1vw,32px);line-height:1.5;max-width:46ch;max-height:62vh;overflow:auto;font-family:Lora,serif}
.ps-text.sm{font-size:clamp(16px,1.6vw,24px)}
.ps-src{font-size:clamp(13px,1.2vw,17px);color:var(--ps-mut);margin:0}
.ps-role{font:600 clamp(13px,1.2vw,17px) Montserrat;color:var(--ps-ac);margin:0}
.ps-num{font:800 clamp(60px,10vw,150px)/1 Montserrat;color:var(--ps-ac);opacity:.9}
.ps-orn{width:min(320px,40vw);height:10px;background:repeating-linear-gradient(90deg,var(--ps-ac) 0 10px,transparent 10px 16px);border-radius:5px;opacity:.8}
.ps-list{text-align:left;font-size:clamp(18px,2.2vw,32px);line-height:1.5;max-width:40ch;margin:0;padding-left:1.2em}
.ps-list.big{list-style:none;padding:0}.ps-list.big b{display:inline-grid;place-items:center;width:1.6em;height:1.6em;border-radius:50%;background:var(--ps-ac);color:var(--ps-bg);margin-right:.5em}
.ps-img{max-height:40vh;max-width:70vw;border-radius:12px;box-shadow:0 10px 30px #0005}
.ps-btn{border:2px solid var(--ps-ac);background:transparent;color:var(--ps-ink);border-radius:999px;padding:12px 24px;font:700 clamp(15px,1.4vw,20px) Montserrat;cursor:pointer}
.ps-btn:hover{background:var(--ps-ac);color:var(--ps-bg)}.ps-btn.sm{padding:8px 16px;font-size:15px}
.ps-ai{max-width:60ch;width:100%}.ps-ai-text{font-size:clamp(18px,2vw,28px);line-height:1.5;text-align:left;white-space:pre-wrap}
.ps-mcq{text-align:left;margin:1vh 0;font-size:clamp(16px,1.6vw,22px)}.ps-mcq div{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
.ps-opt{border:1px solid var(--ps-mut);background:var(--ps-card);color:var(--ps-ink);border-radius:10px;padding:6px 12px;font-size:inherit;cursor:pointer}
.ps-opt.ok{background:#2e9b4a;color:#fff;border-color:#2e9b4a}.ps-opt.no{background:#d1453b;color:#fff}
.ps-cpopts{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:10px;width:min(900px,90%);text-align:left}
.ps-cpopts li{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) 44px;gap:12px;align-items:center;font-size:clamp(17px,2vw,28px)}
.ps-cpopts .cpb{height:clamp(14px,1.6vw,22px);border-radius:99px;background:color-mix(in srgb,var(--ps-ink) 14%,transparent);overflow:hidden}.ps-cpopts .cpb i{display:block;height:100%;width:0;background:var(--ps-ac);transition:width .5s}
.ps-cpopts .cpn{font:700 clamp(16px,1.8vw,26px) Montserrat;text-align:right}
.ps-join{margin-top:18px;display:flex;gap:14px;align-items:center;background:#fff;color:#111;border-radius:14px;padding:10px 14px;font-size:14px;text-align:left}.ps-join:empty{display:none}.ps-join b{display:block}.ps-join span,.ps-join small{display:block}.ps-join .jc,.ps-live .jc{font:800 22px Montserrat;letter-spacing:.18em;color:#b3261e}
.ps-join > small{color:#555}
.ps-br{display:flex;gap:4px;margin-left:8px}.ps-br button{border:1px solid #fff6;border-radius:8px;padding:4px 8px}.ps-br button.sug{border-color:#ffd166;box-shadow:0 0 0 1px #ffd166 inset}.ps-br button.on{background:#ffd166;color:#111}
.ps-live{position:absolute;right:12px;bottom:68px;z-index:7;background:#fff;color:#111;border-radius:16px;padding:14px;display:flex;gap:16px;box-shadow:0 10px 30px #0008;font:14px/1.4 Arimo;max-width:min(620px,94vw);flex-wrap:wrap}
.ps-live .kc{font-family:ui-monospace,monospace;letter-spacing:.04em;color:#b3261e}
.ps-live .lvc{display:flex;flex-direction:column;gap:6px;min-width:180px;flex:1}.ps-live .ok{color:#1f8a70;font-weight:700;margin:0}.ps-live .lvx{position:absolute;top:6px;right:8px;border:0;background:none;font-size:16px;cursor:pointer}
.ps-live .ps-btn{color:#111;border-color:#1f6f8b}.ps-live small{color:#666}.rtlog{margin:0 0 10px;border:1px solid var(--line);border-radius:10px;padding:6px 10px}.rtlog summary{cursor:pointer;font-weight:700}.rtl{display:flex;flex-wrap:wrap;gap:6px 14px;padding:6px 0;border-top:1px dashed var(--line);font-size:13px}.rtl span small{color:var(--mut)}
.ps-bar{position:absolute;left:0;right:0;bottom:0;height:52px;display:flex;align-items:center;gap:6px;padding:0 14px;background:#0006;color:#fff;font:600 14px Montserrat;opacity:.25;transition:opacity .2s}
.ps-bar:hover,.pres:not(:hover) .ps-bar:focus-within{opacity:1}
.ps-bar button{border:0;background:#fff2;color:#fff;border-radius:8px;min-width:36px;height:34px;font-size:16px;cursor:pointer}
.ps-timer{font:800 20px Montserrat;color:#fff;padding:0 8px}.ps-timer.neg{color:#ff7b6b}
.ps-prog{position:absolute;left:0;right:0;bottom:52px;height:4px;background:#0002}.ps-prog i{display:block;height:100%;background:var(--ps-ac);transition:width .4s}
/* transitions */
.pres[data-tr=fade] .ps-slide.in{animation:psFade .6s both}.pres[data-tr=fade] .ps-slide.out{animation:psFade .5s reverse both}
.pres[data-tr=slide] .ps-slide.in{animation:psSlideIn .6s cubic-bezier(.2,.8,.2,1) both}.pres[data-tr=slide] .ps-slide.out{animation:psSlideOut .6s cubic-bezier(.2,.8,.2,1) both}
.pres[data-tr=zoom] .ps-slide.in{animation:psZoomIn .6s both}.pres[data-tr=zoom] .ps-slide.out{animation:psZoomOut .5s both}
.pres[data-tr=flip] .ps-slide{backface-visibility:hidden}.pres[data-tr=flip] .ps-slide.in{animation:psFlipIn .7s both}.pres[data-tr=flip] .ps-slide.out{animation:psFlipOut .6s both}
.pres[data-tr=wipe] .ps-slide.in{animation:psWipe .7s cubic-bezier(.6,0,.2,1) both;z-index:2}.pres[data-tr=wipe] .ps-slide.out{animation:psFade .7s reverse both}
.pres[data-tr=none] .ps-slide.out{display:none}
@keyframes psFade{from{opacity:0}to{opacity:1}}
@keyframes psSlideIn{from{transform:translateX(calc(var(--dir,1)*100%))}to{transform:none}}
@keyframes psSlideOut{from{transform:none}to{transform:translateX(calc(var(--dir,1)*-100%))}}
@keyframes psZoomIn{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:none}}
@keyframes psZoomOut{from{opacity:1;transform:none}to{opacity:0;transform:scale(1.15)}}
@keyframes psFlipIn{from{transform:rotateY(calc(var(--dir,1)*90deg));opacity:0}to{transform:none;opacity:1}}
@keyframes psFlipOut{from{transform:none;opacity:1}to{transform:rotateY(calc(var(--dir,1)*-90deg));opacity:0}}
@keyframes psWipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
/* element animations */
.pres[data-an=rise] .ps-slide.in>*{animation:psRise .7s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(.25s + var(--d,0)*.18s)}
.pres[data-an=pop] .ps-slide.in>*{animation:psPop .55s cubic-bezier(.3,1.6,.5,1) both;animation-delay:calc(.25s + var(--d,0)*.15s)}
.pres[data-an=type] .ps-slide.in>*{animation:psFade .5s both;animation-delay:calc(.2s + var(--d,0)*.15s)}
.pres[data-an=type] .ps-slide.in .typed{animation:psWipe 1.8s steps(28) both;animation-delay:.5s}
@keyframes psRise{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}
@keyframes psPop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.pres .ps-slide,.pres .ps-slide>*{animation-duration:.01s!important}}
.ps-ink{position:absolute;left:0;top:0;pointer-events:none;z-index:3}
.pres.inking .ps-ink{pointer-events:auto;cursor:crosshair;touch-action:none}
.ps-wb{position:absolute;inset:0 0 52px;background:#fbfbf8;z-index:2;background-image:linear-gradient(#0000000d 1px,transparent 1px),linear-gradient(90deg,#0000000d 1px,transparent 1px);background-size:32px 32px}
.ps-inktools{position:absolute;left:50%;bottom:64px;transform:translateX(-50%);z-index:5;display:flex;gap:6px;align-items:center;background:#1d1d1fe6;border-radius:999px;padding:6px 10px;box-shadow:0 6px 20px #0006}
.ps-inktools button{border:0;background:#fff2;color:#fff;border-radius:999px;min-width:34px;height:34px;cursor:pointer;font:600 13px Montserrat;padding:0 10px}
.ps-inktools button[data-ink=c]{background:var(--c);min-width:28px;width:28px;height:28px;padding:0;border:2px solid #fff6}
.ps-inktools button.on{outline:3px solid #ffd166;outline-offset:1px}
.ps-inktools .sep{width:1px;height:22px;background:#fff4}
.ps-notes{position:absolute;right:12px;top:12px;bottom:68px;width:min(360px,38vw);z-index:6;background:#fffdf7;color:#222;border-radius:14px;padding:14px;box-shadow:0 10px 30px #0006;overflow:auto;font:14.5px/1.5 Arimo;display:flex;flex-direction:column;gap:6px}
.ps-notes b{font:700 14px Montserrat}.ps-notes small{color:#777;font-size:12px}.pn-st{font:700 13px Montserrat;color:#0f6572;background:#e6f4f6;border-radius:8px;padding:6px 8px}.pn-mut{color:#666;margin:0}.ps-notes p{margin:0;white-space:pre-wrap}
.ps-notes textarea{min-height:70px;background:#fff;color:#222;border-color:#ddd;font-size:14px}.pn-next{margin-top:auto;font-size:12.5px;color:#555;border-top:1px solid #eee;padding-top:6px}
.ps-qr{position:absolute;left:12px;bottom:68px;z-index:6;background:#fff;color:#111;border-radius:14px;padding:10px;display:flex;gap:10px;align-items:center;box-shadow:0 10px 30px #0006;cursor:zoom-in;max-width:420px}
.ps-qr b{display:block;font:700 14px Montserrat}.ps-qr span{display:block;font-size:13px}.ps-qr small{display:block;font-size:11px;color:#666;word-break:break-all}
.ps-qr.big{left:50%;top:50%;bottom:auto;transform:translate(-50%,-55%);flex-direction:column;text-align:center;cursor:zoom-out;padding:22px;max-width:480px}.ps-qr.big b{font-size:22px}.ps-qr.big span{font-size:17px}
.ps-qr .qrc img,.ps-qr .qrc canvas{display:block}
.ps-bar button span{font-size:13px}.ps-bar button.on{background:var(--ps-ac);color:var(--ps-bg)}
@media(max-width:800px){.ps-bar button span{display:none}}
.cls[hidden],.pres[hidden],.pres [hidden]{display:none!important}.sqs .warn{color:#b5541b}
.btn.ghost.sm{background:none;color:var(--acc)}
.cmode{display:flex;gap:6px;margin:10px 0}.cmode button{flex:1;padding:9px 10px;border-radius:10px;border:1.5px solid var(--line);background:var(--paper);color:inherit;font:inherit;font-weight:600;cursor:pointer}.cmode button[aria-pressed=true]{border-color:#0a5f6b;background:#0a5f6b;color:#fff}.cmode small{font-weight:400;opacity:.85}
.deckbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0}.deck{list-style:none;margin:8px 0;padding:0;display:flex;flex-direction:column;gap:6px}
.dk{display:flex;gap:8px;align-items:center;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:var(--paper);cursor:grab}.dk.cu{border-left:4px solid #e9c46a}.dk.off{opacity:.45}.dk.drag{opacity:.4}.dk.over{outline:2px dashed #0a5f6b}
.dkn{font-weight:700;min-width:22px;color:var(--mut)}.dkic{width:20px;text-align:center}.dk img{width:64px;height:40px;object-fit:cover;border-radius:4px}.dkt{flex:1;min-width:0;font-size:14px}.dka{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end}.dka .abtn{padding:3px 7px}
.ps-full{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}.pk-ext{padding:0!important}.ps-extra{margin-top:.6em;border-top:1px solid currentColor;padding-top:.5em;opacity:.95}
@media(max-width:700px){.dk{flex-wrap:wrap}.dka{width:100%}}
input.t.mins{width:68px;display:inline-block;padding:4px 6px}
.sthead label{display:flex;gap:4px;align-items:center;white-space:nowrap}
.wlist{display:flex;flex-direction:column;gap:6px;margin:0 0 8px}
.wli{display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:8px;padding:6px 8px;min-width:0}
.wli img{width:48px;height:36px;object-fit:cover;border-radius:4px}
.wlt{font-size:12px;white-space:nowrap}
.wlc{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}
.wadd{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.wadd input[type=file]{max-width:220px}
.wsug{display:flex;flex-direction:column;gap:8px;margin:6px 0}
.wsi{border:1px dashed var(--line);border-radius:8px;padding:8px;display:flex;flex-direction:column;gap:3px}
.wsl{font-size:13px;overflow-wrap:anywhere}
.wcls{display:flex;flex-direction:column;gap:4px;align-items:flex-start}
.ps-wimg{max-height:62vh;max-width:80vw}
.wadd select{width:auto;flex:0 0 auto;margin:0}
/* ASLEM methods */
.aslem{font:600 10px/1 system-ui;color:var(--mut);text-transform:uppercase;letter-spacing:.06em;margin-left:4px}
.ppt{display:inline-block;margin-left:5px;font:600 10px/1 system-ui;opacity:.7}
.gvh{margin:4px 0 6px;padding:6px 8px;border-left:3px solid var(--line);font-size:12.5px}
.cov{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:4px 0}
.covl{font:700 12px system-ui;margin-right:4px}
.cvc{font-size:11.5px;padding:2px 7px;border-radius:10px;border:1px dashed var(--line);color:var(--mut)}
.cvc.on{border:1px solid var(--acc);color:inherit;background:color-mix(in srgb,var(--acc) 14%,transparent)}
.pn-gv{font-size:13px;border-left:3px solid var(--ps-ac,#c90);padding-left:8px}
.ps-q.sm{font-size:clamp(18px,2.1vw,30px);max-width:40ch}
.ps-emo{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:14px 0 4px}
.ps-emo span{padding:.35em .9em;border-radius:999px;border:2px solid var(--ps-ac);font-size:clamp(15px,1.6vw,24px)}
.ps-cols{display:grid;grid-template-columns:1fr 1fr;gap:16px;width:100%;max-width:1100px;text-align:left}
.ps-cols>div{background:var(--ps-card);border-radius:14px;padding:14px 18px;font-size:clamp(15px,1.6vw,24px)}
.ps-cols b{display:block;color:var(--ps-ac);margin-bottom:6px}
.ps-cols ol{margin:0;padding-left:1.2em;line-height:1.45}.ps-cols p{margin:0;color:var(--ps-mut)}
.ps-map{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;width:100%;max-width:1200px;text-align:left}
.ps-map>div{background:var(--ps-card);border-radius:14px;padding:12px 14px;min-height:120px;font-size:clamp(13px,1.3vw,20px)}
.ps-map b{display:block;color:var(--ps-ac)}.ps-map small{color:var(--ps-mut)}
.ps-map ul{margin:6px 0 0;padding:0;list-style:none;line-height:1.4}.ps-map li{margin:3px 0}
.ps-flow{display:flex;gap:10px;list-style:none;padding:0;margin:14px 0;flex-wrap:wrap;justify-content:center}
.ps-flow li{background:var(--ps-card);border-radius:14px;padding:10px 14px;min-width:150px;font-size:clamp(15px,1.6vw,24px);font-weight:600}
.ps-flow li b{display:inline-grid;place-items:center;width:1.5em;height:1.5em;border-radius:50%;background:var(--ps-ac);color:var(--ps-bg);margin-right:.4em}
.ps-flow small{display:block;font-weight:400;color:var(--ps-mut);font-size:.7em;margin-top:3px}
.ps-tbl{border-collapse:collapse;width:100%;max-width:1000px;font-size:clamp(14px,1.5vw,22px)}
.ps-tbl th,.ps-tbl td{border:1px solid color-mix(in srgb,var(--ps-ink) 25%,transparent);padding:10px 12px;text-align:left;height:2.2em}
.ps-tbl th{color:var(--ps-ac)}.ps-tbl td:first-child{width:30%;color:var(--ps-mut)}.ps-tbl td:not(:first-child),.ps-tbl th:not(:first-child){width:35%}
.ps-inrow{display:flex;gap:8px;margin:8px 0;flex-wrap:wrap}
.ps-inp,.ps-who{font:inherit;font-size:clamp(14px,1.4vw,20px);padding:8px 10px;border-radius:10px;border:1px solid color-mix(in srgb,var(--ps-ink) 30%,transparent);background:var(--ps-card);color:var(--ps-ink)}
.ps-inp{flex:1;min-width:200px}
.ps-out{margin-top:8px}
.ps-rub{font-size:clamp(14px,1.5vw,22px)}
.ps-evl{opacity:.8}
@media (max-width:700px){.ps-cols,.ps-map{grid-template-columns:1fr}}
/* long slides (AI output) scroll instead of being cut off */
.pres .ps-slide{overflow-y:auto;justify-content:flex-start;padding-top:calc(6vh + 14px);padding-bottom:calc(6vh + 14px);scrollbar-width:thin;scrollbar-color:var(--ps-ac) transparent;overscroll-behavior:contain}
.pres .ps-slide>:first-child{margin-top:auto}.pres .ps-slide>:last-child{margin-bottom:auto}
.pres .ps-slide>*{flex-shrink:0}
.pres-th-samarkand .ps-slide::before,.pres-th-samarkand .ps-slide::after{display:none}
.pres-th-samarkand .ps-stage::before,.pres-th-samarkand .ps-stage::after{content:"";position:absolute;left:0;right:0;height:14px;z-index:4;pointer-events:none;background:repeating-linear-gradient(90deg,var(--ps-ac) 0 18px,#1d4a80 18px 22px,#2f7fc1 22px 40px,#1d4a80 40px 44px)}
.pres-th-samarkand .ps-stage::before{top:0}.pres-th-samarkand .ps-stage::after{bottom:0}
.slprev{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin:6px 0;font-size:12.5px}
.slc{padding:2px 8px;border-radius:8px;background:color-mix(in srgb,var(--acc) 10%,transparent);border:1px solid var(--line)}
.slar{color:var(--mut)}
.ps-lx{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;width:100%;max-width:1100px;margin:8px 0}
.ps-lx .lx{all:unset;cursor:pointer;background:var(--ps-card);border-radius:14px;padding:14px 16px;text-align:left;display:flex;flex-direction:column;gap:4px;border:2px solid transparent;transition:border-color .2s}
.ps-lx .lx:hover,.ps-lx .lx.open{border-color:var(--ps-ac)}
.ps-lx .lx b{font-size:clamp(18px,2.2vw,32px);color:var(--ps-ac);font-family:inherit}
.ps-lx .lx small{color:var(--ps-mut);font-size:clamp(13px,1.3vw,19px)}
.ps-lx .lx-a{font-size:clamp(14px,1.4vw,21px);line-height:1.45;margin-top:6px}
.ps-lx .lx-a i{display:block;font-style:normal;font-weight:700;margin-bottom:4px}
.ps-lx.cur{grid-template-columns:repeat(auto-fit,minmax(300px,1fr));align-items:start}
.ps-lx.cur .lx b{font-size:clamp(16px,1.7vw,25px);line-height:1.35}
.ps-lx .lx-d{align-self:flex-start;font-size:clamp(11px,1vw,15px);font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--ps-mut);border:1px solid currentColor;border-radius:999px;padding:1px 9px}
.ps-lx .lx-a em{display:block;margin-top:6px;color:var(--ps-mut)}
.ps-tbl .aif{font-size:.85em;line-height:1.4}.ps-tbl .aif i{color:var(--ps-ac)}
.ps-tbl.aihide .aif,.aihide{visibility:hidden}
.ps-media{width:100%;max-width:1100px;display:flex;flex-direction:column;gap:12px;align-items:center;margin-top:10px}
.ps-wv{margin:0 auto 10px;max-width:640px;width:100%;background:var(--ps-card);border-radius:12px;overflow:hidden}.ps-wv video{width:100%;display:block;max-height:42vh;background:#000}.ps-wv figcaption{font-size:.72em;padding:6px 10px;opacity:.85;max-height:4.6em;overflow:auto}
.ps-gal{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;width:100%}
.ps-gal figure{margin:0;flex:1 1 220px;max-width:360px;background:var(--ps-card);border-radius:12px;overflow:hidden;display:flex;flex-direction:column}
.ps-gal img{width:100%;height:clamp(140px,24vh,280px);object-fit:cover;cursor:zoom-in;display:block;background:#0002}
.ps-gal figcaption{font-size:clamp(12px,1.1vw,16px);padding:6px 10px;color:var(--ps-mut);text-align:left}
.ps-gal figcaption small{display:block;opacity:.75;font-size:.85em}
.ps-mlinks{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.ps-mbtn{display:flex;gap:10px;align-items:center;text-decoration:none;color:var(--ps-ink);background:var(--ps-card);border:2px solid var(--ps-ac);border-radius:14px;padding:10px 16px;text-align:left;max-width:520px}
.ps-mbtn:hover{background:color-mix(in srgb,var(--ps-ac) 18%,var(--ps-card))}
.ps-mbtn i{font-style:normal;font-size:clamp(22px,2.4vw,34px)}
.ps-mbtn b{display:block;font-size:clamp(14px,1.4vw,21px)}.ps-mbtn small{color:var(--ps-mut);font-size:clamp(12px,1vw,15px)}
#psZoom{position:fixed;inset:0;z-index:9999;background:#000d;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:zoom-out;padding:3vh}
#psZoom img{max-width:94vw;max-height:86vh;object-fit:contain}#psZoom p{color:#eee;margin:10px 0 0;font:15px system-ui}
.brand{cursor:pointer}
@media(min-width:1181px){body.hm-on .app{grid-template-columns:280px minmax(0,1fr)}}body.hm-on .side,body.hm-on #bSide{display:none}
.home{max-width:1080px;margin:0 auto;padding:28px 24px 48px}
#toc .tochome{font-weight:700}
@media(max-width:640px){.home{padding:18px 16px 36px}.hm-hero{grid-template-columns:110px minmax(0,1fr);gap:16px;align-items:start}.hm-lead{font-size:14.5px}.hm-st b{font-size:22px}}
/* ===== 🎨 rich looks: 5 themes with their own fonts, photographs, ambient effects and layouts (any lesson) ===== */
.pres-th-mirage{--ps-bg:#120d22;--ps-ink:#fbefd6;--ps-ac:#e8b65a;--ps-ac2:#d0607f;--ps-mut:#dccbab;--ps-h:'Cormorant Garamond';--ps-font:Alegreya;--ps-k:'Cormorant Garamond';--ps-q:'Cormorant Garamond';--ps-card:#24193dd9;--bgo:.42}
.pres-th-diary{--ps-bg:#ede0c2;--ps-ink:#2b1d12;--ps-ac:#9b2d1f;--ps-ac2:#2f4e6e;--ps-mut:#6b5540;--ps-h:'EB Garamond';--ps-font:'EB Garamond';--ps-k:'Patrick Hand';--ps-q:'EB Garamond';--ps-card:#fffaf0;--bgo:.2}
.pres-th-court{--ps-bg:#22060d;--ps-ink:#f7eadb;--ps-ac:#d9a84e;--ps-ac2:#b02a42;--ps-mut:#d3bcaa;--ps-h:'Playfair Display';--ps-font:Lora;--ps-k:'Playfair Display';--ps-q:'Playfair Display';--ps-card:#3b0f1ae6;--bgo:.3}
.pres-th-moon{--ps-bg:#070b1f;--ps-ink:#eef0fb;--ps-ac:#f3d27a;--ps-ac2:#86a9ff;--ps-mut:#aab3d8;--ps-h:Spectral;--ps-font:Spectral;--ps-k:Spectral;--ps-q:Spectral;--ps-card:#111a3dd9;--bgo:.34}
.pres-th-steppe{--ps-bg:#15202c;--ps-ink:#fff8ee;--ps-ac:#3fd0c4;--ps-ac2:#f08a4b;--ps-mut:#cfd8dc;--ps-h:'Exo 2';--ps-font:Montserrat;--ps-k:'Exo 2';--ps-q:Lora;--ps-card:#1d2c3bd9;--bgo:.42}
.pres[data-fo=classic]{--ps-h:Lora;--ps-font:Arimo;--ps-k:Montserrat;--ps-q:Lora}
.pres[data-fo=elegant]{--ps-h:'Cormorant Garamond';--ps-font:Alegreya;--ps-k:'Cormorant Garamond';--ps-q:'Cormorant Garamond'}
.pres[data-fo=memoir]{--ps-h:'EB Garamond';--ps-font:'EB Garamond';--ps-k:'Patrick Hand';--ps-q:'EB Garamond'}
.pres[data-fo=drama]{--ps-h:'Playfair Display';--ps-font:Lora;--ps-k:'Playfair Display';--ps-q:'Playfair Display'}
.pres[data-fo=night]{--ps-h:Spectral;--ps-font:Spectral;--ps-k:Spectral;--ps-q:Spectral}
.pres[data-fo=modern]{--ps-h:'Exo 2';--ps-font:Montserrat;--ps-k:'Exo 2';--ps-q:Lora}
.pres[data-fo=hand]{--ps-h:'Patrick Hand';--ps-font:'Patrick Hand';--ps-k:'Patrick Hand';--ps-q:'Patrick Hand'}
.pres.rich .ps-kicker,.pres.rich .ls-card b,.pres.rich .ps-num,.pres.rich .ls-jrn{font-family:var(--ps-k,var(--ps-h))}
.pres.rich .ls-orig,.pres.rich .ps-quote,.pres.rich .ps-text,.pres.rich .ls-tbl td.ls-o{font-family:var(--ps-q,var(--ps-h))}
.pres.rich .ls-orig{font-size:clamp(21px,2.35vw,35px)}
/* background photographs (one per stage, slow Ken Burns) and ambient layer */
.ps-bgi{position:absolute;inset:0;background-size:cover;background-position:center;opacity:0;transition:opacity 1.2s,background-image 1.2s;pointer-events:none}
.ps-bgi::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,color-mix(in srgb,var(--ps-bg) 45%,transparent),color-mix(in srgb,var(--ps-bg) 82%,transparent))}
.pres.hasbg .ps-bgi{opacity:var(--bgo,.3)}.ps-bgi.kb{animation:kbZoom 34s ease-in-out infinite alternate}
.pres.hasbg:has(.ps-slide.in:is(.pk-title,.pk-stage,.pk-end)) .ps-bgi{opacity:.8}
.pres.hasbg:has(.ps-slide.in:is(.pk-title,.pk-stage,.pk-end)) .ps-bgi::after{background:radial-gradient(ellipse at center,color-mix(in srgb,var(--ps-bg) 55%,transparent),color-mix(in srgb,var(--ps-bg) 88%,transparent))}
.pres.hasbg .ps-slide:is(.pk-title,.pk-stage,.pk-end) :is(h1,.ps-sub,.ps-num){text-shadow:0 2px 18px #000a}
.pres-th-diary .ps-bgi{filter:sepia(.75) contrast(.9)}.pres-th-moon .ps-bgi{filter:saturate(.55) brightness(.75) hue-rotate(200deg)}.pres-th-court .ps-bgi{filter:sepia(.3) saturate(1.2)}
@keyframes kbZoom{from{transform:scale(1)}to{transform:scale(1.13) translate(-1.5%,-1%)}}
.ps-stage{z-index:1}.ps-fx{position:absolute;inset:0 0 52px;pointer-events:none;overflow:hidden;z-index:1}
.ps-fx i{position:absolute;display:none}
.pres[data-fx=sand] .ps-fx i{display:block;left:-3%;top:var(--y);width:calc(4px*var(--z));height:calc(3px*var(--z));border-radius:50%;background:#f4d48f;opacity:.5;animation:fxSand var(--t) linear var(--dl) infinite}
@keyframes fxSand{0%{transform:translate(0,0)}50%{transform:translate(52vw,-3vh)}100%{transform:translate(106vw,2vh)}}
.pres[data-fx=snow] .ps-fx i{display:block;left:var(--x);top:-3%;width:calc(6px*var(--z));height:calc(6px*var(--z));border-radius:50%;background:#fff;opacity:.75;box-shadow:0 0 4px #fff;animation:fxSnow calc(var(--t)*1.4) linear var(--dl) infinite}
.pres-th-diary[data-fx=snow] .ps-fx i{background:#9fb3c8;box-shadow:none;opacity:.55}
@keyframes fxSnow{to{transform:translate(6vw,106vh)}}
.pres[data-fx=embers] .ps-fx i{display:block;left:var(--x);bottom:-3%;width:calc(4px*var(--z));height:calc(4px*var(--z));border-radius:50%;background:#ffd277;box-shadow:0 0 8px #ffb347;animation:fxEmber var(--t) ease-in var(--dl) infinite}
@keyframes fxEmber{0%{transform:translate(0,0);opacity:0}20%{opacity:.8}100%{transform:translate(-4vw,-90vh);opacity:0}}
.pres[data-fx=stars] .ps-fx i{display:block;left:var(--x);top:var(--y);width:calc(3px*var(--z));height:calc(3px*var(--z));border-radius:50%;background:#fff;box-shadow:0 0 6px #fff;animation:fxTw calc(var(--t)/2) ease-in-out var(--dl) infinite alternate}
.pres[data-fx=stars] .ps-fx i:nth-child(9n){width:2px;height:90px;background:linear-gradient(#fff0,#fff);top:-10%;box-shadow:none;animation:fxShoot 9s linear var(--dl) infinite}
@keyframes fxTw{from{opacity:.12}to{opacity:.95}}@keyframes fxShoot{0%,88%{opacity:0;transform:rotate(-35deg) translate(0,0)}90%{opacity:1}100%{opacity:0;transform:rotate(-35deg) translate(0,60vh)}}
.pres[data-fx=rain] .ps-fx i{display:block;left:var(--x);top:-12%;width:1.5px;height:calc(60px*var(--z));background:linear-gradient(#9fb6c800,#9fb6c8cc);opacity:.6;animation:fxRain calc(var(--t)/7) linear var(--dl) infinite}
@keyframes fxRain{to{transform:translate(-40px,125vh)}}
.pres[data-fx=petals] .ps-fx i{display:block;left:var(--x);top:-4%;width:calc(12px*var(--z));height:calc(8px*var(--z));border-radius:80% 0 80% 0;background:#f6b6c8;opacity:.7;animation:fxPetal calc(var(--t)*1.3) linear var(--dl) infinite}
@keyframes fxPetal{to{transform:translate(-12vw,106vh) rotate(540deg)}}
.pres[data-fx=birds] .ps-fx i:nth-child(-n+7){display:block;left:-6%;top:calc(var(--y)*.45 + 6%);width:calc(30px*var(--z));height:calc(13px*var(--z));background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 10'%3E%3Cpath d='M1 8 Q6 1 12 7 Q18 1 23 8' fill='none' stroke='white' stroke-width='1.7' stroke-linecap='round'/%3E%3C/svg%3E") center/contain no-repeat;opacity:.8;animation:fxBird calc(var(--t)*2.2) linear var(--dl) infinite,fxFlap .5s ease-in-out infinite alternate}
@keyframes fxBird{to{left:106%;transform:translateY(-8vh)}}@keyframes fxFlap{to{scale:1 .45}}
/* layouts */
.pres[data-ly=left] .ps-slide{align-items:flex-start;text-align:left;padding-left:9vw;padding-right:7vw}
.pres[data-ly=left] .ps-slide::before{content:"";display:block;position:absolute;left:5vw;top:9vh;bottom:9vh;width:4px;height:auto;border-radius:2px;background:linear-gradient(var(--ps-ac),transparent)}
.pres[data-ly=left] .ps-q,.pres[data-ly=left] .ps-sub{max-width:38ch}.pres[data-ly=left] .ls-q{margin:0}.pres[data-ly=left] .ls-tr{margin-left:0}
.pres[data-ly=left] .ps-slide:is(.pk-title,.pk-stage,.pk-end) .ps-big{font-size:clamp(40px,7vw,104px)}
.pres[data-ly=frame] .ps-slide{inset:3.5vh 5vw;border-radius:26px;background:color-mix(in srgb,var(--ps-bg) 70%,transparent);-webkit-backdrop-filter:blur(10px) saturate(1.1);backdrop-filter:blur(10px) saturate(1.1);box-shadow:0 24px 70px #0008,inset 0 0 0 1px color-mix(in srgb,var(--ps-ac) 40%,transparent);padding:5vh 5vw}
.pres[data-ly=frame].hasbg .ps-bgi{opacity:.85}.pres[data-ly=frame].hasbg .ps-bgi::after{background:color-mix(in srgb,var(--ps-bg) 35%,transparent)}
.pres[data-ly=frame] .ps-slide:is(.pk-title,.pk-stage,.pk-end,.pk-imm){inset:0;background:none;-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:none;border-radius:0}
/* transitions + text effect */
.pres[data-tr=blur] .ps-slide.in{animation:psBlur .9s cubic-bezier(.2,.8,.2,1) both}.pres[data-tr=blur] .ps-slide.out{animation:psFade .6s reverse both}
.pres[data-tr=curtain] .ps-slide.in{animation:psCurtain .9s cubic-bezier(.7,0,.2,1) both;z-index:2}.pres[data-tr=curtain] .ps-slide.out{animation:psFade .9s reverse both}
.pres[data-tr=iris] .ps-slide.in{animation:psIris 1s cubic-bezier(.6,0,.2,1) both;z-index:2}.pres[data-tr=iris] .ps-slide.out{animation:psFade 1s reverse both}
@keyframes psBlur{from{opacity:0;filter:blur(16px);transform:scale(1.05)}to{opacity:1;filter:none;transform:none}}
@keyframes psCurtain{from{clip-path:inset(0 50% 0 50%)}to{clip-path:inset(0 0 0 0)}}
@keyframes psIris{from{clip-path:circle(0% at 50% 45%)}to{clip-path:circle(150% at 50% 45%)}}
.pres[data-an=ink] .ps-slide.in>*{animation:psInk 1.1s cubic-bezier(.6,0,.2,1) both;animation-delay:calc(.25s + var(--d,0)*.22s)}
@keyframes psInk{from{clip-path:inset(0 100% 0 0);opacity:.2}to{clip-path:inset(0 0 0 0);opacity:1}}
/* theme decoration */
.pres-th-mirage .ps-slide h1,.pres-th-mirage .ps-slide h2{background:linear-gradient(90deg,#f8dea0,#e8b65a 45%,#f2b8a0);-webkit-background-clip:text;background-clip:text;color:transparent;font-style:italic;font-weight:600}
.pres-th-mirage .ps-slide h2{font-size:clamp(30px,4vw,58px)}.pres-th-mirage .ps-kicker{letter-spacing:.22em;font-size:clamp(15px,1.5vw,21px)}
.pres-th-mirage .ps-kicker::before,.pres-th-mirage .ps-kicker::after{content:" ✦ ";color:var(--ps-ac2)}
.pres-th-mirage .ls-card{border-radius:56px 56px 14px 14px;padding-top:22px;background:linear-gradient(180deg,#2c1f4ce6,#17102ce6);border-color:#e8b65a66}
.pres-th-mirage .ps-stage::after{content:"";position:absolute;left:0;right:0;bottom:0;height:20vh;background:linear-gradient(transparent,#e8b65a1f);pointer-events:none;z-index:0}
.pres-th-diary .ps-slide{background:repeating-linear-gradient(transparent 0 33px,#2f4e6e1c 33px 34px),linear-gradient(90deg,transparent 0 3.2vw,#9b2d1f50 3.2vw calc(3.2vw + 2px),transparent 0)}
.pres-th-diary .ps-kicker{text-transform:none;letter-spacing:0;font-size:clamp(20px,2vw,30px);color:var(--ps-ac2);transform:rotate(-1.2deg)}
.pres-th-diary .ls-card{border:0;box-shadow:2px 6px 14px #3b2a1533;transform:rotate(-.5deg)}.pres-th-diary .ls-card:nth-child(even){transform:rotate(.6deg)}
.pres-th-diary .ls-card::before{content:"";position:absolute;top:-9px;left:50%;width:74px;height:18px;margin-left:-37px;background:#e6d39acc;transform:rotate(-3deg)}
.pres-th-diary .ps-num{border:5px double var(--ps-ac);border-radius:50%;padding:.12em .32em;transform:rotate(-8deg);font-size:clamp(50px,8vw,120px)}
.pres-th-diary .ps-slide h1,.pres-th-diary .ps-slide h2{font-weight:700}
.pres-th-court .ps-slide h1,.pres-th-court .ps-slide h2{color:var(--ps-ac);font-variant:small-caps;letter-spacing:.02em}
.pres-th-court .ps-kicker{font-variant:small-caps;text-transform:none;letter-spacing:.18em;font-size:clamp(16px,1.6vw,22px)}
.pres-th-court .ls-card{border:0;border-left:6px solid var(--ps-ac);border-radius:4px 14px 14px 4px;background:linear-gradient(90deg,#43111ef0,#2a0a12e6)}
.pres-th-court .ps-stage::before{content:"";position:absolute;left:0;right:0;top:0;height:4.5vh;border-bottom:3px solid #d9a84e;background:radial-gradient(ellipse 4.2vw 4.5vh at 50% 0,#7a1426 97%,transparent) 0 0/8vw 100% repeat-x,#3a0812;pointer-events:none;z-index:4}
.pres-th-court .ps-stage::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#4a0a16 0,transparent 6%,transparent 94%,#4a0a16 100%);pointer-events:none;z-index:3}
.pres-th-court .ps-slide{padding-top:calc(6vh + 4.5vh)}
.pres-th-moon .ps-slide h1,.pres-th-moon .ps-slide h2{font-weight:300;font-style:italic;color:#fffbe8;text-shadow:0 0 26px #f3d27a55}
.pres-th-moon .ps-kicker{letter-spacing:.3em;font-weight:400}
.pres-th-moon .ls-card{background:#0f1838cc;border-color:#86a9ff55;box-shadow:0 0 30px #86a9ff1a}
.pres-th-moon .ps-stage::before{content:"";position:absolute;top:5vh;right:6vw;width:min(11vw,140px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 36% 34%,#fffbe6,#f3d27a 58%,#c79c45);box-shadow:0 0 70px 24px #f3d27a40;opacity:.8;pointer-events:none;animation:moonG 7s ease-in-out infinite alternate}
@keyframes moonG{to{box-shadow:0 0 110px 40px #f3d27a55;opacity:.95}}
.pres-th-steppe .ps-slide h1,.pres-th-steppe .ps-slide h2{font-weight:800;letter-spacing:.01em}
.pres-th-steppe .ps-kicker::before{content:"▸▸ ";color:var(--ps-ac2)}
.pres-th-steppe .ls-card{border:0;border-top:4px solid var(--ps-ac);border-radius:4px 4px 14px 14px}
.pres-th-steppe .ps-stage::after{content:"";position:absolute;left:0;right:0;bottom:0;height:9px;background:repeating-linear-gradient(90deg,#3fd0c455 0 3px,transparent 3px 22px),linear-gradient(transparent 5px,#3fd0c4aa 5px 7px,transparent 7px);pointer-events:none;z-index:3}
.pres-th-steppe .ps-stage::before{content:"";position:absolute;bottom:7px;left:-32vw;width:28vw;height:13px;background:linear-gradient(90deg,transparent 0 0),repeating-linear-gradient(90deg,var(--ps-ac2) 0 50px,transparent 50px 56px);border-radius:3px 12px 2px 2px;animation:psTrain 30s linear infinite;opacity:.85;pointer-events:none;z-index:3}
@keyframes psTrain{to{transform:translateX(150vw)}}
.pres-th-steppe{background:linear-gradient(180deg,#15202c 0,#1b2a3a 55%,#4a3226 100%)}
/* ===== ✦ ASLEM labels ===== */
.ls-tags{display:flex;flex-wrap:wrap;gap:5px;justify-content:center}
.pres .ps-slide>.ls-tags:first-child+*{margin-top:auto}
.ps-slide>.ls-tags:first-child:not(.big){position:absolute;top:12px;right:16px;max-width:46%;justify-content:flex-end;opacity:.85}
.ls-tags span{font:700 11px/1 Montserrat;padding:5px 8px;border-radius:99px;border:1px solid color-mix(in srgb,var(--ps-ink) 35%,transparent);background:color-mix(in srgb,var(--ps-bg) 70%,transparent);color:var(--ps-ink);white-space:nowrap}
.ls-tags .tg-p{background:var(--ps-ac);border-color:var(--ps-ac);color:var(--ps-bg)}.ls-tags .tg-w{border-color:var(--ps-ac2,var(--ps-ac))}
.ls-tags.big{gap:8px;max-width:min(1100px,94%)}.ls-tags.big span{font-size:clamp(12px,1.1vw,15px);padding:7px 12px}
.ls-jrn{margin:0;font:700 clamp(12px,1.15vw,16px) Montserrat;letter-spacing:.16em;text-transform:uppercase;color:var(--ps-ac)}.ls-jrn i{font-weight:500;opacity:.75}
.ls-sig{font-size:clamp(19px,2.1vw,30px)!important;max-width:52ch;line-height:1.25}
.ls-hsp .ls-ai{width:100%;flex-direction:row;flex-wrap:wrap;justify-content:flex-start;margin-top:8px}.ls-hsp .ls-aio{color:#fff}.ls-hsp .ps-btn{color:#fff;padding:6px 14px;font-size:14px}
.ls-mapg{display:grid;grid-template-columns:repeat(6,1fr);gap:10px;width:min(1240px,97%)}
.ls-mc{background:var(--ps-card);border-radius:12px;padding:10px;text-align:left;border-top:4px solid var(--ps-ac);display:flex;flex-direction:column;gap:6px}
.ls-mc small{font:700 11px/1.3 Montserrat;color:var(--ps-mut);text-transform:uppercase;letter-spacing:.05em}.ls-mc b{font-size:clamp(13px,1.15vw,16px);line-height:1.3}
.ls-mc .ls-tags{justify-content:flex-start}.ls-mc .ls-tags span{font-size:10px;padding:4px 6px}
.ls-mts{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;width:min(1240px,97%);text-align:left}
.ls-mt b{display:block;font:700 13px Montserrat;margin-bottom:4px}.ls-mt b span{color:var(--ps-ac)}
.ls-mt i{display:inline-grid;place-items:center;min-width:30px;height:26px;padding:0 4px;border-radius:7px;margin:2px;font:700 11px Montserrat;font-style:normal;opacity:.3;border:1px solid var(--ps-mut)}
.ls-mt i.on{opacity:1;background:var(--ps-ac);color:var(--ps-bg);border-color:var(--ps-ac)}
@media(max-width:1000px){.ls-mapg{grid-template-columns:repeat(3,1fr)}.ls-mts{grid-template-columns:1fr}}
/* voices (multimodal reading) */
.ls-voices{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;width:min(1100px,94%)}
.ls-voice{flex:1 1 240px;max-width:360px;text-align:left;background:var(--ps-card);color:var(--ps-ink);border:2px solid color-mix(in srgb,var(--ps-ac) 35%,transparent);border-radius:16px;padding:12px 16px;cursor:pointer;font:inherit;transition:transform .2s}
.ls-voice:hover{transform:translateY(-2px)}.ls-voice.on{border-color:var(--ps-ac);box-shadow:0 0 0 4px color-mix(in srgb,var(--ps-ac) 25%,transparent)}
.ls-voice b{display:block;color:var(--ps-ac);font-size:clamp(16px,1.5vw,21px);margin-bottom:4px}.ls-voice small{display:block;color:var(--ps-mut);font-size:clamp(13px,1.1vw,16px);line-height:1.35}
/* immersive scene */
.ps-slide.pk-imm{padding:0!important;justify-content:flex-start}
.ls-imm{position:absolute;inset:0;margin:0!important;overflow:hidden;color:#fff}
.ls-imm-bg{position:absolute;inset:-4%;background-size:cover;background-position:center;animation:kbZoom 40s ease-in-out infinite alternate}
.ls-imm-top{position:absolute;top:0;left:0;right:0;padding:2.5vh 6vw 9vh;background:linear-gradient(#000c,transparent);text-align:center;display:flex;flex-direction:column;gap:.8vh;align-items:center}
.ls-imm-top h2{color:#fff!important;-webkit-text-fill-color:#fff;font-size:clamp(22px,2.8vw,40px)!important}.ls-imm-top .ps-q{color:#fff;font-size:clamp(17px,1.8vw,26px)}
.ls-hs{position:absolute;transform:translate(-50%,-50%);width:clamp(46px,4.4vw,66px);height:clamp(46px,4.4vw,66px);border-radius:50%;border:2px solid #fff;background:#0008;color:#fff;font-size:clamp(20px,2vw,30px);cursor:pointer;animation:hsPulse 2.4s ease-out infinite;animation-delay:calc(var(--k)*.35s);z-index:2}
.ls-hs.seen{border-color:var(--ps-ac)}.ls-hs.on{background:var(--ps-ac);color:#111;animation:none;transform:translate(-50%,-50%) scale(1.15)}
@keyframes hsPulse{0%{box-shadow:0 0 0 0 #fff9}70%{box-shadow:0 0 0 18px #fff0}100%{box-shadow:0 0 0 0 #fff0}}
.ls-hsp{position:absolute;left:50%;bottom:2.5vh;transform:translateX(-50%);width:min(940px,92%);background:#000c;border-radius:16px;padding:12px 18px;text-align:left;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);z-index:3}
.ls-hsp .ls-hint{margin:0;font-size:clamp(14px,1.3vw,18px)}.ls-hsc b{display:block;color:var(--ps-ac);font-size:clamp(16px,1.5vw,21px);margin-bottom:4px}
.ls-hsc p{margin:4px 0 0;font-size:clamp(14px,1.3vw,18px);line-height:1.4}.ls-hsc .ls-tr{color:#ddd}.ls-hsc small{color:#bbb}.ls-hsc .ls-orig{color:#fff}
.ls-hscount{position:absolute;left:14px;top:12px;z-index:3;background:#000a;border-radius:99px;padding:4px 10px;font:700 13px Montserrat}
.ls-ail{position:absolute;left:14px;bottom:4px;z-index:3;font-size:11px;color:#fffb}
.ps-slide.pk-imm>.ls-tags:first-child{z-index:4}
/* simulation */
.ls-sim{width:min(1100px,94%);text-align:left}
.ls-simt{display:flex;gap:8px;justify-content:center;margin-bottom:10px;flex-wrap:wrap}
.ls-simt button{border:2px solid var(--ps-ac);background:transparent;color:var(--ps-ink);border-radius:99px;padding:6px 18px;font:700 clamp(14px,1.3vw,18px) Montserrat;cursor:pointer}.ls-simt button.on{background:var(--ps-ac);color:var(--ps-bg)}
.ls-sit{font-size:clamp(16px,1.6vw,23px);line-height:1.45;background:var(--ps-card);border-left:5px solid var(--ps-ac);padding:10px 16px;border-radius:10px;margin:0 0 10px}
.ls-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:10px}
.ls-op{display:flex;gap:10px;align-items:flex-start;text-align:left;background:var(--ps-card);color:var(--ps-ink);border:2px solid color-mix(in srgb,var(--ps-ac) 30%,transparent);border-radius:14px;padding:10px 14px;font:inherit;font-size:clamp(15px,1.4vw,20px);cursor:pointer;transition:transform .2s}
.ls-op i{font:800 14px Montserrat;font-style:normal;background:var(--ps-ac);color:var(--ps-bg);border-radius:50%;width:1.9em;height:1.9em;display:grid;place-items:center;flex:none}
.ls-op.on{border-color:var(--ps-ac);transform:translateY(-3px);box-shadow:0 8px 20px #0004}
.ls-rc{margin-top:10px;padding:10px 14px;border-radius:10px;background:color-mix(in srgb,var(--ps-ac) 18%,transparent);font-size:clamp(15px,1.4vw,20px);line-height:1.4;animation:psRise .5s both}
.ls-book{margin-top:10px;padding:12px 16px;border-radius:12px;background:var(--ps-card);border:1px dashed var(--ps-ac);animation:psRise .6s .25s both}
.ls-book b{color:var(--ps-ac)}.ls-book p{margin:4px 0 0}.ls-book small{display:block;color:var(--ps-mut);margin-top:4px}
/* mission (agentic) */
.ls-ms{width:min(1100px,94%);text-align:left}
.ls-mshd{display:flex;align-items:center;gap:12px;font:700 clamp(14px,1.3vw,18px) Montserrat}
.ls-msbar{flex:1;height:14px;border-radius:99px;background:color-mix(in srgb,var(--ps-ink) 15%,transparent);overflow:hidden}
.ls-msbar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--ps-ac),var(--ps-ac2,var(--ps-ac)));transition:width .6s}
.ls-pts{font:800 clamp(16px,1.5vw,22px) Montserrat;color:var(--ps-ac)}
.ls-tasks{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:10px;margin-top:12px}
.ls-task{position:relative;text-align:left;background:var(--ps-card);color:var(--ps-ink);border:2px solid color-mix(in srgb,var(--ps-ac) 30%,transparent);border-radius:14px;padding:12px 14px;cursor:pointer;font:inherit;transition:all .25s}
.ls-tk{font-size:26px}.ls-task b{display:block;color:var(--ps-ac);margin:4px 0;font-size:clamp(15px,1.4vw,19px)}.ls-task small{display:block;color:var(--ps-mut);font-size:clamp(13px,1.1vw,16px);line-height:1.35}
.ls-task em{position:absolute;top:10px;right:12px;font:800 13px Montserrat;font-style:normal;color:var(--ps-ac)}
.ls-task.done{background:color-mix(in srgb,var(--ps-ac) 22%,var(--ps-card));border-color:var(--ps-ac)}
.ls-task.done::after{content:"✓";position:absolute;right:12px;bottom:6px;font:800 28px Montserrat;color:var(--ps-ac);animation:psPop .5s both}
.ls-rw{margin-top:14px;display:flex;align-items:center;gap:14px;padding:12px 18px;border-radius:16px;background:linear-gradient(90deg,var(--ps-ac),var(--ps-ac2,var(--ps-ac)));color:#111;animation:rwPop .8s cubic-bezier(.3,1.6,.5,1) both}
.ls-rw span{font-size:44px}.ls-rw b{display:block;font:800 clamp(17px,1.6vw,23px) Montserrat}.ls-rw small{display:block;font-size:clamp(13px,1.15vw,16px)}
@keyframes rwPop{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}
.ls-ai{width:min(820px,92%);display:flex;flex-direction:column;gap:8px;align-items:center}.ls-ai .ps-inp{width:100%}.ls-aio{width:100%}.ls-aio .ps-ai-text{font-size:clamp(15px,1.5vw,21px)}
.ls-ai .ps-btn{color:var(--ps-ink)}
.ls-hsp .ls-ai .ps-btn{color:#fff}
.pres[data-ly=left] .ls-simt{justify-content:flex-start}.pres[data-ly=left] .ls-ai{align-items:flex-start}.pres[data-ly=left] .ps-slide:is(.pk-stage) .ls-tags.big{justify-content:flex-start}
.pres .ps-slide:has(.ls-voices) .ls-q{display:grid;grid-template-columns:1fr 1fr;gap:3vw;align-items:center;width:min(1100px,94%);text-align:left}
.pres .ps-slide:has(.ls-voices) .ls-q:not(:has(.ls-tr)){grid-template-columns:1fr;text-align:center}
.pres .ps-slide:has(.ls-voices) .ls-orig{font-size:clamp(20px,2.3vw,34px);margin:0}
.pres .ps-slide:has(.ls-voices) .ls-tr{margin:0;border-left:3px solid var(--ps-ac);padding-left:1.2vw}
.pres .ps-slide:has(.ls-voices) .ls-ask li{font-size:clamp(16px,1.7vw,24px)}
.pres[data-ly=left] .ps-slide.pk-imm::before{display:none}.pres .ps-slide.pk-imm{overflow:hidden}
.pres-th-court .ls-imm-top{padding-top:40px}
.slprev .slc.dk{display:inline-flex;align-items:center;gap:2px;padding:0 2px 0 0;cursor:grab}
.slprev .slct{border:0;background:none;font:inherit;color:inherit;padding:2px 6px;cursor:pointer;text-align:left}
.slprev .slca{display:inline-flex;gap:1px;opacity:.35;transition:opacity .15s}
.slprev .slc.dk:hover .slca,.slprev .slc.dk:focus-within .slca{opacity:1}
@media (hover:none){.slprev .slca{opacity:.8}}
.slprev .slca button{border:0;background:none;font:inherit;line-height:1;padding:3px 4px;border-radius:5px;cursor:pointer;color:var(--acc)}
.slprev .slca button:hover{background:var(--accbg)}
.slprev .slc.off{opacity:.5}.slprev .slc.off .slct{text-decoration:line-through}
.slprev .slc.cu{border-style:dashed}.slprev .slc.ed{border-color:var(--acc);box-shadow:inset 0 -2px 0 var(--acc)}
.slprev .slhint{flex-basis:100%;font-size:11.5px}
/* four more themes */
.pres-th-folk{--ps-bg:#2a0f0c;--ps-ink:#fff1dc;--ps-ac:#e9a53a;--ps-ac2:#d2493a;--ps-mut:#e3c7a5;--ps-h:Lora;--ps-font:Lora;--ps-k:Montserrat;--ps-q:Lora;--ps-card:#3d1813e0;--bgo:.3}
.pres-th-folk .ps-stage{background-image:radial-gradient(circle at 0 0,#e9a53a22 0 14%,transparent 15%),radial-gradient(circle at 100% 100%,#d2493a22 0 14%,transparent 15%)}
.pres-th-folk .ps-stage::before,.pres-th-folk .ps-stage::after{content:"";position:absolute;left:0;right:0;height:14px;pointer-events:none;z-index:3;background:repeating-linear-gradient(90deg,#d2493a 0 14px,#e9a53a 14px 28px,#2a0f0c 28px 32px,#e9a53a 32px 46px)}
.pres-th-folk .ps-stage::before{top:0}.pres-th-folk .ps-stage::after{bottom:56px;opacity:.7}
.pres-th-folk .ls-card{border:2px solid #e9a53a77;border-radius:18px 4px 18px 4px;background:linear-gradient(160deg,#4a1d16e6,#2a0f0ce6)}
.pres-th-folk .ps-kicker::before{content:"❋ ";color:var(--ps-ac2)}
.pres-th-folk .ps-slide h1,.pres-th-folk .ps-slide h2{color:#ffd58f;font-weight:700}
.pres-th-folk .ps-bgi{filter:sepia(.35) saturate(1.2) brightness(.85)}
.pres-th-stage{--ps-bg:#0a0807;--ps-ink:#f3ece4;--ps-ac:#d64541;--ps-ac2:#e9c46a;--ps-mut:#b9aca0;--ps-h:'Playfair Display';--ps-k:Montserrat;--ps-card:#1d1613e0;--bgo:.2}
.pres-th-stage .ps-stage::before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse 55% 70% at 50% 0,#fff3d61f,transparent 70%);pointer-events:none;z-index:1}
.pres-th-stage .ps-slide h1,.pres-th-stage .ps-slide h2{color:#fff;text-shadow:0 0 24px #d6454166}
.pres-th-stage .ps-kicker{color:var(--ps-ac2);letter-spacing:.2em}
.pres-th-stage .ls-card{border:1px solid #d6454155;border-top:3px solid var(--ps-ac)}
.pres-th-stage .ps-stage::after{content:"";position:absolute;left:0;right:0;bottom:0;height:10px;background:repeating-linear-gradient(90deg,#5a1414 0 40px,#7a1d1d 40px 80px);pointer-events:none}
.pres-th-sunset{--ps-bg:#1c0d1f;--ps-ink:#fbeee2;--ps-ac:#f08a3c;--ps-ac2:#ffd27a;--ps-mut:#e0bfae;--ps-h:'Playfair Display';--ps-k:Montserrat;--ps-card:#2a1220d9;--bgo:.16}
.pres-th-sunset .ps-stage{background:linear-gradient(180deg,#1c0d1f 0%,#3d1430 42%,#7a2430 74%,#b8492e 100%)}
.pres-th-sunset .ps-stage::before{content:"";position:absolute;left:62%;bottom:-11vh;width:34vh;height:34vh;border-radius:50%;background:radial-gradient(circle,#ffe7a0 0,#ffb347 45%,#ff7b3a00 72%);box-shadow:0 0 120px 40px #ff8a3c55;pointer-events:none;z-index:0}
.pres-th-sunset .ps-stage::after{content:"";position:absolute;left:0;right:0;bottom:0;height:9vh;background:linear-gradient(170deg,transparent 0 40%,#1a0a12 41%),linear-gradient(190deg,transparent 0 55%,#240e18 56%);pointer-events:none;z-index:0}
.pres-th-sunset .ps-slide h1,.pres-th-sunset .ps-slide h2{color:#fff4e6;text-shadow:0 2px 22px #f08a3c88}
.pres-th-sunset .ps-kicker{color:var(--ps-ac2);letter-spacing:.16em}
.pres-th-sunset .ls-card{border:1px solid #f08a3c55;border-left:4px solid var(--ps-ac)}
.pres-th-riddle{--ps-bg:#f3efe6;--ps-ink:#141414;--ps-ac:#d62828;--ps-ac2:#141414;--ps-mut:#55504a;--ps-h:Montserrat;--ps-k:Montserrat;--ps-card:#ffffffe6;--bgo:.1}
.pres-th-riddle .ps-stage::before{content:"?";position:absolute;right:3vw;top:50%;transform:translateY(-50%) rotate(8deg);font:900 70vh/1 Montserrat,sans-serif;color:#14141409;pointer-events:none;z-index:0}
.pres-th-riddle .ps-stage::after{content:"";position:absolute;inset:14px;border:2px solid #141414;outline:1px solid #14141433;outline-offset:6px;pointer-events:none;z-index:0}
.pres-th-riddle .ps-slide h1,.pres-th-riddle .ps-slide h2{font-weight:900;letter-spacing:-.02em}
.pres-th-riddle .ps-kicker{color:var(--ps-ac);font-weight:800;letter-spacing:.22em}
.pres-th-riddle .ls-card{border:2px solid #141414;border-radius:4px;box-shadow:5px 5px 0 #141414}
.pres-th-riddle .fx-birds i,.pres-th-riddle .ps-fx i{filter:grayscale(1) brightness(.3)}
.pres-th-metro{--ps-bg:#0d1216;--ps-ink:#e8eef2;--ps-ac:#d4af37;--ps-ac2:#5fb2d0;--ps-mut:#9fb0bb;--ps-h:Montserrat;--ps-k:'Courier New',monospace;--ps-card:#18222ae0;--bgo:.22}
.pres-th-metro .ps-stage::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 11vw,#ffffff08 11vw 13vw),radial-gradient(ellipse 70% 40% at 50% 0,#d4af3714,transparent 70%);pointer-events:none;z-index:0}
.pres-th-metro .ps-stage::after{content:"";position:absolute;bottom:0;left:-40%;width:40%;height:3px;background:linear-gradient(90deg,transparent,#5fb2d0,#fff);box-shadow:0 0 18px #5fb2d0;animation:metroTrain 7s linear infinite;pointer-events:none}
@keyframes metroTrain{to{left:110%}}
.pres-th-metro .ps-kicker{color:var(--ps-ac);font-family:'Courier New',monospace;letter-spacing:.12em;font-weight:700}
.pres-th-metro .ps-slide h1,.pres-th-metro .ps-slide h2{color:#f4f7f9;letter-spacing:.01em}
.pres-th-metro .ls-card{border:1px solid #5fb2d044;border-top:3px solid var(--ps-ac2);border-radius:6px}
@media (prefers-reduced-motion:reduce){.pres-th-metro .ps-stage::after{animation:none;display:none}}
.pres-th-garden{--ps-bg:#f3f7ec;--ps-ink:#22311f;--ps-ac:#c2477a;--ps-ac2:#3f8a4a;--ps-mut:#5b6b55;--ps-h:'Cormorant Garamond';--ps-font:Alegreya;--ps-k:'Cormorant Garamond';--ps-q:'Cormorant Garamond';--ps-card:#ffffffd9;--bgo:.4}
.pres-th-garden .ps-slide h1,.pres-th-garden .ps-slide h2{color:#7d2450;font-weight:600;font-style:italic}
.pres-th-garden .ls-card{border-radius:26px;border:0;box-shadow:0 10px 28px #3f8a4a26}
.pres-th-garden .ps-stage::after{content:"";position:absolute;inset:auto 0 0 0;height:16vh;background:linear-gradient(transparent,#3f8a4a1c);pointer-events:none}
.pres-th-garden .ps-kicker{color:var(--ps-ac2);letter-spacing:.14em}
.pres-th-garden[data-fx=petals] .ps-fx i{background:#f2a7c3}
.pres-th-neon{--ps-bg:#05060f;--ps-ink:#e9f6ff;--ps-ac:#30e3ff;--ps-ac2:#ff3fd2;--ps-mut:#9fb2c8;--ps-h:'Exo 2';--ps-font:Montserrat;--ps-k:'Exo 2';--ps-q:Spectral;--ps-card:#0d1426e0;--bgo:.22}
.pres-th-neon .ps-stage{background-image:linear-gradient(#30e3ff0d 1px,transparent 1px),linear-gradient(90deg,#30e3ff0d 1px,transparent 1px);background-size:44px 44px}
.pres-th-neon .ps-slide h1,.pres-th-neon .ps-slide h2{color:#f2fbff;text-shadow:0 0 18px #30e3ff99,0 0 2px #30e3ff;font-weight:800;letter-spacing:.01em}
.pres-th-neon .ps-kicker{color:#ff8cec;text-shadow:0 0 12px #ff3fd277;letter-spacing:.2em}
.pres-th-neon .ls-card{border:1px solid #30e3ff66;box-shadow:0 0 22px #30e3ff22,inset 0 0 18px #30e3ff10;border-radius:12px}
.pres-th-neon .ps-bgi{filter:saturate(.6) brightness(.6) hue-rotate(160deg)}
.pres-th-ink{--ps-bg:#f4f1ea;--ps-ink:#141414;--ps-ac:#b3261e;--ps-ac2:#3a3a3a;--ps-mut:#5c5850;--ps-h:Spectral;--ps-font:Spectral;--ps-k:Montserrat;--ps-q:Spectral;--ps-card:#ffffffcc;--bgo:.16}
.pres-th-ink .ps-stage{background-image:radial-gradient(ellipse at 85% 15%,#00000014,transparent 40%),radial-gradient(ellipse at 10% 90%,#00000010,transparent 45%)}
.pres-th-ink .ps-slide h1,.pres-th-ink .ps-slide h2{font-weight:300;letter-spacing:-.01em}
.pres-th-ink .ps-slide h2::after{content:"";display:block;width:56px;height:6px;margin:.3em auto 0;border-radius:3px;background:var(--ps-ac);opacity:.85}
.pres-th-ink[data-ly=left] .ps-slide h2::after{margin-left:0}
.pres-th-ink .ls-card{border:0;border-left:3px solid #141414;border-radius:0;background:#ffffffb8}
.pres-th-ink .ps-bgi{filter:grayscale(1) contrast(1.15)}
#pres #psLive.ps-live{top:auto;right:12px;bottom:68px;background:#fff;color:#111;z-index:7;text-align:left;font:14px/1.4 var(--sans);padding:14px;border-radius:16px;max-height:calc(100% - 90px);overflow:auto}
#pres #psLive .lvx{position:absolute;right:8px;top:6px;border:0;background:none;font-size:18px;color:#555;cursor:pointer}
.cls .clbar select{width:auto;max-width:min(420px,100%)}
@media(max-width:600px){#pres #psLive.ps-live{left:8px;right:8px;bottom:60px;gap:10px}#pres #psLive .lvc{min-width:0}}
/* ---- khớp khung: #pres có sẵn trong khung.html (#psv/#psbar cũ bị thay khi trình chiếu) ---- */
#pres.pres{display:block;background:var(--ps-bg);color:var(--ps-ink)}
#pres.pres.blk .ps-stage{opacity:0}
.ps-stage{font-family:var(--ps-font,Inter,system-ui,sans-serif)}
.pres button{font-family:inherit}
.cls .clbar{position:sticky;top:0;z-index:5}
.clpane{min-width:0}
.cls .abtn{border:1px solid var(--line);background:var(--paper);color:var(--ink);border-radius:8px;padding:5px 10px;font-size:13px;cursor:pointer}
.cls .abtn.on,.cls .abtn[aria-pressed=true]{background:var(--accbg);border-color:var(--acc);color:var(--acc)}
.cls .arow{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}
.cls .lbl,#dB .lbl{display:block;font:600 12.5px var(--sans);color:var(--mut);margin:10px 0 4px}
.cls .qa{border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin:0 0 8px;background:var(--paper)}
.cls .qa q{display:block;font-style:italic;color:var(--mut);font-size:13px;margin-bottom:4px}
.cls .qa .ans{margin:6px 0;padding:6px 8px;background:var(--accbg);border-radius:8px;white-space:pre-wrap}
.cls .empty{padding:20px;color:var(--mut);text-align:center}
.cls input.t,.cls select,.cls textarea,#dB input.t,#dB textarea,#dB select{border:1px solid var(--line);border-radius:8px;padding:6px 9px;background:var(--paper);color:var(--ink);font:inherit;max-width:100%}
.cls textarea,#dB textarea{width:100%}
.stage .tags .p{font-size:11px}
.pres .ps-bar{z-index:8}
.pres .ps-qr{flex-direction:row}
#pres .ps-live .jc,#pres .ps-join .jc{font:800 26px ui-monospace,monospace;letter-spacing:.12em}
.ps-mlinks .ps-mbtn{max-width:420px}
@media(max-width:900px){.clgrid{grid-template-columns:1fr}.clside{position:static;max-height:none;border-left:0;border-top:1px solid var(--line)}}
@media(max-width:600px){.clplan{padding:10px 8px 40px}.vname{max-width:100%}.sthead{flex-wrap:wrap}.clbar{padding:8px}.clbar select{max-width:100%}.ps-bar{overflow-x:auto}.ps-notes{width:min(360px,92vw)}}
`;
const st = document.createElement('style'); st.id = 'kh-lop-css'; st.textContent = css; document.head.appendChild(st);
/* phông chữ của các bộ giao diện trình chiếu: nạp khi cần (không chặn trang) */
window.KH && (KH.lopFonts = () => { if (document.getElementById('kh-ps-fonts')) return; const l = document.createElement('link'); l.id = 'kh-ps-fonts'; l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Arimo:wght@400;700&family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=Alegreya:ital@0;1&family=EB+Garamond:ital@0;1&family=Patrick+Hand&family=Playfair+Display:ital,wght@0,700;1,700&family=Spectral:ital,wght@0,300;0,500;1,300&family=Exo+2:wght@400;700&family=Caveat:wght@500;700&display=swap';
  document.head.appendChild(l); });
})();
