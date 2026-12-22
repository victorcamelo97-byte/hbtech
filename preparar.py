# Rodar antes de publicar: troca a versão e recalcula a trava (CSP) dos scripts da página.
import re,time,hashlib,base64
s=open('index.html',encoding='utf8').read();v=time.strftime('%Y%m%d%H%M%S')
s=re.sub(r'<!-- versao \d+ -->','<!-- versao '+v+' -->',s)
hs=["'sha256-"+base64.b64encode(hashlib.sha256(x.encode()).digest()).decode()+"'" for x in re.findall(r'<script>(.*?)</script>',s,re.S)]
assert hs
s,n=re.subn(r"(script-src 'self' )(?:__HASH__|(?:'sha256-[^']+' ?)+)(?= ?https://cdn)",lambda m:m.group(1)+' '.join(hs)+' ',s);assert n==1
s=s.replace("'  https","' https")
open('index.html','w',encoding='utf8').write(s)
w=open('sw.js').read();w=re.sub(r'hbtech-\d{14}','hbtech-'+v,w);open('sw.js','w').write(w)
print(v,len(hs),'script(s)')
