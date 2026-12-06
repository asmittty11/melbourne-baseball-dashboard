import {readFileSync,writeFileSync} from 'node:fs';
export function renderSeason({B,P,header,battingNote,latestBat,pitchNote,coaching,usage,pitchUsage,trends,limitations}){
const W=841.88977,H=595.27557,L=40.01575,R=W-L,navy=".082353 .219608 .305882",stripe=".94902 .964706 .972549",totalFill=".862745 .921569 .929412";
const regular=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const bold=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
const ascii=s=>String(s??"").replace(/[–—−]/g,"-").replace(/[’]/g,"'").replace(/·/g,"").replace(/[^\x20-\x7e]/g,"?");
const esc=s=>ascii(s).replace(/\\/g,"\\\\").replace(/\(/g,"\\(").replace(/\)/g,"\\)");
const width=(s,z,b=false)=>[...ascii(s)].reduce((a,c)=>a+((b?bold:regular)[c.charCodeAt(0)-32]||556)*z/1000,0);
let pages=[],pg=[],y=0,ends=[];
function txt(x,base,s,z=8,b=false,c="0 0 0"){if(x+width(s,z,b)>R+.1||base>H-25)throw Error("Text overflow "+s);pg.push(`${c} rg BT /${b?"F2":"F1"} ${z} Tf 1 0 0 1 ${x.toFixed(3)} ${(H-base).toFixed(3)} Tm (${esc(s)}) Tj ET`)}
function rect(x,top,w,h,c){pg.push(`${c} rg ${x.toFixed(3)} ${(H-top-h).toFixed(3)} ${w} ${h} re f`)}
function main(s){txt((W-width(s,17,true))/2,57.016,s,17,true,navy)}
function heading(s){txt(L,y+12,s,12,true,navy);y+=25}
function para(s,{size=8,lead=11,gap=7,bullet=false}={}){let x=L,lines=[],line="";for(const word of ascii(s).split(/\s+/)){const v=(line+" "+word).trim();if(width(v,size)>R-L-(bullet?9:0)&&line){lines.push(line);line=word}else line=v}if(line)lines.push(line);if(bullet){pg.push(`0 0 0 rg BT /F1 8 Tf 1 0 0 1 ${L.toFixed(3)} ${(H-y-8).toFixed(3)} Tm (\\225) Tj ET`);x+=9}for(const v of lines){txt(x,y+8,v,size);y+=lead}y+=gap}
function table(cols,rows,ww,rh=22){const tw=ww.reduce((a,b)=>a+b,0);const draw=(r,i,header=false)=>{const t=r["Team Total"],b=header||t;rect(L,y,tw,rh,header?navy:t?totalFill:i%2?stripe:"1 1 1");let x=L;cols.forEach((k,j)=>{let v=header?k:r[k];if(v==="·")v="";v=String(v??"");if(width(v,7.3,b)>ww[j]-10)throw Error("Cell overflow "+v);txt(x+6,y+12.3,v,7.3,b,header?"1 1 1":"0 0 0");x+=ww[j]});y+=rh};draw({},0,true);rows.forEach((r,i)=>draw(r,i))}
function end(){ends.push(y);pages.push(pg.join("\n"));pg=[]}
const bc="Player Bats PA AB H 2B 3B HR BB SO AVG OBP SLG OPS ISO BB% SB".split(" "),pc="Player IP H BB SO ER ERA WHIP K/9 BB/9 K/BB".split(" ");
main("MELBOURNE BASEBALL CLUB | PLAYER TENDENCIES");
y=69.3;para(header,{size:9,lead:12,gap:9});y=91.0;heading("BATTING | FOURTEEN SUPPLIED PLAYER GAMES");y=117.016;table(bc,B,[112,29,...Array(8).fill(35),...Array(6).fill(38),38]);y+=8;para(battingNote);para(latestBat);end();
main("MELBOURNE BASEBALL CLUB | PITCHING & COACHING");y=69.0;heading("PITCHING | FOURTEEN SUPPLIED PLAYER GAMES | Innings displayed as full innings plus outs");y=95.016;table(pc,P,[155,...Array(10).fill(60)]);y+=8;para(pitchNote);heading("LINEUP & COACHING USAGE");for(const s of coaching)para(s,{bullet:true,gap:4});end();
main("MELBOURNE BASEBALL CLUB | TEAM TENDENCIES");y=69;heading("TUESDAY VS. SATURDAY PITCHER USAGE");para(usage[0],{gap:4});
const uc=["Pitcher","Tuesday (5)","Saturday (4)","Recent Usage Trend"];table(uc,pitchUsage.map(r=>Object.fromEntries(uc.map((k,i)=>[k,r[i]]))),[145,85,85,440],18);y+=7;para(usage[1],{gap:4});para(usage[2],{gap:5});heading("TEAM PERFORMANCE & PITCHING EFFICIENCY");for(const s of trends)para(s,{bullet:true,gap:4});heading("SOURCE & LIMITATIONS");para(limitations,{gap:0});end();
if(ends.some(y=>y>H-24))throw Error("Page bottom "+ends);
const N=pages.length,F1=N+3,F2=N+4,C=N+5;
const objs=["<< /Type /Catalog /Pages 2 0 R >>",`<< /Type /Pages /Kids [${pages.map((_,i)=>`${i+3} 0 R`).join(" ")}] /Count ${N} >>`,...pages.map((_,i)=>`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${F1} 0 R /F2 ${F2} 0 R >> >> /Contents ${C+i} 0 R >>`),"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",...pages.map(s=>`<< /Length ${s.length} >>\nstream\n${s}\nendstream`)];
let pdf="%PDF-1.4\n",off=[];objs.forEach((o,i)=>{off.push(pdf.length);pdf+=`${i+1} 0 obj\n${o}\nendobj\n`});const xr=pdf.length;pdf+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+off.map(o=>String(o).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<< /Size ${objs.length+1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF\n`;
return {pdf,ends,pages:N};
}
if(process.argv.length===4){const r=renderSeason(JSON.parse(readFileSync(process.argv[2],'utf8')));writeFileSync(process.argv[3],r.pdf,'ascii');}
