/**
 * Frozen film data. The application, PDF.js reader, Markdown/KaTeX, dialogs, actions,
 * split panes, controls and navigation all come from the unmodified CourseLens source.
 * The in-memory adapter only substitutes responses normally returned by the API.
 * No real provider, credentials, personal workspace or search service is used.
 */
import {client} from '@ui/client';
const courseId = 'system';
const title = '一次登录，两张图';
const doc = '5. Moving into Design';
const draftBody = '**组件图 · 谁负责什么**\n\n登录接口接收请求，安全组件负责验证凭据。\n\n**动态图 · 谁先调用谁**\n\n验证成功后，安全组件签发令牌，登录接口再把它交还给页面。';
const instruction = '把这两页整理成一份复习笔记。';
const source = (n:number) => ({pageId:'p'+n,documentName:doc,pageNumber:n,role:'slides'});
const page = (id:string) => ({id,courseId,versionId:id.startsWith('t')?'book':'slides',number:Number(id.slice(1)),text:''});
const documents = [
  {id:'slides',name:doc,role:'slides',size:59},
  {id:'book',name:'OOAD, UP and UML',role:'textbook',size:81},
].map(d=>({...d,courseId,status:'ready',format:'pdf',pagesTotal:d.size,pagesDone:d.size,
  pages:Array.from({length:d.size},(_,j)=>page((d.role==='slides'?'p':'t')+(j+1)))}));
