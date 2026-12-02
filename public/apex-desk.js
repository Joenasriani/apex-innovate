(()=>{"use strict";if(document.getElementById("apex-desk"))return;
const css=document.createElement("link");css.rel="stylesheet";css.href="/apex-desk.css";document.head.append(css);
const root=document.createElement("aside");root.id="apex-desk";root.setAttribute("aria-label","Ask Apex");root.innerHTML='<div class="desk-scrim" hidden></div><section class="desk-panel" id="apex-desk-panel" role="dialog" aria-label="Ask Apex" hidden><header class="desk-head"><span class="desk-avatar" aria-hidden="true">&lt;/<span>ai</span>&gt;</span><span class="desk-title"><strong>Ask Apex</strong><small>Quick answers about our services</small></span><button type="button" class="desk-close" aria-label="Close Ask Apex"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div class="desk-log" role="log" aria-live="polite" aria-relevant="additions text"></div><form class="desk-form"><input aria-label="Ask a question" placeholder="Ask about our services…" maxlength="500" autocomplete="off" required><button class="desk-send" type="submit" aria-label="Send question"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg></button></form><p class="desk-foot">Prefer a person? <a href="https://wa.me/971586749577" target="_blank" rel="noopener">WhatsApp</a> · <a href="mailto:connect@apexinnovate.ae">Email</a></p></section><button type="button" class="desk-toggle" aria-label="Open Ask Apex" aria-expanded="false" aria-controls="apex-desk-panel"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12.5a7.5 7.5 0 0 1-11.1 6.6L4 20.5l1.4-4.6A7.5 7.5 0 1 1 20 12.5Z"/></svg><span>Ask Apex</span></button>';
document.body.append(root);
const panel=root.querySelector(".desk-panel"),toggle=root.querySelector(".desk-toggle"),close=root.querySelector(".desk-close"),log=root.querySelector(".desk-log"),form=root.querySelector("form"),input=root.querySelector("input"),send=root.querySelector(".desk-send"),scrim=root.querySelector(".desk-scrim");
let lastTopic="",lastAnswer="",busy=false;const visitorQuestions=[];
// Load the public answer bank only when needed; question text never leaves this page.
let bankPromise;
function loadBank(){if(window.ApexDeskBank)return Promise.resolve(window.ApexDeskBank);if(!bankPromise)bankPromise=new Promise((resolve,reject)=>{const s=document.createElement("script");s.src="/apex-desk-bank.js";s.onload=()=>Array.isArray(window.ApexDeskBank)?resolve(window.ApexDeskBank):reject(Error("Bank unavailable"));s.onerror=()=>{bankPromise=undefined;s.remove();reject(Error("Bank unavailable"))};document.head.append(s)});return bankPromise}
const contact={href:"/contact",label:"Discuss your project"};
const normalize=s=>s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();
const stop=new Set("a an the i we you us my our your can could would do does did is are be to for of in on with how what which who please help need want have has it that this me business company companies".split(" "));
const synonyms={websites:"website",sites:"website",site:"website",webpage:"website",automating:"automation",automate:"automation",automated:"automation",automations:"automation",apps:"application",app:"application",applications:"application",robots:"robot",robotics:"robot",videos:"video",games:"game",gaming:"game",posting:"publish",posts:"publish",publishing:"publish",posted:"publish",prototypes:"prototype",prototyping:"prototype",searches:"search",rankings:"ranking",rank:"ranking",metrics:"analytics",tracking:"tracking",analyse:"analysis",behavioral:"behavior",behavioural:"behavior",behaviour:"behavior",customers:"customer",clients:"client",tasks:"task",workflows:"workflow",documents:"document",invoices:"invoice",emails:"email",designing:"design",development:"develop",developing:"develop",building:"build",creating:"create",creation:"create"};
const words=s=>[...new Set(normalize(s).split(" ").filter(w=>w&&!stop.has(w)).map(w=>synonyms[w]||w))];
const over="We help businesses with AI implementation, automation, website and software development, digital experiences, e-commerce and marketing. What would you like to explore?";
const areas=[
["AI and automation",/\b(ai|automation|automate|agent|assistant|workflow)\b/,"We develop AI-powered applications, assistants and automation workflows tailored to business needs. Which tasks would you like to improve?"],
["Websites and SEO",/\b(website|websites|seo|search engine|analytics|tracking)\b/,"We design and develop websites, optimise search visibility and configure analytics. Are you planning a new website or improving an existing one?"],
["Digital experiences",/\b(vr|ar|game|games|prototype|prototyping|immersive|3d|animation|interactive)\b/,"We develop interactive prototypes, 3D visualisations and immersive experiences. What kind of experience do you have in mind?"],
["Social media",/\b(social media|ugc|reels|tiktok|instagram|video|videos|content)\b/,"We develop digital content and AI-assisted creative workflows, including video and supported publishing automation. What would you like to improve?"],
["Digital commerce",/\b(ecommerce|e commerce|marketplace|online store|catalogue)\b/,"We develop e-commerce platforms, marketplaces and product discovery experiences. What are you looking to build?"],
["Innovation",/\b(innovation|consultancy|strategy|business idea|feasibility)\b/,"We help explore business concepts, emerging technologies and practical development opportunities. Tell us about your objectives."]
];


const invitation="Share your requirements through our contact form, and our team will be in touch.";
const specificRoutes=[
[/\b(vr|virtual reality|headset)\b.*\b(game|games|gaming)\b|\b(game|games|gaming)\b.*\b(vr|virtual reality|headset)\b/,"APX-232"],
[/^(can (you|apex) (help (us |me )?with|do|provide|offer) seo|seo|search engine optimisation|search engine optimization)$/,"APX-197"],
[/\b(ugc|user generated content|creator style|influencer style)\b/,"APX-243"],
[/\b(ai|artificial intelligence)\b.*\b(video|videos|film|films)\b|\b(video|videos|film|films)\b.*\b(ai|artificial intelligence)\b/,"APX-242"],
[/\b(social media|instagram|tiktok)\b.*\b(posting|publishing|schedule|automation|automate)\b|\b(automate|automation|schedule)\b.*\b(social media|instagram|tiktok)\b/,"APX-251"],
[/\b(product demo|product demonstration)\b.*\b(video|videos|clip|clips)\b/,"APX-245"],
[/\b(reels|tiktok)\b.*\b(video|videos|content)\b/,"APX-240"]
];
function retrieve(question,bank,previous,last){
const q=normalize(question);
const reply=(answer,topic="",link)=>({answer,topic,link});
const prior=bank.find(e=>e.id===previous);
const handover=(prefix="")=>reply((prefix?prefix+" ":"")+invitation,previous,contact);
if(/^(hi|hello|hey|good morning|good afternoon)$/.test(q))return reply("Hello. How can we help you?",previous);
if(/^(thanks|thank you|great)$/.test(q))return reply("You're welcome.",previous);
if(/^(no|no thanks|not now|not really)$/.test(q))return reply("Of course. Feel free to ask another question.",previous);
if(/^(what (can (you|apex) do|do you (do|offer)|are your (services|capabilities)|services (do you offer|can you provide))|how can you help( me| us)?|services|capabilities|who are you|what is apex innovate|tell me about apex( innovate)?)$/.test(q))return reply(over.replace(" What would you like to explore?",""),"overview");
const exact=bank.find(e=>e.questions.some(t=>normalize(t)===q));
if(exact)return reply(exact.answer,exact.id,exact.link);
if(/[\u0600-\u06ff]/u.test(q)){
const ar=[
[/سعر|اسعار|أسعار|تكلف|ميزاني|كم تكلفة/,"تعتمد التكلفة على متطلبات المشروع ونطاق العمل. شاركنا التفاصيل عبر نموذج التواصل للحصول على عرض مناسب."],
[/مقر|اين|أين|دبي|عجمان|الامارات|الإمارات/,"شركة Apex Innovate مسجلة في عجمان، الإمارات العربية المتحدة."],
[/تدريب|ورشة|ورش|دورة/,"يمكننا مناقشة احتياجات فريقكم التدريبية والاستشارية وتحديد النطاق المناسب."],
[/موقع|مواقع|متجر|ويب/,"نصمم ونطور المواقع والمنصات الرقمية والمتاجر الإلكترونية وفق متطلبات المشروع."],
[/ذكاء|اتمتة|أتمتة|روبوت|مساعد/,"نطور حلول الذكاء الاصطناعي وأتمتة العمليات والمساعدات الرقمية وفق احتياجات العمل."],
[/مدة|وقت|متى/,"يعتمد الجدول الزمني على نطاق المشروع ومتطلباته."],
[/مرحبا|مرحباً|السلام عليكم|اهلا|أهلا/,"مرحباً، كيف يمكننا مساعدتك؟"]
];const hit=ar.find(([pattern])=>pattern.test(q));return reply(hit?hit[1]:"نقدم خدمات الذكاء الاصطناعي وتطوير البرمجيات والتجارب الرقمية والتجارة والتسويق. شاركنا متطلبات مشروعك عبر نموذج التواصل.","arabic",contact);
}
const buyer=[
[/\b(pricing|prices|rates|cost|budget|quote|quotation)\b/,"Pricing depends on the scope, requirements and deliverables. Share your project details for a tailored proposal.","pricing"],
[/\b(based|location|located|office|headquarters|dubai|ajman)\b.*\b(you|apex|company|office|dubai|ajman)\b|\b(you|apex|company)\b.*\b(based|located|office|dubai|ajman)\b/,"Apex Innovate FZE LLC is registered in Ajman, United Arab Emirates. Contact us to discuss your project location and delivery requirements.","location"],
[/\b(arabic|multilingual|bilingual)\b.*\b(chatbot|assistant|agent)\b|\b(chatbot|assistant|agent)\b.*\b(arabic|multilingual|bilingual)\b/,"We develop multilingual digital assistants, including Arabic and English, with language and accuracy testing suited to each project.","multilingual"],
[/\b(founder|who founded)\b/,"Apex Innovate was founded by Joseph Ribal Nasr. His professional website is joenasr.me.","founder"],
[/\b(nda|ndas|non disclosure|confidentiality agreement)\b/,"We can discuss confidentiality and NDA requirements before sensitive project details are shared.","confidentiality"],
[/\b(training|workshop|workshops|upskilling|teach|course|courses)\b/,"We can discuss tailored AI workshops, staff training and advisory sessions based on your team's objectives and requirements.","training"],
[/\b(when can|how soon|how long|timeline|turnaround|delivery time|deadline)\b/,"Project schedules depend on the scope and availability. Share your requirements so we can agree on a realistic timeline.","timeline"]
];const buyerMatch=buyer.find(([pattern])=>pattern.test(q));if(buyerMatch)return reply(buyerMatch[1],buyerMatch[2],buyerMatch[2]==="founder"?{href:"/terms#company-information",label:"Company information"}:contact);
if(/\b(email|e mail|whatsapp|phone number|telephone|located|location|address|where .{0,30}based)\b/.test(q)&&/\b(your|apex|you|company|where)\b/.test(q)&&!/\b(automation|automate|workflow|campaign|marketing|robot|robomarket|ideavent|visual framework)\b/.test(q)){
if(/\b(whatsapp|phone number|telephone)\b/.test(q))return reply("WhatsApp: UAE +971 58 674 9577; Lebanon +961 76 713 497.",previous,{href:"/contact",label:"View contact channels"});
if(/\b(email|e mail)\b/.test(q))return reply("Our business enquiries email is connect@apexinnovate.ae.",previous,{href:"mailto:connect@apexinnovate.ae",label:"Send an email"});
return reply("Apex Innovate FZE LLC is registered in Ajman, United Arab Emirates.",previous,{href:"/contact",label:"View contact information"});}
const commercial=/\b(how much|what (is|are) (your|the) (price|prices|pricing|rates)|pricing for|cost of|budget for|request (a |an )?(quote|quotation|proposal|meeting)|schedule a meeting|contact (you|your team|apex)|hire you|get started|how (do|can) (i|we) start|speak to (someone|your team)|work with you|how long|timeline)\b/.test(q);
if(commercial)return handover(/\b(how much|cost|pricing|price|budget|quote|quotation|proposal)\b/.test(q)?"Pricing depends on your project requirements.":/\b(timeline|how long)\b/.test(q)?"Timelines depend on the project scope.":"");
const route=specificRoutes.find(([pattern])=>pattern.test(q));
if(route){const e=bank.find(e=>e.id===route[1]);if(e)return reply(e.answer,e.id,e.link)}
const brief=/^(yes|yeah|yep|sure|certainly|absolutely|of course|ok|okay|sounds good|yes please|both|go ahead|please do|interested|tell me more|how does (it|that) work|how would that work|can you explain|can you do that|how|my company|our company|my business|our business|for (my|our) (company|business|brand|product|team))$/.test(q);
if(brief){if(previous&&previous!=="overview")return handover(prior&&prior.id==="APX-243"?"We can tailor creator-style videos to your brand and audience.":"We can discuss an approach suited to your business.");return reply("Our services cover AI, automation, websites, digital experiences, e-commerce and marketing. Ask about any of these areas.","overview")}
const qt=words(q);const score=t=>{if(normalize(t)===q)return 100;const a=words(t),n=a.filter(w=>qt.includes(w)).length;if(!n||!qt.length)return 0;if(n===1&&(qt.length>1||a.length>1))return 0;return 20*n/(a.length+qt.length)};
const ranked=bank.map(e=>({e,score:Math.max(...e.questions.map(score))})).sort((a,b)=>b.score-a.score);
const first=ranked[0],second=ranked[1];
if(first&&first.score>=7.5&&(first.score===100||first.score-(second?.score||0)>=0.7)){const e=first.e;return reply(e.answer,e.id,e.link)}
const area=areas.find(a=>a[1].test(q));if(area)return reply(area[2].split(/(?<=\.) (?=Which|Are|What|Tell)/)[0],area[0]);
if(previous&&previous!=="overview")return handover("Our team can discuss a solution suited to your objectives.");
return reply("Apex Innovate offers AI, software, creative technology, commerce and marketing solutions. For a specific requirement, our team can assist.",previous,contact);
}

function append(message,user=false,link,existing){const el=existing||document.createElement("p");el.removeAttribute("aria-label");el.className="desk-msg"+(user?" desk-user":"");el.textContent=message;if(link){const a=document.createElement("a");a.href=link.href;a.textContent=link.label;el.append(a);if(link.href==="/contact"&&visitorQuestions.length){const share=document.createElement("a");share.href="/contact";share.textContent="Include my questions";share.addEventListener("click",()=>{try{sessionStorage.setItem("apex-desk-enquiry",visitorQuestions.join("\n").slice(0,1800))}catch{}});el.append(share)}}if(!existing)log.append(el);log.scrollTop=log.scrollHeight;return el}
append("Hello. Ask about our services, or pick a topic below.");
// Suggested questions: each one is answered by the same local answer library as typed questions.
const chips=document.createElement("div");chips.className="desk-chips";
[["What do you offer?","What do you offer?"],["AI training for teams","Do you run AI training workshops?"],["How do we get started?","How do we get started?"],["WhatsApp contact","What is your WhatsApp number?"]].forEach(([label,question])=>{const b=document.createElement("button");b.type="button";b.className="desk-chip";b.textContent=label;b.addEventListener("click",()=>{if(busy)return;input.value=question;form.requestSubmit()});chips.append(b)});
log.append(chips);
function setOpen(open){panel.hidden=!open;scrim.hidden=!open;root.classList.toggle("is-open",open);if(open)loadBank().catch(()=>{});toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"Close Ask Apex":"Open Ask Apex");if(open){if(matchMedia("(pointer:fine)").matches)input.focus();log.scrollTop=log.scrollHeight}else toggle.focus()}
// Phones: tuck the launcher away while scrolling down; bring it back on pause, scroll up, near the page end or focus.
{const small=matchMedia("(max-width:600px)"),still=matchMedia("(prefers-reduced-motion:reduce)");let lastY=scrollY,timer;const show=()=>root.classList.remove("is-tucked");addEventListener("scroll",()=>{const y=scrollY,end=document.documentElement.scrollHeight-innerHeight-120;if(!small.matches||still.matches||!panel.hidden||y>=end){show();lastY=y;return}if(y>lastY+6)root.classList.add("is-tucked");else if(y<lastY-6)show();lastY=y;clearTimeout(timer);timer=setTimeout(show,700)},{passive:true});toggle.addEventListener("focus",show)}
toggle.addEventListener("click",()=>setOpen(panel.hidden));close.addEventListener("click",()=>setOpen(false));scrim.addEventListener("click",()=>setOpen(false));root.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden)setOpen(false)});
form.addEventListener("submit",async e=>{e.preventDefault();const question=input.value.trim();if(!question||busy)return;visitorQuestions.push(question);chips.remove();append(question,true);input.value="";busy=true;send.disabled=true;const typing=append("…");typing.classList.add("desk-typing");typing.setAttribute("aria-label","Preparing an answer");const started=performance.now();const waitForReply=async(length)=>{const delay=Math.min(1600,Math.max(650,500+length*4));await new Promise(resolve=>setTimeout(resolve,Math.max(0,delay-(performance.now()-started))));};try{const result=retrieve(question,await loadBank(),lastTopic,lastAnswer);lastTopic=result.topic||lastTopic;if(result.answer===lastAnswer&&!result.link){result.answer=invitation;result.link=contact;}lastAnswer=result.answer;await waitForReply(result.answer.length);append(result.answer,false,result.link,typing)}catch{await waitForReply(80);append("For assistance, please share your requirements through our contact form.",false,{href:"/contact",label:"Discuss your project"},typing)}finally{busy=false;send.disabled=false;if(!panel.hidden&&matchMedia("(pointer:fine)").matches)input.focus()}});
})();