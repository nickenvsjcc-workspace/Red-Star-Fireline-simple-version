#!/usr/bin/env python3
"""從一份 Ultra 網站產生大屏版網站。
用法：python3 build.py Ultra網站資料夾 大屏版repo資料夾
不會動到大屏版 repo 裡的 v3.9/ 和 大屏工具/。產生後自己看過、測過再上傳。"""
import sys,os,re,shutil,subprocess,datetime
U,B=sys.argv[1:3];here=os.path.dirname(os.path.abspath(__file__));tmp=os.path.join(B,'.tmp_big')
OU='https://nickenvsjcc-workspace.github.io/Red-Star-Fireline-Ultra/';NU='https://nickenvsjcc-workspace.github.io/Red-Star-Fireline-simple-version/'
T='赤星火線 大屏版｜雙人同機、左右分割的免費射擊遊戲'
shutil.rmtree(tmp,ignore_errors=True)
shutil.copytree(U,tmp,ignore=shutil.ignore_patterns('.git','guide','*.md','manifest.json','ai-ack.json','sitemap.xml','robots.txt','LICENSE'))
# 只留首頁真的有用到的程式檔
h=open(tmp+'/index.html',encoding='utf8').read()
for f in os.listdir(tmp+'/js'):
    if f not in h:os.remove(tmp+'/js/'+f)
subprocess.check_call([sys.executable,here+'/patch.py',tmp])
p=tmp+'/index.html';h=open(p,encoding='utf8').read();n=h.index('<script src="js/big-')
h=h[:n]+'<script>window.__bigDef=1</script>'+h[n:]          # 這個網址除了手機都預設開大屏模式
h=h.replace(OU+'check/',NU+'check/');i=h.index('<style>*{box-sizing');a,b=h[:i],h[i:]
a=a.replace(OU,NU).replace('赤星火線 Ultra｜5v5 排位、槍皮商店的免費線上射擊遊戲',T).replace('RED STAR FIRELINE ULTRA','RED STAR FIRELINE 大屏版').replace('Red Star Fireline Ultra','Red Star Fireline Big Screen').replace('赤星火線 Ultra','赤星火線 大屏版')
a=a.replace('支援手機與平板觸控、鍵盤滑鼠、手把','支援教室觸控大屏、平板、鍵盤滑鼠、手把，兩個人可以在同一個螢幕左右分割對戰')
b=b.replace('<h1>赤星火線 Ultra','<h1>赤星火線 大屏版')
open(p,'w',encoding='utf8').write(a+b)
p=tmp+'/sw.js';s=open(p,encoding='utf8').read();s=s.replace("'rsfu-","'rsfb-").replace('/^rsfu-/','/^rsfb-|^rsf-(cache|media)-/')   # 和 Ultra 同網域，快取名稱要分開；v3.9 留下的舊快取清掉
assert s.count('rsfb-')==3 and "'rsfu-" not in s;open(p,'w',encoding='utf8').write(s)
v=re.search(r'"softwareVersion":\s*"([\d.]+)"',a)[1];d=datetime.date.today().isoformat()
open(tmp+'/sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>%s</loc><lastmod>%s</lastmod></url>\n</urlset>\n'%(NU,d))
open(tmp+'/robots.txt','w').write('User-agent: *\nAllow: /\n\nSitemap: %ssitemap.xml\n'%NU)
for f in os.listdir(B):
    if f in('.git','.tmp_big','v3.9','大屏工具','README.md','LICENSE'):continue
    q=os.path.join(B,f);shutil.rmtree(q) if os.path.isdir(q) else os.remove(q)
for f in os.listdir(tmp):shutil.move(os.path.join(tmp,f),B)
os.rmdir(tmp);print('大屏版',v,'完成')
