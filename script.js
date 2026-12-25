const SUPABASE_URL="https://kyookmuzaohsaoabcjtk.supabase.co";
const SUPABASE_PUBLISHABLE_KEY="sb_publishable_uHtEhQ-8ANZvRwbJqcYWVg_SYrHZlGm";

const supabaseClient=window.supabase.createClient(
SUPABASE_URL,
SUPABASE_PUBLISHABLE_KEY
);

const $=id=>document.getElementById(id);

function formatMoney(amount){
return "₹"+Number(amount||0).toLocaleString("en-IN",{
minimumFractionDigits:2,
maximumFractionDigits:2
});
}

function formatNumber(number){
return Number(number||0).toLocaleString("en-IN",{
maximumFractionDigits:2
});
}

function escapeHTML(value){
return String(value??"").replace(/[&<>"']/g,char=>({
"&":"&amp;","<":"&lt;",">":"&gt;",
'"':"&quot;","'":"&#39;"
})[char]);
}

function showError(error){
console.error(error);
alert(error?.message||"Something went wrong. Please try again.");
}

function getTodayDate(){
const d=new Date();
return d.getFullYear()+"-"+
String(d.getMonth()+1).padStart(2,"0")+"-"+
String(d.getDate()).padStart(2,"0");
}

function getMonthStart(month){
return month+"-01";
}

function getMonthEnd(month){
const[year,mon]=month.split("-").map(Number);
return new Date(year,mon,0).getDate();
}

function todayMonth(){
return getTodayDate().slice(0,7);
}

function pendingOf(order){
return Math.max(0,
Number(order.total_amount||0)-
Number(order.received_amount||0)-
Number(order.discount_amount||0)
);
}

// Display order numbers are recalculated from the live order list.
// Database IDs/order_code values are never changed, so payment links remain safe.
let orderSequenceMap=new Map();
async function refreshOrderSequenceMap(){
const {data,error}=await supabaseClient.from("orders")
.select("id,created_at,order_date,order_code")
.order("created_at",{ascending:true})
.order("order_code",{ascending:true});
if(error)throw error;
orderSequenceMap=new Map((data||[]).map((o,i)=>[o.id,"ORD-"+String(i+1).padStart(4,"0")]));
}
function orderLabel(order){
if(!order)return "-";
return orderSequenceMap.get(order.id)||("ORD-"+String(order.order_code??order.id?.slice(0,8)??"-").padStart(4,"0"));
}

function addModuleStyles(){
if($("moduleStyles"))return;

const style=document.createElement("style");
style.id="moduleStyles";
style.textContent=`
.module-toolbar{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:20px 0}
.module-toolbar input,.module-toolbar select,.module-form input,.module-form select,.module-form textarea{padding:12px;border:1px solid #d8e0eb;border-radius:8px;min-width:140px;background:white;color:#17243a;box-sizing:border-box}
.module-table-wrap{width:100%;overflow-x:auto;background:white;border-radius:12px;border:1px solid #e5eaf1;margin-top:16px}
.module-table{width:100%;border-collapse:collapse;min-width:850px}
.module-table th,.module-table td{padding:12px;text-align:left;border-bottom:1px solid #edf0f5;font-size:13px}
.module-table th{background:#f4f7fb;color:#34445c;font-weight:700}
.module-table td{color:#25344a}
.module-action{border:0;padding:8px 11px;border-radius:6px;cursor:pointer;margin:2px;background:#eaf1ff;color:#2454a6;font-weight:600}
.module-action.danger{background:#fff0f0;color:#c03939}
.module-action.success{background:#e9f8ef;color:#167444}
.module-form{display:flex;flex-wrap:wrap;gap:12px;align-items:end;padding:18px;background:white;border:1px solid #e5eaf1;border-radius:12px;margin:18px 0}
.module-form label{display:block;font-size:13px;font-weight:600;margin-bottom:7px}
.module-form .field{display:flex;flex-direction:column;flex:1;min-width:180px}
.module-primary{padding:12px 18px;border:0;border-radius:8px;background:#2454a6;color:white;cursor:pointer;font-weight:600}
.module-empty{padding:30px;text-align:center;color:#78869a}
.module-summary{display:flex;gap:12px;flex-wrap:wrap;margin:15px 0}
.module-summary div{flex:1;min-width:145px;padding:16px;background:white;border:1px solid #e5eaf1;border-radius:10px}
.module-summary span{display:block;color:#738096;font-size:12px}
.module-summary strong{display:block;margin-top:8px;font-size:18px;color:#17243a}
.module-detail{background:#fff;border:1px solid #e5eaf1;border-radius:12px;padding:18px;margin-top:16px}
.module-detail h3{margin-top:0}
.edit-item-row{margin-bottom:14px}
.edit-item-row input,.edit-item-row select{width:100%;box-sizing:border-box}
.module-note{padding:12px;background:#f4f7fb;border-radius:8px;color:#52627a;margin:12px 0}
.module-form button{white-space:nowrap}
.edit-form-panel{background:#f8faff;border:1px solid #cfd9e8;border-radius:12px;padding:18px;margin:16px 0}
.edit-form-panel h3{margin:0 0 14px;color:#17243a}
.edit-form-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}
.edit-form-grid .field{display:flex;flex-direction:column;gap:6px;min-width:0}
.edit-form-grid label{font-size:13px;font-weight:650;color:#34445c}
.edit-form-grid input,.edit-form-grid select,.edit-form-grid textarea{width:100%;min-width:0;padding:11px;border:1px solid #d8e0eb;border-radius:8px;background:#fff;box-sizing:border-box}
.edit-form-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
.edit-item-row{border:1px solid #dce4ef;background:#fbfcff}
@media(max-width:640px){.module-form{align-items:stretch}.module-form .field{min-width:100%}.edit-form-actions button{flex:1}}
.module-chart{display:flex;align-items:end;gap:5px;height:220px;padding:15px 5px 25px;border-bottom:1px solid #dce3ed;overflow-x:auto}
.chart-column{min-width:22px;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:end;height:100%;gap:5px}
.chart-bar{width:70%;min-width:10px;background:linear-gradient(180deg,#5c91e8,#2454a6);border-radius:5px 5px 0 0}
.chart-bars{display:flex;align-items:end;justify-content:center;gap:3px;width:100%;height:100%}
.chart-bars .chart-bar{width:38%;min-width:6px}
.chart-bar.received{background:linear-gradient(180deg,#e9bd68,#b77a1f)}
.chart-legend{position:absolute;top:0;left:8px;display:flex;gap:12px;font-size:11px;color:#64748b}
.module-chart{position:relative;padding-top:25px}
.chart-column small{font-size:10px;color:#718096}
.module-actions{display:flex;gap:5px;flex-wrap:wrap}
.report-print{background:white;padding:20px;border-radius:10px}
@media print{.sidebar,.topbar,.module-toolbar,.no-print{display:none!important}.main-content{margin:0!important;padding:0!important}.report-print{border:0!important}}
`;
document.head.appendChild(style);
}

addModuleStyles();

function toggleVisibility(id){
const input=$(id);
if(input)input.type=input.type==="password"?"text":"password";
}

$("loginForm").addEventListener("submit",async e=>{
e.preventDefault();

const errorBox=$("loginError");
errorBox.textContent="Logging in...";

const{error}=await supabaseClient.auth.signInWithPassword({
email:$("username").value.trim(),
password:$("password").value
});

if(error){
errorBox.textContent="Incorrect Email or Password!";
console.error(error);
return;
}

errorBox.textContent="";
await openApplication();
});

async function openApplication(){
$("loginScreen").classList.add("hidden");
$("app").classList.remove("hidden");
await showPage("dashboard");
}

async function logout(){
await supabaseClient.auth.signOut();
$("app").classList.add("hidden");
$("loginScreen").classList.remove("hidden");
$("loginForm").reset();
}

supabaseClient.auth.getSession().then(({data})=>{
if(data.session)openApplication();
});

const pageNames={
banner:["New Banner Order","Banner Order Form"],
jobwork:["New Job Work","Outside Printing Job Work"],
payments:["Received Payment","Payment Management"],
customers:["Customers","Customer Management"],
orders:["All Orders","All Order Management"],
expenses:["Expenses","Expense Management"],
reports:["View Reports","Monthly Reports"],
settings:["Account Settings","Admin Account Settings"]
};

let navigationVersion=0;
let currentPage="dashboard";

async function showPage(page){
const allowedPages=[
"dashboard","banner","jobwork","payments",
"customers","orders","expenses","reports","settings"
];

if(!allowedPages.includes(page))return;

const thisNavigation=++navigationVersion;
currentPage=page;

["dashboard","banner","otherPage"].forEach(id=>{
const section=$(id);
if(section)section.classList.add("hidden");
});

document.querySelectorAll(".sidebar .menu").forEach(btn=>{
btn.classList.remove("active");
});

const active=document.querySelector(
`.sidebar .menu[onclick="showPage('${page}')"]`
);

if(active)active.classList.add("active");

try{
if(page==="dashboard"){
$("dashboard").classList.remove("hidden");
await loadDashboard();
}else if(page==="banner"){
$("banner").classList.remove("hidden");
await loadBannerPresets();
ensureBannerPresetManager();
refreshBannerPresetDropdowns();
calculateOrder();
}else{
$("otherPage").classList.remove("hidden");

if(page==="orders")await loadAllOrders();
else if(page==="customers")await loadCustomers();
else if(page==="jobwork")loadJobWorkForm();
else if(page==="payments")await loadPayments();
else if(page==="expenses")await loadExpenses();
else if(page==="reports")await loadReports();
else if(page==="settings")loadSettings();
}

if(thisNavigation!==navigationVersion)return;

}catch(error){
console.error("Page loading failed:",error);
if(currentPage===page)showError(error);
}
}

const bannerContainer=$("bannerContainer");
const bannerOrderForm=$("bannerOrderForm");
const initialBannerTemplate=bannerContainer.querySelector("[data-banner]").cloneNode(true);
let bannerPresets=[];
let expenseCategories=["Material","Printing","Electricity","Rent","Salary","Transport","Maintenance","Other"];
$("orderDate").value=getTodayDate();

async function loadBannerPresets(){
    const {data,error}=await supabaseClient.from("banner_size_presets")
        .select("id,name,width,height,printing_rate").order("width",{ascending:false}).order("height",{ascending:false});
    if(error){
        console.error("Banner preset table is not ready. Run SUPABASE-SETUP.sql.",error);
        bannerPresets=[];
        return;
    }
    bannerPresets=data||[];
}

function ensureBannerPresetUI(card){
    let select=card.querySelector(".bannerPresetSelect");
    if(!select){
        const field=document.createElement("div");
        field.className="form-group banner-preset-group";
        field.innerHTML='<label>Size Preset (Optional)</label><select class="bannerPresetSelect"><option value="">Select Size Preset</option></select>';
        const grid=card.querySelector(".form-grid");
        const widthField=card.querySelector(".bannerWidth")?.closest(".form-group");
        if(grid&&widthField)grid.insertBefore(field,widthField);
        else if(grid)grid.prepend(field);
        select=field.querySelector("select");
    }
    const currentValue=select.value;
    select.innerHTML='<option value="">Select Size Preset</option>'+bannerPresets.map(p=>`<option value="${escapeHTML(p.id)}">${escapeHTML(p.name)} (${formatNumber(p.width)} × ${formatNumber(p.height)} ft)</option>`).join("");
    if(bannerPresets.some(p=>p.id===currentValue))select.value=currentValue;
    if(select.dataset.bound!=="1"){
        select.addEventListener("change",()=>{
            const preset=bannerPresets.find(p=>p.id===select.value);
            if(!preset)return;
            card.querySelector(".bannerWidth").value=preset.width;
            card.querySelector(".bannerHeight").value=preset.height;
            card.querySelector(".printingRate").value=preset.printing_rate;
            calculateOrder();
        });
        select.dataset.bound="1";
    }
}

