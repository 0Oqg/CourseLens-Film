/** Rehearsed, offline client only. The product's real React UI, PDF.js and styles are imported unchanged. */
import {client} from '@ui/client';
const params=new URLSearchParams(location.search);
const scene=params.get('scene') || 'main';
const evidence=await (await fetch('/local/evidence.json')).json();
localStorage.setItem('courselens.theme',params.get('theme')==='dark'?'dark':'light');
const slideName='5. Moving into Design',bookName='OOAD, UP and UML';
const course={name:'系统分析与设计',id:'sad',slidesCount:1,textbookCount:1,recentDocument:slideName,recentPageNumber:27};
const initialQuestion='读这张图，先看哪里？';
const followQuestion='那谁负责验证密码？';
const compareQuestion='同一次登录，为什么要画两张图？';
const agentQuestion='放大看第 2 步，再对照教材，解释这条箭头。';
const instruction='把这两页整理成一份复习笔记。';
const draft={title:'一次登录，两张图',text:'**组件图 · 谁负责什么**\n\n登录接口接收请求，安全组件负责验证凭据。\n\n**动态图 · 谁先调用谁**\n\n验证成功后，安全组件签发令牌，登录接口再把它交还给页面。',draftKey:'draft-0',reviewEnabled:false,reviewAt:null};
Object.assign(window,{filmPrompts:{initialQuestion,followQuestion,compareQuestion,agentQuestion,instruction,claim:evidence.claim,quote:evidence.quote}});
const page=(id:string)=>({id,courseId:course.id,versionId:id.startsWith('b')?'book':'slides',number:Number(id.slice(1)),text:evidence.texts[id]||''});
const docs=[{name:slideName,id:'slides',role:'slides',pagesTotal:59},{name:bookName,id:'book',role:'textbook',pagesTotal:81}].map(d=>({...d,courseId:course.id,status:'ready',format:'pdf',pagesDone:d.pagesTotal,pages:Array.from({length:d.pagesTotal},(_,j)=>page((d.id==='slides'?'p':'b')+(j+1)))}));
const joint={id:'joint',courseId:'sad',versionId:'slides',kind:'joint',role:'slides',pages:[page('p27'),page('p28')],anchorId:'p27',title:'联合讨论 · 第 27–28 页',name:slideName};
const model={ref:'local-film',label:'DeepSeek V4.1 Flash',provider:'同济平台',vision:true,levels:['none'],effortLabels:{none:'默认'}};
const manifest={mode:'openai-compatible',model:model.label,endpoint:model.provider,executionMode:'agent',blocks:[],omissions:[],externalSearch:'disabled'};
const source=(id:string,quote:string)=>({...page(id),pageId:id,name:id.startsWith('b')?bookName:slideName,role:id.startsWith('b')?'textbook':'slides',kind:id.startsWith('b')?'page':'image',quote});
const ref28=source('p28','2: Validates credentials using');
const ref33=source('b33','Messages\nShow data exchanged\nbetween objects');
const ref73=source('b73',evidence.quote);
const makeStep=(id:number,toolName:string,args:any,sources:any[]=[])=>({id:'step-'+id,stepIndex:id,kind:'tool',toolName,status:'completed',arguments:args,evidenceRefs:[],resultSummary:{sources}});
const steps=[makeStep(1,'view_page',{page_number:28}),makeStep(2,'view_region',{page_number:28,region:{x:.38,y:.26,width:.14,height:.39}}),makeStep(3,'search_textbook',{query:'Messages'},[ref33]),makeStep(4,'read_textbook',{page_number:73},[ref73]),makeStep(5,'verify_claim',{})];
function turn(id:string,question:string,answer:string,baseRevision=0,extra={}){
 return {id,question,answer,baseRevision,action:'ask',manifest,executionMode:'agent',status:'completed',...extra};
}
const first=turn('read27',initialQuestion,'**先看组件各自的职责。**\n\n找到 Sign In API，再沿虚线找到 Security Component。前者接收登录请求，后者负责验证凭据。');
const second=turn('read28',initialQuestion,'**先看箭头上的编号。**\n\n从第 1 步提交凭据，到第 6 步返回会话令牌。按编号读，就能还原一次登录的全过程。');
const follow=turn('password',followQuestion,'**安全组件（Security Component）。**\n\n看登录接口下方的虚线。它把凭据交给安全组件验证，数据库则提供用户记录。',1);
const alt=turn('adapter','为什么要多放一个适配器？','**把外部系统的变化留在边界上。**\n\n右侧的 Core Banking System Adapter 负责对接核心银行系统。外部接口改变时，可以先从这里调整。');
const comparison=turn('compare',compareQuestion,'**第 27 页看职责，第 28 页看顺序。**\n\n组件图告诉你谁负责验证。动态图再把这次登录拆成六步，连起请求和返回。');
const response=turn('agent',agentQuestion,'**第 2 步，登录接口把凭据交给安全组件验证。**\n\n消息箭头说明了对象之间传递的内容。读图时，可以先问：谁发出请求，谁接收？',1,{steps,report:{citations:[ref28,ref33,ref73]}});
const bookTurn=turn('evidence73','接口和内部结构分别在说明什么？','**接口说明职责，内部结构说明实现。**\n\n'+evidence.claim,0,{report:{citations:[ref73]}});
const threads:any={
 p27:{id:'p27',title:'组件图里的职责',turns:scene==='empty'?[]:[first]},
 p28:{id:'p28',title:'一次登录的六个步骤',turns:[second]},
 alt:{id:'alt',title:'适配器为什么放在边界上？',turns:[alt]},
 joint:{id:'joint',title:joint.title,turns:scene==='notes'||scene==='agent'?[comparison]:[]},
 b73:{id:'b73',title:'接口与实现',turns:[bookTurn]},
};
let hasJoint=['notes','agent'].includes(scene),compacted=false,publishedDraft=false;
const thread=(id:string)=>{const t=threads[id]||{id,title:'本页对话',turns:[]}; return {...t,turns:[...t.turns],latest:t.turns.at(-1)||null,revision:t.turns.length}};
const summary=(id:string)=>{const t=thread(id);return {id,title:t.title,turnCount:t.turns.length,updatedAt:'2026-12-21T09:20:00+08:00'}};
const pending=new Map<string,{thread:string,reply:any}>();
let advance:()=>void;
const waitForDirector=()=>new Promise<void>(resolve=>{advance=resolve});
Object.assign(window,{advanceFilm:()=>advance()});

