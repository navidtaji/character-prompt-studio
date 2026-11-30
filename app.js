const KEY="character-prompt-studio-v2";
let db=load();
function cloneData(value){return JSON.parse(JSON.stringify(value||[]))}
function load(){
  // Migrate a non-empty user database, but never let an old empty cache hide bundled characters.
  for(const key of [KEY,"character-prompt-studio-v1"]){
    try{
      const saved=JSON.parse(localStorage.getItem(key));
      if(Array.isArray(saved)&&saved.length>0)return saved;
    }catch(e){}
  }
  const initial=Array.isArray(window.INITIAL_CHARACTERS)?window.INITIAL_CHARACTERS:[];
  return cloneData(initial);
}
function persist(){localStorage.setItem(KEY,JSON.stringify(db));render()}
const $=id=>document.getElementById(id);
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function render(){
 $("count").textContent=db.length;
 const q=$("search").value.toLowerCase(),cat=$("category").value,sort=$("sort").value;
 let list=db.filter(c=>(!cat||c.category===cat)&&[c.name,c.franchise,c.appearance,c.outfit,c.tags,c.alias].join(" ").toLowerCase().includes(q));
 list.sort((a,b)=>sort==="franchise"?a.franchise.localeCompare(b.franchise):a.name.localeCompare(b.name));
 $("cards").innerHTML=list.map(c=>`<article class="char"><div class="meta">${esc(c.category)} · ${esc(c.franchise)}</div><h3>${esc(c.name)}</h3><div class="desc">${esc(c.appearance)}<br>${esc(c.outfit)}</div><div class="tags">${(c.tags||"").split(",").slice(0,4).map(t=>`<span class="tag">${esc(t.trim())}</span>`).join("")}</div><div class="actions"><button class="btn small" onclick="toBuilder(${c.id})">ساخت پرامپت</button><button class="btn secondary small" onclick="editChar(${c.id})">ویرایش</button></div></article>`).join("")||'<p class="hint">موردی پیدا نشد.</p>';
 const sel=$("bchar"),old=sel.value;sel.innerHTML=db.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(c=>`<option value="${c.id}">${esc(c.name)} — ${esc(c.franchise)}</option>`).join("");if(old)sel.value=old;
}
function toBuilder(id){showTab("builder");$("bchar").value=id;buildPrompt()}
function showTab(name){document.querySelectorAll("main>section").forEach(s=>s.classList.toggle("hidden",s.id!==name));document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===name))}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
["search","category","sort"].forEach(id=>$(id).addEventListener("input",render));
function buildPrompt(){
 const c=db.find(x=>x.id===Number($("bchar").value));if(!c)return;
 const pieces=[$("style").value,c.tags,c.appearance,$("outfit").value||c.outfit,$("pose").value,$("camera").value,$("background").value,`vertical composition, aspect ratio ${$("ratio").value}`].filter(Boolean);
 $("positive").value=pieces.join(", ").replace(/,\s*,/g,", ");
}
$("generate").onclick=buildPrompt;
$("bchar").onchange=()=>{const c=db.find(x=>x.id===Number($("bchar").value));if(c){$("outfit").value="";buildPrompt()}};
["pose","outfit","background","camera","ratio","style"].forEach(id=>$(id).addEventListener("change",()=>{}));
$("copypos").onclick=()=>copy($("positive").value);$("copyneg").onclick=()=>copy($("negative").value);
async function copy(t){try{await navigator.clipboard.writeText(t);alert("کپی شد")}catch(e){alert("کپی خودکار ممکن نیست؛ متن را دستی انتخاب کن.")}}
function editChar(id){const c=db.find(x=>x.id===id);if(!c)return;showTab("manage");$("editid").value=id;$("mname").value=c.name;$("malias").value=c.alias||"";$("mfranchise").value=c.franchise;$("mcategory").value=c.category;$("mappearance").value=c.appearance;$("moutfit").value=c.outfit;$("mtags").value=c.tags;$("mnotes").value=c.notes||""}
window.editChar=editChar;window.toBuilder=toBuilder;
$("savechar").onclick=()=>{
 const name=$("mname").value.trim();if(!name){alert("نام انگلیسی الزامی است.");return}
 const id=Number($("editid").value)||Math.max(0,...db.map(c=>c.id))+1;
 const obj={id,name,alias:$("malias").value.trim(),franchise:$("mfranchise").value.trim(),category:$("mcategory").value,appearance:$("mappearance").value.trim(),outfit:$("moutfit").value.trim(),tags:$("mtags").value.trim(),notes:$("mnotes").value.trim()};
 const ix=db.findIndex(c=>c.id===id);if(ix>=0)db[ix]=obj;else db.push(obj);persist();clearForm();alert("ذخیره شد.");
};
function clearForm(){["editid","mname","malias","mfranchise","mappearance","moutfit","mtags","mnotes"].forEach(id=>$(id).value="")}
$("clearform").onclick=clearForm;
$("export").onclick=()=>{const blob=new Blob([JSON.stringify(db,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="character-database.json";a.click();URL.revokeObjectURL(a.href)};
$("importfile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const x=JSON.parse(await f.text());if(!Array.isArray(x)||!x.every(c=>c.name&&c.franchise))throw Error();db=x;persist();alert("بانک وارد شد.")}catch(err){alert("فایل JSON معتبر نیست.")}e.target.value=""};
$("reset").onclick=()=>{if(confirm("بانک فعلی جایگزین بانک اولیه شود؟")){db=cloneData(window.INITIAL_CHARACTERS);persist()}};
if(!Array.isArray(db))db=[];
render();buildPrompt();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));