function refreshBannerPresetDropdowns(){
    bannerContainer.querySelectorAll("[data-banner]").forEach(ensureBannerPresetUI);
}

async function manageBannerPresets(){
    const choice=prompt("Banner Size Presets\n1 = Add New\n2 = Edit Existing\n3 = Delete Existing\nEnter 1, 2 or 3:");
    if(choice===null)return;
    if(choice==="1"){
        const name=prompt("Preset name (e.g. 10 x 8):"); if(!name||!name.trim())return;
        if(bannerPresets.some(p=>p.name.toLowerCase()===name.trim().toLowerCase()))return alert("A preset with this name already exists.");
        const width=Number(prompt("Width in feet:")); if(!Number.isFinite(width)||width<=0)return alert("Invalid width.");
        const height=Number(prompt("Height in feet:")); if(!Number.isFinite(height)||height<=0)return alert("Invalid height.");
        const rate=Number(prompt("Printing rate per Sq.Ft (₹):")); if(!Number.isFinite(rate)||rate<0)return alert("Invalid rate.");
        const {error}=await supabaseClient.from("banner_size_presets").insert({name:name.trim(),width,height,printing_rate:rate});
        if(error)return showError(error);
    }else if(choice==="2"||choice==="3"){
        if(!bannerPresets.length)return alert("No presets available.");
        const listing=bannerPresets.map((p,i)=>`${i+1}. ${p.name} — ${p.width} × ${p.height} ft — ₹${p.printing_rate}/sq.ft`).join("\n");
        const index=Number(prompt("Enter preset number:\n"+listing));
        const preset=bannerPresets[index-1]; if(!preset)return;
        if(choice==="3"){
            if(!confirm(`Delete preset '${preset.name}'?`))return;
            const {error}=await supabaseClient.from("banner_size_presets").delete().eq("id",preset.id);
            if(error)return showError(error);
        }else{
            const name=prompt("Preset name:",preset.name); if(!name||!name.trim())return;
            const width=Number(prompt("Width in feet:",preset.width)); if(!Number.isFinite(width)||width<=0)return alert("Invalid width.");
            const height=Number(prompt("Height in feet:",preset.height)); if(!Number.isFinite(height)||height<=0)return alert("Invalid height.");
            const rate=Number(prompt("Printing rate per Sq.Ft (₹):",preset.printing_rate)); if(!Number.isFinite(rate)||rate<0)return alert("Invalid rate.");
            const {error}=await supabaseClient.from("banner_size_presets").update({name:name.trim(),width,height,printing_rate:rate}).eq("id",preset.id);
            if(error)return showError(error);
        }
    }else return;
    await loadBannerPresets();
    refreshBannerPresetDropdowns();
    calculateOrder();
}

function ensureBannerPresetManager(){
    if($("bannerPresetManager"))return;
    const bar=document.createElement("div");
    bar.id="bannerPresetManager";
    bar.className="module-toolbar";
    bar.innerHTML='<button type="button" class="module-action" id="manageBannerPresetsBtn">Manage Size / Rate Presets</button><span class="module-note">Select a preset in a banner row to fill its size and rate. You can still change the order values.</span>';
    bannerContainer.parentElement.insertBefore(bar,bannerContainer);
    $("manageBannerPresetsBtn").addEventListener("click",manageBannerPresets);
}

function ensureInitialPaymentFields(){
if($("initialReceived"))return;

const panel=document.createElement("div");
panel.className="form-panel";
panel.innerHTML=`
<div class="form-heading">
<h2>Payment at Order Time</h2>
<p>Enter any advance or full payment received now.</p>
</div>
<div class="form-grid">
<div class="form-group">
<label>Amount Received (₹)</label>
<input type="number" id="initialReceived" min="0" step="0.01" value="0">
</div>
<div class="form-group">
<label>Payment Mode</label>
<select id="initialPaymentMode">
<option>Cash</option>
<option>UPI</option>
<option>Bank Transfer</option>
<option>Card</option>
<option>Other</option>
</select>
</div>
</div>
<div class="summary-row total">
<span>Pending Amount</span>
<strong id="initialPending">₹0.00</strong>
</div>`;

const summaryPanel=bannerOrderForm.querySelector(".form-actions")?.closest(".form-panel");

if(summaryPanel)bannerOrderForm.insertBefore(panel,summaryPanel);
else bannerOrderForm.appendChild(panel);
}

ensureInitialPaymentFields();
ensureBannerPresetUI(initialBannerTemplate);

function updateBannerNumbers(){
const cards=bannerContainer.querySelectorAll("[data-banner]");

cards.forEach((card,i)=>{
card.querySelector(".banner-number").textContent=
String(i+1).padStart(2,"0");
});

$("totalBanners").textContent=cards.length;
}

function calculateBanner(card){
const width=Number(card.querySelector(".bannerWidth").value)||0;
const height=Number(card.querySelector(".bannerHeight").value)||0;
const quantity=Number(card.querySelector(".bannerQty").value)||0;
const printingRate=Number(card.querySelector(".printingRate").value)||0;
const pastingYes=card.querySelector(".pastingYes").checked;
const pastingRate=Number(card.querySelector(".pastingRate").value)||0;

const area=width*height*quantity;
const printing=area*printingRate;
const pasting=pastingYes?area*pastingRate:0;
const total=printing+pasting;

card.querySelector(".areaResult").textContent=formatNumber(area)+" Sq.Ft";
card.querySelector(".printingResult").textContent=formatMoney(printing);
card.querySelector(".pastingResult").textContent=formatMoney(pasting);
card.querySelector(".bannerTotal").textContent=formatMoney(total);

return{area,printing,pasting,total};
}

function calculateOrder(){
const cards=bannerContainer.querySelectorAll("[data-banner]");
let area=0,printing=0,pasting=0,total=0;

cards.forEach(card=>{
const r=calculateBanner(card);
area+=r.area;
printing+=r.printing;
pasting+=r.pasting;
total+=r.total;
});

$("totalBanners").textContent=cards.length;
$("totalArea").textContent=formatNumber(area)+" Sq.Ft";
$("totalPrinting").textContent=formatMoney(printing);
$("totalPasting").textContent=formatMoney(pasting);
$("grandTotal").textContent=formatMoney(total);

const received=Number($("initialReceived").value)||0;
const discount=Number($("initialDiscount")?.value)||0;
$("initialPending").textContent=formatMoney(Math.max(0,total-received-discount));
}
/* =====================================
   BANNER ORDER MODULE
===================================== */

function addBanner(){
const first=bannerContainer.querySelector("[data-banner]");
const card=first.cloneNode(true);
card.querySelector(".bannerPresetSelect")?.closest(".banner-preset-group")?.remove();

card.querySelectorAll("input").forEach(input=>{
if(input.type==="radio"){
input.checked=input.classList.contains("pastingNo");
}else if(input.type==="number"){
input.value=input.classList.contains("bannerQty")?"1":
input.classList.contains("pastingRate")?"0":"";
}
});

card.querySelectorAll("select").forEach(s=>s.selectedIndex=0);

card.querySelector(".pasting-rate-group").classList.add("hidden");

const remove=document.createElement("button");
remove.type="button";
remove.className="module-action danger";
remove.textContent="Remove Banner";
remove.onclick=()=>{
if(bannerContainer.querySelectorAll("[data-banner]").length<=1){
alert("At least one banner is required.");
return;
}
card.remove();
updateBannerNumbers();
calculateOrder();
};

card.appendChild(remove);
bannerContainer.appendChild(card);
ensureBannerPresetUI(card);
updateBannerNumbers();
calculateOrder();
}

$("addBannerBtn").addEventListener("click",addBanner);

bannerContainer.addEventListener("input",e=>{
if(e.target.matches("input"))calculateOrder();
});

bannerContainer.addEventListener("change",e=>{
if(e.target.matches(".pastingYes,.pastingNo")){
const card=e.target.closest("[data-banner]");
const yes=card.querySelector(".pastingYes").checked;
card.querySelector(".pasting-rate-group").classList.toggle("hidden",!yes);
}
calculateOrder();
});

$("initialReceived").addEventListener("input",calculateOrder);
$("initialDiscount")?.addEventListener("input",calculateOrder);

bannerOrderForm.addEventListener("reset",()=>{
setTimeout(()=>{
bannerContainer.innerHTML="";
{
const fresh=initialBannerTemplate.cloneNode(true);
fresh.querySelectorAll("input").forEach(input=>{
if(input.type==="radio")input.checked=input.classList.contains("pastingNo");
else if(input.type==="number")input.value=input.classList.contains("bannerQty")?"1":input.classList.contains("pastingRate")?"0":"";
});
fresh.querySelectorAll("select").forEach(select=>select.selectedIndex=0);
fresh.querySelector(".pasting-rate-group")?.classList.add("hidden");
bannerContainer.appendChild(fresh);
ensureBannerPresetUI(fresh);
}
$("orderDate").value=getTodayDate();
$("initialReceived").value="0";
$("initialDiscount").value="0";
$("initialPaymentMode").value="Cash";
ensureInitialPaymentFields();
updateBannerNumbers();
calculateOrder();
},0);
});

async function findOrCreateCustomer(name,mobile){
const cleanMobile=(mobile||"").trim();

/* Mobile is optional. Blank mobile customers are saved without a mobile
   number and are not matched against other blank-mobile customers. */
if(cleanMobile){
const{data:existing,error:findError}=await supabaseClient
.from("customers")
.select("*")
.eq("mobile",cleanMobile)
.maybeSingle();

if(findError)throw findError;

if(existing){
if(existing.name!==name){
const{error}=await supabaseClient
.from("customers")
.update({name})
.eq("id",existing.id);
if(error)throw error;
}
return existing.id;
}
}

const{data,error}=await supabaseClient
.from("customers")
.insert({name,mobile:cleanMobile||null})
.select("id")
.single();

if(error)throw error;
return data.id;
}

