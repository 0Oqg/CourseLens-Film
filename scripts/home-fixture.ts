import {client} from '@ui/client';
const courses=['系统分析与设计','数据结构','计算机网络','线性代数','操作系统','数据库系统'].map((name,i)=>({name,id:i?String(i):'system',slidesCount:[1,6,5,4,6,3][i],textbookCount:1,recentDocument:['5. Moving into Design','树与二叉树','传输层','矩阵分解','内存管理','关系代数'][i],recentPageNumber:[28,8,15,32,7,9][i]}));
const reviews=['一次登录，两张图','平衡二叉树的旋转','TCP 滑动窗口'].map((title,i)=>({id:'N'+i,courseId:courses[i].id,title,number:courses[i].recentPageNumber,pageId:'p'+courses[i].recentPageNumber,courseName:courses[i].name,dueAt:'2026-12-'+[25,22,23][i]+'T20:00:00+08:00'}));
const models=['DeepSeek V4.1 Flash','DeepSeek V4 Pro'].map((label,i)=>({label,id:i?'deepseek-v4-pro':'DeepSeek-V4.1-Flash',vision:!i,ref:(i?'deepseek':'tongji')+':0',levels:['none'],effortLabels:{none:'默认'},contextWindow:131072,provider:i?'DeepSeek':'同济平台'}));
Object.assign(client,{
 courses:async()=>({courses,lastCourseId:'system',recentReadings:courses.slice(0,3).map(c=>({courseId:c.id,pageId:'p'+c.recentPageNumber,name:c.recentDocument,number:c.recentPageNumber})),reviews}),
 thumbnailUrl:()=>'/page.png',providerSettings:async()=>({models,active:'tongji:0',providers:models.map((m,i)=>({id:i?'deepseek':'tongji',name:m.provider,keyConfigured:!i,baseUrl:i?'https://api.deepseek.com':'https://agi.tongji.edu.cn/v1',models:[m],timeout:180,connectTimeout:15,firstTokenTimeout:120,streamIdleTimeout:45}))}),searchStatus:async()=>({configured:false,workspaceKey:false})
});
import('@ui/main');