const courses = ['系统分析与设计','数据结构','计算机网络','线性代数','操作系统','数据库系统'].map((name,i)=>({
  name,id:i?String(i):courseId,slidesCount:[1,6,5,4,6,3][i],textbookCount:1,
  recentDocument:[doc,'树与二叉树','传输层','矩阵分解','内存管理','关系代数'][i],recentPageNumber:[27,8,15,32,7,9][i]
}));
const joint = {id:'joint',courseId,versionId:'slides',pages:[page('p27'),page('p28')],anchorId:'p27',title:'联合讨论 · 第 27–28 页'};
const when = (day:number,time='20:00') => '2026-12-'+day+'T'+time+':00+08:00';
const notes:any[] = [];
// Only the first two extra notes belong to the selected course. Other courses are
// fictitious dashboard metadata with no imported books, documents or private data.
for (const [index,item] of ([
  [courseId,'一次登录的六个步骤',doc,28,23,1,false,'页面提交凭据，登录接口将请求交给安全组件。安全组件查询用户并验证凭据，成功后签发令牌，由登录接口发回页面。'],
  [courseId,'C4 模型的四个层次',doc,25,18,2,true,'系统上下文、容器、组件和代码。'],
  ['1','平衡二叉树的旋转','树与二叉树',8,22,3,false,'失衡时选择对应的旋转。'],
  ['1','最短路径的松弛操作','图的最短路径',12,17,2,true,'用更短的路径更新当前距离。'],
  ['2','TCP 的滑动窗口','传输层',15,24,2,false,'接收窗口用于流量控制。'],
  ['2','拥塞控制的四个阶段','传输层',22,19,1,true,'慢启动、拥塞避免、快重传与快恢复。'],
  ['3','特征值与特征向量','矩阵分解',32,26,3,false,'特征向量在变换后方向所在直线不变。'],
  ['4','缺页中断与地址转换','内存管理',7,16,2,true,'请求的页面不在内存中时，触发缺页中断。'],
  ['5','候选键与主键','关系代数',9,28,1,false,'主键是选定的候选键。'],
] as const).entries()) {
  const [cid,name,documentName,pn,day,reviewCount,done,text]=item;
  notes.push({id:'extra-'+index,courseId:cid,pageId:cid===courseId?'p'+pn:'other-'+index,pageNumber:pn,
    documentName,title:name,role:'slides',reviewCount,text,reviewAt:when(day),reviewCompletedAt:done?when(day,'20:13'):null,
    reviewEnabled:true,attachments:[],relatedPages:[],markId:'extra-mark-'+index});
}
const model = {ref:'film',label:'DeepSeek V4.1 Flash',provider:'同济平台',vision:true,levels:['none'],effortLabels:{none:'默认'}};
const info = {usageRatio:.25,effectiveTokens:32768,contextWindow:131072,autoCompactThreshold:.8,activeTurnCount:3,systemAndTools:3100,materials:17200,activeHistory:12468};
const batch = {id:'draft',instruction,afterRevision:1,drafts:[{title,text:draftBody,reviewEnabled:false}]};
const answer = (q:string,a:string) => ({id:'first',baseRevision:0,question:q,answer:a,status:'completed',manifest:{blocks:[]}});
const thread = (id:string) => {
  const isDynamic = id==='p28';
  return {id,title:id==='joint'?joint.title:isDynamic?'登录的调用顺序':'组件的职责',revision:1,turns:[isDynamic?
    answer('令牌是从哪里返回的？','**看第 5 步和第 6 步。**\n\n安全组件在验证成功后签发令牌，登录接口再把令牌交给页面。'):
    answer('这两张图应该怎么一起读？','**先看职责，再看顺序。**\n\n组件图说明谁负责验证，动态图展示一次登录中请求和令牌的去向。')]};
};
let mark:any = {id:'login',revision:1,courseId,attempts:[]};
let pending:any;
const choices = [
  {question:'登录验证通过后，哪个组件负责**签发会话令牌**？',options:['登录接口','安全组件','用户界面','数据库'],
    correctAnswer:'B',explanation:'第 5 步，安全组件签发令牌。第 6 步，登录接口把令牌交给页面。'},
  {question:'想确认查询数据库和签发令牌的先后顺序，应看哪张图？',options:['系统上下文图','组件图','动态图','部署图'],
    correctAnswer:'C',explanation:'动态图用编号标明调用顺序。第 3 步查询数据库，第 5 步才签发令牌。'},
];
const files = new Map<string,string>();
const wait = (ms:number) => new Promise(r=>setTimeout(r,ms));
const inCourse = (id:string) => notes.filter(n=>n.courseId===id);
function updateNote(pageId:string,data:any){
  const attachments = data.attachments.map((file:any,index:number)=>{
    const id='file-'+index;
    files.set(id,'data:text/plain;base64,'+file.content);
    return {id,name:file.name,mediaType:'text/plain'};
  });
  const stored = {...source(Number(pageId.slice(1))),...data,courseId,id:'login-note',markId:mark.id,attachments,
    relatedPages:data.relatedPageIds.map((id:string)=>source(Number(id.slice(1)))),reviewCount:0,reviewCompletedAt:null};
  notes.unshift(stored);
  return structuredClone(stored);
}
Object.assign(client,{
  courses:async()=>({courses,lastCourseId:courseId,recentReadings:[{courseId,pageId:'p27',name:doc,number:27}],reviews:[]}),
  course:async()=>({...courses[0],documents,lastPageId:'p27'}),page:async(id:string)=>page(id),version:async(id:string)=>documents.find(d=>d.id===id),
  remember:async()=>{},comparison:async()=>{},prefetch:async()=>{},pdfUrl:()=>'/lecture.pdf',thumbnailUrl:()=>'/p22.png',
  providerSettings:async()=>({models:[model],active:model.ref,providers:[]}),searchStatus:async()=>({configured:false,workspaceKey:false}),
  thread:async(id:string)=>thread(id),threadById:async(id:string)=>thread(id),threadContext:async()=>info,
  pageThreads:async(id:string)=>[{...thread(id),turnCount:1,updatedAt:when(20)}],joint:async()=>joint,
  jointHistory:async()=>thread('joint'),jointThreads:async()=>[joint],
  savedNoteDrafts:async(pageId:string,id?:string)=>pageId==='p27'&&id==='joint'?[batch]:[],
  notes:async(id:string)=>structuredClone(inCourse(courseId).filter(n=>n.pageId===id||n.relatedPages.some((src:any)=>src.pageId===id))),
  courseNotes:async(id:string)=>structuredClone(inCourse(id)),note:async(pageId:string,data:any)=>updateNote(pageId,data),
  noteAttachmentUrl:(_page:string,_note:string,id:string)=>files.get(id),
  scheduleNote:async(note:any,change:any)=>{
    const current=notes.find(n=>n.id===note.id);
    if(change.completed){current.reviewCompletedAt=when(21,'20:08');current.reviewCount+=1;}
    else {current.reviewAt=change.reviewAt??null;current.reviewCompletedAt=null;current.reviewEnabled=true;}
    return structuredClone(current);
  },
  formulas:async()=>({available:true,textAvailable:true,formulas:[]}),formulaPreviewUrl:()=>'/p22.png',
  // Offline demonstration responses. Both region images are pixel crops of page 22.
  // The line below is transcribed from its embedded diagram, not a live OCR benchmark.
  recognizeText:async()=>({text:'Slicing architecture vertically',imageUrl:'/region-text.png'}),
  recognizeFormula:async()=>({id:'agility',latex:String.raw`\begin{aligned}&\text{Patterns and Techniques}\\&+\text{DevOps and Automation}\\&+\text{Built-In Quality}\\&=\text{Technical Agility}\end{aligned}`}),
  formulaImageUrl:()=>'/region-formula.png',
  marks:async()=>[mark],allMarks:async()=>[mark],
  modelQuiz:async(_id:string,_revision:number,opts:any)=>{
    const included=[notes[0],...opts.relatedNoteIds.map((id:string)=>notes.find(n=>n.id===id))];
    if(opts.count!==2||included.length!==2||included[1].pageNumber!==28)throw new Error('Unexpected capture state');
    pending={id:'frozen-quiz',status:'ready',difficulty:opts.difficulty,
      source:{notes:included.map(n=>({...n,number:n.pageNumber})),web:[]},questions:choices.map(({question,options})=>({question,options}))};
    return {id:'request',mode:'mock',model:'笔记自测',destination:'当前工作区',previewText:included.map(n=>n.title+'\n'+n.text).join('\n\n')};
  },
  sendModelRequest:async()=>{await wait(2100);mark={...mark,quiz:pending};return {status:'completed',result:{mark}};},
  submit:async(id:string,_key:string,answers:string[])=>{
    if(id!==pending.id||answers.length!==pending.questions.length)throw new Error('Incomplete quiz');
    const points=choices.map(({correctAnswer,explanation},i)=>({selected:answers[i],correctAnswer,correct:answers[i]===correctAnswer,explanation}));
    const attempt={quizId:id,points};mark={...mark,attempts:[attempt]};return {mark,attempt};
  },
});
import('@ui/main');