async function saveOrderToDatabase(event){
event.preventDefault();

const button=bannerOrderForm.querySelector('[type="submit"]');
if(button.disabled)return;

button.disabled=true;
button.textContent="Saving...";

try{
const name=$("customerName").value.trim();
const mobile=$("customerMobile").value.trim();
const date=$("orderDate").value;
const fileName=$("fileName").value.trim();

if(!name||!date)throw new Error("Customer name and order date are required.");

const cards=[...bannerContainer.querySelectorAll("[data-banner]")];
if(!cards.length)throw new Error("Add at least one banner.");

const items=cards.map(card=>{
const width=Number(card.querySelector(".bannerWidth").value);
const height=Number(card.querySelector(".bannerHeight").value);
const quantity=Number(card.querySelector(".bannerQty").value);
const printingRate=Number(card.querySelector(".printingRate").value);
const pastingRequired=card.querySelector(".pastingYes").checked;
const pastingRate=Number(card.querySelector(".pastingRate").value)||0;

if(!width||!height||!quantity||printingRate<0){
throw new Error("Enter valid banner dimensions, quantity and rate.");
}

const area=width*height*quantity;
const printing=area*printingRate;
const pasting=pastingRequired?area*pastingRate:0;

return{
media_type:card.querySelector(".mediaType").value,
width,height,quantity,printing_rate:printingRate,
pasting_required:pastingRequired,pasting_rate:pastingRate,
total_area:area,printing_amount:printing,
pasting_amount:pasting,total_amount:printing+pasting
};
});

const totalArea=items.reduce((s,x)=>s+x.total_area,0);
const printingAmount=items.reduce((s,x)=>s+x.printing_amount,0);
const pastingAmount=items.reduce((s,x)=>s+x.pasting_amount,0);
const totalAmount=items.reduce((s,x)=>s+x.total_amount,0);
const received=Number($("initialReceived").value)||0;
const discount=Number($("initialDiscount").value)||0;

if(received<0||discount<0||received+discount>totalAmount){
throw new Error("Received amount and discount cannot exceed the order total.");
}

const customerId=await findOrCreateCustomer(name,mobile);

const{data:order,error:orderError}=await supabaseClient
.from("orders")
.insert({
customer_id:customerId,
order_type:"banner",
order_date:date,
file_name:fileName,
total_area:totalArea,
printing_amount:printingAmount,
pasting_amount:pastingAmount,
total_amount:totalAmount,
received_amount:received,
discount_amount:discount
})
.select()
.single();

if(orderError)throw orderError;

const itemRows=items.map(item=>({...item,order_id:order.id}));

const{error:itemError}=await supabaseClient
.from("order_items")
.insert(itemRows);

if(itemError)throw itemError;

if(received>0||discount>0){
const{error:paymentError}=await supabaseClient
.from("payments")
.insert({
order_id:order.id,
amount_received:received,
discount_given:discount,
payment_date:date,
payment_mode:$("initialPaymentMode").value
});
if(paymentError)throw paymentError;
}

alert("Banner order saved successfully.");
bannerOrderForm.reset();
await loadDashboard();

}catch(error){
showError(error);
}finally{
button.disabled=false;
button.textContent="Save Order";
}
}

bannerOrderForm.addEventListener("submit",saveOrderToDatabase);


/* =====================================
   JOB WORK MODULE
===================================== */

function loadJobWorkForm(){

$("otherPage").innerHTML=`
<p class="blue-text">JOB WORK MANAGEMENT</p>
<h1 id="pageTitle">New Job Work</h1>

<div class="panel">
<form id="jobWorkForm">
<div class="module-form">
<div class="field">
<label>Customer / Shop Name</label>
<input id="jwCustomerName" required>
</div>
<div class="field">
<label>Mobile Number</label>
<input id="jwCustomerMobile" type="tel" placeholder="Optional">
</div>
<div class="field">
<label>Order Date</label>
<input type="date" id="jwDate" value="${getTodayDate()}" required>
</div>
<div class="field">
<label>File Name</label>
<input id="jwFileName">
</div>
</div>

<div id="jwItems"></div>

<button type="button" class="module-action" id="jwAddItem">+ Add Banner</button>

<div class="module-summary">
<div><span>Total Area</span><strong id="jwArea">0 Sq.Ft</strong></div>
<div><span>Printing Total</span><strong id="jwTotal">₹0.00</strong></div>
</div>

<div class="module-form">
<div class="field">
<label>Amount Received</label>
<input type="number" id="jwReceived" min="0" value="0">
</div>
<div class="field">
<label>Payment Mode</label>
<select id="jwPaymentMode">
<option>Cash</option><option>UPI</option>
<option>Bank Transfer</option><option>Card</option><option>Other</option>
</select>
</div>
<div class="field"><label>Discount (₹)</label><input type="number" id="jwDiscount" min="0" step="0.01" value="0"></div>
<button class="module-primary" type="submit">Save Job Work</button>
</div>
</form>
</div>`;

$("jwAddItem").onclick=addJobWorkItem;
$("jwReceived").oninput=calculateJobWork;
$("jwDiscount").oninput=calculateJobWork;
$("jwItems").addEventListener("input",calculateJobWork);

addJobWorkItem();
}

function addJobWorkItem(){
const row=document.createElement("div");
row.className="module-form edit-item-row";
row.innerHTML=`
<div class="field"><label>Media Type</label>
<select class="jwMedia">
<option>China</option><option>Star</option>
<option>Backlight</option><option>Black Back</option>
<option>One Way</option><option>Vinyl</option>
</select></div>
<div class="field"><label>Width</label><input class="jwWidth" type="number" min="0.01" step="0.01" required></div>
<div class="field"><label>Height</label><input class="jwHeight" type="number" min="0.01" step="0.01" required></div>
<div class="field"><label>Quantity</label><input class="jwQty" type="number" min="1" value="1" required></div>
<div class="field"><label>Rate / Sq.Ft</label><input class="jwRate" type="number" min="0" step="0.01" required></div>
<button type="button" class="module-action danger">Remove</button>`;

row.querySelector("button").onclick=()=>{
if($("jwItems").children.length<=1)return alert("At least one item is required.");
row.remove();
calculateJobWork();
};

$("jwItems").appendChild(row);
calculateJobWork();
}

function calculateJobWork(){
let area=0,total=0;

document.querySelectorAll("#jwItems .edit-item-row").forEach(row=>{
const a=(Number(row.querySelector(".jwWidth").value)||0)*
(Number(row.querySelector(".jwHeight").value)||0)*
(Number(row.querySelector(".jwQty").value)||0);

area+=a;
total+=a*(Number(row.querySelector(".jwRate").value)||0);
});

$("jwArea").textContent=formatNumber(area)+" Sq.Ft";
$("jwTotal").textContent=formatMoney(total);

if($("jwReceived")){
$("jwReceived").max=total;
const received=Number($("jwReceived").value)||0;
const discount=Number($("jwDiscount")?.value)||0;
$("jwPending")&&($("jwPending").textContent=formatMoney(Math.max(0,total-received-discount)));
}
return{area,total};
}

$("otherPage").addEventListener("submit",async e=>{
if(e.target.id!=="jobWorkForm")return;
e.preventDefault();

const button=e.target.querySelector('[type="submit"]');
if(button.disabled)return;
button.disabled=true;

try{
const customerId=await findOrCreateCustomer(
$("jwCustomerName").value.trim(),
$("jwCustomerMobile").value.trim()
);

const items=[...document.querySelectorAll("#jwItems .edit-item-row")].map(row=>{
const width=Number(row.querySelector(".jwWidth").value);
const height=Number(row.querySelector(".jwHeight").value);
const quantity=Number(row.querySelector(".jwQty").value);
const rate=Number(row.querySelector(".jwRate").value);
const area=width*height*quantity;

return{
media_type:row.querySelector(".jwMedia").value,
width,height,quantity,printing_rate:rate,
pasting_required:false,pasting_rate:0,
total_area:area,printing_amount:area*rate,
pasting_amount:0,total_amount:area*rate
};
});

const{area,total}=calculateJobWork();
const received=Number($("jwReceived").value)||0;
const discount=Number($("jwDiscount").value)||0;

if(received<0||discount<0||received+discount>total)throw new Error("Received amount and discount cannot exceed order total.");

const{data:order,error}=await supabaseClient
.from("orders")
.insert({
customer_id:customerId,
order_type:"jobwork",
order_date:$("jwDate").value,
file_name:$("jwFileName").value,
total_area:area,
printing_amount:total,
pasting_amount:0,
total_amount:total,
received_amount:received,
discount_amount:discount
})
.select().single();

if(error)throw error;

const{error:itemError}=await supabaseClient
.from("order_items")
.insert(items.map(item=>({...item,order_id:order.id})));

if(itemError)throw itemError;

if(received>0||discount>0){
const{error:payError}=await supabaseClient
.from("payments")
.insert({
order_id:order.id,
amount_received:received,
discount_given:discount,
payment_date:$("jwDate").value,
payment_mode:$("jwPaymentMode").value
});
if(payError)throw payError;
}

alert("Job Work saved successfully.");
await loadDashboard();
await loadAllOrders();
showPage("orders");

}catch(error){
showError(error);
}finally{
button.disabled=false;
}
});


/* =====================================
   ALL ORDERS
===================================== */

let allOrdersCache=[];
let currentOrder=null;

async function loadAllOrders(){
await refreshOrderSequenceMap();

$("otherPage").innerHTML=`
<p class="blue-text">ORDER MANAGEMENT</p>
<h1 id="pageTitle">All Orders</h1>

<div class="module-toolbar">
<input id="orderSearch" placeholder="Search customer, mobile or order ID">
<select id="orderTypeFilter">
<option value="">All Types</option>
<option value="banner">Banner</option>
<option value="jobwork">Job Work</option>
</select>
<select id="orderPaymentFilter">
<option value="all">All Payments</option>
<option value="pending">Pending Amount</option>
<option value="received">Received Amount</option>
</select>
<input type="date" id="orderFrom">
<input type="date" id="orderTo">
<button class="module-primary" id="orderSearchBtn">Search</button>
</div>

<div id="ordersSummary" class="module-summary"></div>
<div id="ordersTable"></div>
<div id="orderDetails"></div>`;

$("orderSearchBtn").onclick=renderOrders;

$("orderSearch").addEventListener("input",renderOrders);
$("orderTypeFilter").onchange=renderOrders;
$("orderPaymentFilter").onchange=renderOrders;
$("orderFrom").onchange=renderOrders;
$("orderTo").onchange=renderOrders;

const{data,error}=await supabaseClient
.from("orders")
.select("*,customers(*),order_items(*)")
.order("order_date",{ascending:false});

if(error)throw error;

allOrdersCache=data||[];
renderOrders();
}

function renderOrders(){
const search=($("orderSearch")?.value||"").toLowerCase();
const type=$("orderTypeFilter")?.value||"";
const paymentStatus=$("orderPaymentFilter")?.value||"all";
const from=$("orderFrom")?.value||"";
const to=$("orderTo")?.value||"";

const rows=allOrdersCache.filter(order=>{
const customer=order.customers||{};
const text=[
customer.name,customer.mobile,orderLabel(order),order.order_code,order.id
].join(" ").toLowerCase();

return(!search||text.includes(search))&&
(!type||order.order_type===type)&&
(paymentStatus==="all"||(paymentStatus==="pending"&&pendingOf(order)>0.009)||(paymentStatus==="received"&&pendingOf(order)<=0.009))&&
(!from||order.order_date>=from)&&
(!to||order.order_date<=to);
});

const total=rows.reduce((s,o)=>s+Number(o.total_amount||0),0);
const received=rows.reduce((s,o)=>s+Number(o.received_amount||0),0);

$("ordersSummary").innerHTML=`
<div><span>Orders</span><strong>${rows.length}</strong></div>
<div><span>Total Sales</span><strong>${formatMoney(total)}</strong></div>
<div><span>Received</span><strong>${formatMoney(received)}</strong></div>
<div><span>Pending</span><strong>${formatMoney(rows.reduce((s,o)=>s+pendingOf(o),0))}</strong></div>`;

$("ordersTable").innerHTML=rows.length?`
<div class="module-table-wrap"><table class="module-table">
<thead><tr>
<th>Order ID</th><th>Date</th><th>Customer</th>
<th>Type</th><th>Total</th><th>Received</th>
<th>Pending</th><th>Actions</th>
</tr></thead><tbody>
${rows.map(o=>`
<tr>
<td>${escapeHTML(orderLabel(o))}</td>
<td>${escapeHTML(o.order_date)}</td>
<td>${escapeHTML(o.customers?.name||"")}</td>
<td>${escapeHTML(o.order_type)}</td>
<td>${formatMoney(o.total_amount)}</td>
<td>${formatMoney(o.received_amount)}</td>
<td>${formatMoney(pendingOf(o))}</td>
<td class="module-actions">
<button class="module-action" onclick="viewOrder('${o.id}')">View</button>
<button class="module-action" onclick="editOrder('${o.id}')">Edit</button>
<button class="module-action danger" onclick="deleteOrder('${o.id}')">Delete</button>
<button class="module-action" onclick="printOrder('${o.id}')">Print</button>
</td></tr>`).join("")}
</tbody></table></div>`:
`<div class="module-empty">No orders found.</div>`;
}
/* =====================================
   ORDER DETAILS
===================================== */

