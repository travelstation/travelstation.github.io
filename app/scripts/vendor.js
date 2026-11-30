// node_modules에서 앱에 필요한 파일(Supabase, 폰트)을 www/vendor로 복사
const fs=require('fs'),path=require('path');
const out=path.join(__dirname,'..','www','vendor');fs.mkdirSync(path.join(out,'files'),{recursive:true});
fs.copyFileSync(require.resolve('@supabase/supabase-js/dist/umd/supabase.js'),path.join(out,'supabase.js'));
const fdir=path.dirname(require.resolve('@fontsource/jua/index.css'));
const css=fs.readFileSync(path.join(fdir,'index.css'),'utf8').replace(/,\s*url\([^)]*?\.woff\)\s*format\(['"]woff['"]\)/g,'');
fs.writeFileSync(path.join(out,'jua.css'),css);
for(const f of fs.readdirSync(path.join(fdir,'files')))if(f.endsWith('.woff2'))fs.copyFileSync(path.join(fdir,'files',f),path.join(out,'files',f));
console.log('vendor ok');
