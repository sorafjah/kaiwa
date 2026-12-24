// 開発用：ふりがなのない漢字と、読みの一覧を出す
import fs from 'fs';const h=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const src=['rig','data','app'].map(f=>fs.readFileSync(new URL(f+'.js',import.meta.url),'utf8')).join('\n').replace(/^\s*\/\/.*$/gm,'').replace(/\s\/\/ .*$/gm,'').replace(/<p class="fine[^]*?<\/p>/g,'');
const code=fs.readFileSync(new URL('ruby.js',import.meta.url),'utf8');
const{toks,Yomi}=new Function(code+';return{toks,Yomi}')();
const set=new Set();for(const m of src.matchAll(/'([^'\n]*)'|`([^`$]*)`|>([^<>`$]+)</g)){let s=(m[1]??m[2]??m[3]);for(const t of s.split(/<[^>]*>|\\n/))if(/[\u4e00-\u9fff]/.test(t)&&!/[{}=]/.test(t))set.add(t)}
let bad=0;for(const s of set){const b=toks(s).filter(t=>!t.r&&/[\u4e00-\u9fff々]/.test(t.t)&&!/^[^\u4e00-\u9fff]*([0-9]+[年月日時分秒][^\u4e00-\u9fff]*)+$/.test(t.t)).map(t=>t.t);if(b.length){bad++;console.log('×',b.join('/'),'←',s)}}
console.log('未対応',bad,'/',set.size);if(process.argv[2])for(const s of set)console.log(toks(s).map(t=>t.r?`${t.t}(${t.r})`:t.t).join(''));