const demo:any={
 courses:async()=>({courses:[course],lastCourseId:'sad',recentReadings:[{courseId:course.id,pageId:'p27',name:slideName,number:27}],reviews:[]}),
 course:async()=>({...course,documents:docs,lastPageId:'p27'}),page:async(id:string)=>page(id),version:async(id:string)=>docs.find(d=>d.id===id),
 pdfUrl:(id:string)=>'/local/'+id+'.pdf',prefetch:async()=>{},remember:async()=>{},comparison:async()=>{},
 formulas:async()=>({available:true,textAvailable:true,formulas:[]}),providerSettings:async()=>({models:[model],active:model.ref}),
 searchStatus:async()=>({configured:true,workspaceKey:true}),notes:async()=>[],marks:async()=>[],courseNotes:async()=>[],allMarks:async()=>[],
 thread:async(id:string)=>thread(id),threadById:async(id:string)=>thread(id),joint:async()=>joint,jointHistory:async()=>thread('joint'),jointThreads:async()=>hasJoint?[joint]:[],
 createJoint:async(_:string,ids:string[])=>{if(ids.join(',')!=='p27,p28')throw Error('Unexpected scope');hasJoint=true;return joint},
 pageThreads:async()=>['p27','alt'].map(summary),
 threadContext:async(id:string)=>{const compact=compacted&&id==='p27';const count=thread(id).turns.length;const activeHistory=compact?420:count*640;const materials=id==='joint'?2480:1240;const systemAndTools=1820;const compactedSummary=compact?114:0;const effectiveTokens=systemAndTools+materials+activeHistory+compactedSummary;
 return {threadId:id,usageRatio:effectiveTokens/32768,effectiveTokens,measurementSource:'estimated',contextWindow:32768,autoCompactThreshold:.8,activeTurnCount:compact?1:count,systemAndTools,materials,activeHistory,compactedSummary}},
 compactThread:async(id:string)=>{compacted=true;Object.assign(threads[id],{compactedSummary:'登录接口接收请求，安全组件负责验证凭据。',compactedUpToRevision:1});return thread(id)},
 prepare:async(id:string,body:any,jointId:string,threadId:string)=>{
  const target=jointId||threadId||id;
  const responseMap:any={[initialQuestion]:first,[followQuestion]:follow,[compareQuestion]:comparison,[agentQuestion]:response};
  const reply=responseMap[body.question]; if(!reply||body.webSearch||body.executionMode!=='agent')throw Error('Unexpected prompt or mode');
  if(reply===response&&(!body.textbookAssist||!jointId))throw Error('Agent needs one-turn textbook access and joint page scope');
  pending.set(reply.id,{thread:target,reply});return {id:reply.id,manifest:{...manifest,streaming:true},preview:{question:body.question}};
 },
 streamTurn:async(id:string,_digest:string,_partial:any,_review:boolean,_repair:boolean,status:any,_scope:string,onStep:any)=>{
  const item=pending.get(id)!; const reply=item.reply;
  if(reply===response){
    status('正在查阅课程资料…'); onStep(steps[0]);onStep(steps[1]);await waitForDirector();
    onStep(steps[2]);onStep(steps[3]);await waitForDirector();onStep(steps[4]);
  }
  threads[item.thread].turns.push(reply);pending.delete(id);return reply;
 },
 finding:async(id:string,{claim,localQuote}:any)=>{
  if(id!=='b73'||claim!==evidence.claim||localQuote!==evidence.quote)throw Error('Verification span differs');return evidence.proof;
 },
 savedNoteDrafts:async(_:string,id?:string)=>publishedDraft&&id==='joint'?[{id:'draft',instruction,threadId:'joint',afterRevision:1,drafts:[draft]}]:[],
 noteDrafts:async(id:string,prompt:string,_at:string,_model:string,_image:boolean,threadId:string)=>{
  if(prompt!==instruction||id!=='p27'||threadId!=='joint')throw Error('Draft source mismatch');
  return {id:'draft',mode:'openai-compatible',model:model.label,destination:model.provider,threadId:'joint',afterRevision:1};
 },
 sendModelRequest:async()=>{await waitForDirector();publishedDraft=true;return {id:'draft',status:'completed',result:{drafts:[draft]}}},
};
Object.assign(client,demo);
await import('@ui/main');
