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
async function showIdeas(query){
  const q=query.trim().toLowerCase();
  if(!q){results.innerHTML='<p class="results-hint">Type an item or choose a material above to get started.</p>';return;}
  results.innerHTML='<p class="results-hint">Finding practical reuse ideas…</p>';
  try{
    const response=await fetch("/api/reuse",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({item:query.trim()})
    });
    const data=await response.json();
    if(!response.ok) throw new Error(data.error||"AI unavailable");
    const answer=data.result?.choices?.[0]?.message?.content
      || data.result?.response
      || data.result?.output_text;
    if(typeof answer!=="string"||!answer.trim()) throw new Error("No AI response");
    const article=document.createElement("article");
    article.className="idea-card";
    const tag=document.createElement("span");
    tag.textContent="AI-GENERATED STARTER IDEAS";
    const heading=document.createElement("h3");
    heading.textContent="Ways to give it a new story";
    const paragraph=document.createElement("p");
    paragraph.textContent=answer.trim();
    article.append(tag,heading,paragraph);
    results.replaceChildren(article);
    return;
  }catch(error){
    const matches=ideas.filter(x=>x.terms.some(t=>t.includes(q)||q.includes(t))||x.name.toLowerCase().includes(q));
    const notice=document.createElement("p");
    notice.className="results-hint";
    notice.textContent="AI suggestions are temporarily unavailable. Showing our starter ideas instead.";
    results.replaceChildren(notice);
    if(matches.length){
      results.insertAdjacentHTML("beforeend",matches.map(x=>'<article class="idea-card"><span>'+x.tag+'</span><h3>'+x.name+'</h3><p>'+x.detail+'</p></article>').join(""));
    }else{
      results.insertAdjacentHTML("beforeend",'<article class="idea-card"><span>Start with a quick check</span><h3>'+escapeText(query)+'</h3><p>Check its condition, material type, and whether it can be safely cleaned or repaired. Search by a material name such as wood, glass, fabric, metal, or cardboard for more starter ideas.</p></article>');
    }
  }
}
function escapeText(value){return value.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
form.addEventListener("submit",e=>{e.preventDefault();showIdeas(input.value);});
document.querySelectorAll("[data-search]").forEach(button=>button.addEventListener("click",()=>{input.value=button.dataset.search;showIdeas(input.value);}));
const menu=document.querySelector(".menu-toggle"),nav=document.querySelector("#main-nav");
menu.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")==="true";menu.setAttribute("aria-expanded",String(!open));nav.classList.toggle("open",!open);});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false");}));
document.querySelector("#year").textContent=new Date().getFullYear();