async function viewOrder(id,targetId="orderDetails"){
const{data:order,error}=await supabaseClient
.from("orders")
.select("*, customers(name,mobile,customer_code), order_items(*)")
.eq("id",id).single();

if(error)return showError(error);

const target=$(targetId);
if(!target)return;

const c=order.customers||{};
const items=order.order_items||[];

target.innerHTML=`
<div class="module-detail">
<h3>Order Details — ${escapeHTML(orderLabel(order))}</h3>
<p><b>Customer:</b> ${escapeHTML(c.name)}</p>
<p><b>Mobile:</b> ${escapeHTML(c.mobile)}</p>
<p><b>Date:</b> ${escapeHTML(order.order_date)}</p>
<p><b>File:</b> ${escapeHTML(order.file_name||"-")}</p>
<p><b>Type:</b> ${escapeHTML(order.order_type)}</p>

<div class="module-table-wrap">
<table class="module-table">
<thead>
<tr><th>Media</th><th>Size</th><th>Qty</th><th>Area</th><th>Printing</th><th>Pasting</th><th>Total</th></tr>
</thead>
<tbody>
${items.map(i=>`
<tr>
<td>${escapeHTML(i.media_type)}</td>
<td>${i.width} × ${i.height}</td>
<td>${i.quantity}</td>
<td>${formatNumber(i.total_area)}</td>
<td>${formatMoney(i.printing_amount)}</td>
<td>${formatMoney(i.pasting_amount)}</td>
<td>${formatMoney(i.total_amount)}</td>
</tr>`).join("")}
</tbody>
</table>
</div>

<div class="module-summary">
<div><span>Total Area</span><strong>${formatNumber(order.total_area)} Sq.Ft</strong></div>
<div><span>Grand Total</span><strong>${formatMoney(order.total_amount)}</strong></div>
<div><span>Received</span><strong>${formatMoney(order.received_amount)}</strong></div>
<div><span>Discount</span><strong>${formatMoney(order.discount_amount)}</strong></div>
<div><span>Pending</span><strong>${formatMoney(pendingOf(order))}</strong></div>
</div>

<button class="module-primary" onclick="printOrder('${id}')">Print Order</button>
<button class="module-action" onclick="$('${targetId}').innerHTML=''">Close</button>
</div>`;
}


/* =====================================
   FULL ORDER EDIT
===================================== */

async function editOrder(id){
try{
const{data:order,error}=await supabaseClient
.from("orders")
.select("*, customers(*), order_items(*), payments(*)")
.eq("id",id).single();

if(error)throw error;

const c=order.customers||{};

$("orderDetails").innerHTML=`
<div class="module-detail" id="fullOrderEditor">
<h2>Edit Complete Order</h2>
<p>Order ${escapeHTML(orderLabel(order))}</p>

<div class="module-form">
<div class="field"><label>Customer Name*</label><input id="editCustomerName" value="${escapeHTML(c.name)}"></div>
<div class="field"><label>Mobile Number (Optional)</label><input id="editCustomerMobile" value="${escapeHTML(c.mobile)}"></div>
<div class="field"><label>Order Date*</label><input type="date" id="editOrderDate" value="${escapeHTML(order.order_date)}"></div>
<div class="field"><label>File Name</label><input id="editFileName" value="${escapeHTML(order.file_name||"")}"></div>
<div class="field"><label>Order Type</label>
<select id="editOrderType">
<option value="banner" ${order.order_type==="banner"?"selected":""}>Banner</option>
<option value="jobwork" ${order.order_type==="jobwork"?"selected":""}>Job Work</option>
</select>
</div>
</div>

<h3>Order Items</h3>
<div id="editItemsContainer"></div>
<button class="module-primary" onclick="addEditOrderItem()">+ Add Item</button>
<div id="editOrderSummary" class="module-summary"></div>
<h3>Payment Details</h3>
<p>Edit existing payments, discounts, dates and payment modes here.</p>
<div id="editPaymentsContainer"></div>
<button type="button" class="module-action" onclick="addEditPaymentRow()">+ Add Payment</button>
<button class="module-primary" id="saveFullOrderBtn" onclick="saveFullOrder('${id}')">Save Complete Order</button>
<button class="module-action" onclick="loadAllOrders()">Cancel</button>
</div>`;

(order.order_items||[]).forEach(item=>addEditOrderItem(item));
if(!(order.order_items||[]).length)addEditOrderItem();
const paymentRows=(order.payments||[]).slice().sort((a,b)=>String(a.payment_date).localeCompare(String(b.payment_date)));
if(paymentRows.length)paymentRows.forEach(payment=>addEditPaymentRow(payment));
else if(Number(order.received_amount||0)>0||Number(order.discount_amount||0)>0){
addEditPaymentRow({payment_date:order.order_date,amount_received:order.received_amount,discount_given:order.discount_amount,payment_mode:"Cash"});
}

calculateEditedOrder();
$("fullOrderEditor").scrollIntoView({behavior:"smooth"});

}catch(error){
showError(error);
}
}

function addEditOrderItem(item={}){
const row=document.createElement("div");
row.className="module-detail edit-item-row";

const media=["China","Star","Backlight","Black Back","One Way","Vinyl"];

row.innerHTML=`
<h3 class="edit-item-title">Item</h3>
<div class="module-form">
<div class="field"><label>Media</label>
<select class="editMedia">
${media.map(m=>`<option ${item.media_type===m?"selected":""}>${m}</option>`).join("")}
</select>
</div>
<div class="field"><label>Width (Ft)</label><input type="number" min="0.01" step="0.01" class="editWidth" value="${item.width??""}"></div>
<div class="field"><label>Height (Ft)</label><input type="number" min="0.01" step="0.01" class="editHeight" value="${item.height??""}"></div>
<div class="field"><label>Quantity</label><input type="number" min="1" step="1" class="editQty" value="${item.quantity??1}"></div>
<div class="field"><label>Printing Rate</label><input type="number" min="0" step="0.01" class="editPrintingRate" value="${item.printing_rate??0}"></div>
<div class="field"><label>Pasting</label>
<select class="editPasting">
<option value="no" ${item.pasting_required?"":"selected"}>No</option>
<option value="yes" ${item.pasting_required?"selected":""}>Yes</option>
</select>
</div>
<div class="field"><label>Pasting Rate</label><input type="number" min="0" step="0.01" class="editPastingRate" value="${item.pasting_rate??0}"></div>
<button type="button" class="module-action danger" onclick="this.closest('.edit-item-row').remove();calculateEditedOrder()">Remove</button>
</div>
<div class="module-summary">
<div><span>Area</span><strong class="editAreaResult">0</strong></div>
<div><span>Printing</span><strong class="editPrintingResult">₹0</strong></div>
<div><span>Pasting</span><strong class="editPastingResult">₹0</strong></div>
<div><span>Total</span><strong class="editTotalResult">₹0</strong></div>
</div>`;

$("editItemsContainer").appendChild(row);

row.querySelectorAll("input,select").forEach(el=>{
el.addEventListener("input",calculateEditedOrder);
el.addEventListener("change",calculateEditedOrder);
});

calculateEditedOrder();
}

function addEditPaymentRow(payment={}){
const host=$("editPaymentsContainer");
if(!host)return;
const row=document.createElement("div");
row.className="edit-form-panel edit-payment-row";
row.dataset.paymentId=payment.id||"";
row.innerHTML=`<div class="edit-form-grid">
<div class="field"><label>Payment Date</label><input type="date" class="editPayDate" value="${escapeHTML(payment.payment_date||getTodayDate())}" required></div>
<div class="field"><label>Amount Received (₹)</label><input type="number" class="editPayAmount" min="0" step="0.01" value="${Number(payment.amount_received||0)}"></div>
<div class="field"><label>Discount (₹)</label><input type="number" class="editPayDiscount" min="0" step="0.01" value="${Number(payment.discount_given||0)}"></div>
<div class="field"><label>Payment Mode</label><select class="editPayMode">${["Cash","UPI","Bank Transfer","Card","Other"].map(v=>`<option ${payment.payment_mode===v?"selected":""}>${v}</option>`).join("")}</select></div>
</div><button type="button" class="module-action danger" onclick="this.closest('.edit-payment-row').remove()">Remove Payment</button>`;
host.appendChild(row);
}

function calculateEditedOrder(){
const rows=[...document.querySelectorAll(".edit-item-row")];
let area=0,printing=0,pasting=0,total=0;

rows.forEach((row,index)=>{
row.querySelector(".edit-item-title").textContent="Item "+(index+1);

const a=(Number(row.querySelector(".editWidth").value)||0)*
(Number(row.querySelector(".editHeight").value)||0)*
(Number(row.querySelector(".editQty").value)||0);

const p=a*(Number(row.querySelector(".editPrintingRate").value)||0);

const paste=row.querySelector(".editPasting").value==="yes"&&
$("editOrderType").value==="banner"
?a*(Number(row.querySelector(".editPastingRate").value)||0):0;

row.querySelector(".editAreaResult").textContent=formatNumber(a)+" Sq.Ft";
row.querySelector(".editPrintingResult").textContent=formatMoney(p);
row.querySelector(".editPastingResult").textContent=formatMoney(paste);
row.querySelector(".editTotalResult").textContent=formatMoney(p+paste);

area+=a;
printing+=p;
pasting+=paste;
total+=p+paste;
});

if($("editOrderSummary")){
$("editOrderSummary").innerHTML=`
<div><span>Items</span><strong>${rows.length}</strong></div>
<div><span>Total Area</span><strong>${formatNumber(area)} Sq.Ft</strong></div>
<div><span>Printing</span><strong>${formatMoney(printing)}</strong></div>
<div><span>Pasting</span><strong>${formatMoney(pasting)}</strong></div>
<div><span>Grand Total</span><strong>${formatMoney(total)}</strong></div>`;
}

return{rows,area,printing,pasting,total};
}

