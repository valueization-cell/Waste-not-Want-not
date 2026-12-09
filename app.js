const ideas = [
  {terms:["wood","lumber","scrap","timber"],name:"Wood offcuts",tag:"Reuse · Upcycle",detail:"Sort by size and condition. Consider small shelves, garden markers, repair patches, or workshop jigs. Remove nails and check for treatment or contamination first."},
  {terms:["glass","jar","bottle"],name:"Glass jars",tag:"Reuse",detail:"Clean and inspect for chips. Reuse for dry storage, organizing small hardware, or simple vases. Check local rules before placing broken glass in recycling."},
  {terms:["fabric","shirt","clothes","textile","t-shirt"],name:"Fabric and textiles",tag:"Repair · Upcycle · Donate",detail:"Check for stains, mold, and wear. Repair seams, make cleaning cloths or simple reusable bags, or donate clean wearable items where accepted."},
  {terms:["pallet","crate"],name:"Pallets and crates",tag:"Reuse · Upcycle",detail:"Look for a clear treatment stamp and avoid unknown chemical contamination. Sound, clean wood may be useful for storage projects or garden structures."},
  {terms:["cardboard","box","paper"],name:"Cardboard and paper",tag:"Reuse · Recycle",detail:"Keep it dry and clean. Reuse boxes for storage or shipping, use cardboard for craft templates, or recycle according to local collection rules."},
  {terms:["metal","steel","aluminum","copper"],name:"Metal offcuts",tag:"Reuse · Recycle",detail:"Separate metals by type and keep sharp edges protected. Ask local scrap or reuse facilities what grades and sizes they accept."},
  {terms:["plastic","container","bucket"],name:"Plastic containers",tag:"Reuse · Recycle",detail:"Check the material code and previous contents. Reuse only food-safe containers for food; otherwise consider organizing, planters with drainage, or accepted local recycling."},
  {terms:["tile","brick","concrete","stone"],name:"Tile, brick, and masonry",tag:"Reuse",detail:"Keep pieces sorted and inspect for cracks or contamination. Intact pieces may suit small landscaping or repair projects; confirm structural suitability with a qualified professional."}
];
const form=document.querySelector("#idea-form");
const input=document.querySelector("#item-search");
const results=document.querySelector("#idea-results");
function showIdeas(query){
  const q=query.trim().toLowerCase();
  if(!q){results.innerHTML='<p class="results-hint">Type an item or choose a material above to get started.</p>';return;}
  const matches=ideas.filter(x=>x.terms.some(t=>t.includes(q)||q.includes(t))||x.name.toLowerCase().includes(q));
  if(matches.length){
    results.innerHTML=matches.map(x=>'<article class="idea-card"><span>'+x.tag+'</span><h3>'+x.name+'</h3><p>'+x.detail+'</p></article>').join("");
  }else{
    results.innerHTML='<article class="idea-card"><span>Start with a quick check</span><h3>'+escapeText(query)+'</h3><p>Check its condition, material type, and whether it can be safely cleaned or repaired. Search by a material name such as wood, glass, fabric, metal, or cardboard for more starter ideas.</p></article>';
  }
}
function escapeText(value){return value.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
form.addEventListener("submit",e=>{e.preventDefault();showIdeas(input.value);});
document.querySelectorAll("[data-search]").forEach(button=>button.addEventListener("click",()=>{input.value=button.dataset.search;showIdeas(input.value);}));
const menu=document.querySelector(".menu-toggle"),nav=document.querySelector("#main-nav");
menu.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")==="true";menu.setAttribute("aria-expanded",String(!open));nav.classList.toggle("open",!open);});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false");}));
document.querySelector("#year").textContent=new Date().getFullYear();