// Photo-rich second-life library: searchable, filterable project starters.
const reuseProjects = [["home","Glass jar herb station","Clean glass jars","https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=900&q=85","Reuse","Easy · 30 min","Wash and dry jars; remove labels if desired. Add a layer of pebbles, then suitable potting mix. Plant a small herb and place it where its light needs are met.","Use jars with no chips. Add drainage only with proper glass-working equipment; otherwise water carefully and avoid waterlogging."],["home","Tin-can desk organizer","Clean food cans","https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=85","Upcycle","Easy · 45 min","Wash cans and remove labels. Check every rim for sharp edges. Cover the outside with paper, fabric, or non-toxic paint. Group cans in a stable tray for pens and tools.","Do not use cans with sharp or jagged rims. Keep decorative cans away from food and drink."],["home","Cardboard drawer dividers","Clean corrugated cardboard","https://images.unsplash.com/photo-1602523961358-f9f03dd557db?auto=format&fit=crop&w=900&q=85","Reuse","Easy · 20 min","Measure the drawer interior. Cut strips to the drawer height. Slot strips together with shallow notches, then test the grid before trimming for a snug fit.","Use dry, clean cardboard only; replace it if it becomes damp or soiled."],["home","Fabric scrap storage baskets","Cotton or denim scraps","https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=85","Upcycle","Moderate · 1–2 hr","Sort sturdy fabric scraps. Cut even strips, braid or stitch them into a long band, then coil and stitch the base and sides. Add handles from a doubled strip.","Use a suitable needle and keep fingers clear while stitching. Do not use moldy or contaminated textiles."],["garden","Pallet planter (verified wood only)","Clean, untreated or known-safe pallet wood","https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=85","Upcycle","Moderate · 2–4 hr","Confirm the wood treatment and previous use before starting. Remove hardware safely, sand rough areas, assemble a simple planter box, and line it with suitable landscape fabric.","Avoid unknown, chemically treated, stained, or contaminated pallets. Do not assume pallet wood is food-safe."],["garden","Broken-pot mini garden","Clean terracotta pot pieces","https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=900&q=85","Reuse","Easy · 30 min","Choose stable, blunt-edged pieces. Arrange them in a larger planter as a small tiered landscape. Add suitable soil and plants with matching light and water needs.","Handle broken ceramics carefully; discard sharp shards and do not use them where children or pets may reach."],["garden","Rain barrel stand-up checklist","Food-grade, purpose-made rain barrel","https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=900&q=85","Reuse","Planning · 45 min","Choose a purpose-made rain barrel and a level location. Check local rules, plan a stable base designed for the filled weight, add a screened inlet and safe overflow route using the manufacturer's instructions.","A full barrel is extremely heavy. Do not improvise a stand; use a properly rated base and secure the barrel."],["garden","Seed-starting trays from cartons","Clean paper egg cartons","https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=85","Reuse","Easy · 15 min","Separate the cups, add seed-starting mix, sow seeds to packet depth, and keep evenly moist. Transplant seedlings promptly into suitable containers or beds.","Use paper cartons only, not foam. Avoid cartons that contacted raw eggs or are dirty; check seedling moisture daily."],["furniture","Crate side table","Sturdy, clean wooden crate","https://images.unsplash.com/photo-1499933374294-4584851497cc?auto=format&fit=crop&w=900&q=85","Upcycle","Moderate · 1–2 hr","Inspect every joint and board. Clean and sand the crate, add a finished top if desired, and fit stable feet or casters rated for the expected load. Test stability before use.","Do not use a crate with rot, loose joints, unknown chemical exposure, or inadequate strength for the intended load."],["furniture","Refreshed chair finish","Solid chair with sound joints","https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=900&q=85","Repair","Moderate · 2–3 hr","Check the frame and joints first. Tighten only appropriate fasteners, clean the surface, test a small finish area, then apply a compatible furniture finish according to its label.","Old paint or finishes may contain lead or other hazards. Do not sand unknown coatings; seek qualified testing and guidance."],["furniture","Bookshelf from reclaimed boards","Known-safe, straight boards","https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=900&q=85","Upcycle","Advanced · 1 day","Sort boards by length and condition. Plan shelf dimensions, have cuts made safely, assemble with suitable hardware, and anchor the finished unit to the wall using hardware suited to the wall type.","This is furniture, not a structural support. Verify load limits and wall anchoring; get experienced help for cutting and installation."],["fashion","No-sew T-shirt tote","Clean, sturdy T-shirt","https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85","Upcycle","Easy · 30 min","Cut off sleeves and widen the neck opening. Turn the shirt inside out, cut fringe along the bottom, tie matching fringe strips into secure knots, then turn right-side out and test with light items.","Check every knot before carrying items. Do not use for heavy or sharp objects."],["fashion","Denim patch kit","Clean denim offcuts","https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=900&q=85","Repair","Easy · 30–60 min","Cut a patch larger than the worn area. Round the corners, position it on the inside or outside, and stitch around the edge with thread suitable for denim. Reinforce high-wear areas.","Keep pins and needles accounted for. Avoid fabric with oil, chemical, or biological contamination."],["fashion","Scrap-fabric gift wrap","Clean fabric remnants","https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=85","Reuse","Easy · 10 min","Choose a square of fabric large enough for the gift. Fold opposite corners around the item, then tie the remaining corners in a secure knot or bow. Reuse the wrap again.","Wash fabric first and avoid scraps with loose threads around small children."],["building","Tile offcut mosaic tray","Clean, intact tile pieces","https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=85","Upcycle","Moderate · 2–4 hr","Select intact pieces with safe edges. Arrange a dry layout on a suitable tray base, use an adhesive rated for the materials, allow full cure, and grout only as directed.","Tile edges can cut. Wear eye protection and gloves; do not cut tile without appropriate equipment and training."],["building","Salvaged brick garden edging","Clean, sound reclaimed bricks","https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=85","Reuse","Moderate · 2–3 hr","Sort bricks for cracks and contamination. Mark a shallow route, prepare a stable level bed, and lay bricks as non-structural landscape edging. Check drainage and local restrictions.","Do not use reclaimed bricks for retaining walls or structural work without qualified assessment."],["building","Offcut wood sample library","Short, known-safe wood offcuts","https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=900&q=85","Reuse","Easy · 1 hr","Sort by species if known, thickness, and finish. Sand only known-safe untreated pieces, label each sample, and store in a dry box for future repairs, mockups, or craft templates.","Unknown coatings, pressure treatments, and dust can be hazardous. Do not sand unidentified or treated wood."],["building","Cabinet hardware recovery","Removed cabinet handles and hinges","https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=85","Reuse","Easy · 30 min","Remove hardware carefully, group matching sets, clean with a compatible method, and record screw spacing. Store labeled sets for future cabinet repairs or donation.","Wear eye protection when removing hardware. Reuse only hardware that is sound and suitable for the new installation."],["workshop","Jar-lid parts organizer","Clean jars and matching lids","https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=900&q=85","Reuse","Easy · 30 min","Sort small parts into clean jars. Label the contents clearly and group jars by size. Keep heavier items in stable, low storage and secure lids before moving.","Do not store food in jars that previously held chemicals. Keep small parts away from children and pets."],["workshop","Scrap-wood sanding blocks","Clean, untreated wood offcuts","https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=900&q=85","Upcycle","Easy · 30 min","Choose smooth, comfortable offcuts with no nails or splits. Round sharp corners, wrap with suitable abrasive paper, and secure the paper so it cannot slip during light hand sanding.","Avoid treated or painted wood. Use dust protection and never use a hand block for powered-tool tasks."],["workshop","Metal offcut sorting station","Clean, identified metal pieces","https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=900&q=85","Reuse","Easy · 45 min","Separate known metals by type and size. Cover sharp ends, label bins, and check with a local reuse or recycling facility about accepted grades and minimum quantities.","Do not handle unidentified containers, pressurized parts, or contaminated metal. Heavy pieces need safe lifting methods."],["home","Book-page folded gift tags","Discarded clean book pages","https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=85","Upcycle","Easy · 20 min","Choose pages that are clean and dry. Cut tags with rounded corners, punch a hole, thread reclaimed ribbon or twine, and write on the blank side.","Do not cut pages from books that are borrowed, valuable, or not yours to alter."],["garden","Planter from a reclaimed basin","Clean basin with known prior use","https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=900&q=85","Reuse","Easy · 30 min","Confirm the basin's previous use and material. If suitable for plants, add drainage only with the right tools, fill with appropriate growing medium, and choose plants for the location.","Never reuse containers that held pesticides, solvents, fuel, or unknown chemicals as planters."]].map(([category,title,materials,image,route,level,steps,safety])=>({category,title,materials,image,route,level,steps,safety}));
const libraryGrid=document.querySelector("#library-grid");
const librarySearch=document.querySelector("#library-search");
const libraryCount=document.querySelector("#library-count");
let activeLibraryFilter="all";
function libraryEscape(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderReuseLibrary(){
 if(!libraryGrid)return;
 const query=(librarySearch?.value||"").trim().toLowerCase();
 const filtered=reuseProjects.filter(project=>{
  const matchesCategory=activeLibraryFilter==="all"||project.category===activeLibraryFilter;
  const haystack=[project.title,project.materials,project.route,project.level,project.steps].join(" ").toLowerCase();
  return matchesCategory&&(!query||haystack.includes(query));
 });
 libraryCount.textContent=String(filtered.length);
 if(!filtered.length){libraryGrid.innerHTML='<p class="library-empty">No projects match that search yet. Try a material such as wood, glass, fabric, metal, or cardboard.</p>';return;}
 libraryGrid.innerHTML=filtered.map((project,index)=>`
  <article class="library-card">
   <div class="library-photo"><img src="${project.image}" alt="${libraryEscape(project.title)} project inspiration" loading="lazy" decoding="async"><span class="library-route">${libraryEscape(project.route)}</span></div>
   <div class="library-card-body"><div class="library-meta"><span>${libraryEscape(project.category)}</span><span>${libraryEscape(project.level)}</span></div>
    <h3>${libraryEscape(project.title)}</h3><p class="library-materials"><b>Start with:</b> ${libraryEscape(project.materials)}</p>
    <details class="library-details"><summary>See the steps and safety notes <span aria-hidden="true">＋</span></summary><p>${libraryEscape(project.steps)}</p><p class="library-safety"><b>Safety:</b> ${libraryEscape(project.safety)}</p></details>
   </div>
  </article>`).join("");
}
librarySearch?.addEventListener("input",renderReuseLibrary);
document.querySelectorAll("[data-library-filter]").forEach(button=>button.addEventListener("click",()=>{
 activeLibraryFilter=button.dataset.libraryFilter;
 document.querySelectorAll("[data-library-filter]").forEach(item=>{const active=item===button;item.classList.toggle("is-active",active);item.setAttribute("aria-pressed",String(active));});
 renderReuseLibrary();
}));
renderReuseLibrary();
