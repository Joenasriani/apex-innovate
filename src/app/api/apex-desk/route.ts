import { capabilities, companyEmail, approach } from "@/data/config";
import { ventures } from "@/data/ventures";
import { deskQuestions } from "@/data/desk-questions";

type Link = { href: string; label: string };
type Entry = { topic: string; terms: string[]; answer: string; link?: Link };
const contact = { href: "/contact", label: "Discuss your project" };
const handover = "Share your requirements through our contact form, and our team can discuss a suitable solution.";
const aliases = [
["ai","artificial intelligence","automation","automate","agent","assistant","workflow","repetitive tasks","document processing"],
["innovation","strategy","consultancy","feasibility","business idea","transformation","research"],
["software","website","web app","application","prototype","dashboard","development","saas","ux","interface"],
["creative technology","virtual reality","vr","ar","3d","animation","immersive","interactive experience","game","gamification","simulation"],
["commerce","online store","marketplace","ecommerce","e-commerce","catalogue","shopping","payment"],
["marketing","brand","advertising","campaign","social media","content","ugc","seo","analytics","tracking","search visibility"]
];
const entries: Entry[] = capabilities.map(([name, description, services], index)=>({
topic:name,terms:[name,...aliases[index],...services],answer:description
}));
for(const v of Object.values(ventures)) entries.push({topic:v.name,terms:[v.name,...(v.name==="RoboMarket"?["robot","robotics","robots"]:v.name==="IdeaVent"?["event planning","event concept","event production"]:["psychology","behavioral analysis","visual thinking","concept organization"])],answer:v.detail,link:{href:v.url,label:"Explore "+v.name}});
entries.push(
{topic:"company",terms:["what can you do","what can apex do","what do you offer","what services do you offer","how can you help","what do you do","who are you","what does apex do","about apex","company","services","capabilities"],answer:"We help businesses with AI implementation, automation, website and software development, digital experiences, e-commerce and marketing. What would you like to explore?",link:{href:"/#capabilities",label:"Explore our capabilities"}},
{topic:"approach",terms:["how do you work","your approach","development process"],answer:approach.map(([name])=>name).join(", ")+". We shape each project around your objectives.",link:contact},
{topic:"contact",terms:["contact","email","meeting","speak to someone","get in touch","phone","whatsapp"],answer:"Share your requirements through our contact form or email "+companyEmail+".",link:contact},
{topic:"location",terms:["where are you based","location","where is apex","registered"],answer:"Apex Innovate is registered in Ajman, United Arab Emirates.",link:{href:"/contact",label:"Contact us"}},
{topic:"pricing",terms:["price","pricing","cost","quote","quotation","budget","how much","timeline","how long","proposal"],answer:"Pricing and timelines depend on your project requirements. "+handover,link:contact},
{topic:"partnership",terms:["partner","partnership","collaboration","collaborate","investment","work together"],answer:"We welcome business collaboration and partnership opportunities. "+handover,link:contact}
);
const normalize=(value:string)=>value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g," ").trim();
const contains=(q:string,t:string)=>(" "+q+" ").includes(" "+normalize(t)+" ");
const stop=new Set("can could would do does did you your our my we i me us a an the to for of in on with how what is are be it that this have help need want please business company".split(" "));
const stem=(s:string)=>s.replace(/(?:ing|ed|s)$/,"").replace(/automat(?:e|ion)$/,"automat");
const tokens=(s:string)=>[...new Set(normalize(s).split(" ").filter(w=>w&&!stop.has(w)).map(stem))];
function similarity(q:string,t:string){if(normalize(q)===normalize(t))return 100;const a=tokens(q),b=tokens(t);if(!a.length||!b.length)return 0;const n=a.filter(w=>b.includes(w)).length;return n>=2?12*n/(Math.sqrt(a.length*b.length)):0}
const overview=entries.find(e=>e.topic==="company")!;
export async function POST(request:Request){
const headers={"Cache-Control":"no-store","X-Robots-Tag":"noindex"};
let body;try{body=await request.json()}catch{return Response.json({error:"Invalid request"},{status:400,headers})}
if(!body||typeof body.question!=="string"||!body.question.trim()||body.question.length>500)return Response.json({error:"Invalid question"},{status:400,headers});
const q=normalize(body.question);
const reply=(answer:string,topic?:string,link?:Link)=>Response.json({answer,topic,link},{headers});
if(/^(hello|hi|hey|good morning|good afternoon)$/.test(q))return reply("Hello. What would you like to explore?");
if(/^(thanks|thank you|great|ok|okay)$/.test(q))return reply("You're welcome. Is there anything else you'd like to explore?",body.topic);
if(/^(what can (you|apex) do|what do you do|what do you offer|what services (do you offer|can you provide)|how can you help( me| us)?|what are your (services|capabilities)|services|capabilities)$/.test(q))return reply(overview.answer,overview.topic);
const previous=typeof body.topic==="string"?entries.find(e=>e.topic===body.topic):undefined;
const commercial=/\b(price|pricing|cost|quote|quotation|budget|how much|timeline|how long|proposal|meeting|contact|hire|work with you|get started|how (do|can) (i|we) start)\b/.test(q);
const specific=deskQuestions.map(e=>({e,score:Math.max(...e.questions.map(t=>similarity(q,t)))})).sort((a,b)=>b.score-a.score)[0];
const ranked=entries.map(e=>({e,score:Math.max(0,...e.terms.map(t=>contains(q,t)?normalize(t).split(" ").length*3+normalize(t).length/100:0))})).sort((a,b)=>b.score-a.score);
if(specific&&specific.score>=7.5){const e=specific.e;return reply(e.answer,e.topic,e.link??(commercial?contact:undefined))}
if(commercial){const e=ranked.find(x=>x.e.topic==="pricing"&&x.score>0)?.e;return reply(e?.answer??handover,previous?.topic??"contact",contact)}
const match=ranked[0]?.score>0?ranked[0].e:undefined;
if(match&&match.topic!=="company")return reply(match.answer,match.topic,match.link);
if(previous&&/^(and |what about |how about |can you do that|tell me more|how does it work|how would that work)/.test(q)){
const capability=capabilities.find(([name])=>name===previous.topic);
return reply(capability?"We can explore "+capability[2].slice(0,3).join(", ").toLowerCase()+". Which area interests you most?":previous.answer,previous.topic,previous.link)}
if(match)return reply(match.answer,match.topic,match.link);
return reply("Could you tell us a little more about what you would like to achieve? We can help explore the right approach.",previous?.topic);
}