# 웹 프로토타입(trip/index.html)을 앱용(www/index.html)으로 변환
import re,sys
src=open(sys.argv[1]).read()
s=src
s=s.replace('<link rel="preconnect" href="https://fonts.googleapis.com">\n<link href="https://fonts.googleapis.com/css2?family=Jua&display=swap" rel="stylesheet">',
 '<meta http-equiv="Content-Security-Policy" content="default-src \'self\' capacitor: ionic:; img-src \'self\' data: blob: https://fwxmiqrtzcjlnyuvlbxw.supabase.co; connect-src \'self\' https://fwxmiqrtzcjlnyuvlbxw.supabase.co wss://fwxmiqrtzcjlnyuvlbxw.supabase.co; style-src \'self\' \'unsafe-inline\'; script-src \'self\' \'unsafe-inline\'; font-src \'self\'; frame-src \'self\'">\n<link rel="stylesheet" href="vendor/jua.css">\n<script src="config.js"></script>\n<script src="vendor/supabase.js"></script>')
s=s.replace('content="width=device-width,initial-scale=1,viewport-fit=cover"','content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover"')
s=s.replace('<button class="pbtn" id="sndBtn" type="button">소리 켬</button>','<button class="pbtn" id="menuBtn" type="button">메뉴</button>')
s=re.sub(r"\$\('sndBtn'\)\.onclick=.*?\n","",s,count=1)
# UGC section swap
a=s.index('/* ---------- 여행자 사진 공유 (UGC) ---------- */');b=s.index('let last=performance.now();')
s=s[:a]+open('src/ugc-supabase.js').read()+'\n'+s[b:]
s=s.replace("img.src='/_blob/'+cp.asset","img.src=cp.url")
# extra overlays
extra=open('src/overlays.html').read()
s=s.replace('</div>\n<script>',extra+'\n</div>\n<script>',1)
s=s.replace('.ext{',open('src/app.css').read()+'\n.ext{',1)
open(sys.argv[2],'w').write(s)
print('built',len(s))
