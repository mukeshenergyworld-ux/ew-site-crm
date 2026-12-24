/* Tool Search (24 Dec 2026) - the server's huntSeed / huntBook / huntSave / huntSite against a mock Apps Script. With SERVE=port it also answers the app, for the screen test */
const crypto=require('crypto'),fs=require('fs'),vm=require('vm'),path=require('path');
function Sheet(name){this.name=name;this.v=[];}
Sheet.prototype.getRange=function(r,c,nr,nc){const sh=this;if(typeof r==="string")return{setNumberFormat(){}};return{getValues(){const out=[];for(let i=0;i<(nr||1);i++){const row=(sh.v[r-1+i]||[]).slice(c-1);while(row.length<(nc||1))row.push("");out.push(row.slice(0,nc||1));}return out},setValues(vals){for(let i=0;i<vals.length;i++){while(sh.v.length<r+i)sh.v.push([]);sh.v[r-1+i]=vals[i].slice();}return this},setFontWeight(){return this},clearContent(){for(let i=0;i<nr;i++)sh.v[r-1+i]=[];}}};
Sheet.prototype.getDataRange=function(){const sh=this;return{getValues(){return sh.v.filter((row,i)=>i===0||row.some(x=>x!==""&&x!=null)).map(r=>r.slice());}}};
Sheet.prototype.getLastColumn=function(){return (this.v[0]||[]).length;};Sheet.prototype.appendRow=function(a){this.v=this.v.filter((row,i)=>i===0||row.some(x=>x!==""&&x!=null));this.v.push(a.slice());};Sheet.prototype.setFrozenRows=function(){};Sheet.prototype.getLastRow=function(){return this.v.length;};
const SS={sheets:{},getSheetByName(n){return this.sheets[n]||null},insertSheet(n){return this.sheets[n]=new Sheet(n)},getSheets(){return Object.values(this.sheets)},deleteSheet(){},getId(){return "SSID"},getUrl(){return "u"}};
const props={},cache={},DRIVE=[];let fetches=0;
const STAFF={"Mukesh Verma":["9999","admin"],"Office One":["1111","accounts"],"Godown One":["2222","godown"],"Sales One":["3333","sales"],"Incharge One":["4444","service,tools"]};
const ctx={JSON,Math,Date,String,Number,Array,Object,Error,
 SpreadsheetApp:{create(){return SS},openById(){return SS}},
 PropertiesService:{getScriptProperties(){return{getProperty:k=>props[k]||null,setProperty:(k,v)=>props[k]=v}}},
 CacheService:{getScriptCache(){return{get:k=>cache[k]||null,put:(k,v)=>cache[k]=v,remove:k=>delete cache[k]}}},
 LockService:{getScriptLock(){return{waitLock(){},releaseLock(){}}}},
 Utilities:{DigestAlgorithm:{SHA_256:1},Charset:{UTF_8:1},computeDigest(a,s){return [...crypto.createHash('sha256').update(s).digest()].map(b=>b>127?b-256:b)},
   base64Decode(s){return [...Buffer.from(s,'base64')]},base64EncodeWebSafe(a){return Buffer.from(a.map(b=>(b+256)%256)).toString('base64url')},newBlob(b,t,n){return{b,t,n}},formatDate(){return "x"}},
 DriveApp:{Access:{ANYONE_WITH_LINK:1},Permission:{VIEW:1},getFoldersByName(){return{hasNext(){return false}}},createFolder(){return{createFile(bl){DRIVE.push(bl);return{setDescription(){},setSharing(){},getId(){return "FILE"+DRIVE.length},getUrl(){return "u"}}}}}},
 UrlFetchApp:{fetch(url,o){fetches++;const p=JSON.parse(o.payload);const s=STAFF[p.user];const ok=s&&(p.pin===s[0]||p.tok==="tok-"+p.user);return{getContentText(){return JSON.stringify(ok?{ok:true,user:{name:p.user,role:s[1]}}:{ok:false})}}}},
 ContentService:{MimeType:{JSON:1},createTextOutput(s){return{s,setMimeType(){return this}}}},
 coCrmStaff_(b){const s=STAFF[b.crmUser];return s&&b.crmPin===s[0]?{ok:true,name:b.crmUser}:{ok:false}},
 coAuth_(b){return b.mobile==="9000000001"&&b.pin==="4321"?{ok:true,refId:"AS-7",name:"Ramesh Plumber"}:{ok:false}}};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','server','bx_companion.gs'),'utf8')+"\n"+fs.readFileSync(process.env.TKGS||path.join(__dirname,'..','server','tk_companion.gs'),'utf8'),ctx);
const call=b=>{const r=ctx.tkTry_({postData:{contents:JSON.stringify(b)}});return r?JSON.parse(r.s):null;};

