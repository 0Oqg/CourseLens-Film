from pathlib import Path
import sys
sys.path.insert(0,'tmp/fonttools')
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
text=''.join(x.read_text(encoding='utf-8') for x in Path('src').glob('*') if x.suffix in ['.ts','.tsx','.json'])+' 学习笔记复习自测掌握上下文这一次是谁在验证密码为什么登录接口签发会话令牌翻回原页讲清资料范围独立管理本地优先学会了吗读懂整门课—，。？！“”·0123456789'
for name,weight in [('Sans',620),('Serif',530)]:
 f=TTFont('C:/Windows/Fonts/Noto'+name+'SC-VF.ttf');opts=subset.Options();opts.layout_features=['*'];sub=subset.Subsetter(options=opts);sub.populate(text=text);sub.subset(f);instantiateVariableFont(f,{'wght':weight},inplace=True);f.flavor='woff2';f.save('public/fonts/'+name+'.woff2')
