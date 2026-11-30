const KEY="character-prompt-studio-v21";
let db=load();
const selectedIds=new Set();
function cloneData(v){return JSON.parse(JSON.stringify(v||[]))}
function load(){
  for(const key of [KEY,"character-prompt-studio-v2","character-prompt-studio-v1"]){
    try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved)&&saved.length)return saved.map(c=>({...c,outfitCasual:c.outfitCasual||"",outfitBattle:c.outfitBattle||"",outfitFormal:c.outfitFormal||""}));}catch(e){}
  }
  return cloneData(window.INITIAL_CHARACTERS).map(c=>({...c,outfitCasual:c.outfitCasual||"",outfitBattle:c.outfitBattle||"",outfitFormal:c.outfitFormal||""}));
}
function persist(){localStorage.setItem(KEY,JSON.stringify(db));render();renderPicker();buildPrompt()}
const $=id=>document.getElementById(id);
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function render(){
  $("count").textContent=db.length;
  const q=$("search").value.toLowerCase(),cat=$("category").value,sort=$("sort").value;
  let list=db.filter(c=>(!cat||c.category===cat)&&[c.name,c.franchise,c.appearance,c.outfit,c.tags,c.alias].join(" ").toLowerCase().includes(q));
  list.sort((a,b)=>sort==="franchise"?a.franchise.localeCompare(b.franchise):a.name.localeCompare(b.name));
  $("cards").innerHTML=list.map(c=>`<article class="char"><div class="meta">${esc(c.category)} · ${esc(c.franchise)}</div><h3>${esc(c.name)}</h3><div class="desc">${esc(c.appearance)}<br>${esc(c.outfit)}</div><div class="tags">${(c.tags||"").split(",").slice(0,4).map(t=>`<span class="tag">${esc(t.trim())}</span>`).join("")}</div><div class="actions"><button class="btn small" onclick="toBuilder(${c.id})">ساخت پرامپت</button><button class="btn secondary small" onclick="editChar(${c.id})">ویرایش</button></div></article>`).join("")||'<p class="hint">موردی پیدا نشد.</p>';
}
function renderPicker(){
 const q=$("charSearch").value.trim().toLowerCase();
 const list=db.slice().sort((a,b)=>a.name.localeCompare(b.name)).filter(c=>[c.name,c.franchise,c.alias].join(" ").toLowerCase().includes(q));
 $("characterPicker").innerHTML=list.map(c=>`<label class="pick-item"><input type="checkbox" value="${c.id}" ${selectedIds.has(Number(c.id))?'checked':''}><span>${esc(c.name)}<small>${esc(c.franchise)}</small></span></label>`).join("")||'<p class="hint">شخصیتی پیدا نشد.</p>';
 $("selectedCount").textContent=`${selectedIds.size} شخصیت انتخاب شده`;
}
function toBuilder(id){selectedIds.clear();selectedIds.add(Number(id));showTab("builder");renderPicker();buildPrompt()}
function showTab(name){document.querySelectorAll("main>section").forEach(s=>s.classList.toggle("hidden",s.id!==name));document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===name))}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
["search","category","sort"].forEach(id=>$(id).addEventListener("input",render));
$("charSearch").addEventListener("input",renderPicker);
$("characterPicker").addEventListener("change",e=>{if(e.target.matches('input[type="checkbox"]')){const id=Number(e.target.value);if(e.target.checked)selectedIds.add(id);else selectedIds.delete(id);$("selectedCount").textContent=`${selectedIds.size} شخصیت انتخاب شده`;buildPrompt()}});
$("selectAll").onclick=()=>{const q=$("charSearch").value.trim().toLowerCase();db.filter(c=>[c.name,c.franchise,c.alias].join(" ").toLowerCase().includes(q)).forEach(c=>selectedIds.add(Number(c.id)));renderPicker();buildPrompt()};
$("clearSelection").onclick=()=>{selectedIds.clear();renderPicker();buildPrompt()};
function buildPrompt(){
 const chars=db.filter(c=>selectedIds.has(Number(c.id)));
 if(!chars.length){$("positive").value="";return}
 const mode=$("outfitmode").value;
 const variants={casual:["outfitCasual","casual everyday outfit suitable for the character"],battle:["outfitBattle","battle-ready outfit suitable for the character"],formal:["outfitFormal","formal elegant outfit suitable for the character"]};
 const blocks=chars.map(c=>{
   let clothes=$("outfit").value.trim();
   if(!clothes){if(mode==="default")clothes=c.outfit||"canonical outfit";else{const [field,fallback]=variants[mode];clothes=(c[field]||fallback)}}
   return `${c.name}, ${c.tags||""}, ${c.appearance||""}, wearing ${clothes}`;
 }).join("; ");
 const comp={together:"all selected characters together in one coherent shared scene, standing side by side, every character clearly visible",separate:"all selected characters in the same image with clear spacing between them, distinct silhouettes, no overlapping bodies",portrait:"balanced group portrait, all selected characters visible from the waist up, arranged in a coherent composition"}[$("composition").value];
 const pieces=[$("style").value,blocks,comp,$("pose").value,$("camera").value,$("background").value,`aspect ratio ${$("ratio").value}`].filter(Boolean);
 $("positive").value=pieces.join(", ").replace(/,\s*,/g,", ");
}
$("generate").onclick=buildPrompt;
["outfit","pose","background","camera","ratio","style","outfitmode","composition"].forEach(id=>$(id).addEventListener("input",buildPrompt));
["outfitmode","composition"].forEach(id=>$(id).addEventListener("change",buildPrompt));
$("copypos").onclick=()=>copy($("positive").value);$("copyneg").onclick=()=>copy($("negative").value);
async function copy(t){try{await navigator.clipboard.writeText(t);alert("کپی شد")}catch(e){alert("کپی خودکار ممکن نیست؛ متن را دستی انتخاب کن.")}}
function editChar(id){const c=db.find(x=>Number(x.id)===Number(id));if(!c)return;showTab("manage");$("editid").value=id;$("mname").value=c.name;$("malias").value=c.alias||"";$("mfranchise").value=c.franchise;$("mcategory").value=c.category;$("mappearance").value=c.appearance;$("moutfit").value=c.outfit;$("mcasual").value=c.outfitCasual||"";$("mbattle").value=c.outfitBattle||"";$("mformal").value=c.outfitFormal||"";$("mtags").value=c.tags;$("mnotes").value=c.notes||""}
window.editChar=editChar;window.toBuilder=toBuilder;
$("savechar").onclick=()=>{
 const name=$("mname").value.trim();if(!name){alert("نام انگلیسی الزامی است.");return}
 const id=Number($("editid").value)||Math.max(0,...db.map(c=>Number(c.id)||0))+1;
 const obj={id,name,alias:$("malias").value.trim(),franchise:$("mfranchise").value.trim(),category:$("mcategory").value,appearance:$("mappearance").value.trim(),outfit:$("moutfit").value.trim(),outfitCasual:$("mcasual").value.trim(),outfitBattle:$("mbattle").value.trim(),outfitFormal:$("mformal").value.trim(),tags:$("mtags").value.trim(),notes:$("mnotes").value.trim()};
 const ix=db.findIndex(c=>Number(c.id)===id);if(ix>=0)db[ix]=obj;else db.push(obj);persist();clearForm();alert("ذخیره شد.");
};
function clearForm(){["editid","mname","malias","mfranchise","mappearance","moutfit","mcasual","mbattle","mformal","mtags","mnotes"].forEach(id=>$(id).value="")}
$("clearform").onclick=clearForm;
$("export").onclick=()=>{const blob=new Blob([JSON.stringify(db,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="character-database.json";a.click();URL.revokeObjectURL(a.href)};
$("importfile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const x=JSON.parse(await f.text());if(!Array.isArray(x)||!x.every(c=>c.name&&c.franchise))throw Error();db=x.map(c=>({...c,outfitCasual:c.outfitCasual||"",outfitBattle:c.outfitBattle||"",outfitFormal:c.outfitFormal||""}));persist();alert("بانک وارد شد.")}catch(err){alert("فایل JSON معتبر نیست.")}e.target.value=""};
$("reset").onclick=()=>{if(confirm("بانک فعلی جایگزین بانک اولیه شود؟")){db=cloneData(window.INITIAL_CHARACTERS);selectedIds.clear();persist()}};
if(!Array.isArray(db))db=[];
render();renderPicker();buildPrompt();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
