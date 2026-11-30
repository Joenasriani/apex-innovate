(()=>{"use strict";if(document.getElementById("apex-desk"))return;
const css=document.createElement("link");css.rel="stylesheet";css.href="/apex-desk.css";document.head.append(css);
const root=document.createElement("aside");root.id="apex-desk";root.setAttribute("aria-label","Apex Desk");root.innerHTML='<section class="desk-panel" id="apex-desk-panel" aria-label="Apex Desk conversation" hidden><header class="desk-head"><span>Apex Desk</span><button type="button" class="desk-close" aria-label="Minimize Apex Desk">−</button></header><div class="desk-log" role="log" aria-live="polite" aria-relevant="additions"></div><form class="desk-form"><input aria-label="Ask a question" placeholder="Ask a question..." maxlength="500" autocomplete="off" required><button class="desk-send" type="submit" aria-label="Send question">↑</button></form></section><button type="button" class="desk-toggle" aria-label="Open Apex Desk" aria-expanded="false" aria-controls="apex-desk-panel">+</button>';
document.body.append(root);
const panel=root.querySelector(".desk-panel"),toggle=root.querySelector(".desk-toggle"),close=root.querySelector(".desk-close"),log=root.querySelector(".desk-log"),form=root.querySelector("form"),input=root.querySelector("input"),send=root.querySelector(".desk-send");
let lastTopic="",lastAnswer="",busy=false;
// Load the public answer bank only when needed; question text never leaves this page.
let bankPromise;
function loadBank(){if(window.ApexDeskBank)return Promise.resolve(window.ApexDeskBank);if(!bankPromise)bankPromise=new Promise((resolve,reject)=>{const s=document.createElement("script");s.src="/apex-desk-bank.js";s.onload=()=>Array.isArray(window.ApexDeskBank)?resolve(window.ApexDeskBank):reject(Error("Bank unavailable"));s.onerror=()=>{bankPromise=undefined;s.remove();reject(Error("Bank unavailable"))};document.head.append(s)});return bankPromise}
const contact={href:"/contact",label:"Discuss your project"};
const normalize=s=>s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const stop=new Set("a an the i we you us my our your can could would do does did is are be to for of in on with how what which who please help need want have has it that this me business company companies".split(" "));
const synonyms={websites:"website",sites:"website",site:"website",webpage:"website",automating:"automation",automate:"automation",automated:"automation",automations:"automation",apps:"application",app:"application",applications:"application",robots:"robot",robotics:"robot",videos:"video",games:"game",gaming:"game",posting:"publish",posts:"publish",publishing:"publish",posted:"publish",prototypes:"prototype",prototyping:"prototype",searches:"search",rankings:"ranking",rank:"ranking",metrics:"analytics",tracking:"tracking",analyse:"analysis",behavioral:"behavior",behavioural:"behavior",behaviour:"behavior",customers:"customer",clients:"client",tasks:"task",workflows:"workflow",documents:"document",invoices:"invoice",emails:"email",designing:"design",development:"develop",developing:"develop",building:"build",creating:"create",creation:"create"};
const words=s=>[...new Set(normalize(s).split(" ").filter(w=>w&&!stop.has(w)).map(w=>synonyms[w]||w))];
const over="We help businesses with AI implementation, automation, website and software development, digital experiences, e-commerce and marketing. What would you like to explore?";
const areas=[
["AI and automation",/\b(ai|automation|automate|agent|assistant|workflow)\b/,"We develop AI-powered applications, assistants and automation workflows tailored to business needs. Which tasks would you like to improve?"],
["Websites and SEO",/\b(website|websites|seo|search engine|analytics|tracking)\b/,"We design and develop websites and explore search visibility, analytics and customer tracking. Are you planning a new website or improving an existing one?"],
["Digital experiences",/\b(vr|ar|game|games|prototype|prototyping|immersive|3d|animation|interactive)\b/,"We develop interactive prototypes, 3D visualizations and immersive experiences. What kind of experience do you have in mind?"],
["Social media",/\b(social media|ugc|reels|tiktok|instagram|video|videos|content)\b/,"We develop digital content and AI-assisted creative workflows, including video and supported publishing automation. What would you like to improve?"],
["Digital commerce",/\b(ecommerce|e commerce|marketplace|online store|catalogue)\b/,"We develop e-commerce platforms, marketplaces and product discovery experiences. What are you looking to build?"],
["Innovation",/\b(innovation|consultancy|strategy|business idea|feasibility)\b/,"We help explore business concepts, emerging technologies and practical development opportunities. Tell us about your objectives."]
];

const prompts={
"overview":"Which area interests you most: AI and automation, websites, digital experiences, e-commerce or marketing?",
"AI and automation":"Which tasks would you like to automate: customer enquiries, documents, reporting or another business process?",
"Websites and SEO":"Do you need a new website, improvements to an existing website, or SEO and analytics?",
"Digital experiences":"Are you interested in interactive prototypes, games, 3D visualization or immersive experiences?",
"Social media":"Would you like help with video production, content creation or automated publishing?",
"Digital commerce":"Are you planning an online store, a marketplace or improvements to an existing platform?",
"Innovation":"Tell us briefly about your business idea or the challenge you would like to solve."
};
function nextStep(q,previous,bank,last){
const affirmative=/^(yes|yeah|yep|sure|certainly|absolutely|of course|ok|okay|sounds good|yes please|both|go ahead|please do|interested|tell me more|how does (it|that) work|how would that work|can you explain|can you do that|how)$/.test(q);
if(!affirmative)return null;
if(last&&last.includes("contact form"))return {answer:"You can share your details using the contact form.",topic:previous,link:contact};
const entry=bank.find(e=>e.id===previous);
if(entry)return {answer:"Tell us a little about your project or the result you want to achieve.",topic:previous};
let answer=prompts[previous]||prompts.overview;
if(answer===last)answer="Tell us briefly about your business and what you would like to achieve.";
if(answer===last)return {answer:"Share your requirements through our contact form, and our team will be in touch.",topic:previous,link:contact};
return {answer,topic:previous||"overview"};
}

function retrieve(question,bank,previous,last){
const q=normalize(question);
const reply=(answer,topic="",link)=>({answer,topic,link});
if(/^(hi|hello|hey|good morning|good afternoon)$/.test(q))return reply("Hello. What would you like to explore?",previous);
if(/^(thanks|thank you|great)$/.test(q))return reply("You're welcome. Is there anything else you'd like to explore?",previous);
if(/^(what (can (you|apex) do|do you (do|offer)|are your (services|capabilities)|services (do you offer|can you provide))|how can you help( me| us)?|services|capabilities|who are you|what is apex innovate|tell me about apex( innovate)?)$/.test(q))return reply(over,"overview");
const follow=nextStep(q,previous,bank,last);if(follow)return follow;
if(/^(no|no thanks|not now|not really)$/.test(q))return reply("Of course. If you have another question, feel free to ask.", "overview");
const commercial=/\b(how much|cost|pricing|price|budget|quote|quotation|proposal|timeline|how long|meeting|contact|hire|get started|how (do|can) (i|we) start|speak to (someone|your team)|work with you)\b/.test(q);
if(commercial){const pricing=/\b(how much|cost|pricing|price|budget|quote|quotation|proposal)\b/.test(q),timing=/\b(timeline|how long)\b/.test(q);return reply((pricing?"Pricing depends on your project requirements. ":timing?"Timelines depend on the scope of your project. ":"")+"Share your requirements through our contact form, and our team will be in touch.",previous,contact)}
const qt=words(q);const score=t=>{if(normalize(t)===q)return 100;const a=words(t),n=a.filter(w=>qt.includes(w)).length;if(!n||!qt.length)return 0;if(n===1&&(qt.length>1||a.length>1))return 0;return 20*n/(a.length+qt.length)};
const ranked=bank.map(e=>({e,score:Math.max(...e.questions.map(score))})).sort((a,b)=>b.score-a.score);
const first=ranked[0],second=ranked[1];
if(first&&first.score>=7.5&&(first.score===100||first.score-(second?.score||0)>=0.7)){const e=first.e;return reply(e.answer,e.id,e.link)}
const area=areas.find(a=>a[1].test(q));
if(area)return reply(area[2],area[0]);
if(/^(tell me more|how does (it|that) work|how would that work|can you explain|what about that|can you do that|yes|both|sure|how)$/ .test(q)&&previous){const entry=bank.find(e=>e.id===previous);const prior=areas.find(a=>a[0]===previous);return reply(prior?prior[2]:entry?"What would you like to know about this in more detail? We can discuss the approach or your project requirements.":over,previous)}
return reply("Could you tell us a little more about what you would like to achieve? We can help explore the right approach.",previous);
}

function append(message,user=false,link){const el=document.createElement("p");el.className="desk-msg"+(user?" desk-user":"");el.textContent=message;if(link){const a=document.createElement("a");a.href=link.href;a.textContent=link.label;el.append(a)}log.append(el);log.scrollTop=log.scrollHeight}
append("Hello. How can we help you?");
function setOpen(open){panel.hidden=!open;if(open)loadBank().catch(()=>{});toggle.textContent=open?"−":"+";toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"Minimize Apex Desk":"Open Apex Desk");if(open){if(matchMedia("(pointer:fine)").matches)input.focus();log.scrollTop=log.scrollHeight}else toggle.focus()}
toggle.addEventListener("click",()=>setOpen(panel.hidden));close.addEventListener("click",()=>setOpen(false));root.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden)setOpen(false)});
form.addEventListener("submit",async e=>{e.preventDefault();const question=input.value.trim();if(!question||busy)return;append(question,true);input.value="";busy=true;send.disabled=true;try{const result=retrieve(question,await loadBank(),lastTopic,lastAnswer);lastTopic=result.topic||lastTopic;if(result.answer===lastAnswer){result.answer="Tell us a little more about your requirements so we can guide you further.";}lastAnswer=result.answer;append(result.answer,false,result.link)}catch{append("For assistance, please share your requirements through our contact form.",false,{href:"/contact",label:"Discuss your project"})}finally{busy=false;send.disabled=false;if(!panel.hidden&&matchMedia("(pointer:fine)").matches)input.focus()}});
})();