async function saveFullOrder(id){
const button=$("saveFullOrderBtn");
if(button.disabled)return;

const name=$("editCustomerName").value.trim();
const mobile=$("editCustomerMobile").value.trim();
const date=$("editOrderDate").value;
const fileName=$("editFileName").value.trim();
const type=$("editOrderType").value;

if(!name||!date)return alert("Fill customer name and date.");

const result=calculateEditedOrder();
if(!result.rows.length)return alert("Add at least one item.");

const items=[];

for(const row of result.rows){
const width=Number(row.querySelector(".editWidth").value);
const height=Number(row.querySelector(".editHeight").value);
const quantity=Number(row.querySelector(".editQty").value);
const rate=Number(row.querySelector(".editPrintingRate").value);
const pasteRate=Number(row.querySelector(".editPastingRate").value)||0;
const media=row.querySelector(".editMedia").value;

const pasteRequired=type==="banner"&&
row.querySelector(".editPasting").value==="yes";

if(!media||width<=0||height<=0||
!Number.isInteger(quantity)||quantity<=0||
!Number.isFinite(rate)||rate<0||pasteRate<0){
return alert("Please enter valid item details.");
}

const area=width*height*quantity;
const printing=area*rate;
const pasting=pasteRequired?area*pasteRate:0;

items.push({
media_type:media,
width,height,quantity,
printing_rate:rate,
pasting_required:pasteRequired,
pasting_rate:pasteRate,
total_area:area,
printing_amount:printing,
pasting_amount:pasting,
total_amount:printing+pasting
});
}

const paymentRows=[...document.querySelectorAll("#editPaymentsContainer .edit-payment-row")];
const editedPayments=[];
for(const row of paymentRows){
const paymentDate=row.querySelector(".editPayDate").value;
const amount=Number(row.querySelector(".editPayAmount").value)||0;
const discount=Number(row.querySelector(".editPayDiscount").value)||0;
if(!paymentDate||amount<0||discount<0||(amount+discount)<=0)return alert("Enter valid payment details or remove the empty payment row.");
editedPayments.push({id:row.dataset.paymentId||null,payment_date:paymentDate,amount_received:amount,discount_given:discount,payment_mode:row.querySelector(".editPayMode").value});
}
const receivedTotal=editedPayments.reduce((sum,p)=>sum+p.amount_received,0);
const discountTotal=editedPayments.reduce((sum,p)=>sum+p.discount_given,0);
if(receivedTotal+discountTotal>result.total)return alert("Payments and discounts cannot exceed the updated order total.");

if(!confirm("Save all order and payment changes?"))return;

button.disabled=true;
button.textContent="Saving...";

try{
const{data:current,error:currentError}=await supabaseClient
.from("orders")
.select("customer_id, order_items(id), payments(id)")
.eq("id",id).single();

if(currentError)throw currentError;

if(mobile){
const{data:duplicate,error:dupError}=await supabaseClient
.from("customers")
.select("id")
.eq("mobile",mobile)
.neq("id",current.customer_id)
.limit(1);

if(dupError)throw dupError;
if(duplicate.length)throw new Error("Mobile number belongs to another customer.");
}

const{error:customerError}=await supabaseClient
.from("customers")
.update({name,mobile:mobile||null})
.eq("id",current.customer_id);

if(customerError)throw customerError;

const{error:orderError}=await supabaseClient
.from("orders")
.update({
order_date:date,
file_name:fileName,
order_type:type,
total_area:result.area,
printing_amount:result.printing,
pasting_amount:result.pasting,
total_amount:result.total,
received_amount:receivedTotal,
discount_amount:discountTotal
})
.eq("id",id);

if(orderError)throw orderError;

const oldItems=current.order_items||[];
const common=Math.min(oldItems.length,items.length);

for(let i=0;i<common;i++){
const{error}=await supabaseClient
.from("order_items")
.update(items[i])
.eq("id",oldItems[i].id);
if(error)throw error;
}

if(items.length>oldItems.length){
const{error}=await supabaseClient
.from("order_items")
.insert(items.slice(oldItems.length).map(item=>({...item,order_id:id})));
if(error)throw error;
}

if(oldItems.length>items.length){
const{error}=await supabaseClient
.from("order_items")
.delete()
.in("id",oldItems.slice(items.length).map(item=>item.id));
if(error)throw error;
}

const existingPaymentIds=paymentRows.map(row=>row.dataset.paymentId).filter(Boolean);
const removedPaymentIds=(current.payments||[]).map(p=>p.id).filter(pid=>!existingPaymentIds.includes(pid));
if(removedPaymentIds.length){
const{error}=await supabaseClient.from("payments").delete().in("id",removedPaymentIds);
if(error)throw error;
}
for(const payment of editedPayments){
const payload={order_id:id,payment_date:payment.payment_date,amount_received:payment.amount_received,discount_given:payment.discount_given,payment_mode:payment.payment_mode};
const result=payment.id
?await supabaseClient.from("payments").update(payload).eq("id",payment.id)
:await supabaseClient.from("payments").insert(payload);
if(result.error)throw result.error;
}

alert("Complete Order and Payment Details Updated Successfully!");
await loadAllOrders();

}catch(error){
showError(error);
}finally{
button.disabled=false;
button.textContent="Save Complete Order";
}
}

async function deleteOrder(id){
if(!confirm("Delete this order and its related records? This cannot be undone."))return;

const{error}=await supabaseClient
.from("orders")
.delete()
.eq("id",id);

if(error)return showError(error);

alert("Order deleted successfully.");
await refreshOrderSequenceMap();
await loadAllOrders();
}


/* =====================================
   PRINT ORDER
===================================== */

async function printOrder(id){
await refreshOrderSequenceMap();
const{data:order,error}=await supabaseClient
.from("orders")
.select("*, customers(name,mobile), order_items(*)")
.eq("id",id).single();

if(error)return showError(error);

const win=window.open("","_blank");
if(!win)return alert("Please allow pop-ups to print.");

const customer=order.customers||{};

const rows=(order.order_items||[]).map(item=>`
<tr>
<td>${escapeHTML(item.media_type)}</td>
<td>${item.width}×${item.height}</td>
<td>${item.quantity}</td>
<td>${formatNumber(item.total_area)}</td>
<td>${formatMoney(item.printing_amount)}</td>
<td>${formatMoney(item.pasting_amount)}</td>
<td>${formatMoney(item.total_amount)}</td>
</tr>`).join("");

win.document.write(`
<!DOCTYPE html>
<html>
<head>
<title>KADAM DIGITAL Order</title>
<style>
@page{size:A4;margin:14mm}
body{font-family:Arial,sans-serif;padding:72px 0 24px;color:#17243a;background:#eef2f7;}
.preview-toolbar{position:fixed;z-index:10;top:0;left:0;right:0;display:flex;justify-content:flex-end;gap:10px;padding:14px 22px;background:#17243a;color:#fff;box-shadow:0 2px 10px #0002}
.preview-toolbar button{border:0;border-radius:6px;padding:10px 18px;font-weight:700;cursor:pointer;background:#fff;color:#17243a}
.preview-toolbar button.primary{background:#3977d5;color:#fff}
.sheet{max-width:900px;margin:24px auto;background:#fff;padding:34px;border:1px solid #dce3ed;box-shadow:0 8px 28px #17243a18}
h1{text-align:center;margin-bottom:4px;letter-spacing:1px}
.center{text-align:center;}
table{width:100%;border-collapse:collapse;margin-top:20px;}
th,td{border:1px solid #ccc;padding:9px;text-align:left;}
th{background:#f0f3f8;}
.totals{text-align:right;line-height:2;margin-top:20px;padding:16px;background:#f7f9fc;border-radius:8px}
@media print{body{padding:0;background:#fff}.preview-toolbar{display:none!important}.sheet{max-width:none;margin:0;padding:0;border:0;box-shadow:none}}
</style>
</head>
<body>
<div class="preview-toolbar"><button onclick="window.close()">Close</button><button class="primary" onclick="window.focus();window.print()">Print</button></div>
<div class="sheet">
<h1>KADAM DIGITAL</h1>
<p class="center">Order Details</p>
<hr>
<h3>Order ${escapeHTML(orderLabel(order))}</h3>
<p>
Customer: ${escapeHTML(customer.name)}<br>
Mobile: ${escapeHTML(customer.mobile)}<br>
Date: ${escapeHTML(order.order_date)}<br>
File: ${escapeHTML(order.file_name||"-")}
</p>
<table>
<thead>
<tr><th>Media</th><th>Size</th><th>Qty</th><th>Area</th><th>Printing</th><th>Pasting</th><th>Total</th></tr>
</thead>
<tbody>${rows}</tbody>
</table>
<div class="totals">
Total Area: ${formatNumber(order.total_area)} Sq.Ft<br>
Grand Total: ${formatMoney(order.total_amount)}<br>
Received: ${formatMoney(order.received_amount)}<br>
Discount: ${formatMoney(order.discount_amount)}<br>
Pending: ${formatMoney(pendingOf(order))}
</div>
</div>
<script>
window.onload=()=>window.focus();
<\/script>
</body>
</html>
`);

win.document.close();
}
/* =====================================
   KADAM DIGITAL - PART 4
   PAYMENTS + EXPENSES + CUSTOMERS
   DASHBOARD + REPORTS + SETTINGS
===================================== */

/* =====================================
   PAYMENT MANAGEMENT
===================================== */

let paymentOrders = [];
let paymentCache = [];

async function refreshOrderBalances(touchedOrderIds = []) {
    const [ordersResult, paymentsResult] = await Promise.all([
        supabaseClient.from("orders").select("id,total_amount"),
        supabaseClient.from("payments").select("order_id,amount_received,discount_given")
    ]);

    if (ordersResult.error) throw ordersResult.error;
    if (paymentsResult.error) throw paymentsResult.error;

    const totals = new Map();

    for (const p of paymentsResult.data || []) {
        const v = totals.get(p.order_id) || { received: 0, discount: 0 };
        v.received += Number(p.amount_received || 0);
        v.discount += Number(p.discount_given || 0);
        totals.set(p.order_id, v);
    }

    const touched = new Set(touchedOrderIds);

    const results = await Promise.all(
        (ordersResult.data || [])
            .filter(o => totals.has(o.id) || touched.has(o.id))
            .map(o => {
                const v = totals.get(o.id) || { received: 0, discount: 0 };
                return supabaseClient.from("orders")
                    .update({
                        received_amount: v.received,
                        discount_amount: v.discount
                    })
                    .eq("id", o.id);
            })
    );

    const failed = results.find(r => r.error);
    if (failed) throw failed.error;
}

async function loadPayments() {
    await refreshOrderSequenceMap();
    $("otherPage").innerHTML = `
<p class="blue-text">PAYMENT MANAGEMENT</p>
<h1>Received Payment</h1>

<form id="paymentForm" class="module-form">
<div class="field"><label>Select Order*</label>
<select id="paymentOrder" required><option value="">Loading...</option></select></div>

<div class="field"><label>Payment Date*</label>
<input type="date" id="paymentDate" value="${getTodayDate()}" required></div>

<div class="field"><label>Amount Received (₹)</label>
<input type="number" id="paymentAmount" min="0" step="0.01" value="0"></div>

<div class="field"><label>Discount Given (₹)</label>
<input type="number" id="paymentDiscount" min="0" step="0.01" value="0"></div>

<div class="field"><label>Payment Mode</label>
<select id="paymentMode">
<option>Cash</option><option>UPI</option>
<option>Bank Transfer</option><option>Card</option><option>Other</option>
</select></div>

<button type="submit" class="module-primary">Save Payment</button>
</form>

<div id="paymentOrderInfo" class="module-detail">Select an order.</div>
<div id="paymentEditPanel"></div>
<h3>Payment History</h3>
<div class="module-toolbar">
<input type="search" id="paymentSearch" placeholder="Search customer / order / mode">
<button class="module-primary" onclick="loadPayments()">Refresh</button>
</div>
<div id="paymentsTable" class="module-table-wrap"></div>
`;

    $("paymentForm").addEventListener("submit", savePayment);
    $("paymentOrder").addEventListener("change", showPaymentOrderInfo);
    $("paymentSearch").addEventListener("input", renderPayments);

    const { data, error } = await supabaseClient
        .from("orders")
        .select("*,customers(name,mobile)")
        .order("order_date", { ascending: false });

    if (error) return showError(error);

    // Show only orders that still have an outstanding balance.
    // Fully paid / fully discounted orders disappear from this payment selector,
    // while remaining available in All Orders and Payment History.
    paymentOrders = (data || []).filter(o => pendingOf(o) > 0.009);

    $("paymentOrder").innerHTML =
        `<option value="">${paymentOrders.length ? "Select Order" : "No pending orders"}</option>` +
        paymentOrders.map(o => `
<option value="${o.id}">
${escapeHTML(orderLabel(o))}
— ${escapeHTML(o.customers?.name || "Customer")}
— Pending ${formatMoney(pendingOf(o))}
</option>`).join("");

    await fetchPaymentHistory();
}

