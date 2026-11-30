import { capabilities, companyPositioning, companyEmail, approach } from "@/data/config";
import { ventures } from "@/data/ventures";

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
topic:name,terms:[name,...aliases[index],...services],answer:description,link:contact
}));
for(const v of Object.values(ventures)) entries.push({topic:v.name,terms:[v.name,...(v.name==="RoboMarket"?["robot","robotics","robots"]:v.name==="IdeaVent"?["event planning","event concept","event production"]:["psychology","behavioral analysis","visual thinking","concept organization"])],answer:v.detail,link:{href:v.url,label:"Explore "+v.name}});
entries.push(
{topic:"company",terms:["what do you do","who are you","what does apex do","about apex","company","services","capabilities"],answer:companyPositioning.description+" We bring together AI, software, creative technology, digital commerce and marketing.",link:{href:"/#capabilities",label:"Explore our capabilities"}},
{topic:"approach",terms:["how do you work","your approach","development process"],answer:approach.map(([name])=>name).join(", ")+". We shape each project around your objectives.",link:contact},
{topic:"contact",terms:["contact","email","meeting","speak to someone","get in touch","phone","whatsapp"],answer:"Share your requirements through our contact form or email "+companyEmail+".",link:contact},
{topic:"location",terms:["where are you based","location","where is apex","registered"],answer:"Apex Innovate is registered in Ajman, United Arab Emirates.",link:{href:"/contact",label:"Contact us"}},
{topic:"pricing",terms:["price","pricing","cost","quote","quotation","budget","how much","timeline","how long","proposal"],answer:"Pricing and timelines depend on your project requirements. "+handover,link:contact},
{topic:"partnership",terms:["partner","partnership","collaboration","collaborate","investment","work together"],answer:"We welcome business collaboration and partnership opportunities. "+handover,link:contact}
);
const normalize=(value:string)=>value.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const contains=(q:string,t:string)=>(" "+q+" ").includes(" "+normalize(t)+" ");
export async function POST(request:Request){
const headers={"Cache-Control":"no-store","X-Robots-Tag":"noindex"};
let body;try{body=await request.json()}catch{return Response.json({error:"Invalid request"},{status:400,headers})}
if(!body||typeof body.question!=="string"||!body.question.trim()||body.question.length>500)return Response.json({error:"Invalid question"},{status:400,headers});
const q=normalize(body.question);
if(/^(hello|hi|hey|good morning|good afternoon)$/.test(q))return Response.json({answer:"Hello. What would you like to explore?"},{headers});
const ranked=entries.map(e=>({e,score:Math.max(0,...e.terms.map(t=>contains(q,t)?normalize(t).split(" ").length*3+normalize(t).length/100:0))})).sort((a,b)=>b.score-a.score);
const followup=/^(and |what about |how about |can you do that|tell me more|how does it work|how do we start)/.test(q);
const match=ranked[0]?.score>0?ranked[0].e:followup&&typeof body.topic==="string"?entries.find(e=>e.topic===body.topic):undefined;
return Response.json(match?{answer:match.answer,topic:match.topic,link:match.link}:{answer:handover,link:contact},{headers});
}