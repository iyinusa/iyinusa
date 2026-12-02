/* iyinusa.com — interactions: theme, nav, hero map, product visuals, awards carousel, publications */
(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const $ = s => document.querySelector(s);
  const css = n => getComputedStyle(root).getPropertyValue(n).trim();

  /* ---------- theme ---------- */
  try { const saved = localStorage.getItem('iky-theme'); if (saved) root.setAttribute('data-theme', saved); } catch(e){}
  const effective = () => root.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  $('#themeBtn').addEventListener('click', () => {
    const next = effective() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('iky-theme', next); } catch(e){}
  });
  const themeListeners = [];
  const onTheme = fn => themeListeners.push(fn);
  new MutationObserver(() => themeListeners.forEach(f => f())).observe(root, {attributes:true, attributeFilter:['data-theme']});
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => themeListeners.forEach(f => f()));

  /* ---------- nav ---------- */
  const nav = $('#nav'), links = $('#links'), menuBtn = $('#menuBtn');
  addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 8), {passive:true});
  menuBtn.addEventListener('click', () => { const o = links.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', o); });
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); }));
  const navMap = {}; links.querySelectorAll('a').forEach(a => navMap[a.getAttribute('href').slice(1)] = a);
  const secObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { Object.values(navMap).forEach(a => a.classList.remove('active')); navMap[e.target.id] && navMap[e.target.id].classList.add('active'); }
  }), {rootMargin:'-45% 0px -50% 0px'});
  Object.keys(navMap).forEach(id => { const s = document.getElementById(id); s && secObs.observe(s); });

  /* ---------- hero headline stagger ---------- */
  const h1 = $('#heroTitle');
  (function split(node){
    [...node.childNodes].forEach(ch => {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
          const s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.appendChild(s);
        });
        ch.replaceWith(frag);
      } else if (ch.nodeType === 1) split(ch);
    });
  })(h1);
  h1.querySelectorAll('.w').forEach((w,i) => w.style.animationDelay = (0.12 + i*0.055) + 's');

  /* ---------- hero system map (canvas) ---------- */
  try {
  const cv = $('#map'), ctx = cv.getContext('2d');
  const labels = ['CodeArchy','CogniPage','Mission Memory','Fanmoot','ImmerZive','AgenCross','Viapa','MCP','Gemini','Google ADK','Bedrock','FastAPI','Flutter','Rust','three.js','RAG','LandMappin','CoTaskAI','SoGent','AgenWork'];
  const products = new Set(['CodeArchy','CogniPage','Mission Memory','Fanmoot','ImmerZive','AgenCross']);
  let W=0,H=0,nodes=[],edges=[],pulses=[],mouse={x:-999,y:-999},colors={},running=true;
  let seed = 7; const rnd = () => (seed = (seed*16807) % 2147483647) / 2147483647;
  function readColors(){ colors = {blue:css('--blue'), muted:css('--muted'), ink:css('--ink'), line:css('--line')}; }
  function build(){
    const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio||1, 2);
    W = r.width; H = r.height; cv.width = W*dpr; cv.height = H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    seed = 7; nodes = [];
    const mobile = W < 860;
    const total = mobile ? 22 : 46;
    const rel = el => { const b = el.getBoundingClientRect(); return {l:b.left-r.left, t:b.top-r.top, r:b.right-r.left, b:b.bottom-r.top}; };
    const keepOut = mobile
      ? [rel(document.querySelector('.arch'))]
      : [rel(document.querySelector('.hero .wrap > div')), rel(document.querySelector('.arch')), ...[...document.querySelectorAll('.float')].filter(f => f.offsetParent).map(rel)];
    const blocked = (x,y,lab) => keepOut.some(k => x > k.l-24-(lab?120:0) && x < k.r+24 && y > k.t-24 && y < k.b+24) || (lab && x > W-130)
      || (lab && nodes.some(n => n.label && Math.abs(n.bx - x) < 130 && Math.abs(n.by - y) < 34));
    for (let i=0, tries=0; i<total && tries<4000; tries++){
      const lab = !mobile && i < labels.length ? labels[i] : null;
      const x = (0.02 + rnd()*0.96)*W, y = (0.03 + rnd()*0.94)*H;
      if (blocked(x,y,lab)) continue;
      nodes.push({bx:x, by:y, x:0, y:0, ph:rnd()*6.28, sp:0.25+rnd()*0.5, amp:4+rnd()*8, label:lab, prod:lab && products.has(lab), r: lab ? (products.has(lab)?4:2.6) : 1.6});
      i++;
    }
    edges = [];
    nodes.forEach((n,i) => {
      const d = nodes.map((m,j) => [j, (m.bx-n.bx)**2 + (m.by-n.by)**2]).filter(a => a[0]!==i).sort((a,b)=>a[1]-b[1]).slice(0,2);
      d.forEach(([j]) => { if (!edges.some(e => (e[0]===j&&e[1]===i))) edges.push([i,j]); });
    });
    pulses = edges.length ? Array.from({length: mobile?4:9}, () => ({e: Math.floor(rnd()*edges.length), t: rnd()})) : [];
  }
  function frame(time){
    const t = (time||0)/1000;
    ctx.clearRect(0,0,W,H);
    nodes.forEach(n => { n.x = n.bx + (reduce?0:Math.sin(t*n.sp+n.ph)*n.amp); n.y = n.by + (reduce?0:Math.cos(t*n.sp*0.8+n.ph)*n.amp*0.7); });
    ctx.lineWidth = 1;
    edges.forEach(([a,b]) => {
      const A=nodes[a],B=nodes[b];
      const near = Math.hypot((A.x+B.x)/2-mouse.x,(A.y+B.y)/2-mouse.y) < 160;
      ctx.strokeStyle = near ? colors.blue : colors.muted;
      ctx.globalAlpha = near ? 0.55 : 0.18;
      ctx.beginPath(); ctx.moveTo(A.x,A.y); ctx.lineTo(B.x,B.y); ctx.stroke();
    });
    ctx.globalAlpha = 1;
    if (!reduce) pulses.forEach(p => {
      p.t += 0.006; if (p.t > 1){ p.t = 0; p.e = Math.floor(Math.random()*edges.length); }
      const edge = edges[p.e]; if (!edge) return;
      const [a,b] = edge, A=nodes[a], B=nodes[b];
      ctx.fillStyle = colors.blue; ctx.globalAlpha = Math.sin(p.t*Math.PI);
      ctx.beginPath(); ctx.arc(A.x+(B.x-A.x)*p.t, A.y+(B.y-A.y)*p.t, 2.2, 0, 6.28); ctx.fill();
    });
    ctx.globalAlpha = 1;
    nodes.forEach(n => {
      const near = Math.hypot(n.x-mouse.x,n.y-mouse.y) < 140;
      ctx.fillStyle = n.prod || near ? colors.blue : colors.muted;
      ctx.globalAlpha = n.label ? 0.95 : 0.5;
      ctx.beginPath(); ctx.arc(n.x,n.y,n.r + (near?1.2:0),0,6.28); ctx.fill();
      if (n.prod){ ctx.globalAlpha = 0.25; ctx.strokeStyle = colors.blue; ctx.beginPath(); ctx.arc(n.x,n.y,n.r+5+Math.sin(t*2+n.ph)*1.5,0,6.28); ctx.stroke(); }
      if (n.label){
        ctx.globalAlpha = n.prod ? 0.9 : (near ? 0.85 : 0.5);
        ctx.fillStyle = n.prod ? colors.ink : colors.muted;
        ctx.font = (n.prod ? '500 12px ' : '11px ') + '"Fira Code", ui-monospace, monospace';
        ctx.fillText(n.label, n.x + 9, n.y + 4);
      }
    });
    ctx.globalAlpha = 1;
    if (running && !reduce) requestAnimationFrame(frame);
  }
  readColors(); build(); frame(0);
  onTheme(() => { readColors(); if (reduce || !running) frame(0); });
  new ResizeObserver(() => { build(); if (reduce || !running) frame(0); }).observe(cv);
  const heroEl = $('.hero');
  heroEl.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  heroEl.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  new IntersectionObserver(([e]) => { const was = running; running = e.isIntersecting; if (running && !was && !reduce) requestAnimationFrame(frame); }).observe(heroEl);

  } catch (err) { console.error('Hero map failed:', err); }

  /* ---------- reveal + counters ---------- */
  if (!reduce && 'IntersectionObserver' in window){
    const vh = innerHeight;
    const rvObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); rvObs.unobserve(e.target); } }), {rootMargin:'0px 0px -6% 0px'});
    document.querySelectorAll('.rv').forEach((el,i) => { if (el.getBoundingClientRect().top > vh) { rvObs.observe(el); } });
    const cObs = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; cObs.unobserve(e.target);
      const el = e.target, end = +el.dataset.count, t0 = performance.now();
      (function tick(now){ const p = Math.min(1,(now-t0)/1400), v = Math.round(end*(1-Math.pow(1-p,3))); el.textContent = v; if (p<1) requestAnimationFrame(tick); })(t0);
    }), {threshold:.6});
    document.querySelectorAll('[data-count]').forEach(el => cObs.observe(el));
  }

  /* ---------- product demos: play only while on screen ---------- */
  const vids = [...document.querySelectorAll('video.demo')];
  vids.forEach(v => { v.muted = true; v.addEventListener('click', () => v.paused ? v.play().catch(()=>{}) : v.pause()); });
  if (!reduce && 'IntersectionObserver' in window){
    const vo = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting){ v.preload = 'auto'; v.play().catch(()=>{}); } else v.pause();
    }), {threshold:.35});
    vids.forEach(v => vo.observe(v));
  }

  /* ---------- discourage saving the photos (right-click, drag, long-press) ---------- */
  document.querySelectorAll('.protect, .backdrop').forEach(el => {
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('dragstart', e => e.preventDefault());
  });

  /* ---------- Recognition coverflow ---------- */
  const awards = [
    {img:'images/awards/google-map-nominees.jpg', fit:'contain', yr:'2025', date:'August 2025', title:'Google Maps Platform Awards Nominee', org:'Google', for:'LandMappin', text:'Nominated for pushing the boundaries of what is possible with Google Maps Platform, showing exceptional creativity and technical execution.', link:'', linkText:''},
    {img:'images/awards/dexie-hackathon.jpg', yr:'2025', date:'May 2025', title:'Third Place, Dexie Global Hackathon 25', org:'Dexie', for:'CoTaskAI', text:'Third-place winner for a browser extension that showed how far Dexie Cloud can go in solving data persistence and synchronisation.', link:'https://dexie.org/', linkText:'Visit Dexie'},
    {img:'images/awards/rasa-ai.jpg', yr:'2025', date:'April 2025', title:'Best New Feature Idea', org:'Rasa Agent Building Challenge', for:'MailoBot', text:'Chosen as the best new feature idea in Rasa’s AI building challenge for its insight, practicality and potential to improve the Rasa product.', link:'https://rasa.com/blog/rasa-s-2025-agent-building-challenge-announcing-winners/', linkText:'Read the announcement'},
    {img:'images/awards/ready-tensor.jpg', yr:'2025', date:'April 2025', title:'Distinguished Applied Solution Showcase', org:'Ready Tensor, Agentic AI Innovation Challenge', for:'PDT Bot', text:'Selected from 676 entries across more than 70 countries for PDT Bot, a conversational tutor that gives students academic and emotional support.', link:'https://www.readytensor.ai/agentic-ai-2025-winners/', linkText:'See the winners'},
    {img:'images/awards/thinkers360.jpg', yr:'2023 · 2025 · 2026', date:'January 2023, April 2025 and 2026', title:'Top 50 Thought Leaders in EdTech', org:'Thinkers360', for:'Thought leadership', text:'Named three times among the top 50 thought leaders and influencers in EdTech, based on authored content, awards and recognition.', link:'https://www.thinkers360.com/tl/badge/18493/8027', linkText:'View the badge'},
    {img:'images/awards/top-executives.jpg', yr:'2015', date:'January 2015', title:'Award of Excellence', org:'The Top Executives', for:'IT & software industry', text:'Recognised among the top executives in the IT and software industry for 2015.', link:'https://www.dropbox.com/s/o41q3txvyp98oy0/TopExecutive2015.jpg?dl=0', linkText:'View the award'},
    {img:'images/awards/nacoss-merit.jpg', yr:'2014', date:'February 2014', title:'Meritorious Award', org:'NACOSS, Lagos State Polytechnic', for:'Kenaff Technology', text:'Honoured as the most supportive IT firm for contributions to the Nigeria Association of Computer Science Students, 2013/2014 session.', link:'', linkText:''},
    {img:'images/awards/nacoss-it-personel.jpg', yr:'2011', date:'October 2011', title:'Best IT Personnel', org:'NACOSS, Lagos State Polytechnic', for:'Department of Computer Science', text:'Named Best IT Personnel of the 2010/2011 session for contributions to the association and to academic growth.', link:'', linkText:''},
  ];
  const stage = $('#stage'), dots = $('#dots'), detail = $('#detail');
  const slides = awards.map((a,i) => {
    const f = document.createElement('figure'); f.className = 'slide' + (a.fit === 'contain' ? ' contain' : ''); f.setAttribute('role','group'); f.setAttribute('aria-label', `${i+1} of ${awards.length}: ${a.title}`);
    f.innerHTML = `<img src="${a.img}" alt="${a.title}, ${a.org}" draggable="false"><span class="yr">${a.yr}</span>`;
    f.addEventListener('click', () => { if (!dragMoved) go(i, true); });
    stage.appendChild(f);
    const d = document.createElement('button'); d.type='button'; d.setAttribute('role','tab'); d.setAttribute('aria-label', a.title); d.addEventListener('click', () => go(i, true)); dots.appendChild(d);
    return f;
  });
  let cur = 0, timer = null, dragMoved = false;
  const N = awards.length;
  function layout(){
    const step = Math.min(stage.clientWidth * 0.2, 150);
    slides.forEach((s,i) => {
      let d = i - cur; if (d > N/2) d -= N; if (d < -N/2) d += N;
      const a = Math.abs(d);
      s.style.transform = `translate(-50%,-50%) translateX(${d*step}px) translateZ(${-a*150}px) rotateY(${-d*30}deg)`;
      s.style.opacity = a > 2 ? 0 : 1 - a*0.22;
      s.style.filter = `brightness(${1 - a*0.22})`;
      s.style.zIndex = 100 - a;
      s.style.pointerEvents = a > 2 ? 'none' : 'auto';
      s.classList.toggle('active', d === 0);
    });
    [...dots.children].forEach((b,i) => { b.classList.toggle('on', i===cur); b.setAttribute('aria-selected', i===cur); });
    const a = awards[cur];
    detail.classList.remove('swap'); void detail.offsetWidth; detail.classList.add('swap');
    detail.innerHTML = `
      <span class="count">${String(cur+1).padStart(2,'0')} / ${String(N).padStart(2,'0')} · ${a.date}</span>
      <h3>${a.title}</h3>
      <div class="org">${a.org}</div>
      <p>${a.text}</p>
      <span class="for">For · ${a.for}</span>
      ${a.link ? `<a class="go" href="${a.link}" target="_blank" rel="noopener">${a.linkText} <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 11 11 5M6 5h5v5"/></svg></a>` : ''}`;
  }
  function go(i, user){ cur = (i + N) % N; layout(); if (user) restart(); }
  function restart(){ clearInterval(timer); if (!reduce) timer = setInterval(() => go(cur+1), 5000); }
  $('#prev').addEventListener('click', () => go(cur-1, true));
  $('#next').addEventListener('click', () => go(cur+1, true));
  stage.tabIndex = 0;
  stage.addEventListener('keydown', e => { if (e.key==='ArrowLeft') go(cur-1,true); if (e.key==='ArrowRight') go(cur+1,true); });
  const recSec = $('#recognition');
  recSec.addEventListener('pointerenter', () => clearInterval(timer));
  recSec.addEventListener('pointerleave', restart);
  let sx = null;
  stage.addEventListener('pointerdown', e => { sx = e.clientX; dragMoved = false; });
  stage.addEventListener('pointermove', e => { if (sx !== null && Math.abs(e.clientX - sx) > 8) dragMoved = true; });
  stage.addEventListener('pointerup', e => { if (sx === null) return; const dx = e.clientX - sx; if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1), true); sx = null; setTimeout(() => dragMoved = false, 0); });
  stage.addEventListener('pointercancel', () => sx = null);
  layout(); restart();
  new ResizeObserver(layout).observe(stage);

  /* ---------- Publications ---------- */
  const pubs = [
    {v:'Medium', t:'Teaming LLMs to fight hallucinations', d:'Why several language models working together beat one model checking itself, and what that means for trustworthy AI.', tags:['Multi-model systems','LLMs'], u:'https://medium.com/@iyinusa/teaming-llms-to-fight-hallucinations-a-deep-dive-into-a-new-frontier-of-model-reliability-5c81a0b12449'},
    {v:'Medium', t:'Building an offline, privacy-first AI agent', d:'Inside AgenWork, a browser agent that runs entirely on your device. No API keys, no data leaving the machine.', tags:['Gemini Nano','Multi-agent','Privacy'], u:'https://medium.com/@iyinusa/building-an-offline-privacy-first-ai-agent-a-deep-dive-into-agenwork-d41841faafc2'},
    {v:'Medium', t:'When small beats big: RL for smarter ML agents', d:'How agents that keep learning from experience can outperform much larger static models.', tags:['Reinforcement learning','Agents'], u:'https://medium.com/@iyinusa/when-small-beats-big-how-reinforcement-learning-is-powering-smarter-machine-learning-agents-6ebb57c2d3c0'},
    {v:'Medium', t:'SoGent: a multi-agent customer support platform', d:'Orchestrating specialised agents with Google ADK and Gemini for product questions, site help and comparisons.', tags:['Google ADK','Gemini','FastAPI'], u:'https://medium.com/@iyinusa/sogent-building-a-multi-agent-ai-customer-support-platform-with-google-adk-gemini-and-fastapi-bc1776cc0c9c'},
    {v:'Ready Tensor', t:'A RAG system for context-aware answers', d:'Document processing, vector embeddings and generation combined into a question-answering system grounded in your own documents.', tags:['RAG','LangChain','ChromaDB'], u:'https://app.readytensor.ai/publications/WQqk306r08hW'},
    {v:'Ready Tensor', t:'Multilingual conversational AI for customer support', d:'Research into a multilingual support chatbot built on large language models and NLP.', tags:['LLM','NLP'], u:'https://app.readytensor.ai/publications/multilingual-conversational-agent-XXKTPBulpdXW'},
    {v:'Ready Tensor', t:'A conversational tutor for academic support', d:'A Rasa-based assistant that acts as a student’s personal development tutor, offering academic and emotional support.', tags:['Rasa','Python','OpenAI'], u:'https://app.readytensor.ai/publications/conversational-pdt-assistant-rasa-beautifulsoup-openai-brRuHMVIG4rr'},
    {v:'Medium', t:'Machine learning conversational AI', d:'An LLM orchestration flow that answers from crawled website content, with FlowiseAI, OpenAI embeddings, Pinecone and Apify.', tags:['Flowise','OpenAI','Pinecone'], u:'https://medium.com/@iyinusa/machine-learning-conversational-ai-flowiseai-openai-pinecone-apify-8647aeb037c0'},
    {v:'Medium', t:'Embed a conversational chatbot on WordPress or React', d:'Practical research on chat-driven engagement to grow B2C customer satisfaction.', tags:['Dialogflow','WordPress','React'], u:'https://medium.com/@iyinusa/embed-conversational-chatbot-on-wordpress-or-reactjs-website-ad6d247b10b9'},
  ];
  const pw = $('#pubs');
  pubs.forEach(p => {
    const a = document.createElement('a'); a.className = 'pub rv' + (pw.children.length === 0 ? ' lead' : ''); a.href = p.u; a.target = '_blank'; a.rel = 'noopener';
    a.innerHTML = `<span class="venue">${p.v}</span><h3>${p.t}</h3><span class="arrow" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span><p>${p.d}</p><div class="tags">${p.tags.map(t => `<span>${t}</span>`).join('')}</div>`;
    pw.appendChild(a);
  });

  /* ---------- copy email ---------- */
  const toast = $('#toast');
  const say = m => { toast.textContent = m; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 2200); };
  $('#copyBtn').addEventListener('click', () => {
    const txt = $('#emailText').textContent;
    const fallback = () => { const r = document.createRange(); r.selectNodeContents($('#emailText')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); say('Email selected. Press Ctrl+C or ⌘C to copy'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => say('Email copied'), fallback); else fallback();
  });
  $('#yr').textContent = new Date().getFullYear();
})();