async function showPaymentOrderInfo() {
    const o = paymentOrders.find(x => x.id === $("paymentOrder").value);

    if (!o) {
        $("paymentOrderInfo").textContent = "Select an order.";
        return;
    }

    const {data:full,error}=await supabaseClient.from("orders")
        .select("*,customers(name,mobile),order_items(*)")
        .eq("id",o.id).single();
    if(error)return showError(error);
    const {data:history,error:historyError}=await supabaseClient.from("payments")
        .select("payment_date,amount_received,discount_given,payment_mode")
        .eq("order_id",o.id).order("payment_date",{ascending:false});
    if(historyError)return showError(historyError);
    const c=full.customers||{};
    $("paymentOrderInfo").innerHTML=`
    <h3>${escapeHTML(orderLabel(full))} — Order Details</h3>
    <p><b>Customer:</b> ${escapeHTML(c.name||"-")} &nbsp; <b>Mobile:</b> ${escapeHTML(c.mobile||"-")}</p>
    <p><b>Date:</b> ${escapeHTML(full.order_date||"-")} &nbsp; <b>File:</b> ${escapeHTML(full.file_name||"-")} &nbsp; <b>Type:</b> ${escapeHTML(full.order_type||"-")}</p>
    <div class="module-table-wrap"><table class="module-table"><thead><tr><th>Media</th><th>Size</th><th>Qty</th><th>Area</th><th>Rate</th><th>Printing</th><th>Pasting</th><th>Total</th></tr></thead><tbody>
    ${(full.order_items||[]).map(i=>`<tr><td>${escapeHTML(i.media_type)}</td><td>${i.width} × ${i.height}</td><td>${i.quantity}</td><td>${formatNumber(i.total_area)}</td><td>${formatMoney(i.printing_rate)}</td><td>${formatMoney(i.printing_amount)}</td><td>${formatMoney(i.pasting_amount)}</td><td>${formatMoney(i.total_amount)}</td></tr>`).join("")}
    </tbody></table></div>
    <div class="module-summary"><div><span>Total</span><strong>${formatMoney(full.total_amount)}</strong></div><div><span>Received</span><strong>${formatMoney(full.received_amount)}</strong></div><div><span>Discount</span><strong>${formatMoney(full.discount_amount)}</strong></div><div><span>Pending</span><strong>${formatMoney(pendingOf(full))}</strong></div></div>
    <h4>Previous Payments</h4>${(history||[]).length?`<div class="module-table-wrap"><table class="module-table"><thead><tr><th>Date</th><th>Received</th><th>Discount</th><th>Mode</th></tr></thead><tbody>${history.map(h=>`<tr><td>${escapeHTML(h.payment_date)}</td><td>${formatMoney(h.amount_received)}</td><td>${formatMoney(h.discount_given)}</td><td>${escapeHTML(h.payment_mode||"-")}</td></tr>`).join("")}</tbody></table></div>`:"<p>No previous payments.</p>"}`;
}

async function savePayment(e) {
    e.preventDefault();

    const button = e.currentTarget.querySelector('[type="submit"]');
    if (button.disabled) return;

    button.disabled = true;

    try {
        const orderId = $("paymentOrder").value;
        const amount = Number($("paymentAmount").value);
        const discount = Number($("paymentDiscount").value);
        const date = $("paymentDate").value;
        const order = paymentOrders.find(o => o.id === orderId);

        if (!order) return alert("Select an order.");
        if (!date) return alert("Select payment date.");

        if (!Number.isFinite(amount) || !Number.isFinite(discount) ||
            amount < 0 || discount < 0 || amount + discount <= 0) {
            return alert("Enter valid payment or discount.");
        }

        if (amount + discount > pendingOf(order)) {
            return alert("Amount and discount cannot exceed pending.");
        }

        const { error } = await supabaseClient.from("payments").insert({
            order_id: orderId,
            amount_received: amount,
            discount_given: discount,
            payment_date: date,
            payment_mode: $("paymentMode").value
        });

        if (error) throw error;

        await refreshOrderBalances([orderId]);
        alert("Payment saved successfully.");
        await loadPayments();

    } catch (error) {
        showError(error);
    } finally {
        button.disabled = false;
    }
}

async function fetchPaymentHistory() {
    const { data, error } = await supabaseClient
        .from("payments")
        .select("*,orders(order_code,order_date,customers(name,mobile))")
        .order("payment_date", { ascending: false });

    if (error) return showError(error);

    paymentCache = data || [];
    renderPayments();
}

function renderPayments() {
    if (!$("paymentsTable")) return;

    const search = $("paymentSearch").value.toLowerCase();

    const rows = paymentCache.filter(p => {
        const o = p.orders || {};
        const c = o.customers || {};

        return [orderLabel(o), o.order_code, c.name, c.mobile, p.payment_mode, p.payment_date]
            .join(" ").toLowerCase().includes(search);
    });

    if (!rows.length) {
        $("paymentsTable").innerHTML = `<div class="module-empty">No payments found.</div>`;
        return;
    }

    $("paymentsTable").innerHTML = `
<table class="module-table">
<thead><tr>
<th>Date</th><th>Order</th><th>Customer</th>
<th>Received</th><th>Discount</th><th>Mode</th><th>Actions</th>
</tr></thead>
<tbody>
${rows.map(p => `
<tr>
<td>${escapeHTML(p.payment_date)}</td>
<td>${escapeHTML(orderLabel({id:p.order_id,order_code:p.orders?.order_code}))}</td>
<td>${escapeHTML(p.orders?.customers?.name || "-")}</td>
<td>${formatMoney(p.amount_received)}</td>
<td>${formatMoney(p.discount_given)}</td>
<td>${escapeHTML(p.payment_mode || "-")}</td>
<td>
<button class="module-action" onclick="editPayment('${p.id}')">Edit</button>
<button class="module-action danger" onclick="deletePayment('${p.id}')">Delete</button>
</td>
</tr>`).join("")}
</tbody></table>`;
}

async function editPayment(id) {
    const p=paymentCache.find(x=>x.id===id); if(!p)return;
    const host=$("paymentEditPanel"); if(!host)return;
    host.innerHTML=`<div class="edit-form-panel"><h3>Edit Payment</h3>
    <form id="editPaymentForm"><div class="edit-form-grid">
    <div class="field"><label>Payment Date*</label><input type="date" id="epDate" value="${escapeHTML(p.payment_date)}" required></div>
    <div class="field"><label>Amount Received (₹)*</label><input type="number" id="epAmount" min="0" step="0.01" value="${Number(p.amount_received||0)}" required></div>
    <div class="field"><label>Discount (₹)</label><input type="number" id="epDiscount" min="0" step="0.01" value="${Number(p.discount_given||0)}"></div>
    <div class="field"><label>Payment Mode</label><select id="epMode">${["Cash","UPI","Bank Transfer","Card","Other"].map(v=>`<option ${p.payment_mode===v?"selected":""}>${v}</option>`).join("")}</select></div>
    </div><div class="edit-form-actions"><button class="module-primary" type="submit">Save Changes</button><button class="module-action" type="button" onclick="$('paymentEditPanel').innerHTML=''">Cancel</button></div></form></div>`;
    $("editPaymentForm").onsubmit=async e=>{
      e.preventDefault();const amount=Number($("epAmount").value),discount=Number($("epDiscount").value),date=$("epDate").value;
      if(!date||!Number.isFinite(amount)||!Number.isFinite(discount)||amount<0||discount<0||amount+discount<=0)return alert("Enter valid payment details.");
      const {data:all,error:fe}=await supabaseClient.from("payments").select("id,amount_received,discount_given").eq("order_id",p.order_id);if(fe)return showError(fe);
      const {data:order,error:oe}=await supabaseClient.from("orders").select("total_amount").eq("id",p.order_id).single();if(oe)return showError(oe);
      const others=(all||[]).filter(x=>x.id!==id).reduce((sum,x)=>sum+Number(x.amount_received||0)+Number(x.discount_given||0),0);
      if(others+amount+discount>Number(order.total_amount||0))return alert("Payment and discount exceed order total.");
      const {error}=await supabaseClient.from("payments").update({amount_received:amount,discount_given:discount,payment_date:date,payment_mode:$("epMode").value}).eq("id",id);
      if(error)return showError(error);await refreshOrderBalances([p.order_id]);alert("Payment updated.");await loadPayments();
    };
    host.scrollIntoView({behavior:"smooth",block:"center"});
}

async function deletePayment(id) {
    const p = paymentCache.find(x => x.id === id);
    if (!p || !confirm("Delete this payment?")) return;

    const { error } = await supabaseClient.from("payments")
        .delete().eq("id", id);

    if (error) return showError(error);

    try {
        await refreshOrderBalances([p.order_id]);
        alert("Payment deleted.");
        await loadPayments();
    } catch (err) {
        showError(err);
    }
}


/* =====================================
   EXPENSE MANAGEMENT
===================================== */

let expensesCache = [];

async function loadExpenseCategories(){
    const {data,error}=await supabaseClient.from("expense_categories").select("id,name").order("name");
    if(error){
        console.error("Expense category table is not ready. Run SUPABASE-SETUP.sql.",error);
        return;
    }
    expenseCategories=[...new Set((data||[]).map(x=>x.name).filter(Boolean))];
}

async function addExpenseCategory(){
    const name=prompt("Enter new expense category name:");
    if(!name||!name.trim()){
        if($("expenseCategory"))$("expenseCategory").value="";
        return;
    }
    const clean=name.trim();
    if(expenseCategories.some(x=>x.toLowerCase()===clean.toLowerCase())){
        if($("expenseCategory"))$("expenseCategory").value="";
        return alert("This category already exists.");
    }
    const {error}=await supabaseClient.from("expense_categories").insert({name:clean});
    if(error)return showError(error);
    await loadExpenseCategories();
    populateExpenseCategorySelects(clean);
}

function populateExpenseCategorySelects(selected=""){
    const options='<option value="">Select Category</option>'+expenseCategories.map(c=>`<option value="${escapeHTML(c)}" ${c===selected?"selected":""}>${escapeHTML(c)}</option>`).join("")+'<option value="__add_new__">+ Add New Category</option>';
    const main=$("expenseCategory");
    if(main){main.innerHTML=options;main.value=selected;}
    const edit=$("eeCategory");
    if(edit){edit.innerHTML=expenseCategories.map(c=>`<option value="${escapeHTML(c)}" ${c===selected?"selected":""}>${escapeHTML(c)}</option>`).join("");edit.value=selected;}
}

async function loadExpenses() {
    await loadExpenseCategories();
    $("otherPage").innerHTML = `
<p class="blue-text">EXPENSE MANAGEMENT</p>
<h1>Expenses</h1>

<form id="expenseForm" class="module-form">
<div class="field"><label>Category*</label>
<select id="expenseCategory" required>
<option value="">Select Category</option>
</select></div>

<div class="field"><label>Description</label><input id="expenseDescription"></div>
<div class="field"><label>Amount*</label><input type="number" id="expenseAmount" min="0.01" step="0.01" required></div>
<div class="field"><label>Date*</label><input type="date" id="expenseDate" value="${getTodayDate()}" required></div>

<div class="field"><label>Payment Mode</label>
<select id="expenseMode">
<option>Cash</option><option>UPI</option>
<option>Bank Transfer</option><option>Card</option><option>Other</option>
</select></div>

<div class="field"><label>Remark</label><input id="expenseRemark"></div>
<button class="module-primary" type="submit">Save Expense</button>
</form>

<div id="expenseSummary" class="module-summary"></div>

<div class="module-toolbar">
<input type="month" id="expenseMonth" value="${todayMonth()}">
<input type="search" id="expenseSearch" placeholder="Search expenses">
<button class="module-primary" onclick="loadExpenses()">Refresh</button>
</div>

<div id="expenseEditPanel"></div>
<div id="expensesTable" class="module-table-wrap"></div>`;

    $("expenseForm").addEventListener("submit", saveExpense);
    populateExpenseCategorySelects();
    $("expenseCategory").addEventListener("change",()=>{
        if($("expenseCategory").value==="__add_new__")addExpenseCategory();
    });
    $("expenseMonth").addEventListener("change", renderExpenses);
    $("expenseSearch").addEventListener("input", renderExpenses);

    const { data, error } = await supabaseClient
        .from("expenses").select("*")
        .order("expense_date", { ascending: false });

    if (error) return showError(error);

    expensesCache = data || [];
    renderExpenses();
}

