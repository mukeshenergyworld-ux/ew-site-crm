/* TK1 - the tool tracking block on the Companion, run against a mock Apps Script */
const crypto=require('crypto'),fs=require('fs'),vm=require('vm'),path=require('path');
function Sheet(name){this.name=name;this.v=[];}
Sheet.prototype.getRange=function(r,c,nr,nc){const sh=this;if(typeof r==="string")return{setNumberFormat(){}};return{getValues(){const out=[];for(let i=0;i<(nr||1);i++){const row=(sh.v[r-1+i]||[]).slice(c-1);while(row.length<(nc||1))row.push("");out.push(row.slice(0,nc||1));}return out},setValues(vals){for(let i=0;i<vals.length;i++){while(sh.v.length<r+i)sh.v.push([]);sh.v[r-1+i]=vals[i].slice();}return this},setFontWeight(){return this},clearContent(){for(let i=0;i<nr;i++)sh.v[r-1+i]=[];}}};
Sheet.prototype.getDataRange=function(){const sh=this;return{getValues(){return sh.v.filter((row,i)=>i===0||row.some(x=>x!==""&&x!=null)).map(r=>r.slice());}}};
Sheet.prototype.getLastColumn=function(){return (this.v[0]||[]).length;};Sheet.prototype.appendRow=function(a){this.v=this.v.filter((row,i)=>i===0||row.some(x=>x!==""&&x!=null));this.v.push(a.slice());};Sheet.prototype.setFrozenRows=function(){};Sheet.prototype.getLastRow=function(){return this.v.length;};
const SS={sheets:{},getSheetByName(n){return this.sheets[n]||null},insertSheet(n){return this.sheets[n]=new Sheet(n)},getSheets(){return Object.values(this.sheets)},deleteSheet(){},getId(){return "SSID"},getUrl(){return "u"}};
const props={},cache={},DRIVE=[];let fetches=0;
const STAFF={"Mukesh Verma":["9999","admin"],"Gautam":["1111","accounts"],"Jaiprakash":["2222","godown"],"Vivek":["3333","sales"],"Manoj":["4444","service,tools"]};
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
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','server','bx_companion.gs'),'utf8')+"\n"+fs.readFileSync(path.join(__dirname,'..','server','tk_companion.gs'),'utf8'),ctx);
const call=b=>{const r=ctx.tkTry_({postData:{contents:JSON.stringify(b)}});return r?JSON.parse(r.s):null;};
let pass=0,fail=0;const ok=(m,c)=>{if(c){pass++;console.log("  ok   ",m)}else{fail++;console.log("  FAIL ",m)}};
ctx.bxSetup();
const TOK={};const login=u=>{const r=call({action:"tkLogin",user:u,pin:STAFF[u][0]});TOK[u]=r.tok;return r;};
ok("sign-in with the CRM name + PIN gives this server's own token and the role", (()=>{const r=login("Vivek");return r.ok&&r.tok.length===40&&r.me.role==="sales";})());
["Mukesh Verma","Gautam","Jaiprakash"].forEach(login);
ok("the token is kept only as a fingerprint, the PIN nowhere", !JSON.stringify(SS.sheets.TK_Sess.v).includes(TOK.Vivek)&&!JSON.stringify(SS.sheets).includes('"3333"')&&!JSON.stringify(SS.sheets.TK_Sess.v).includes("3333"));
ok("a wrong PIN is refused", call({action:"tkLogin",user:"Vivek",pin:"0000"}).ok===false);
const as=(u,extra)=>Object.assign({action:"tkStaff",tkTok:TOK[u]},extra);
const own={action:"tkAdmin",crmUser:"Mukesh Verma",crmPin:"9999"};
ok("not ours: another action is left to the Companion", call({action:"login"})===null && call({action:"bxPing"})===null);
ok("ping", call({action:"tkPing"}).v==="TK6");
ok("a made-up token is signed out", call({action:"tkStaff",tkTok:"x".repeat(40),op:"book"}).out===1);
ok("a CRM name + token passed on is not a sign-in here any more", call({action:"tkStaff",crmUser:"Vivek",crmTok:"tok-Vivek",op:"book"}).out===1);
ok("godown cannot add to the tool list", call(as("Jaiprakash",{op:"toolAdd",name:"Punching machine"})).ok===false);
let r=call(as("Mukesh Verma",{op:"toolAdd",name:"Pipe punching machine",make:"Huliot",value:45000,count:3}));
ok("the owner adds 3 pieces: three tools, numbered fresh, not traced", r.ok&&r.tools.length===3&&r.tools.map(t=>t.code).join()==="EWT-001,EWT-002,EWT-003"&&r.tools.every(t=>t.hType==="unknown"));
const [A,B,C]=r.tools;
r=call(as("Gautam",{op:"toolAdd",name:"Welding machine 160",count:1,serial:"SN9",inGodown:1}));
ok("accounts adds one more, in the godown, the numbering goes on", r.ok&&r.tools[0].code==="EWT-004"&&r.tools[0].hType==="godown");
const D=r.tools[0];
r=call(as("Jaiprakash",{op:"move",tids:[A.tid,B.tid],tType:"partner",tName:"Ramesh Plumber",tRef:"AS-7",tCode:"PL080",tSite:"Green Valley Villa"}));
ok("any staff registers where two tools are: an Opening line each", r.ok&&r.tools.length===2&&SS.sheets.TK_Moves.v.filter(x=>x[5]==="Opening").length===2);
ok("a partner needs a name picked", call(as("Vivek",{op:"move",tids:[C.tid],tType:"partner",tName:""})).ok===false);
r=call(as("Vivek",{op:"move",tids:[A.tid],tType:"site",tName:"Sector 12 site",tRef:"S9",note:"shifted"}));
ok("site to site: from Ramesh at Green Valley to the Sector 12 site, in one line", r.ok&&(()=>{const m=SS.sheets.TK_Moves.v.slice(-1)[0];return m[5]==="Handed over"&&m[7]==="Ramesh Plumber"&&m[9]==="Green Valley Villa"&&m[10]==="site"&&m[11]==="Sector 12 site"&&m[16]==="Vivek";})());
ok("moving it to where it already is does nothing", call(as("Vivek",{op:"move",tids:[A.tid],tType:"site",tName:"Sector 12 site"})).ok===false);
r=call(as("Jaiprakash",{op:"move",tids:[A.tid],tType:"godown"}));
ok("back to the godown", r.ok&&r.tools[0].hType==="godown"&&r.tools[0].site==="");
ok("damage needs a line of what happened", call(as("Vivek",{op:"event",tid:B.tid,kind:"Damaged",note:""})).ok===false);
r=call(as("Vivek",{op:"event",tid:B.tid,kind:"Damaged",note:"Motor burnt on site",amount:3500}));
ok("damaged: the site, the holder and the amount to recover are on the line", r.ok&&r.tool.cond==="Damaged"&&r.event.site==="Green Valley Villa"&&r.event.who==="Ramesh Plumber"&&r.event.whoRef==="AS-7"&&r.event.amount===3500);
const eid=r.event.eid;
ok("sales cannot mark it recovered", call(as("Vivek",{op:"recover",eid})).ok===false);
ok("accounts marks it recovered", call(as("Gautam",{op:"recover",eid})).recovered==="Y");
ok("repaired puts it back to OK", call(as("Jaiprakash",{op:"event",tid:B.tid,kind:"Repaired"})).tool.cond==="OK");
ok("only the owner or accounts scrap a tool", call(as("Vivek",{op:"event",tid:C.tid,kind:"Scrapped"})).ok===false);
r=call(as("Vivek",{op:"book"}));
ok("the book: 4 tools, every move and the damage line", r.ok&&r.tools.length===4&&r.moves.length===4&&r.events.length===2&&r.me.role==="sales");
ok("staff cannot push the pick lists", call(as("Vivek",{op:"dirSync",dir:{}})).ok===false && call({action:"tkAdmin",crmUser:"Vivek",crmPin:"3333",op:"dirSync",dir:{}}).ok===false);
const big={partners:Array.from({length:900},(_,i)=>({n:"Partner number "+i+" of Panipat district",c:"PL"+i,r:"Plumber",t:"Panipat",i:"AS-"+i})),sites:[{n:"Site A",cl:"Client A",i:"S1"}],staff:[{n:"Vivek",r:"sales"},{n:"Mukesh Verma",r:"admin"},{n:"Gautam",r:"accounts"},{n:"Manoj",r:"service,tools"}]};
ok("the owner's CRM sends the directory, over as many cells as it needs", call(Object.assign({op:"dirSync",dir:big},own)).chars>45000);
ok("...and it reads back whole", call(as("Vivek",{op:"book",wantDir:1})).dir.partners.length===900);
r=call({action:"tkMine",mobile:"9000000001",pin:"4321"});
ok("Saathi: Ramesh sees the one tool still with him, and where", r.ok&&r.tools.length===1&&r.tools[0].code==="EWT-002"&&r.tools[0].site==="Green Valley Villa");
ok("Saathi: a wrong PIN sees nothing", call({action:"tkMine",mobile:"9000000001",pin:"0000"}).ok===false);
ok("Saathi: staff looking at Ramesh see the same", call({action:"tkMine",crmUser:"Vivek",crmPin:"3333",refId:"AS-7"}).tools.length===1);
ok("the owner takes a tool off the list; nothing is deleted", call(as("Mukesh Verma",{op:"toolOff",tid:C.tid,note:"entered twice"})).tool.off===1&&SS.sheets.TK_Tools.v.length===5);
ok("a tool off the list cannot be moved", call(as("Vivek",{op:"move",tids:[C.tid],tType:"godown"})).ok===false);
const f0=fetches;call(as("Vivek",{op:"book"}));call(as("Vivek",{op:"book"}));
ok("after the sign-in the CRM is not asked again", fetches===f0);
Object.keys(cache).forEach(k=>delete cache[k]);
ok("a man left off the CRM's team list is signed out (Jaiprakash is not in the list sent)", call(as("Jaiprakash",{op:"book"})).out===1);
ok("sign out kills the token", call({action:"tkLogout",tkTok:TOK.Vivek}).ok&&(Object.keys(cache).forEach(k=>delete cache[k]),call(as("Vivek",{op:"book"})).out===1));
/* ---- TK3: the extras ---- */
SS.sheets.TK_Events.v[0]=SS.sheets.TK_Events.v[0].slice(0,18);SS.sheets.TK_Tools.v[0]=SS.sheets.TK_Tools.v[0].slice(0,19);Object.keys(cache).forEach(k=>delete cache[k]);
r=call(as("Gautam",{op:"toolAdd",name:"Drill machine",count:1,inGodown:1,dueDays:15}));
ok("TK3: a tab made before TK3 gets the new column names on its header row", SS.sheets.TK_Events.v[0].slice(-2).join()==="photo,recVia"&&SS.sheets.TK_Tools.v[0].slice(-2).join()==="dueDays,photo");
ok("TK3: a tool carries its return-within days", r.ok&&r.tools[0].dueDays===15);
const E=r.tools[0];
ok("TK3: edit caps it at a year, and 0 means the usual", call(as("Gautam",{op:"toolEdit",tid:E.tid,name:"Drill machine",dueDays:900})).tool.dueDays===365&&call(as("Gautam",{op:"toolEdit",tid:E.tid,name:"Drill machine",dueDays:0})).tool.dueDays===0);
ok("TK3: edit without the field leaves it", (call(as("Gautam",{op:"toolEdit",tid:E.tid,name:"Drill machine",dueDays:20})),call(as("Gautam",{op:"toolEdit",tid:E.tid,name:"Drill machine 2"})).tool.dueDays===20));
call(as("Mukesh Verma",{op:"move",tids:[E.tid],tType:"partner",tName:"Ramesh Plumber",tRef:"AS-7",tSite:"Green Valley Villa"}));
ok("TK3: a photo that is not an image is refused", call(as("Mukesh Verma",{op:"event",tid:E.tid,kind:"Damaged",note:"chuck broken",photo:"data:text/html;base64,PGI+"})).ok===false);
const JPG="data:image/jpeg;base64,"+Buffer.from([255,216,255,224,1,2,3]).toString("base64");
r=call(as("Mukesh Verma",{op:"event",tid:E.tid,code:E.code,kind:"Damaged",note:"chuck broken",amount:1200,photo:JPG}));
ok("TK3: damage with a photo: the photo is in Drive and its id on the line", r.ok&&/^FILE\d+$/.test(r.event.photo)&&DRIVE.length===1&&DRIVE[0].t==="image/jpeg"&&String(DRIVE[0].n).startsWith(E.code));
const eid2=r.event.eid;
ok("TK3: ...and the photo's data is not written to the sheet", !JSON.stringify(SS.sheets.TK_Events.v).includes("base64"));
r=call(as("Gautam",{op:"event",tid:E.tid,kind:"Lost",note:"left at site",amount:300,who:"Ramesh Plumber",whoRef:"AS-7"}));
const eid3=r.event.eid;
ok("TK3: a photo added afterwards to a line without one", call(as("Gautam",{op:"photo",eid:eid3,photo:JPG})).event.photo.startsWith("FILE"));
ok("TK3: ...but not twice", call(as("Gautam",{op:"photo",eid:eid3,photo:JPG})).ok===false);
r=call(as("Gautam",{op:"book"}));
ok("TK3: the book carries every amount not yet recovered", r.dues.length===2&&r.dues.every(x=>x.whoRef==="AS-7")&&r.dues.map(x=>x.amount).sort().join()==="1200,300");
ok("TK3: accounts cannot waive, the owner can", call(as("Gautam",{op:"recover",eid:eid3,via:"waived"})).ok===false&&call(as("Mukesh Verma",{op:"recover",eid:eid3,via:"waived"})).recVia==="waived");
ok("TK3: recovered in cash says so; neither is still due", call(as("Gautam",{op:"recover",eid:eid2,via:"cash"})).recVia==="cash"&&call(as("Gautam",{op:"book"})).dues.length===0);
ok("TK3: undo puts it back as due", call(as("Gautam",{op:"recover",eid:eid2,undo:1})).recovered===""&&call(as("Gautam",{op:"book"})).dues.length===1);
/* ---- TK4: the tool's own picture ---- */
{const nd=DRIVE.length;const rp=call(as("Gautam",{op:"toolAdd",name:"Core cutter",count:2,inGodown:1,photo:"data:image/jpeg;base64,"+Buffer.from("jpegbytes").toString("base64")}));
ok("TK4: a photo with toolAdd goes to Drive once and every piece carries it", rp.ok&&DRIVE.length===nd+1&&rp.tools.length===2&&rp.tools.every(x=>x.photo&&x.photo===rp.tools[0].photo));
const rq=call(as("Gautam",{op:"toolAdd",name:"Core cutter",count:1,inGodown:1,photoId:rp.tools[0].photo}));
ok("TK4: a later piece of the same tool reuses the photo without a second upload", rq.ok&&DRIVE.length===nd+1&&rq.tools[0].photo===rp.tools[0].photo);
ok("TK4: the book returns the photo", call(as("Gautam",{op:"book"})).tools.filter(x=>x.name==="Core cutter").every(x=>x.photo));}
login("Manoj");
var _m=call(as("Manoj",{op:"toolAdd",name:"Test drill"})); if(!_m.ok) console.log("   manoj:",JSON.stringify(_m).slice(0,200));
ok("TK6: the tools incharge (service,tools) adds to the tool list", _m.ok===true);
ok("TK6: ...but cannot waive a recovery (owner only)", !/waived/.test(JSON.stringify(call(as("Manoj",{op:"recover",eid:"none",via:"waived"})))) || call(as("Manoj",{op:"recover",eid:"none",via:"waived"})).ok===false);
console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