let pass=0,fail=0;const ok=(m,c)=>{if(c){pass++;console.log("  ok   ",m)}else{fail++;console.log("  FAIL ",m)}};
/* the real sheet keeps '12-13 as the words 12-13 */
const sv0=Sheet.prototype.getRange;Sheet.prototype.getRange=function(...a){const o=sv0.apply(this,a),f=o.setValues;if(f)o.setValues=v=>f.call(o,v.map(r=>r.map(x=>typeof x==="string"&&x[0]==="'"?x.slice(1):x)));return o;};
const ar0=Sheet.prototype.appendRow;Sheet.prototype.appendRow=function(r){return ar0.call(this,r.map(x=>typeof x==="string"&&x[0]==="'"?x.slice(1):x));};
ctx.bxSetup();const TOK={};const U=Object.keys(STAFF),OWN=U[0],A=U[2],B=U[3];
[A,B].forEach(u=>TOK[u]=call({action:"tkLogin",user:u,pin:STAFF[u][0]}).tok);
const as=(u,x)=>call(Object.assign({action:"tkStaff",tkTok:TOK[u]},x));
const SEED=process.env.SEED?JSON.parse(fs.readFileSync(process.env.SEED)):[{sid:"H1",area:"Area A",site:"Site One",house:"12-13",mob:"+91 90000 00009",plumber:"P One",pmob:"12",pri:1,tools:[{k:"EWT-055",n:"Punching machine"},{k:"any",n:"Any other"}]},{sid:"H2",area:"Area B",site:"Site Two",pri:2,tools:[{k:"any",n:"Any other"}]}];
const adm={action:"tkAdmin",crmUser:OWN,crmPin:STAFF[OWN][0]};
let r=call(Object.assign({op:"huntSeed",sites:SEED},adm));
ok("the owner's CRM sends the site list", r.ok&&r.added===SEED.length);
ok("sent again: brought up to date, not doubled", call(Object.assign({op:"huntSeed",sites:SEED},adm)).total===SEED.length);
ok("staff cannot send a list; nobody reads it without a sign-in", call({action:"tkStaff",tkTok:TOK[A],op:"huntSeed",sites:[]}).ok===false&&call({action:"tkStaff",tkTok:"x".repeat(40),op:"huntBook"}).out===1);
r=as(A,{op:"huntBook",n:0});ok("a phone's first read: every site, house 12-13 still words", r.sites.length===SEED.length&&(process.env.SEED||r.sites[0].house==="12-13"));
const sv=r.sv,H=SEED[0].sid;
r=as(A,{op:"huntSave",n:0,sv,items:[{hid:"a1",sid:H,st:"visited",by:"Somebody Else",at:"1999"},{hid:"a2",sid:H,tool:"any",st:"found",note:"=1+1"}]});
ok("a visit and a found tool: who and when come from the server, not the phone", r.saved===2&&r.log.length===2&&r.log[0][2]===A&&!/^1999/.test(r.log[0][1])&&r.log[1][6]==="=1+1"&&SS.sheets.TK_HLog.v[2][6]==="=1+1");
ok("the other phone gets just the new lines", (r=as(B,{op:"huntBook",n:0,sv}),r.log.length===2&&!r.sites)&&as(B,{op:"huntBook",n:2,sv}).log.length===0);
ok("a line sent twice (bad signal) is saved once", as(A,{op:"huntSave",n:2,sv,items:[{hid:"a1",sid:H,st:"visited"}]}).saved===0);
r=as(B,{op:"huntSave",n:2,sv,items:[{hid:"b1",sid:H,tool:"any",st:"notfound"},{hid:"b2",sid:"nope",st:"visited"},{hid:"b3",sid:H,st:"hacked"},{hid:"b4",sid:H,st:"found"}]});
ok("a wrong site, a made-up status or found with no tool is refused; the good line goes in", r.saved===1&&r.bad.join()==="b2,b3,b4"&&r.log[0][2]===B);
ok("lines are only added, never changed", SS.sheets.TK_HLog.v.length===4&&SS.sheets.TK_HLog.v[2][5]==="found");
r=as(A,{op:"huntSite",n:3,sid:"HS1",area:"Area C",site:"New Site",house:"=x"});ok("a new site from the field, with his name on it", r.sites.some(x=>x.site==="New Site"&&x.by===A)&&r.sv!==sv);
ok("the same site twice is refused", as(B,{op:"huntSite",n:3,area:"area c",site:"new site"}).ok===false);
ok("the other phone sees the new site at its next look", as(B,{op:"huntBook",n:3,sv}).sites.length===SEED.length+1);
if(!process.env.SEED){const z=as(B,{op:"huntBook",n:3,sv}).sites[0];ok("the numbers come only after sign-in, as ten digits; a short one is left out",z.mob==="9000000009"&&z.pmob==="");}
console.log(`\n${pass} passed, ${fail} failed`);
if(process.env.SERVE)module.exports={call,STAFF,A,B,SS};else process.exit(fail?1:0);