async function saveExpense(e) {
    e.preventDefault();

    const button = e.currentTarget.querySelector('[type="submit"]');
    if (button.disabled) return;
    button.disabled = true;

    try {
        const amount = Number($("expenseAmount").value);

        if (!Number.isFinite(amount) || amount <= 0) {
            return alert("Enter valid expense amount.");
        }

        const payload = {
            category: $("expenseCategory").value,
            description: $("expenseDescription").value.trim(),
            amount,
            expense_date: $("expenseDate").value,
            payment_mode: $("expenseMode").value,
            remark: $("expenseRemark").value.trim()
        };

        if (!payload.category || !payload.expense_date) {
            return alert("Fill required fields.");
        }

        const { error } = await supabaseClient.from("expenses").insert(payload);
        if (error) throw error;

        alert("Expense saved.");
        await loadExpenses();

    } catch (error) {
        showError(error);
    } finally {
        button.disabled = false;
    }
}

function renderExpenses() {
    if (!$("expensesTable")) return;

    const month = $("expenseMonth").value;
    const search = $("expenseSearch").value.toLowerCase();

    const rows = expensesCache.filter(x =>
        (!month || String(x.expense_date).startsWith(month)) &&
        [x.category, x.description, x.remark, x.payment_mode]
            .join(" ").toLowerCase().includes(search)
    );

    const total = rows.reduce((s, x) => s + Number(x.amount || 0), 0);

    $("expenseSummary").innerHTML = `
<div><span>Entries</span><strong>${rows.length}</strong></div>
<div><span>Total Expenses</span><strong>${formatMoney(total)}</strong></div>`;

    $("expensesTable").innerHTML = rows.length ? `
<table class="module-table">
<thead><tr>
<th>Date</th><th>Category</th><th>Description</th>
<th>Amount</th><th>Mode</th><th>Remark</th><th>Actions</th>
</tr></thead>
<tbody>
${rows.map(x => `
<tr>
<td>${escapeHTML(x.expense_date)}</td>
<td>${escapeHTML(x.category)}</td>
<td>${escapeHTML(x.description)}</td>
<td>${formatMoney(x.amount)}</td>
<td>${escapeHTML(x.payment_mode)}</td>
<td>${escapeHTML(x.remark)}</td>
<td>
<button class="module-action" onclick="editExpense('${x.id}')">Edit</button>
<button class="module-action danger" onclick="deleteExpense('${x.id}')">Delete</button>
</td>
</tr>`).join("")}
</tbody></table>` : `<div class="module-empty">No expenses found.</div>`;
}

async function editExpense(id) {
    const x=expensesCache.find(e=>e.id===id);if(!x)return;const host=$("expenseEditPanel");if(!host)return;
    const cats=[...new Set([...expenseCategories,x.category].filter(Boolean))];
    host.innerHTML=`<div class="edit-form-panel"><h3>Edit Expense</h3><form id="editExpenseForm"><div class="edit-form-grid">
    <div class="field"><label>Category*</label><select id="eeCategory" required>${cats.map(v=>`<option value="${escapeHTML(v)}" ${x.category===v?"selected":""}>${escapeHTML(v)}</option>`).join("")}</select></div>
    <div class="field"><label>Description</label><input id="eeDescription" value="${escapeHTML(x.description||"")}"></div>
    <div class="field"><label>Amount (₹)*</label><input type="number" id="eeAmount" min="0.01" step="0.01" value="${Number(x.amount||0)}" required></div>
    <div class="field"><label>Date*</label><input type="date" id="eeDate" value="${escapeHTML(x.expense_date)}" required></div>
    <div class="field"><label>Payment Mode</label><select id="eeMode">${["Cash","UPI","Bank Transfer","Card","Other"].map(v=>`<option ${x.payment_mode===v?"selected":""}>${v}</option>`).join("")}</select></div>
    <div class="field"><label>Remark</label><input id="eeRemark" value="${escapeHTML(x.remark||"")}"></div></div>
    <div class="edit-form-actions"><button class="module-primary" type="submit">Save Changes</button><button class="module-action" type="button" onclick="$('expenseEditPanel').innerHTML=''">Cancel</button></div></form></div>`;
    $("editExpenseForm").onsubmit=async e=>{e.preventDefault();const amount=Number($("eeAmount").value);if(!Number.isFinite(amount)||amount<=0)return alert("Enter valid amount.");
    const {error}=await supabaseClient.from("expenses").update({category:$("eeCategory").value,description:$("eeDescription").value.trim(),amount,expense_date:$("eeDate").value,payment_mode:$("eeMode").value,remark:$("eeRemark").value.trim()}).eq("id",id);
    if(error)return showError(error);alert("Expense updated.");await loadExpenses();};
    host.scrollIntoView({behavior:"smooth",block:"center"});
}

async function deleteExpense(id) {
    if (!confirm("Delete this expense?")) return;

    const { error } = await supabaseClient.from("expenses")
        .delete().eq("id", id);

    if (error) return showError(error);

    alert("Expense deleted.");
    await loadExpenses();
}


/* =====================================
   CUSTOMER MANAGEMENT
===================================== */

let customersCache = [];

async function loadCustomers() {
    await refreshOrderSequenceMap();
    $("otherPage").innerHTML = `
<p class="blue-text">CUSTOMER MANAGEMENT</p>
<h1>Customers</h1>

<form id="customerForm" class="module-form">
<div class="field"><label>Customer Name*</label><input id="customerName" required></div>
<div class="field"><label>Mobile Number*</label><input id="customerMobile" required></div>
<button class="module-primary" type="submit">Add Customer</button>
</form>

<div class="module-toolbar">
<input type="search" id="customerSearch" placeholder="Search name or mobile">
<button class="module-primary" onclick="loadCustomers()">Refresh</button>
</div>

<div id="customerEditPanel"></div>
<div id="customersTable" class="module-table-wrap"></div>
<div id="customerHistory"></div>`;

    $("customerForm").addEventListener("submit", saveCustomer);
    $("customerSearch").addEventListener("input", renderCustomers);

    const { data, error } = await supabaseClient
        .from("customers").select("*").order("name");

    if (error) return showError(error);

    customersCache = data || [];
    renderCustomers();
}

async function saveCustomer(e) {
    e.preventDefault();

    const button = e.currentTarget.querySelector('[type="submit"]');
    if (button.disabled) return;
    button.disabled = true;

    try {
        const name = $("customerName").value.trim();
        const mobile = $("customerMobile").value.trim();

        if (!name || !mobile) return alert("Enter name and mobile.");

        const { data: existing, error: checkError } = await supabaseClient
            .from("customers").select("id").eq("mobile", mobile).limit(1);

        if (checkError) throw checkError;
        if (existing.length) return alert("Mobile number already exists.");

        const { error } = await supabaseClient
            .from("customers").insert({ name, mobile });

        if (error) throw error;

        alert("Customer added.");
        await loadCustomers();

    } catch (error) {
        showError(error);
    } finally {
        button.disabled = false;
    }
}

function renderCustomers() {
    if (!$("customersTable")) return;

    const search = $("customerSearch").value.toLowerCase();

    const rows = customersCache.filter(c =>
        [c.name, c.mobile, c.customer_code]
            .join(" ").toLowerCase().includes(search)
    );

    $("customersTable").innerHTML = rows.length ? `
<table class="module-table">
<thead><tr><th>Code</th><th>Name</th><th>Mobile</th><th>Actions</th></tr></thead>
<tbody>
${rows.map(c => `
<tr>
<td>${escapeHTML(c.customer_code ?? "-")}</td>
<td>${escapeHTML(c.name)}</td>
<td>${escapeHTML(c.mobile)}</td>
<td>
<button class="module-action" onclick="customerHistory('${c.id}')">History</button>
<button class="module-action" onclick="editCustomer('${c.id}')">Edit</button>
<button class="module-action danger" onclick="deleteCustomer('${c.id}')">Delete</button>
</td>
</tr>`).join("")}
</tbody></table>` : `<div class="module-empty">No customers found.</div>`;
}

async function editCustomer(id) {
    const c=customersCache.find(x=>x.id===id);if(!c)return;const host=$("customerEditPanel");if(!host)return;
    host.innerHTML=`<div class="edit-form-panel"><h3>Edit Customer</h3><form id="editCustomerForm"><div class="edit-form-grid">
    <div class="field"><label>Customer Name*</label><input id="ecName" value="${escapeHTML(c.name)}" required></div>
    <div class="field"><label>Mobile Number*</label><input id="ecMobile" value="${escapeHTML(c.mobile)}" inputmode="numeric" required></div>
    </div><div class="edit-form-actions"><button class="module-primary" type="submit">Save Changes</button><button class="module-action" type="button" onclick="$('customerEditPanel').innerHTML=''">Cancel</button></div></form></div>`;
    $("editCustomerForm").onsubmit=async e=>{e.preventDefault();const name=$("ecName").value.trim(),mobile=$("ecMobile").value.trim();if(!name||!mobile)return alert("Enter customer name and mobile.");
    const {data:duplicate,error:ce}=await supabaseClient.from("customers").select("id").eq("mobile",mobile).neq("id",id).limit(1);if(ce)return showError(ce);if(duplicate?.length)return alert("Mobile already used by another customer.");
    const {error}=await supabaseClient.from("customers").update({name,mobile}).eq("id",id);if(error)return showError(error);alert("Customer updated.");await loadCustomers();};
    host.scrollIntoView({behavior:"smooth",block:"center"});
}

async function deleteCustomer(id) {
    const { data: orders, error: checkError } = await supabaseClient
        .from("orders").select("id").eq("customer_id", id).limit(1);

    if (checkError) return showError(checkError);
    if (orders.length) return alert("Customer has orders and cannot be deleted.");

    if (!confirm("Delete this customer?")) return;

    const { error } = await supabaseClient.from("customers")
        .delete().eq("id", id);

    if (error) return showError(error);

    alert("Customer deleted.");
    await loadCustomers();
}

async function customerHistory(id) {
    const c = customersCache.find(x => x.id === id);
    if (!c) return;

    const { data, error } = await supabaseClient.from("orders")
        .select("*").eq("customer_id", id)
        .order("order_date", { ascending: false });

    if (error) return showError(error);

    $("customerHistory").innerHTML = `
<div class="module-detail">
<h3>${escapeHTML(c.name)} — Order History</h3>
<p>Mobile: ${escapeHTML(c.mobile)}</p>
<table class="module-table">
<thead><tr><th>Order</th><th>Date</th><th>Type</th><th>Total</th><th>Received</th><th>Pending</th></tr></thead>
<tbody>
${(data || []).map(o => `
<tr>
<td>${escapeHTML(orderLabel(o))}</td>
<td>${escapeHTML(o.order_date)}</td>
<td>${escapeHTML(o.order_type)}</td>
<td>${formatMoney(o.total_amount)}</td>
<td>${formatMoney(o.received_amount)}</td>
<td>${formatMoney(pendingOf(o))}</td>
</tr>`).join("")}
</tbody></table></div>`;
}


/* =====================================
   DASHBOARD
===================================== */

