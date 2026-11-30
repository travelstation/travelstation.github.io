# 앱용 www/를 웹 공개용(저장소 루트)으로 복사하면서 웹 설정을 넣어요
import json,os,shutil,sys
from PIL import Image
src='www';out=sys.argv[1] if len(sys.argv)>1 else '..'
for f in ['index.html','config.js','terms.html','privacy.html']:shutil.copy(os.path.join(src,f),os.path.join(out,f))
shutil.copytree(os.path.join(src,'vendor'),os.path.join(out,'vendor'),dirs_exist_ok=True)
p=os.path.join(out,'index.html');s=open(p).read()
s=s.replace("default-src 'self' capacitor: ionic:;","default-src 'self';")
s=s.replace('<title>여행 정거장</title>','''<title>여행 정거장</title>
<meta name="description" content="고양이 역장이 골라주는 힐링 여행지. 질문 다섯 개로 국내외 30곳 중 딱 맞는 여행지와 하루 코스를 추천해요.">
<meta name="theme-color" content="#2b2238">
<link rel="manifest" href="manifest.json">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="여행 정거장">
<meta property="og:title" content="여행 정거장">
<meta property="og:description" content="고양이 역장이 골라주는 힐링 여행지">
<meta property="og:image" content="og.png">''',1)
open(p,'w').write(s)
ic=Image.open('assets/icon-only.png').convert('RGB')
for n in (192,512):ic.resize((n,n),Image.NEAREST).save(os.path.join(out,f'icon-{n}.png'))
ic.resize((180,180),Image.NEAREST).save(os.path.join(out,'apple-touch-icon.png'))
og=Image.new('RGB',(1200,630),(0x2b,0x22,0x38));og.paste(ic.resize((420,420),Image.NEAREST),(390,105));og.save(os.path.join(out,'og.png'))
json.dump({"name":"여행 정거장","short_name":"여행 정거장","start_url":"./","scope":"./","display":"standalone","orientation":"portrait","background_color":"#2b2238","theme_color":"#2b2238","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]},open(os.path.join(out,'manifest.json'),'w'),ensure_ascii=False,indent=1)
print('web ok ->',out)
