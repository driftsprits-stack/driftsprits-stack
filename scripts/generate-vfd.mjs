import fs from 'node:fs';
const W=1080,H=410, out='assets/vfd-stats.gif';
const RGB=[
[3,8,5],[7,14,10],[13,25,19],[162,249,218],[255,208,121],[255,87,70],[35,55,45],
[44,83,69],[91,69,35],[104,37,29],[10,19,14],[5,11,8]
];
const font={
A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
'0':[14,17,19,21,25,17,14],'1':[4,12,4,4,4,4,14],'2':[14,17,1,2,4,8,31],'3':[30,1,1,14,1,1,30],'4':[2,6,10,18,31,2,2],'5':[31,16,16,30,1,1,30],'6':[14,16,16,30,17,17,14],'7':[31,1,2,4,8,8,8],'8':[14,17,17,14,17,17,14],'9':[14,17,17,15,1,1,14],'.':[0,0,0,0,0,4,4],'-':[0,0,0,31,0,0,0],'/':[1,2,2,4,8,8,16],' ':[0,0,0,0,0,0,0]};
const ds=[[1,1,1,1,1,1,0],[0,1,1,0,0,0,0],[1,1,0,1,1,0,1],[1,1,1,1,0,0,1],[0,1,1,0,0,1,1],[1,0,1,1,0,1,1],[1,0,1,1,1,1,1],[1,1,1,0,0,0,0],[1,1,1,1,1,1,1],[1,1,1,1,0,1,1]];
const polys=[[[8,0],[40,0],[46,6],[40,12],[8,12],[2,6]],[[40,15],[46,9],[52,15],[52,41],[46,47],[40,41]],[[40,55],[46,49],[52,55],[52,81],[46,87],[40,81]],[[8,84],[40,84],[46,90],[40,96],[8,96],[2,90]],[[0,55],[6,49],[12,55],[12,81],[6,87],[0,81]],[[0,15],[6,9],[12,15],[12,41],[6,47],[0,41]],[[8,42],[40,42],[46,48],[40,54],[8,54],[2,48]]];
class Display{
 constructor(){this.p=new Uint8Array(W*H);for(let y=0;y<H;y++)this.p.fill(y<24||y>385?1:y%4===0?11:0,y*W,(y+1)*W);}
 rect(x,y,w,h,col){const x0=Math.max(0,Math.round(x)),x1=Math.min(W,Math.round(x+w));for(let yy=Math.max(0,Math.round(y));yy<Math.min(H,Math.round(y+h));yy++)this.p.fill(col,yy*W+x0,yy*W+x1);}
 text(s,x,y,p=2,col=3,right=false){s=String(s).toUpperCase();if(right)x-=s.length*6*p;[...s].forEach((letter,i)=>(font[letter]||font[' ']).forEach((r,j)=>{for(let k=0;k<5;k++)if(r&(16>>k))this.rect(x+(i*6+k)*p,y+j*p,Math.max(1,p*.82),Math.max(1,p*.82),col);}));}
 polygon(points,col){let lo=Math.floor(Math.min(...points.map(p=>p[1]))),hi=Math.ceil(Math.max(...points.map(p=>p[1])));for(let y=lo;y<=hi;y++){const xs=[];for(let i=0;i<points.length;i++){let a=points[i],b=points[(i+1)%points.length];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))xs.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)this.rect(xs[i],y,xs[i+1]-xs[i],1,col);}}
 num(n,x,y,scale,col,count){let str=n==null?'-'.repeat(count):String(Math.round(n)).padStart(count,'0');scale=Math.min(scale,count*scale/str.length);[...str].forEach((digit,d)=>polys.forEach((points,i)=>{const on=digit==='-'?i===6:ds[Number(digit)][i];this.polygon(points.map(([px,py])=>[x+(d*61+px)*scale,y+py*scale]),on?col:2);}));}
 seg(x,y,w,h,col,on){if(on)this.rect(x-1,y-1,w+2,h+2,col===3?7:col===4?8:9);this.rect(x,y,w,h,on?col:2);}
}
function frame(data,f=1,placeholder=false){
 const d=new Display(),{days,total,repos,stars}=data;
 const max=Math.max(12,Math.ceil(Math.max(0,...days)/12)*12),today=days.at(-1),avg=days.slice(-7).reduce((a,b)=>a+b,0)/7;
 d.text('DRIFTSPRITS-STACK',28,22,2.1);d.text('GITHUB',1050,22,2.1,3,true);d.rect(28,47,1024,1,6);
 d.text('YTD CONTRIBUTIONS',28,63,1.8);d.num(placeholder?null:Math.round(total*f),30,87,1.11,3,4);
 d.text('ACTIVITY LEVEL',420,63,2);d.text('CONTRIB / DAY',1050,66,1.4,3,true);
 for(let i=0;i<2;i++){let y=100+i*43,v=i===0?today:avg;d.text(i===0?'TODAY':'7D AVG',420,y+2,1.6);for(let j=0;j<24;j++)d.seg(510+j*19.5,y,16,14,j>=20?5:3,!placeholder&&j<Math.round(v/max*24*f));d.text(placeholder?'--':i===0?String(v):v.toFixed(1),1050,y+1,1.8,3,true);}
 for(let i=0;i<5;i++)d.text(placeholder?'-':String(i*max/4),510+i*114,178,1.5,i===4?5:3);
 d.rect(28,201,1024,1,6);d.text('DAILY CONTRIBUTIONS / 24 DAYS',30,220,1.9,4);
 for(let j=0;j<24;j++)for(let k=0;k<12;k++){const level=days[j]/max*12;d.seg(58+j*26,253+(11-k)*9.8,21,6.5,4,!placeholder&&k<Math.round(level)&&j<Math.ceil(f*24));}
 [max,max*2/3,max/3,0].forEach((n,i)=>d.text(placeholder?'-':String(Math.round(n)),48,250+i*39,1.4,4,true));
 d.text('-23D',58,383,1.5,4);d.text('-16D',58+7*26,383,1.5,4);d.text('-8D',58+15*26,383,1.5,4);d.text('TODAY',58+23*26+22,383,1.5,4,true);
 d.rect(710,220,1,176,6);d.text('PUBLIC REPOS',738,220,1.9);d.num(placeholder?null:repos,741,240,.57,3,3);
 d.text('STARS EARNED',738,315,1.9,4);d.num(placeholder?null:stars,741,335,.57,4,3);
 if(placeholder)d.text('AWAITING FIRST UPDATE',380,302,1.7,3,true);
 return d.p;
}
const le=n=>Buffer.from([n&255,(n>>8)&255]);
function lzw(p){
 const bytes=[];let bits=0,buf=0;const emit=n=>{buf|=n<<bits;bits+=9;while(bits>=8){bytes.push(buf&255);buf>>>=8;bits-=8;}};
 let dict=new Map(),next=258,prefix=p[0];emit(256);
 for(let i=1;i<p.length;i++){let q=p[i],key=prefix*256+q,v=dict.get(key);if(v!==undefined){prefix=v;continue;}emit(prefix);if(next<508)dict.set(key,next++);else{emit(256);dict=new Map();next=258;}prefix=q;}
 emit(prefix);emit(257);if(bits)bytes.push(buf&255);
 const b=Buffer.from(bytes),blocks=[];for(let i=0;i<b.length;i+=255){let chunk=b.subarray(i,i+255);blocks.push(Buffer.from([chunk.length]),chunk);}return Buffer.concat([...blocks,Buffer.from([0])]);
}
function gif(frames){
 const pal=Buffer.alloc(768);RGB.forEach((rgb,i)=>pal.set(rgb,i*3));
 const parts=[Buffer.from('GIF89a'),le(W),le(H),Buffer.from([0xf7,0,0]),pal,Buffer.from([0x21,0xff,0x0b]),Buffer.from('NETSCAPE2.0'),Buffer.from([3,1,0,0,0])];
 for(const {pixels,delay} of frames){parts.push(Buffer.from([0x21,0xf9,4,4]),le(delay),Buffer.from([0,0,0x2c]),le(0),le(0),le(W),le(H),Buffer.from([0,8]),lzw(pixels));}
 parts.push(Buffer.from([0x3b]));return Buffer.concat(parts);
}
async function query(q,variables){
 const token=process.env.GITHUB_TOKEN;if(!token)throw new Error('GITHUB_TOKEN is required');
 const response=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','User-Agent':'vfd-stats'},body:JSON.stringify({query:q,variables})});
 const json=await response.json();if(!response.ok||json.errors||!json.data)throw new Error('GitHub GraphQL error: '+JSON.stringify(json.errors||json));return json.data;
}
async function fetchStats(){
 const login=process.env.GITHUB_REPOSITORY_OWNER||'driftsprits-stack',now=new Date(),yearStart=new Date(Date.UTC(now.getUTCFullYear(),0,1)),recentStart=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()-23));
 const {user}=await query('query($login:String!,$from:DateTime!,$recent:DateTime!,$to:DateTime!){user(login:$login){ytd:contributionsCollection(from:$from,to:$to){contributionCalendar{totalContributions}} recent:contributionsCollection(from:$recent,to:$to){contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}',{login,from:yearStart.toISOString(),recent:recentStart.toISOString(),to:now.toISOString()});
 if(!user)throw new Error('GitHub user not found: '+login);
 const counts=new Map(user.recent.contributionCalendar.weeks.flatMap(w=>w.contributionDays.map(d=>[d.date,d.contributionCount])));
 const days=Array.from({length:24},(_,i)=>{let dt=new Date(recentStart);dt.setUTCDate(dt.getUTCDate()+i);return counts.get(dt.toISOString().slice(0,10))||0;});
 let cursor=null,stars=0,repos=0;
 do{const {user:u}=await query('query($login:String!,$cursor:String){user(login:$login){repositories(first:100,after:$cursor,privacy:PUBLIC,ownerAffiliations:OWNER){totalCount nodes{stargazerCount} pageInfo{hasNextPage endCursor}}}}',{login,cursor});const r=u.repositories;repos=r.totalCount;stars+=r.nodes.reduce((a,n)=>a+n.stargazerCount,0);cursor=r.pageInfo.hasNextPage?r.pageInfo.endCursor:null;}while(cursor);
 return {days,total:user.ytd.contributionCalendar.totalContributions,repos,stars};
}
const placeholder=process.argv.includes('--placeholder'),demo=process.argv.includes('--demo');
const data=placeholder?{days:Array(24).fill(0),total:0,repos:0,stars:0}:demo?{days:[2,5,0,3,8,6,1,4,11,3,2,7,4,1,0,6,3,8,2,5,12,4,9,8],total:280,repos:12,stars:7}:await fetchStats();
let frames=placeholder?[{pixels:frame(data,1,true),delay:500}]:Array.from({length:13},(_,i)=>({pixels:frame(data,i/12),delay:i===12?700:9}));
fs.mkdirSync('assets',{recursive:true});fs.writeFileSync(out,gif(frames));console.log('Generated '+out+' ('+frames.length+' frames)');