async function loadDashboard() {
    const month = $("monthFilter")?.value || todayMonth();

    const [or, pr, er] = await Promise.all([
        supabaseClient.from("orders").select("*"),
        supabaseClient.from("payments").select("*"),
        supabaseClient.from("expenses").select("*")
    ]);

    if (or.error) return showError(or.error);
    if (pr.error) return showError(pr.error);
    if (er.error) return showError(er.error);

    const orders = or.data || [];
    const payments = pr.data || [];
    const expenses = er.data || [];

    const monthOrders = orders.filter(o => String(o.order_date).startsWith(month));
    const monthPayments = payments.filter(p => String(p.payment_date).startsWith(month));
    const monthExpenses = expenses.filter(e => String(e.expense_date).startsWith(month));

    const ledgerIds = new Set(payments.map(p => p.order_id));
    const legacy = monthOrders.filter(o => !ledgerIds.has(o.id));

    const sales = monthOrders.reduce((s,o) => s + Number(o.total_amount || 0), 0);

    const received = monthPayments.reduce((s,p) =>
        s + Number(p.amount_received || 0), 0) +
        legacy.reduce((s,o) => s + Number(o.received_amount || 0), 0);

    const discounts = monthPayments.reduce((s,p) =>
        s + Number(p.discount_given || 0), 0) +
        legacy.reduce((s,o) => s + Number(o.discount_amount || 0), 0);

    const expenseTotal = monthExpenses.reduce((s,e) =>
        s + Number(e.amount || 0), 0);

    const pending = monthOrders.reduce((s,o) => s + pendingOf(o), 0);

    $("sales").textContent = formatMoney(sales);
    $("received").textContent = formatMoney(received);
    $("pending").textContent = formatMoney(pending);
    $("expenses").textContent = formatMoney(expenseTotal);
    $("discount").textContent = formatMoney(discounts);

    const chartMonths = [];

    for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setDate(1);
        d.setMonth(d.getMonth() - i);

        const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;

        const mo = orders.filter(o => String(o.order_date).startsWith(key));
        const mp = payments.filter(p => String(p.payment_date).startsWith(key));
        const old = mo.filter(o => !ledgerIds.has(o.id));

        chartMonths.push({
            month: d.toLocaleString("en-IN", { month: "short" }),
            sales: mo.reduce((s,o) => s + Number(o.total_amount || 0), 0),
            received: mp.reduce((s,p) => s + Number(p.amount_received || 0), 0) +
                old.reduce((s,o) => s + Number(o.received_amount || 0), 0)
        });
    }

    const chart = $("salesChart");

    if (chart) {
        const max = Math.max(1, ...chartMonths.flatMap(m => [m.sales,m.received]));

        chart.className = "module-chart";
        chart.innerHTML = `
<div class="chart-legend"><span>■ Sales</span><span>■ Received</span></div>
${chartMonths.map(m => `
<div class="chart-column">
<div class="chart-bars">
<div class="chart-bar" style="height:${Math.max(2,m.sales/max*100)}%"></div>
<div class="chart-bar received" style="height:${Math.max(2,m.received/max*100)}%"></div>
</div><small>${m.month}</small></div>`).join("")}`;
    }
}


/* =====================================
   REPORTS
===================================== */


async function loadReports() {
    $("otherPage").innerHTML = `
<p class="blue-text">BUSINESS ANALYTICS</p>
<h1>Reports</h1>
<div class="module-toolbar">
<label>Report Type</label>
<select id="reportType">
<option value="month">Monthly Report</option>
<option value="year">Yearly Report</option>
</select>
<label id="reportPeriodLabel">Month</label>
<input type="month" id="reportMonth" value="${todayMonth()}">
<input type="number" id="reportYear" value="${new Date().getFullYear()}" min="2000" max="2100" style="display:none;width:120px">
<button class="module-primary" onclick="generateReport()">Generate Report</button>
<button class="module-action" onclick="printReport()">Print Report</button>
</div>
<div id="reportContent" class="module-detail">Loading report...</div>`;

    $("reportType").addEventListener("change", () => {
        const yearly = $("reportType").value === "year";
        $("reportMonth").style.display = yearly ? "none" : "";
        $("reportYear").style.display = yearly ? "" : "none";
        $("reportPeriodLabel").textContent = yearly ? "Year" : "Month";
        generateReport();
    });

    $("reportMonth").addEventListener("change", generateReport);
    $("reportYear").addEventListener("change", generateReport);
    await generateReport();
}

async function generateReport() {
    const yearly = $("reportType")?.value === "year";
    const period = yearly
        ? String($("reportYear")?.value || "")
        : $("reportMonth")?.value;

    if (!period) return;

    const start = yearly ? `${period}-01-01` : `${period}-01`;
    const end = yearly ? `${period}-12-31` : null;

    const inPeriod = date => {
        const d = String(date || "");
        return yearly ? d >= start && d <= end : d.startsWith(period);
    };

    const [or, pr, er] = await Promise.all([
        supabaseClient.from("orders").select("*"),
        supabaseClient.from("payments").select("*"),
        supabaseClient.from("expenses").select("*")
    ]);

    if (or.error) return showError(or.error);
    if (pr.error) return showError(pr.error);
    if (er.error) return showError(er.error);

    const allPayments = pr.data || [];
    const orders = (or.data || []).filter(o => inPeriod(o.order_date));
    const payments = allPayments.filter(p => inPeriod(p.payment_date));
    const expenses = (er.data || []).filter(e => inPeriod(e.expense_date));

    const ledgerIds = new Set(allPayments.map(p => p.order_id));
    const legacy = orders.filter(o => !ledgerIds.has(o.id));

    const sales = orders.reduce((s,o) => s + Number(o.total_amount || 0), 0);
    const received = payments.reduce((s,p) => s + Number(p.amount_received || 0), 0) +
        legacy.reduce((s,o) => s + Number(o.received_amount || 0), 0);
    const discounts = payments.reduce((s,p) => s + Number(p.discount_given || 0), 0) +
        legacy.reduce((s,o) => s + Number(o.discount_amount || 0), 0);
    const expenseTotal = expenses.reduce((s,e) => s + Number(e.amount || 0), 0);
    const pending = orders.reduce((s,o) => s + pendingOf(o), 0);

    $("reportContent").innerHTML = `
<h2>KADAM DIGITAL — ${yearly ? "Yearly" : "Monthly"} Report</h2>
<p>Period: ${escapeHTML(period)}</p>

<div class="module-summary">
<div><span>Total Orders</span><strong>${orders.length}</strong></div>
<div><span>Sales</span><strong>${formatMoney(sales)}</strong></div>
<div><span>Received</span><strong>${formatMoney(received)}</strong></div>
<div><span>Discounts</span><strong>${formatMoney(discounts)}</strong></div>
<div><span>Pending</span><strong>${formatMoney(pending)}</strong></div>
<div><span>Expenses</span><strong>${formatMoney(expenseTotal)}</strong></div>
<div><span>Profit/Loss</span><strong>${formatMoney(sales-expenseTotal)}</strong></div>
</div>

<h3>Order Report</h3>
<table class="module-table">
<thead><tr><th>Order</th><th>Date</th><th>Type</th><th>Sales</th><th>Received</th><th>Pending</th></tr></thead>
<tbody>
${orders.map(o => `
<tr>
<td>${escapeHTML(orderLabel(o))}</td>
<td>${escapeHTML(o.order_date)}</td>
<td>${escapeHTML(o.order_type)}</td>
<td>${formatMoney(o.total_amount)}</td>
<td>${formatMoney(o.received_amount)}</td>
<td>${formatMoney(pendingOf(o))}</td>
</tr>`).join("")}
</tbody></table>

<h3>Expense Report</h3>
<table class="module-table">
<thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Amount</th></tr></thead>
<tbody>
${expenses.map(e => `
<tr>
<td>${escapeHTML(e.expense_date)}</td>
<td>${escapeHTML(e.category)}</td>
<td>${escapeHTML(e.description)}</td>
<td>${formatMoney(e.amount)}</td>
</tr>`).join("")}
</tbody></table>`;
}

function printReport() {
    const content = $("reportContent");
    if (!content) return;

    const win = window.open("", "_blank");
    if (!win) return alert("Allow pop-ups to print.");

    win.document.write(`
<html><head><title>KADAM DIGITAL Report</title>
<style>
body{font-family:Arial;padding:72px 24px 25px;color:#17243a;background:#eef2f7}
.preview-toolbar{position:fixed;z-index:10;top:0;left:0;right:0;display:flex;justify-content:flex-end;gap:10px;padding:14px 22px;background:#17243a}
.preview-toolbar button{border:0;border-radius:6px;padding:10px 18px;font-weight:700;cursor:pointer;background:#fff;color:#17243a}
.preview-toolbar button.primary{background:#3977d5;color:#fff}
.preview-sheet{max-width:1100px;margin:20px auto;background:#fff;padding:25px;box-shadow:0 8px 28px #17243a18}
h2{text-align:center}
table{width:100%;border-collapse:collapse;margin:15px 0}
th,td{border:1px solid #ccc;padding:8px;text-align:left}
th{background:#eef2f7}
.module-summary{display:flex;flex-wrap:wrap;gap:15px}
.module-summary div{border:1px solid #ccc;padding:12px}
.module-summary span,.module-summary strong{display:block}
@media print{body{padding:0;background:#fff}.preview-toolbar{display:none!important}.preview-sheet{max-width:none;margin:0;padding:0;box-shadow:none}}
</style></head><body>
<div class="preview-toolbar"><button onclick="window.close()">Close</button><button class="primary" onclick="window.focus();window.print()">Print</button></div>
<div class="preview-sheet"><h2>KADAM DIGITAL</h2>
${content.innerHTML}</div>
<script>window.onload=()=>window.focus();<\/script>
</body></html>`);

    win.document.close();
}


/* =====================================
   ADMIN PASSWORD SETTINGS
===================================== */

async function loadSettings() {
    $("otherPage").innerHTML = `
<p class="blue-text">ACCOUNT SETTINGS</p>
<h1>Settings</h1>
<div class="module-detail">
<h3>Change Admin Password</h3>
<form id="passwordForm">

<div class="field"><label>Current Password</label>
<input type="password" id="currentPassword" required></div>

<div class="field"><label>New Password</label>
<input type="password" id="newPassword" minlength="8" required></div>

<div class="field"><label>Confirm New Password</label>
<input type="password" id="confirmPassword" minlength="8" required></div>

<button class="module-primary" type="submit">Update Password</button>
</form></div>`;

    $("passwordForm").addEventListener("submit", changeAdminPassword);
}

async function changeAdminPassword(e) {
    e.preventDefault();

    const current = $("currentPassword").value;
    const next = $("newPassword").value;
    const confirmPassword = $("confirmPassword").value;

    if (next.length < 8) return alert("Password must be at least 8 characters.");
    if (next !== confirmPassword) return alert("Passwords do not match.");
    if (current === next) return alert("New password must be different.");

    const { data, error: sessionError } = await supabaseClient.auth.getSession();

    if (sessionError) return showError(sessionError);

    const email = data.session?.user?.email;
    if (!email) return alert("Admin must be logged in using Supabase authentication.");

    const { error: verifyError } = await supabaseClient.auth.signInWithPassword({
        email,
        password: current
    });

    if (verifyError) return alert("Current password is incorrect.");

    const { error } = await supabaseClient.auth.updateUser({ password: next });

    if (error) return showError(error);

    $("passwordForm").reset();
    alert("Password updated successfully.");
}


/* =====================================
   FINAL INITIALIZATION
===================================== */

console.log("KADAM DIGITAL Shop Management JS Loaded");
