import { browserDocuments, browserSession, readDocument, readCart, writeCart } from './storage.js';
                                             

const requestedRun=new URLSearchParams(location.search).get('run') ?? 'first';
const pitchRun=/^[a-z0-9]{1,24}$/.test(requestedRun)?requestedRun:'first';
const demoKey=(key        )=>'smartpool-pitch:'+pitchRun+':'+key;
const photos = {
  hero: 'assets/hero.webp',
  bowls: 'assets/bowls.webp',
  cups: 'assets/cups.webp',
  bags: 'assets/bags.webp',
  'paper-cups': 'assets/paper-cups.webp',
  napkins: 'assets/napkins.webp',
  'dish-liquid': 'assets/dish-liquid.webp',
  forks: 'assets/forks.webp',
  foil: 'assets/foil.webp',
  gloves: 'assets/gloves.webp',
  coffee: 'assets/coffee.webp',
  tea: 'assets/tea.webp',
  rice: 'assets/rice.webp',
  'floor-cleaner': 'assets/floor-cleaner.webp',
  tape: 'assets/tape.webp'
};
const catalog = [
  {id:'bowls', name:'Kraft takeaway bowls', spec:'750 ml · Clear lids', type:'Food containers', supplier:'KL Packaging Supply', price:52, bulk:45, solo:68, pledged:720, target:1000, stock:2100, days:3, methods:['supplier','courier','pickup']},
  {id:'cups', name:'Clear PET cold cups', spec:'16 oz · 473 ml', type:'Drinkware', supplier:'EcoPack Distribution', price:26, bulk:21, solo:34, pledged:620, target:1000, stock:3000, days:2, methods:['supplier','courier']},
  {id:'bags', name:'Kraft carry bags', spec:'Medium · Twisted handles', type:'Carrier bags', supplier:'Metro Packaging', price:38, bulk:32, solo:48, pledged:660, target:800, stock:1600, days:5, methods:['courier','pickup']},
  {id:'paper-cups', name:'Kraft paper hot cups', spec:'8 oz · Black lids', type:'Paper cups & lids', supplier:'EcoPack Distribution', price:32, bulk:27, solo:41, pledged:780, target:1000, stock:2400, days:3, methods:['supplier','courier','pickup']},
  {id:'napkins', name:'White dinner napkins', spec:'2-ply · 15 × 17 in', type:'Napkins & paper towels', supplier:'Metro Packaging', price:12, bulk:9, solo:16, pledged:1450, target:2000, stock:6000, days:4, methods:['supplier','courier','pickup']},
  {id:'dish-liquid', name:'Dishwashing liquid', spec:'5 L · Per bottle', type:'Cleaning supplies', supplier:'KL Hygiene Supply', price:1880, bulk:1640, solo:2350, pledged:31, target:48, stock:180, days:2, methods:['supplier','courier','pickup']},
  {id:'forks', name:'Wooden forks', spec:'Disposable · Per fork', type:'Cutlery & straws', supplier:'EcoPack Distribution', price:12, bulk:9, solo:16, pledged:660, target:1000, stock:2800, days:3, methods:['supplier','courier','pickup']},
  {id:'foil', name:'Catering aluminium foil', spec:'45 cm × 150 m · Per roll', type:'Food wrap & foil', supplier:'Southern Foodservice Supply', price:3990, bulk:3590, solo:4690, pledged:45, target:80, stock:180, days:4, methods:['supplier','courier']},
  {id:'gloves', name:'Black nitrile gloves', spec:'Large · Per box', type:'Disposable gloves', supplier:'KL Hygiene Supply', price:1990, bulk:1790, solo:2290, pledged:112, target:120, stock:140, nextRound:'gloves-next', substituteKey:'black-nitrile-large-box', days:3, methods:['supplier','courier','pickup']},
  {id:'coffee', name:'Brazil Santos coffee beans', spec:'1 kg · Medium-dark roast', type:'Coffee beans', supplier:'Borneo Café Supply', price:5800, bulk:5200, solo:6900, pledged:31, target:60, stock:200, days:4, methods:['supplier','courier']},
  {id:'tea', name:'Black tea bags', spec:'100 bags · Per box', type:'Tea', supplier:'Penang Pantry Packaging', price:1490, bulk:1290, solo:1790, pledged:61, target:100, stock:240, days:3, methods:['supplier','courier','pickup']},
  {id:'rice', name:'Jasmine fragrant rice', spec:'5 kg · Per bag', type:'Rice & grains', supplier:'Southern Foodservice Supply', price:2790, bulk:2490, solo:3190, pledged:49, target:100, stock:200, days:4, methods:['supplier','courier']},
  {id:'floor-cleaner', name:'Floor cleaner', spec:'5 L · Per bottle', type:'Floor care', supplier:'CleanServe Malaysia', price:1690, bulk:1490, solo:1990, pledged:42, target:70, stock:180, days:3, methods:['supplier','courier','pickup']},
  {id:'tape', name:'Clear carton sealing tape', spec:'Heavy-duty · Per roll', type:'Packing tape', supplier:'Selangor Paper Supply', price:390, bulk:320, solo:490, pledged:325, target:500, stock:950, days:3, methods:['supplier','courier','pickup']}
];
const supplierOffers = [
  {id:'bowls-pantry', photoId:'bowls', supplier:'Penang Pantry Packaging', price:49, bulk:43, pledged:610, target:1100, stock:1600, days:4, methods:['supplier','courier']},
  {id:'cups-southern', photoId:'cups', supplier:'Southern Foodservice Supply', price:24, bulk:20, pledged:860, target:1400, stock:2500, days:4, methods:['courier','pickup']},
  {id:'bags-paper', photoId:'bags', supplier:'Selangor Paper Supply', price:36, bulk:30, pledged:510, target:900, stock:1700, days:3, methods:['supplier','pickup']},
  {id:'paper-cups-borneo', photoId:'paper-cups', supplier:'Borneo Café Supply', price:33, bulk:26, pledged:675, target:900, stock:2200, days:4, methods:['supplier','courier']},
  {id:'paper-cups-pantry', photoId:'paper-cups', supplier:'Penang Pantry Packaging', price:30, bulk:25, pledged:520, target:800, stock:1500, days:4, methods:['courier','pickup']},
  {id:'napkins-paper', photoId:'napkins', supplier:'Selangor Paper Supply', price:11, bulk:8, pledged:1220, target:1800, stock:4400, days:3, methods:['supplier','courier']},
  {id:'dish-liquid-clean', photoId:'dish-liquid', supplier:'CleanServe Malaysia', price:1750, bulk:1520, pledged:24, target:40, stock:140, days:4, methods:['supplier','courier']},
  {id:'dish-liquid-southern', photoId:'dish-liquid', supplier:'Southern Foodservice Supply', price:1810, bulk:1550, pledged:29, target:45, stock:125, days:3, methods:['courier','pickup']}
];
const baseProducts = new Map(catalog.map(item=>[item.id,item]));
catalog.push(...supplierOffers.map(offer=>({...baseProducts.get(offer.photoId),...offer})));
const categories = {
  'Takeaway packaging':['Food containers','Carrier bags','Food wrap & foil'],
  'Cups & tableware':['Drinkware','Paper cups & lids','Napkins & paper towels','Cutlery & straws'],
  'Cleaning & hygiene':['Cleaning supplies','Floor care','Disposable gloves'],
  'Café supplies':['Coffee beans','Tea'],
  'Pantry staples':['Rice & grains'],
  'Shipping supplies':['Packing tape']
};
const gloves=catalog.find(item=>item.id==='gloves');
catalog.push(
  {...gloves,id:'gloves-next',photoId:'gloves',nextRound:null,roundLabel:'Next round',pledged:0,stock:120,days:6},
  {...gloves,id:'gloves-instant-alt',photoId:'gloves',nextRound:null,supplier:'CleanServe Malaysia',
    pledged:78,target:80,stock:40,price:2050,bulk:1850,solo:2350,days:1}
);
const activeTypes = Object.values(categories).flat();
const suppliers = [...new Set(catalog.map(item=>item.supplier))].sort();
const nav = [['home','⌂','Home'],['buys','▤','Group Buys'],['match','✦','AI Match'],['cart','▱','Cart'],['supplier','▦','Supplier']];
const purchaseModes = {instant:'Instant group buy',timed:'Timed group buy',direct:'Direct purchase'};
const methods = {supplier:'Supplier delivery',courier:'Third-party logistics',pickup:'Self pickup',batch:'Batch delivery',urgent:'Urgent delivery'};
const deliveryServices = {standard:'Standard delivery',batch:'Batch delivery',urgent:'Urgent delivery',pickup:'Self pickup'};
const methodServices = {supplier:'standard',courier:'standard',pickup:'pickup',batch:'batch',urgent:'urgent'};
const methodProviders = {supplier:'supplier',courier:'courier',pickup:'pickup',batch:'supplier',urgent:'courier'};
const shipping = {supplier:1200,courier:1800,pickup:0,batch:800,urgent:3200};
const exampleOptions = {
  bowls:{methods:['supplier','courier','pickup','batch']},
  'bowls-pantry':{mode:'instant',pledged:1000,methods:['supplier','courier','urgent']},
  'paper-cups':{mode:'instant',pledged:900,methods:['supplier','courier','pickup','urgent']},
  napkins:{methods:['supplier','courier','pickup','batch']},
  'dish-liquid-clean':{mode:'direct',methods:['supplier','courier','urgent']},
  tape:{mode:'direct'},
  'gloves-instant-alt':{mode:'instant'}
};
for(const item of catalog) Object.assign(item,{mode:'timed'},exampleOptions[item.id]);
const groupClosingDates = new Map(catalog.filter(item=>item.mode==='timed').map(item=>[
  item.id,new Date(Date.now()+(item.roundLabel?4:1)*86400000)
]));
const regionalSurcharges = new Map([['Sabah',1800],['Sarawak',1500]]);
const states = [
  'Johor', 'Kedah', 'Kelantan', 'Melaka', 'Negeri Sembilan', 'Pahang', 'Perak',
  'Perlis', 'Pulau Pinang', 'Sabah', 'Sarawak', 'Selangor', 'Terengganu'
];
const federalTerritories = ['Kuala Lumpur', 'Labuan', 'Putrajaya'];
const restrictedAreas = new Set(['Sabah','Sarawak']);
const restrictedDeliveryNote = 'For Sabah and Sarawak, choose third-party logistics or self pickup.';
const areaAllows = (area,method) => !restrictedAreas.has(area) || method==='courier' || method==='pickup';
const availableMethods = (item,area) => item.methods.filter(method=>areaAllows(area,method));
const areaOptions = area => options([...states,...federalTerritories],area);
const deliveryFields = ({area,locality,postcode}) => ({area,locality:locality.trim(),postcode});
const deliveryLabel = ({area,locality,postcode}) =>
  [[postcode,locality].filter(Boolean).join(' '),area].filter(Boolean).join(', ');
const app = document.querySelector('#app');
const main = document.querySelector('#main');
const drawer = document.querySelector('#catalog-drawer');
const chatDialog=document.querySelector('#chat-dialog');
let openConversation=null;
let ephemeralChats={};
const breakpoint = matchMedia('(max-width: 760px)');
const defaultFilters = {category:'',typeFilter:'',filterSupplier:'',filterTransport:'',purchaseMode:'',deliveryService:'',minPrice:'',maxPrice:''};
const state = {page:'home', view:'auto', filters:{...defaultFilters}, query:'', product:null, productOrigin:'', historyId:'', historyQuery:'', historyMode:'', sampleHistory:false, quantity:100, method:'', cart:[]              , checkoutIndex:null, editingAddress:null, receipt:null, match:null, notice:'', buyer:'', account:null, accountMode:'login', signupRole:'buyer', accountNotice:'', recoveryCode:'', areaChosen:false, supplierTab:'orders', orders:[], promotions:[],
  request:{type:'',budget:'',date:'',method:'',service:'',supplier:'',other:'',qty:'100',area:'Kuala Lumpur',locality:'',postcode:''}};
const money = cents => 'RM ' + (cents / 100).toFixed(2);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const malaysiaTimezone = 'Asia/Kuala_Lumpur';
const malaysiaDate = new Intl.DateTimeFormat('en-GB',{timeZone:malaysiaTimezone,year:'numeric',month:'2-digit',day:'2-digit'});
const malaysiaTimestamp = new Intl.DateTimeFormat('en-MY',{timeZone:malaysiaTimezone,day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true});
const shortDate = new Intl.DateTimeFormat('en-MY',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
const urgentCutoffText = 'Order by 3:00 PM MYT for same-day delivery. Orders after 3:00 PM arrive the next day.';
function dateFor(days=0,now=new Date()){
  const parts = Object.fromEntries(malaysiaDate.formatToParts(now).map(part=>[part.type,part.value]));
  return new Date(Date.UTC(Number(parts.year),Number(parts.month)-1,Number(parts.day)+days)).toISOString().slice(0,10);
}
const formatDate = date => shortDate.format(new Date(date+'T00:00:00Z'));
const prettyDate = days => formatDate(dateFor(days));
const isMobile = () => state.view==='phone' || (state.view==='auto' && breakpoint.matches);
const itemById = id => catalog.find(item => item.id===id);
const unitPrice = (item,qty) => item.mode==='direct' ? item.solo : item.pledged+qty >= item.target ? item.bulk : item.price;
function deliveryDays(item,method,now=new Date()){
  if(method==='urgent'){
    const cutoff = new Date(dateFor(0,now)+'T15:00:00+08:00');
    return now<=cutoff ? 0 : 1;
  }
  return method==='batch' ? item.days+2 : item.days;
}
const deliveryDate = (item,method,now=new Date()) => dateFor(deliveryDays(item,method,now),now);
const urgentNote = method => method==='urgent' ? '<p class="small muted">'+urgentCutoffText+'</p>' : '';
const closingDateLabel = item => new Intl.DateTimeFormat('en-MY',{day:'numeric',month:'short'}).format(groupClosingDates.get(item.id));
function buyingStatus(item){
  if(item.mode==='direct') return 'Purchase at the listed price';
  if(groupRemaining(item)===0) return 'Group full';
  return item.mode==='instant'?'Buy the remaining units to complete this group':'Closes '+closingDateLabel(item);
}
const urgentBadge = () => '<span class="urgent-tag"><span class="urgent-icon" aria-hidden="true">!</span>Urgent delivery</span>';
const transportDisplay = method => method==='urgent' ? urgentBadge()+' · '+methods[methodProviders[method]] : transportLabel(method);
const transportLabel = method => ['urgent','batch'].includes(method) ? methods[method]+' · '+methods[methodProviders[method]] : methods[method];
const supplierOrigins = {
  'KL Packaging Supply':'Kuala Lumpur', 'EcoPack Distribution':'Selangor', 'Metro Packaging':'Selangor',
  'KL Hygiene Supply':'Kuala Lumpur', 'Penang Pantry Packaging':'Pulau Pinang',
  'Southern Foodservice Supply':'Johor', 'Selangor Paper Supply':'Selangor',
  'Borneo Café Supply':'Sabah', 'CleanServe Malaysia':'Selangor'
};
const itemGrams={bowls:18,cups:12,bags:20,'paper-cups':15,napkins:3,'dish-liquid':5300,forks:5,foil:1600,gloves:450,coffee:1050,tea:240,rice:5050,'floor-cleaner':5300,tape:200};
const readDemoData = readDocument;
function supplierFulfilment(supplier){
  const area=supplierOrigins[supplier] ?? 'Kuala Lumpur';
  return readDemoData(demoKey('smartpool-fulfilment-v1'))[supplier] ?? {
    area,address:'Demo Unit P-01 · Collection counter · '+area,hours:'Mon–Sat, 10:00 AM–5:00 PM MYT',
    instructions:'Collect from the labelled pickup shelf once the order is ready. Show your order number.'
  };
}
const parcelGrams=(item,qty)=>(itemGrams[item?.photoId ?? item?.id] ?? 100)*qty;
const kgLabel=grams=>(grams/1000).toLocaleString('en-MY',{maximumFractionDigits:3})+' kg';
function fee(method,{area,locality},item,qty=0){
  if(method==='pickup') return 0;
  const origin=supplierFulfilment(item?.supplier).area;
  const metro=['Kuala Lumpur','Selangor','Putrajaya'];
  const sameZone=origin===area || (metro.includes(origin) && metro.includes(area));
  const eastOrigin=['Sabah','Sarawak','Labuan'].includes(origin);
  const eastDestination=['Sabah','Sarawak','Labuan'].includes(area);
  const route=sameZone?0:eastOrigin!==eastDestination?(regionalSurcharges.get(area) ?? 1600):500;
  const shahAlam=area==='Selangor' && locality.trim().toLowerCase()==='shah alam'?300:0;
  const weight=Math.max(0,Math.ceil((parcelGrams(item,qty)-2000)/1000))*(eastOrigin!==eastDestination?250:120);
  return shipping[method]+route+shahAlam+weight;
}
const groupAllocated = item => Math.min(item.target,item.pledged);
const groupRemaining = item => item.target-groupAllocated(item);
const percent = item => Math.floor(groupAllocated(item)/item.target*100);
const cartReserved = item => state.cart.filter(line=>line.id===item.id).reduce((sum,line)=>sum+line.qty,0);
function available(item,existing=0){
  const capacity=item.mode==='direct'?item.stock:Math.min(item.stock,groupRemaining(item));
  return Math.max(0,capacity-cartReserved(item)+existing);
}
const minimumQuantity = item => item.mode==='instant'?Math.max(1,groupRemaining(item)):1;
function quantityAllowed(item,quantity,existing=0){
  return Number.isInteger(quantity) && quantity>=minimumQuantity(item) && quantity<=available(item,existing);
}
function capacityNotice(item,quantity,existing=0){
  const max=available(item,existing);
  if(!max) return item.mode==='direct'?'This offer is out of stock.':groupRemaining(item)===0?'This group buy is full. Browse other offers.':'No more units are available for this group buy.';
  if(max<minimumQuantity(item)) return 'This instant group buy cannot be completed with the units currently available.';
  if(quantity>max) return 'Only '+max.toLocaleString()+' units available. Your request exceeds that by '+(quantity-max).toLocaleString()+' units.';
  if(item.mode==='instant') return 'Choose all '+minimumQuantity(item).toLocaleString()+' remaining units to complete this instant group buy.';
  return 'Enter a whole number from 1 to '+max.toLocaleString()+'.';
}
function capacityHint(item,quantity,existing=0,action='use-available-units'){
  const max=available(item,existing);
  const canUseMax=max>=minimumQuantity(item) && (quantity>max || item.mode==='instant');
  return '<p class="small" role="status">'+capacityNotice(item,quantity,existing)+'</p>'+
    (canUseMax?button('Use '+max.toLocaleString()+' units',action,'','secondary capacity-choice'):'');
}
const photo = (item,cls='product-image') => '<img class="'+cls+'" src="'+photos[item.photoId ?? item.id]+'" alt="'+esc(item.name)+'">';
const button = (label,action,value='',cls='') => '<button type="button" class="btn '+cls+'" data-action="'+action+'" data-value="'+esc(value)+'">'+label+'</button>';
const options = (values,current) => values.map(value=>{
  const [id,label] = Array.isArray(value) ? value : [value,value];
  return '<option value="'+esc(id)+'"'+(id===current?' selected':'')+'>'+esc(label)+'</option>';
}).join('');
const title = (heading,sub,kicker='') => '<header class="intro">'+(kicker?'<div class="eyebrow">'+kicker+'</div>':'')+'<h1>'+heading+'</h1><p class="muted">'+sub+'</p></header>';
const progress = item => '<div class="progress" role="progressbar" aria-label="Group buy target" aria-valuenow="'+percent(item)+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+percent(item)+'%"></span></div><div class="small muted">'+groupAllocated(item).toLocaleString()+' / '+item.target.toLocaleString()+' units reserved · '+groupRemaining(item).toLocaleString()+' left</div>';
function navigation(){
  for(const menu of document.querySelectorAll('.nav')){
    menu.innerHTML = nav.map(([id,icon,label])=>'<button data-action="nav" data-value="'+id+'" '+(id===(['history','checkout','receipt'].includes(state.page)?'cart':state.page)?'aria-current="page"':'')+'><span class="glyph" aria-hidden="true">'+icon+'</span><span>'+label+(id==='cart' && state.cart.length?' ('+state.cart.length+')':'')+'</span></button>').join('');
  }
}
function card(item,sponsored=false){
  const listed = unitPrice(item,0);
  const save = Math.round((1-listed/item.solo)*100);
  const badge = save>0 ? '<span class="flag">Save '+save+'%</span>' : '';
  const serviceTags = ['urgent','batch','pickup'].filter(service=>item.methods.includes(service)).map(service=>service==='urgent'?urgentBadge():'<span class="service-tag">'+methods[service]+'</span>').join('');
  return '<article class="card offer-card '+(state.product===item.id && state.page==='buys'?'selected':'')+'"><div class="photo">'+photo(item)+badge+'</div><div class="card-body">'+(sponsored?'<span class="sponsored-label">Sponsored</span>':'')+'<p class="buying-mode">'+purchaseModes[item.mode]+(item.roundLabel?' · '+item.roundLabel:'')+'</p><h3>'+item.name+'</h3><div class="small muted">'+item.spec+'</div><div class="small muted">'+item.supplier+'</div>'+(productReviews(item).length?'<div class="small muted">'+productReviewSummary(productReviews(item))+'</div>':'')+'<div class="price">'+money(listed)+' <small>/ unit</small></div><p class="small muted">'+buyingStatus(item)+'</p>'+(item.mode==='direct'?'':progress(item))+(serviceTags?'<div class="service-tags">'+serviceTags+'</div>':'')+button('View offer','product',item.id,'secondary block offer-link')+'</div></article>';
}
function filteredCatalog(filters){
  const query = state.query.trim().toLowerCase();
  const min = filters.minPrice === '' ? 0 : Math.round(Number(filters.minPrice)*100);
  const max = filters.maxPrice === '' ? Infinity : Math.round(Number(filters.maxPrice)*100);
  return catalog.filter(item=>
    (!filters.category || categories[filters.category].includes(item.type)) &&
    (!filters.typeFilter || item.type===filters.typeFilter) &&
    (!filters.filterSupplier || item.supplier===filters.filterSupplier) &&
    (!filters.filterTransport || item.methods.some(method=>methodProviders[method]===filters.filterTransport && (!filters.deliveryService || methodServices[method]===filters.deliveryService))) &&
    (!filters.purchaseMode || item.mode===filters.purchaseMode) &&
    (!filters.deliveryService || item.methods.some(method=>methodServices[method]===filters.deliveryService)) &&
    unitPrice(item,0)>=min && unitPrice(item,0)<=max &&
    [item.name,item.spec,item.supplier,item.type].some(value=>value.toLowerCase().includes(query))
  );
}
function homeIsFeatured(){
  return state.page==='home' && !state.query.trim() && !Object.values(state.filters).some(Boolean);
}
const featuredCapacity = 3;
const promotionFee = 1500;
const promotionLengthDays = 7;
const promotionStorageKey = demoKey('smartpool-demo-promotions-v1');
function readPromotions(){
  try {
    const stored=JSON.parse(browserDocuments.getItem(promotionStorageKey) ?? '[]');
    return Array.isArray(stored)?stored:[];
  } catch { return []; }
}
const activePromotions = () => state.promotions.filter(promotion=>promotion.expiresAt>Date.now());
function buyerAccountKey(){
  if(!state.account || state.account.role==='supplier') return null;
  try { return browserSession.getItem(sessionStorageKey); } catch { return null; }
}
function guestOrderKey(create=false){
  if(state.account) return null;
  try {
    const storageKey=demoKey('smartpool-demo-guest-order-key');
    let key=browserSession.getItem(storageKey);
    if(!key && create){
      key=crypto.randomUUID();
      browserSession.setItem(storageKey,key);
    }
    return key;
  } catch { return null; }
}
function cartStorageKey()         {
  const username = state.account ? browserSession.getItem(sessionStorageKey) : null;
  return demoKey(username ? 'cart-v1:account:'+username : 'cart-v1:guest');
}
function restoreCart()       {
  state.cart = readCart(cartStorageKey()).filter(line=>itemById(line.id));
  state.checkoutIndex = null;
  state.editingAddress = null;
}
function saveCart()       {
  writeCart(cartStorageKey(),state.cart);
}
function buyerHistory(){
  const key=buyerAccountKey();
  if(key) return state.orders.filter(order=>order.buyerAccount===key);
  const guest=guestOrderKey();
  return guest?state.orders.filter(order=>order.guestKey===guest):[];
}
function featuredOffers(offers){
  const availableOffers=offers.filter(item=>available(item)>0 && availableMethods(item,state.request.area).length);
  const byId=new Map(availableOffers.map(item=>[item.id,item]));
  const promoted=activePromotions().map(promotion=>byId.get(promotion.offer)).filter(Boolean);
  const history=buyerHistory();
  const scores=new Map();
  history.forEach((order,index)=>{
    const weight=1/(index+1);
    for(const line of order.lines){
      const product=itemById(line.id);
      if(!product) continue;
      for(const item of availableOffers){
        const score=item.id===product.id?3:item.type===product.type?2:
          Object.values(categories).some(types=>types.includes(item.type) && types.includes(product.type))?1:0;
        if(score) scores.set(item.id,(scores.get(item.id) ?? 0)+score*weight);
      }
    }
  });
  const relevant=availableOffers.filter(item=>scores.has(item.id)).sort((a,b)=>scores.get(b.id)-scores.get(a.id));
  const defaults=['bowls','paper-cups','napkins'].map(id=>byId.get(id)).filter(Boolean);
  const curated=promoted.map(item=>({item,sponsored:true}));
  const shownProducts=new Set(promoted.map(item=>item.photoId ?? item.id));
  for(const item of [...relevant,...defaults,...availableOffers]){
    if(curated.length>=featuredCapacity) break;
    const productKey=item.photoId ?? item.id;
    if(shownProducts.has(productKey)) continue;
    shownProducts.add(productKey);
    curated.push({item,sponsored:false});
  }
  return curated;
}
function homeOfferTitle(){
  if(!homeIsFeatured()) return 'Matching offers';
  return buyerHistory().length?'Recommended for you':'Featured offers';
}
function catalogGrid(){
  const offers = filteredCatalog(state.filters);
  const entries = homeIsFeatured()?featuredOffers(offers):offers.map(item=>({item,sponsored:false}));
  return entries.length ? '<div class="grid">'+entries.map(({item,sponsored})=>card(item,sponsored)).join('')+'</div>' : '<p class="empty">No offers match. Try editing your filters or search.</p>';
}
function catalogFilters(showCategories=true){
  const {category,typeFilter,filterSupplier,filterTransport,purchaseMode,deliveryService,minPrice,maxPrice} = state.filters;
  const chips = ['',...Object.keys(categories)].map(name=>'<button type="button" class="chip" data-action="category" data-value="'+esc(name)+'" aria-pressed="'+(category===name)+'">'+esc(name||'All products')+'</button>').join('');
  const priceLabel = minPrice && maxPrice ? 'RM '+minPrice+'–'+maxPrice+' / unit' : minPrice ? 'From RM '+minPrice+' / unit' : maxPrice ? 'Up to RM '+maxPrice+' / unit' : '';
  const active = [
    ['category',category], ['typeFilter',typeFilter], ['filterSupplier',filterSupplier],
    ['filterTransport',methods[filterTransport]], ['purchaseMode',purchaseModes[purchaseMode]],
    ['deliveryService',deliveryServices[deliveryService]], ['price',priceLabel]
  ].filter(([,label])=>label);
  const tags = active.length ? '<div class="active-filters" aria-label="Active filters">'+active.map(([key,label])=>'<span class="applied-filter">'+(key==='deliveryService' && deliveryService==='urgent'?urgentBadge():esc(label))+'<button type="button" class="remove-filter" data-action="remove-filter" data-value="'+key+'" aria-label="Remove filter: '+esc(label)+'">×</button></span>').join('')+'<button type="button" class="clear-filters" data-action="clear-filters">Clear filters</button></div>' : '';
  return (showCategories?'<div class="tabs" aria-label="Product categories">'+chips+'</div>':'')+'<div class="catalog-filters"><label class="search"><input id="search" type="search" aria-label="Search products or suppliers" placeholder="Search products or suppliers" value="'+esc(state.query)+'"></label><button type="button" class="btn secondary filter-trigger" data-action="open-filters" data-active="'+Boolean(active.length)+'" aria-haspopup="dialog"><span class="filter-icon" aria-hidden="true"><i></i><i></i><i></i></span>Filters'+(active.length?' <span class="filter-count">'+active.length+'</span>':'')+'</button></div>'+tags;
}
function typeOptions(category,type){
  return options([['','All product types'],...(category?categories[category]:activeTypes)],type);
}
function openFilters(){
  const f = state.filters;
  drawer.dataset.layout = isMobile()?'mobile':'desktop';
  drawer.innerHTML = '<form id="catalog-filter-form" class="drawer-form"><header class="drawer-head"><h2 id="drawer-title">Filter offers</h2><button type="button" class="drawer-close" data-action="close-filters" aria-label="Close filters">×</button></header>'+
    '<div class="drawer-body"><section class="filter-section"><h3>Products</h3><label>Category<select name="category">'+options([['','All categories'],...Object.keys(categories)],f.category)+'</select></label><label>Product type<select name="typeFilter">'+typeOptions(f.category,f.typeFilter)+'</select></label></section>'+
    '<section class="filter-section"><h3>Purchase & delivery</h3><label>Purchase method<select name="purchaseMode">'+options([['','Any purchase method'],...Object.entries(purchaseModes)],f.purchaseMode)+'</select></label><label>Delivery service<select name="deliveryService">'+options([['','Any delivery service'],...Object.entries(deliveryServices)],f.deliveryService)+'</select></label></section>'+
    '<section class="filter-section"><h3>Supplier & transport</h3><label>Supplier<select name="filterSupplier">'+options([['','Any supplier'],...suppliers],f.filterSupplier)+'</select></label><label>Transport provider<select name="filterTransport">'+options([['','Any transport'],...['supplier','courier','pickup'].map(id=>[id,methods[id]])],f.filterTransport)+'</select></label></section>'+
    '<section class="filter-section"><h3>Unit price (RM)</h3><div class="fields"><label>Minimum<input type="number" name="minPrice" min="0" step="0.01" inputmode="decimal" placeholder="No minimum" value="'+esc(f.minPrice)+'"></label><label>Maximum<input type="number" name="maxPrice" min="0" step="0.01" inputmode="decimal" placeholder="No maximum" value="'+esc(f.maxPrice)+'"></label></div><p class="small muted">Uses the listed price per unit before transport.</p></section></div>'+
    '<footer class="drawer-actions"><button type="button" class="btn secondary" data-action="reset-filter-draft">Reset</button><button type="submit" class="btn" id="apply-filters" aria-live="polite"></button></footer></form>';
  updateFilterPreview(drawer.querySelector('form'));
  drawer.showModal();
}
function updateFilterPreview(form){
  const draft = Object.fromEntries(new FormData(form));
  const invalidRange = draft.minPrice!=='' && draft.maxPrice!=='' && Number(draft.minPrice)>Number(draft.maxPrice);
  form.elements.maxPrice.setCustomValidity(invalidRange?'Enter a maximum at least as high as the minimum.':'');
  const count = filteredCatalog(draft).length;
  form.querySelector('#apply-filters').textContent = invalidRange?'Apply filters':'Show '+count+' offer'+(count===1?'':'s');
  return draft;
}
function applyFilters(filters){
  state.filters=filters;
  state.product=null;
  if(drawer.open) drawer.close();
  render();
  main.querySelector('[data-action="open-filters"]').focus({preventScroll:true});
}
const homeShortcuts = [
  {id:'urgent',icon:'!',title:'Urgent delivery',description:'Find fast delivery',filters:{deliveryService:'urgent'}},
  {id:'instant',icon:'✓',title:'Instant group buys',description:'Fill the last available units',filters:{purchaseMode:'instant'}},
  {id:'timed',icon:'◷',title:'Timed group buys',description:'Check closing dates',filters:{purchaseMode:'timed'}},
  {id:'direct',icon:'▤',title:'Direct purchase',description:'Buy at the listed price',filters:{purchaseMode:'direct'}}
];
function home(){
  const shortcuts = homeShortcuts.map(shortcut=>'<button type="button" class="home-shortcut" data-action="browse-offers" data-value="'+shortcut.id+'"><span class="shortcut-icon'+(shortcut.id==='urgent'?' shortcut-urgent':'')+'" aria-hidden="true">'+shortcut.icon+'</span><span><strong>'+shortcut.title+'</strong><small>'+shortcut.description+'</small></span></button>').join('');
  return '<section class="hero"><div class="hero-media"><img src="'+photos.hero+'" alt="Prepared meals in takeaway packaging"></div><div class="hero-copy"><div class="eyebrow">Group purchasing for Malaysian businesses</div><h1>Buy together.<br>Pay less.</h1><p>Join local businesses to unlock better unit prices on everyday supplies.</p><div class="actions">'+button('Try the 10-box demo','pitch-scenario','','accent')+button('Try AI Match','nav','match','secondary')+'</div></div></section>'+
    '<section class="home-entry"><h2>Explore purchase options</h2><div class="home-shortcuts">'+shortcuts+'</div></section>'+
    '<section><div class="section-head"><h2 id="home-offers-title">'+homeOfferTitle()+'</h2>'+button('View all offers','browse-offers','all','secondary')+'</div>'+
    catalogFilters(false)+'<div id="catalog">'+catalogGrid()+'</div></section><p class="foot">Product photography illustrates the catalogue. Prices and group activity are demo data.</p>';
}
function deliveryOptions(item,destination=state.request,selected=state.method,qty=Number(state.quantity)||0){
  const available = availableMethods(item,destination.area);
  return available.length
    ? options(available.map(id=>[id,transportLabel(id)+' · '+money(fee(id,destination,item,qty))]),selected)
    : options([['','Unavailable for this area']],'');
}
function lineCosts(item,{qty,method,...destination}){
  const unit = unitPrice(item,qty);
  const goods = unit*qty;
  const fulfilment=supplierFulfilment(item.supplier);
  const transport = fee(method,destination,item,qty);
  return {qty,unit,goods,transport,total:goods+transport,weightGrams:parcelGrams(item,qty),origin:fulfilment.area,
    pickupPoint:method==='pickup'?fulfilment:null};
}
function costRow(label,amount,isTotal=false){
  return '<div class="row'+(isTotal?' cost-total':'')+'"><dt>'+label+'</dt><dd>'+money(amount)+'</dd></div>';
}
function costBreakdown(costs,totalLabel='Estimated total'){
  const goodsLabel = costs.qty===undefined ? 'Products subtotal' :
    'Products subtotal <span class="muted">'+costs.qty.toLocaleString()+' × '+money(costs.unit)+'</span>';
  return '<dl class="cost-breakdown">'+costRow(goodsLabel,costs.goods)+costRow('Delivery fee',costs.transport)+(costs.voucher?costRow('Member delivery voucher',-costs.voucher):'')+(totalLabel?costRow(totalLabel,costs.total,true):'')+'</dl>';
}
function checkoutPricing(index,now=new Date()){
  const line = state.cart[index];
  const item = itemById(line.id);
  const costs = lineCosts(item,line);
  return {
    line:{...line,name:item.name,supplier:item.supplier,mode:item.mode,dueDate:deliveryDate(item,line.method,now),...costs},
    totals:{goods:costs.goods,transport:costs.transport,voucher:line.useVoucher && activeMembership()?Math.min(500,costs.transport):0,
      total:costs.total-(line.useVoucher && activeMembership()?Math.min(500,costs.transport):0)}
  };
}
function splitOffers(item,requested){
  const method=state.method;
  if(!Number.isInteger(requested) || !method || item.mode==='direct') return [];
  const destination=deliveryFields(state.request);
  const firstQty=available(item);
  const remaining=requested-firstQty;
  if(remaining<1 || (firstQty>0 && !quantityAllowed(item,firstQty))) return [];
  const canSupply=offer=>offer && quantityAllowed(offer,remaining) && availableMethods(offer,destination.area).includes(method);
  const next=itemById(item.nextRound);
  const equivalentKey=offer=>offer.substituteKey ?? offer.photoId ?? offer.id;
  const alternatives=catalog.filter(offer=>
    offer.id!==item.id && offer.id!==item.nextRound && !offer.roundLabel &&
    equivalentKey(offer)===equivalentKey(item) && offer.type===item.type &&
    offer.spec===item.spec && offer.mode!=='direct' && canSupply(offer));
  const completes=offer=>offer.pledged+remaining===offer.target;
  alternatives.sort((first,second)=>Number(completes(second))-Number(completes(first)) ||
    deliveryDays(first,method)-deliveryDays(second,method) ||
    lineCosts(first,{qty:remaining,method,...destination}).total-lineCosts(second,{qty:remaining,method,...destination}).total);
  const current=firstQty?[{id:item.id,qty:firstQty,method,...destination,other:'',splitRound:'Current round'}]:[];
  const makePlan=(kind,title,offer,label,unavailable)=>({
    kind,title,unavailable,lines:offer?[...current,{id:offer.id,qty:remaining,method,...destination,other:'',splitRound:label}]:[]
  });
  return [
    makePlan('next','Join the next round',next?.supplier===item.supplier && next.spec===item.spec && canSupply(next)?next:null,
      'Next round','No next round from this supplier can take the remaining quantity with your selected delivery method.'),
    makePlan('matching','Find a matching product',alternatives[0],alternatives[0]?.mode==='instant'?'Alternative instant group':'Alternative group',
      'No group for the same specifications can take the remaining quantity with your selected delivery method.')
  ];
}
function splitOfferKey(plan){
  return plan.kind+'|'+plan.lines.map(line=>line.id+':'+line.qty+':'+line.method+':'+lineCosts(itemById(line.id),line).total).join('|');
}
function splitOfferQuote(plan){
  const {lines}=plan;
  if(!lines.length) return '<section class="split-offer stack"><h3>'+plan.title+'</h3><p class="small muted">'+plan.unavailable+'</p></section>';
  const total=lines.reduce((sum,line)=>sum+lineCosts(itemById(line.id),line).total,0);
  const dates=lines.map(line=>deliveryDate(itemById(line.id),line.method));
  const end=dates.reduce((latest,date)=>date>latest?date:latest,'');
  const pickup=lines[0].method==='pickup';
  return '<section class="split-offer stack"><h3>'+plan.title+'</h3>'+
    lines.map((line,index)=>{
      const item=itemById(line.id);
      return '<div class="split-round"><strong>'+esc(line.splitRound)+' · '+line.qty+' units</strong>'+
        '<p class="small muted">'+esc(item.supplier)+' · '+esc(item.spec)+'</p><p class="small muted">'+
        (pickup?'Pickup from ':'Estimated delivery ')+formatDate(dates[index])+'</p>'+
        (plan.kind==='matching' && index===lines.length-1?'<p class="small muted">'+
        (item.pledged+line.qty===item.target?'Your quantity completes this group.':'This group is still accepting orders.')+'</p>':'')+costBreakdown(lineCosts(item,line),'')+'</div>';
    }).join('')+'<p><strong>Estimated total · '+money(total)+'</strong></p>'+
    '<p class="small muted">'+(pickup?'All units available for pickup by ':'All units estimated by ')+formatDate(end)+'</p>'+
    button(plan.kind==='next'?'Choose next round':'Choose matching product','add-split-offer',splitOfferKey(plan))+'</section>';
}
function quote(item){
  const qty = Number(state.quantity);
  if(!quantityAllowed(item,qty)){
    const plans=splitOffers(item,qty);
    return capacityHint(item,qty)+(plans.length?'<div class="split-plans"><p class="small muted">Choose how to get all '+qty+' units. When the purchase spans two groups, check out each group from Cart.</p>'+plans.map(splitOfferQuote).join('')+'</div>':'');
  }
  const method = state.method;
  if(!method) return '<p class="small">This offer has no transport option for the selected area.</p>';
  const costs=lineCosts(item,{...state.request,qty,method});
  return '<h3>Price breakdown</h3>'+costBreakdown(costs)+deliverySummary({...costs,method,dueDate:deliveryDate(item,method)})+
    (method==='pickup'?'':'<p class="small muted">Delivery area · '+esc(deliveryLabel(state.request))+'</p>');
}
const sampleProductReviews={
  'bowls':[5,'The lids fit securely and the bowls stacked well at our takeaway counter.'],
  'cups':[4,'The clear sides show the drink nicely and the sleeves fit under our counter.'],
  'bags':[5,'The twisted handles were comfortable to carry with two takeaway boxes inside.'],
  'paper-cups':[5,'The lids clicked into place and the cups fit our espresso station.'],
  'napkins':[4,'The two-ply napkins folded neatly into our takeaway sets.'],
  'dish-liquid':[4,'The bottle was easy to decant into a pump for the wash station.'],
  'forks':[4,'The forks worked well for cake slices and salad at our catered lunch.'],
  'foil':[5,'The wide roll covered our catering trays without overlapping sheets.'],
  'gloves':[4,'The large size fit our prep team and was easy to put on.'],
  'coffee':[5,'The medium-dark roast worked well for the milk drinks on our menu.'],
  'tea':[4,'The tea was easy to portion and worked well for our iced tea batch.'],
  'rice':[5,'The grains cooked evenly in our rice cooker during lunch prep.'],
  'floor-cleaner':[4,'The bottle was easy to pour when refilling our cleaning trolley.'],
  'tape':[5,'The tape stuck well to the corrugated boxes we use for dispatch.']
};
const sampleReviewStorageKey=demoKey('smartpool-sample-product-reviews-v1');
function savedProductReview(order,index){
  return order.productReviews?.[index] ?? (index===0?order.productReview:null);
}
function productReviews(item){
  const key=item.photoId ?? item.id;
  const verified=state.orders.filter(order=>order.fulfilment==='received').flatMap(order=>
    order.lines.flatMap((line,index)=>{
      const review=savedProductReview(order,index);
      const purchased=itemById(line.id);
      return review && purchased && line.supplier===item.supplier && (purchased.photoId ?? purchased.id)===key?[review]:[];
    }));
  const sampleReviews=sampleHistoryOrders().flatMap(order=>order.lines.flatMap((line,index)=>{
    const review=savedProductReview(order,index);
    const purchased=itemById(line.id);
    return review && purchased && line.supplier===item.supplier && (purchased.photoId ?? purchased.id)===key?[review]:[];
  }));
  const example=sampleProductReviews[key];
  const seeded=example?[{rating:example[0],comment:example[1],sample:true}]:[];
  if(key==='bowls' && item.supplier==='KL Packaging Supply') seeded.push({
    rating:4,comment:'The 750 ml size worked well for our lunch portions. Easy to stack during prep.',sample:true
  });
  return verified.length?verified:[...sampleReviews,...seeded];
}
function productReviewSummary(reviews){
  if(!reviews.length) return 'No product reviews yet';
  const average=reviews.reduce((sum,review)=>sum+review.rating,0)/reviews.length;
  return '<span aria-hidden="true" class="review-star">★</span> <strong>'+average.toFixed(1)+' / 5</strong> · '+reviews.length+' '+(reviews[0].sample?'sample ':'')+'review'+(reviews.length===1?'':'s');
}
function reviewCards(reviews){
  return reviews.map(review=>'<article class="product-review"><p class="small"><span class="review-star" aria-hidden="true">★</span> <strong>'+review.rating+' / 5</strong> <span class="muted">· '+(review.sample?'Demo review':'Verified buyer')+'</span></p>'+
    (review.comment?'<p class="small">'+esc(review.comment)+'</p>':'')+'</article>').join('');
}
function productReviewPanel(item){
  const reviews=productReviews(item);
  return '<section class="product-reviews" aria-label="Product ratings and reviews"><h3>Product ratings &amp; reviews</h3><p class="small">'+productReviewSummary(reviews)+'</p>'+
    reviewCards(reviews.slice(0,2))+(reviews.length>2?'<details><summary>More reviews</summary>'+reviewCards(reviews.slice(2))+'</details>':'')+'</section>';
}
function detail(item){
  const pricing = item.mode==='direct'
    ? '<p><strong>'+money(item.solo)+' / unit</strong> · Direct purchase</p>'
    : '<p><strong>'+money(unitPrice(item,0))+' / unit</strong> at the current tier</p><p><strong>'+money(item.bulk)+' / unit</strong> at '+item.target.toLocaleString()+' pledged units</p>';
  return '<section class="panel stack product-detail"><button type="button" class="drawer-close product-close" data-action="clear-product" aria-label="Close product details">×</button><div class="photo">'+photo(item,'product-image detail-photo')+'</div><div><div class="buying-mode">'+purchaseModes[item.mode]+(item.roundLabel?' · '+item.roundLabel:'')+'</div><h2>'+item.name+'</h2>'+productReviewPanel(item)+'<div class="muted small">'+item.spec+' · '+item.supplier+'</div></div>'+(item.mode==='direct'?'':progress(item))+'<div class="inset small">'+pricing+'<p>'+buyingStatus(item)+'</p></div><form id="add-form" class="stack"><div class="fields"><label>Quantity<input name="qty" type="number" min="'+minimumQuantity(item)+'" max="'+available(item)+'" value="'+state.quantity+'" required></label><label>Delivery area<select name="area">'+areaOptions(state.request.area)+'</select></label><label class="wide">Transport<select name="transport" '+(!state.method?'disabled':'')+'>'+deliveryOptions(item)+'</select></label></div><p id="detail-area-note" class="small muted" '+(!restrictedAreas.has(state.request.area)?'hidden':'')+'>'+restrictedDeliveryNote+'</p><div id="detail-urgent" '+(state.method==='urgent'?'':'hidden')+'>'+urgentBadge()+'</div><div id="detail-quote" class="inset" aria-live="polite">'+quote(item)+'</div><button class="btn block" '+(!state.method || !quantityAllowed(item,Number(state.quantity))?'disabled':'')+'>Add to cart</button></form>'+button('Chat with seller','seller-chat',item.id,'secondary seller-chat-entry')+'</section>';
}
function buys(){
  const item = itemById(state.product);
  if(item && isMobile()) return detail(item);
  return title('Group Buys','Compare unit prices, delivery estimates and the next bulk tier.')+
    catalogFilters()+(item ? '<div class="split buy-detail"><div id="catalog">'+catalogGrid()+'</div>'+detail(item)+'</div>' : '<div id="catalog">'+catalogGrid()+'</div>');
}
function requestField(label,input,wide=false){
  return '<label '+(wide?'class="wide"':'')+'>'+label+input+'</label>';
}
function matchServiceOptions(area,selected){
  const services = Object.entries(deliveryServices).filter(([service])=>
    Object.keys(methodServices).some(method=>methodServices[method]===service && areaAllows(area,method)));
  return options([['','Any delivery service'],...services],selected);
}
function setDeliveryArea(area){
  state.areaChosen=true;
  if(state.request.area===area) return;
  Object.assign(state.request,{area,locality:'',postcode:''});
  if(state.request.method && !areaAllows(area,state.request.method)) state.request.method='';
  if(state.request.service && restrictedAreas.has(area) && !['standard','pickup'].includes(state.request.service)) state.request.service='';
  state.match=null;
}
function matchForm(){
  const r = state.request;
  const productTypes = options([['','Choose a product type']],r.type)+
    Object.entries(categories).map(([name,types])=>'<optgroup label="'+esc(name)+'">'+options(types,r.type)+'</optgroup>').join('')+
    options([['Other product','Other product · No open demo groups']],r.type);
  const deliveryAreas = areaOptions(r.area);
  const groups = [
    ['Product requirements',requestField('Product type','<select name="type" required>'+productTypes+'</select>',true)+requestField('Quantity','<input name="qty" type="number" required min="1" max="100000" value="'+esc(r.qty)+'">')+requestField('Max total budget (RM)','<input name="budget" type="number" min="0.01" step="0.01" inputmode="decimal" placeholder="e.g. 80" aria-describedby="budget-help" value="'+esc(r.budget)+'">')+'<p id="budget-help" class="wide small muted">Optional. Include the cost of all units and transport.</p>'],
    ['Delivery requirements',requestField('Latest delivery date','<input name="date" type="date" min="'+dateFor()+'" value="'+esc(r.date)+'">')+requestField('Delivery area','<select name="area">'+deliveryAreas+'</select>')+
      requestField('City, town or district (optional)','<input name="locality" maxlength="100" autocomplete="address-level2" placeholder="e.g. Kota Kinabalu" value="'+esc(r.locality)+'">')+
      requestField('Postcode (optional)','<input name="postcode" inputmode="numeric" pattern="[0-9]{5}" maxlength="5" autocomplete="postal-code" title="Enter a 5-digit Malaysian postcode" placeholder="5 digits" value="'+esc(r.postcode)+'">')+'<fieldset class="wide"><legend class="small">Who arranges transport?</legend><div class="choices">'+[['','Any transport'],...['supplier','courier','pickup'].map(id=>[id,methods[id]])].map(([id,label])=>'<label class="choice" '+(id && !areaAllows(r.area,id)?'hidden':'')+'><input type="radio" name="method" value="'+id+'" '+(r.method===id?'checked':'')+'>'+label+'</label>').join('')+'</div></fieldset>'+requestField('Delivery service','<select name="service">'+matchServiceOptions(r.area,r.service)+'</select>',true)+'<p id="match-area-note" class="wide small muted" '+(!restrictedAreas.has(r.area)?'hidden':'')+'>'+restrictedDeliveryNote+'</p>'],
    ['Supplier & other requirements',requestField('Supplier preference','<select name="supplier">'+options([['','Any listed supplier'],...suppliers],r.supplier)+'</select>',true)+requestField('Other (optional)','<textarea name="other" maxlength="600" placeholder="e.g. Must be food-grade, no substitutions, deliver before noon">'+esc(r.other)+'</textarea>',true)]
  ];
  return '<form novalidate id="match-form" class="panel stack">'+groups.map(([label,fields])=>'<fieldset class="form-section"><legend>'+label+'</legend><div class="fields">'+fields+'</div></fieldset>').join('')+
    '<p class="status" id="form-status" role="status"></p><button type="submit" class="btn">Find matching group buys</button></form>';
}
function matchRequest(r,now=new Date()){
  const qty = Number(r.qty);
  const budget = r.budget ? Math.round(Number(r.budget)*100) : Infinity;
  return catalog.flatMap(item=>{
    if(item.mode==='direct' || item.type!==r.type || !quantityAllowed(item,qty) || (r.supplier && item.supplier!==r.supplier)) return [];
    return availableMethods(item,r.area).filter(method=>(!r.method || r.method===methodProviders[method]) && (!r.service || r.service===methodServices[method]) && (!r.date || deliveryDate(item,method,now)<=r.date)).map(method=>{
      const line = {id:item.id,method,qty,...deliveryFields(r),dueDate:deliveryDate(item,method,now)};
      return {...line,...lineCosts(item,line)};
    });
  }).filter(result=>result.total<=budget).sort((a,b)=>a.total-b.total);
}
function matchResults(){
  if(!state.match) return '<aside class="panel summary" id="match-results" tabindex="-1"><h2>Matching results</h2><div class="empty"><p>Choose a product type and quantity to see matching group buys. Results compare estimated landed costs.</p></div><p class="foot">Transport costs and dates are for demonstration. Other is carried forward for supplier confirmation.</p></aside>';
  const {results,request} = state.match;
  const capacity = catalog.filter(item=>item.mode!=='direct' && item.type===request.type &&
    (!request.supplier || request.supplier===item.supplier) && availableMethods(item,request.area).length)
    .reduce((max,item)=>Math.max(max,available(item)),0);
  const requested=Number(request.qty);
  const emptyMessage = capacity>0 && requested>capacity
    ? 'The largest available quantity in one group is '+capacity.toLocaleString()+' units. Try that quantity or browse other offers.'
    : catalog.some(item=>item.type===request.type)
    ? 'No group buys fit all selected conditions. Try a different budget, delivery date or supplier.'
    : 'There are no open demo group buys for '+request.type.toLowerCase()+' yet.';
  return '<aside class="panel summary" id="match-results" tabindex="-1"><div class="row match-result-head"><h2>Matching results</h2><button type="button" class="drawer-close" data-action="close-match-results" aria-label="Close matching results">×</button></div><p class="small muted">'+results.length+' matching delivery option'+(results.length===1?'':'s')+' · '+esc(deliveryLabel(request))+'</p>'+
    (request.other.trim()?'<div class="inset results-list small"><strong>Other · Supplier confirmation needed</strong><p>'+esc(request.other)+'</p></div>':'')+
    '<div class="stack results-list">'+(results.length?results.map((result,i)=>{
      const item = itemById(result.id);
      return '<article class="card match-card"><div class="row"><div><p class="buying-mode">'+purchaseModes[item.mode]+(item.roundLabel?' · '+item.roundLabel:'')+'</p><h3>'+item.name+'</h3><div class="small muted">'+item.supplier+'</div></div>'+photo(item,'thumb')+'</div><p class="small muted">'+buyingStatus(item)+'</p><p class="small">'+transportDisplay(result.method)+'</p>'+deliverySummary(result)+costBreakdown(result)+button('Add option to cart','match-add',i,'secondary')+'</article>';
    }).join(''):'<p class="empty">'+esc(emptyMessage)+'</p>')+'</div></aside>';
}
function match(){
  return title('Find your next group buy','Set your purchasing requirements and compare available options.','AI Match')+'<div class="split">'+matchForm()+matchResults()+'</div>';
}
function deliverySummary(line){
  const dateLabel = line.method==='pickup'?'Pickup from ':'Estimated delivery ';
  const pickup=line.pickupPoint;
  const logistics=pickup?'<div class="small pickup-info"><strong>Pickup point</strong><p>'+esc(pickup.address)+'</p><p>'+esc(pickup.hours)+'</p><p>'+esc(pickup.instructions)+'</p></div>':
    line.origin?'<p class="small muted">Ships from '+esc(line.origin)+' · '+kgLabel(line.weightGrams)+'</p>':'';
  return '<p class="small muted">'+dateLabel+formatDate(line.dueDate)+'</p>'+logistics+urgentNote(line.method);
}
function shippingAddress(line){
  return line.street && line.method!=='pickup' ? line.street+', '+deliveryLabel(line) : '';
}
function checkoutAddress(line,index){
  const fields = [
    ['street','Street address','autocomplete="section-line'+index+' shipping street-address" maxlength="160" placeholder="Unit, building and street"'],
    ['locality','City, town or district','autocomplete="section-line'+index+' shipping address-level2" maxlength="100"'],
    ['postcode','Postcode','autocomplete="section-line'+index+' shipping postal-code" inputmode="numeric" pattern="[0-9]{5}" maxlength="5" title="Enter a 5-digit Malaysian postcode"']
  ];
  const canCollapse=Boolean(state.account && state.account.role!=='supplier' && line.street?.trim() && line.locality?.trim() && /^[0-9]{5}$/.test(line.postcode));
  const collapsed=canCollapse && state.editingAddress!==state.cart[index];
  const summary=collapsed?'<div class="row saved-address"><p class="small">'+esc(shippingAddress(line))+'</p>'+
    '<button type="button" class="clear-filters address-change" data-action="edit-checkout-address" aria-label="Change delivery address">Change</button></div>':'';
  return '<fieldset class="cart-address inset" '+(line.method==='pickup'?'hidden disabled':'')+'><legend>Delivery address</legend>'+summary+
    '<div class="fields" '+(collapsed?'hidden':'')+'><label class="wide">Delivery area<select form="checkout-form" name="address-'+index+'-area" data-address-index="'+index+'" data-address-field="area">'+areaOptions(line.area)+'</select></label>'+
    fields.map(([key,label,attributes])=>'<label '+(key==='street'?'class="wide"':'')+'>'+label+
      '<input type="text" form="checkout-form" name="address-'+index+'-'+key+'" data-address-index="'+index+'" data-address-field="'+key+'" '+attributes+' value="'+esc(line[key] ?? '')+'" required></label>'
  ).join('')+'</div><p class="small address-change-status" role="status"></p>'+
    (state.editingAddress===state.cart[index]?button('Save address','save-checkout-address','','secondary address-save'):'')+'</fieldset>';
}
function redrawCheckoutAddress(index,focusSelector){
  const address=main.querySelector('.cart-address');
  address.outerHTML=checkoutAddress(state.cart[index],index);
  if(focusSelector) main.querySelector(focusSelector)?.focus();
}
function receiptLine(line,action='',review=''){
  return '<article class="inset"><h3>'+esc(line.name)+'</h3><p class="small muted">'+esc(line.supplier)+(shippingAddress(line)?'':' · '+esc(deliveryLabel(line)))+'</p>'+review+
    '<p class="small receipt-delivery"><strong>Delivery method</strong> '+transportDisplay(line.method)+'</p>'+
    (shippingAddress(line)?'<p class="small"><strong>Delivery address</strong> '+esc(shippingAddress(line))+'</p>':'')+
    deliverySummary(line)+costBreakdown(line,'')+'<div class="actions">'+action+
    (itemById(line.id)?button('Chat with seller','seller-chat',line.id,'secondary seller-chat-entry'):'')+'</div></article>';
}
function receiptTotal(receipt){
  return receipt.lines.length===1?'<dl class="cost-breakdown">'+(receipt.totals.voucher?costRow('Member delivery voucher',-receipt.totals.voucher):'')+costRow('Order total',receipt.totals.total,true)+'</dl>':costBreakdown(receipt.totals,'Order total');
}
function orderReceipt(receipt){
  return '<section class="panel stack"><div><h2>Demo order confirmed</h2><p class="small muted">'+esc(receipt.id)+' · '+esc(receipt.buyer)+'</p></div>'+
    receipt.lines.map(line=>receiptLine(line)).join('')+receiptTotal(receipt)+buyerOrderActions(receipt)+
    '<p class="small muted">Demo order. No payment was collected.</p>'+button('Browse group buys','nav','buys','secondary')+'</section>';
}
function cart(){
  const heading=title('Your cart','Select a product to review its delivery and check out.');
  const historyLink='<div class="actions cart-history-link">'+button('Order history','nav','history','secondary')+'</div>';
  if(!state.cart.length) return heading+'<section class="panel stack"><p>Your cart is empty.</p><div>'+button('Browse group buys','nav','buys')+'</div></section>'+historyLink;
  return heading+'<div class="stack cart-items">'+state.cart.map((line,index)=>{
    const item=itemById(line.id);
    return '<article class="panel cart-choice"><button type="button" class="cart-product" data-action="select-checkout" data-value="'+index+'">'+
      photo(item,'')+'<span class="cart-product-info"><strong>'+esc(item.name)+'</strong><small>'+esc(item.supplier)+' · '+line.qty.toLocaleString()+' units'+(line.splitRound?' · '+esc(line.splitRound):'')+'</small><small>'+esc(deliveryLabel(line))+'</small></span>'+
      '<span class="cart-product-price">'+money(unitPrice(item,line.qty)*line.qty)+'</span></button>'+
      '<button type="button" class="clear-filters cart-remove" data-action="remove" data-value="'+index+'" aria-label="Remove '+esc(item.name)+'">Remove</button></article>';
  }).join('')+'</div>'+historyLink;
}
function checkout(){
  const index=state.checkoutIndex;
  if(!state.cart[index]) return cart();
  const {line,totals}=checkoutPricing(index);
  const item=itemById(line.id);
  return '<div class="history-page-head">'+title('Checkout','Review this product, delivery and order total.')+button('Back to cart','nav','cart','secondary')+'</div>'+
    '<div class="split"><article class="panel cart-row">'+photo(item,'')+'<div><h3>'+esc(item.name)+'</h3><p class="small muted">'+esc(item.supplier)+' · '+(line.splitRound?esc(line.splitRound)+' · ':'')+purchaseModes[item.mode]+' · <span class="checkout-destination">'+esc(deliveryLabel(line))+'</span></p>'+
    '<form class="actions cart-controls" data-cart-index="'+index+'"><label class="cart-delivery">Delivery method<select name="deliveryMethod">'+deliveryOptions(item,line,line.method,line.qty)+'</select></label>'+checkoutAddress(line,index)+'<div class="cart-line-pricing" aria-live="polite">'+deliverySummary(line)+costBreakdown(line,'')+'</div>'+
    (line.other?'<p class="small cart-delivery">Other · '+esc(line.other)+'</p>':'')+
    '<label>Quantity<input name="qty" type="number" min="'+minimumQuantity(item)+'" max="'+available(item,line.qty)+'" value="'+line.qty+'" required></label><div class="cart-delivery" id="checkout-quantity-warning">'+(quantityAllowed(item,line.qty,line.qty)?'':capacityHint(item,line.qty,line.qty,'use-checkout-available'))+'</div></form></div></article>'+
    '<aside class="panel stack cart-summary summary"><h2>Order summary</h2><div id="cart-order-pricing">'+costBreakdown(totals,'Order total')+'</div><form id="checkout-form" class="stack">'+memberVoucherControl(line)+'<p class="small muted">Demo payment stays on hold until the buyer confirms receipt.</p><label>Buyer or company name<input name="buyer" maxlength="100" placeholder="e.g. Aina Tan" value="'+esc(state.buyer)+'" required></label><button type="submit" class="btn" '+(!quantityAllowed(item,line.qty,line.qty)?'disabled':'')+'>Confirm demo order</button></form></aside></div>';
}
function receiptPage(){
  if(!state.receipt) return cart();
  return '<div class="history-page-head">'+title('Order confirmation','Review your confirmed purchase.')+button('Order history','nav','history','secondary')+'</div>'+
    orderReceipt(state.receipt)+'<div class="actions receipt-actions">'+button('Back to cart','nav','cart','secondary')+'</div>';
}
const historyMonth = new Intl.DateTimeFormat('en-MY',{month:'long',year:'numeric',timeZone:malaysiaTimezone});
function sampleHistoryOrders(){
  const sample = [
    {id:'SAMPLE-103',offer:'paper-cups',qty:100,method:'pickup',daysAgo:7,unit:27},
    {id:'SAMPLE-102',offer:'bowls',qty:150,method:'batch',daysAgo:9,unit:52},
    {id:'SAMPLE-101',offer:'coffee',qty:12,method:'courier',daysAgo:25,unit:5800}
  ];
  return sample.map(({id,offer,qty,method,daysAgo,unit})=>{
    const item=itemById(offer);
    const now=new Date(dateFor(-daysAgo)+'T10:30:00+08:00');
    const destination={area:'Kuala Lumpur',locality:'',postcode:''};
    const goods=unit*qty;
    const transport=fee(method,destination,item,qty);
    return {id,buyer:'Kopi Corner Café',fulfilment:'received',productReviews:readDemoData(sampleReviewStorageKey)[id],orderedAt:now.toISOString(),totals:{goods,transport,total:goods+transport},lines:[{
      id:offer,qty,method,...destination,name:item.name,supplier:item.supplier,mode:item.mode,
      dueDate:deliveryDate(item,method,now),unit,goods,transport,total:goods+transport
    }]};
  });
}
const historyOrders = () => state.sampleHistory?sampleHistoryOrders():buyerHistory();
function historyList(orders){
  const query=state.historyQuery.trim().toLowerCase();
  const matching=orders.filter(order=>
    (!state.historyMode || order.lines.some(line=>line.mode===state.historyMode)) &&
    (!query || [order.id,...order.lines.flatMap(line=>[line.name,line.supplier])].some(value=>value.toLowerCase().includes(query))));
  if(!matching.length) return '<p class="empty">No orders match your search.</p>';
  const months=new Map();
  for(const order of matching){
    const month=historyMonth.format(new Date(order.orderedAt));
    if(!months.has(month)) months.set(month,[]);
    months.get(month).push(order);
  }
  return Array.from(months,([month,entries])=>'<section class="history-month"><h2>'+esc(month)+'</h2>'+entries.map(order=>{
    const line=order.lines[0];
    const count=order.lines.length;
    return '<button type="button" class="history-row" data-action="history-order" data-value="'+esc(order.id)+'" aria-pressed="'+(state.historyId===order.id)+'">'+
      '<span><span class="history-order-date">'+esc(order.id)+' · '+formatDate(dateFor(0,new Date(order.orderedAt)))+'</span><strong>'+esc(line.name)+(count>1?' + '+(count-1)+' more':'')+'</strong><small>'+esc(count===1?line.supplier:count+' purchase lines')+'</small></span>'+
      '<span class="history-row-total">'+money(order.totals.total)+'</span></button>';
  }).join('')+'</section>').join('');
}
function historyDetail(order){
  return '<section id="history-detail" class="panel stack" tabindex="-1"><header class="row"><div><h2>'+esc(order.id)+'</h2><p class="small muted">'+esc(order.buyer)+' · '+malaysiaTimestamp.format(new Date(order.orderedAt))+' MYT</p></div>'+
    '<button type="button" class="drawer-close" data-action="close-history-order" aria-label="Close order details">×</button></header>'+
    order.lines.map((line,index)=>receiptLine(line,
      itemById(line.id)?button('Buy again','buy-again',order.id+'|'+index,'secondary history-reorder'):'',historyProductReview(order,line,index))).join('')+receiptTotal(order)+(state.sampleHistory?'':buyerOrderActions(order))+'</section>';
}
function recentRestock(orders){
  const seen=new Set();
  const recent=orders.flatMap(order=>order.lines.map((line,index)=>({line,order,index}))).filter(({line})=>{
    const item=itemById(line.id);
    if(!item || available(item)<1 || seen.has(line.id)) return false;
    seen.add(line.id);
    return true;
  }).slice(0,2);
  if(!recent.length) return '';
  return '<section class="panel stack"><h2>Buy again</h2><div class="restock-grid">'+recent.map(({line,order,index})=>
    '<div class="restock-item">'+photo(itemById(line.id),'')+'<div><h3>'+esc(line.name)+'</h3><p class="small muted">Last ordered: '+line.qty.toLocaleString()+' units</p></div>'+
    button('Review offer','buy-again',order.id+'|'+index,'secondary')+'</div>').join('')+'</div></section>';
}
function history(){
  const orders=historyOrders();
  const selected=orders.find(order=>order.id===state.historyId);
  const heading='<div class="history-page-head history-close-head">'+title('Order history','Review past purchases, check order costs and reorder supplies.')+
    '<button type="button" class="drawer-close" data-action="nav" data-value="cart" aria-label="Close order history and return to cart">×</button></div>';
  if(selected && isMobile()) return heading+historyDetail(selected);
  if(!orders.length) return heading+'<section class="panel stack"><h2>No orders yet</h2><p>Confirmed purchases will appear here.</p><div class="actions">'+
    button('Browse group buys','nav','buys')+button('Preview sample history','sample-history','','secondary')+'</div></section>';
  const amount=orders.reduce((sum,order)=>sum+order.totals.total,0);
  const delivery=orders.reduce((sum,order)=>sum+order.totals.transport,0);
  const overview='<section class="history-overview" aria-label="Order history totals">'+[
    ['Orders',orders.length.toLocaleString()],['Total purchase value',money(amount)],['Delivery fees',money(delivery)]
  ].map(([label,value])=>'<div><span>'+label+'</span><strong>'+value+'</strong></div>').join('')+'</section>';
  const filters='<div class="history-filters"><label><input id="history-search" type="search" aria-label="Search order history" placeholder="Search order, product or supplier" value="'+esc(state.historyQuery)+'"></label><label><select id="history-mode" aria-label="Filter history by purchase method">'+options([['','All purchase methods'],...Object.entries(purchaseModes)],state.historyMode)+'</select></label></div>';
  return heading+'<div class="stack">'+(state.sampleHistory?'<div class="row inset"><strong>Sample history</strong>'+button('Close sample','close-sample-history','','secondary')+'</div>':'')+
    overview+recentRestock(orders)+(!state.sampleHistory?'<div class="actions">'+button('Preview sample history','sample-history','','secondary')+'</div>':'')+filters+
    '<div class="'+(selected?'split history-split':'')+'"><div id="history-list" class="stack">'+historyList(orders)+'</div>'+(selected?historyDetail(selected):'')+'</div></div>';
}
function reviewPreviousOffer(value){
  const [id,index]=value.split('|');
  const line=historyOrders().find(order=>order.id===id)?.lines[Number(index)];
  const item=line && itemById(line.id);
  if(!item || available(item)<1){
    state.notice='This offer is currently unavailable.';
    render();
    return;
  }
  setDeliveryArea(line.area);
  if(!state.sampleHistory) Object.assign(state.request,{locality:line.locality,postcode:line.postcode});
  const choices=availableMethods(item,line.area);
  state.method=choices.includes(line.method)?line.method:choices[0] ?? '';
  state.quantity=item.mode==='instant'?minimumQuantity(item):Math.min(line.qty,available(item));
  state.product=item.id;
  state.productOrigin='history';
  state.page='buys';
  state.notice=state.quantity<line.qty?'Quantity reduced to the current available stock.':'';
  render();
  main.querySelector('.product-detail').scrollIntoView({block:'start'});
}
function supplierCatalogue(){
  return '<section class="panel"><h2>Catalogue</h2><div class="table">'+catalog.map(item=>'<form class="table-row" data-supplier-id="'+item.id+'"><div><h3>'+item.name+'</h3><span class="small muted">'+item.supplier+'</span></div><label>Stock<input name="stock" type="number" min="'+cartReserved(item)+'" max="1000000" step="1" value="'+item.stock+'" required></label><label>Unit price (RM)<input name="price" type="number" min="'+(item.bulk/100).toFixed(2)+'" max="'+(item.solo/100).toFixed(2)+'" step="0.01" value="'+(item.price/100).toFixed(2)+'" required></label><button class="btn secondary">Save</button></form>').join('')+'</div></section>';
}
const orderStorageKey = demoKey('smartpool-demo-orders-v1');
function demoOrders(){
  const examples = [
    {id:'DEMO-101',buyer:'Kopi Corner Café',offer:'paper-cups',method:'urgent',qty:200,minutesAgo:25,area:'Kuala Lumpur'},
    {id:'DEMO-102',buyer:'Garden Lunch Kitchen',offer:'bowls',method:'batch',qty:150,minutesAgo:45,area:'Selangor'},
    {id:'DEMO-104',buyer:'Harbor Bento Studio',offer:'bowls',method:'courier',qty:270,minutesAgo:34,area:'Sarawak'},
    {id:'DEMO-105',buyer:'Daily Bowl Café',offer:'bowls',method:'pickup',qty:300,minutesAgo:18,area:'Kuala Lumpur'},
    {id:'DEMO-106',buyer:'Northside Food Prep',offer:'gloves',method:'pickup',qty:72,minutesAgo:88,area:'Kuala Lumpur'},
    {id:'DEMO-107',buyer:'Taman Bistro',offer:'gloves',method:'supplier',qty:40,minutesAgo:67,area:'Selangor'},
    {id:'DEMO-103',buyer:'Bright Table Bistro',offer:'dish-liquid-clean',method:'urgent',qty:12,minutesAgo:50,area:'Pulau Pinang'}
  ];
  return examples.map(example=>{
    const orderedAt = new Date(Date.now()-example.minutesAgo*60000);
    const item = itemById(example.offer);
    return {id:example.id,buyer:example.buyer,orderedAt:orderedAt.toISOString(),lines:[{
      id:item.id,name:item.name,supplier:item.supplier,mode:item.mode,method:example.method,qty:example.qty,
      dueDate:deliveryDate(item,example.method,orderedAt),area:example.area,locality:'',postcode:''
    }]};
  });
}
function loadOrders(){
  try {
    const saved = JSON.parse(browserDocuments.getItem(orderStorageKey) ?? '[]');
    return Array.isArray(saved)?saved:[];
  } catch { return []; }
}
function transportOwner(line){
  const provider = methodProviders[line.method];
  if(provider==='supplier') return line.supplier;
  if(provider==='pickup') return 'Buyer arranges pickup';
  return 'Demo courier partner';
}
function supplierOrderCard({order,line},grouped=false){
  const details = [
    ['Buyer company',order.buyer],
    ...(grouped?[]:[['Purchase method',purchaseModes[line.mode]],['Supplier',line.supplier]]),
    ['Transport handled by',transportOwner(line)],['Quantity',line.qty.toLocaleString()],
    [shippingAddress(line)?'Delivery address':'Delivery area',shippingAddress(line)||deliveryLabel(line)],['Ordered at',malaysiaTimestamp.format(new Date(order.orderedAt))+' MYT'],
    [line.method==='pickup'?'Pickup date':'Estimated arrival',formatDate(line.dueDate)]
  ];
  return '<article class="'+(grouped?'inset':'panel')+' order-card"><header class="row"><div><p class="small muted">'+esc(order.id)+'</p><h3>'+esc(grouped?order.buyer:line.name)+'</h3></div>'+
    (line.method==='urgent'?urgentBadge():'<span class="service-tag">'+esc(methods[line.method])+'</span>')+'</header>'+
    '<dl class="order-fields">'+details.filter(([label])=>!grouped || label!=='Buyer company').map(([label,value])=>
      '<div><dt>'+label+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>'+supplierOrderActions(order,line)+'</article>';
}
function supplierGroupCard(rows){
  const {line} = rows[0];
  const companyCount = new Set(rows.map(({order})=>order.buyer.trim().toLowerCase())).size;
  const offer = itemById(line.id);
  const legacyExcess=offer?Math.max(0,offer.pledged-offer.target):0;
  const allocation=offer?' · '+groupAllocated(offer).toLocaleString()+' / '+offer.target.toLocaleString()+' units reserved · '+groupRemaining(offer).toLocaleString()+' left':'';
  const companyLabel = companyCount+' '+(companyCount===1?'buyer company':'buyer companies');
  return '<details class="panel order-group" '+(companyCount>1?'open':'')+'><summary><div><p class="buying-mode">'+esc(purchaseModes[line.mode])+' · GB-'+esc(line.id.toUpperCase())+'</p><h3>'+esc(line.name)+'</h3><p class="small muted">'+esc(line.supplier)+'</p>'+
    '<p class="small group-order-count">'+companyLabel+allocation+'</p></div>'+
    (rows.some(({line})=>line.method==='urgent')?urgentBadge():'')+'<span class="group-chevron" aria-hidden="true"></span></summary>'+
    '<div class="stack group-order-lines">'+(legacyExcess?'<p class="small capacity-alert">'+legacyExcess.toLocaleString()+' units exceed capacity in older demo orders. Review those orders before fulfilment.</p>':'')+rows.map(row=>supplierOrderCard(row,true)).join('')+'</div></details>';
}
function supplierOrders(){
  if(state.account && state.account.role!=='supplier') return '<p class="empty">Use a supplier account to view its order queue, or open Order History for your purchases.</p>';
  const rows = [...state.orders,...demoOrders()].flatMap(order=>order.lines.map((line,index)=>({order,line,index})))
    .filter(({line})=>supplierCanManage(line.supplier));
  if(!rows.length) return '<p class="empty">Your company has no orders in the demo yet.</p>';
  rows.sort((a,b)=>(b.line.method==='urgent')-(a.line.method==='urgent') ||
    a.line.dueDate.localeCompare(b.line.dueDate) || a.order.orderedAt.localeCompare(b.order.orderedAt));
  const queue = new Map();
  for(const row of rows){
    const key = row.line.mode==='direct'?'direct:'+row.order.id+':'+row.index:'group:'+row.line.id;
    if(!queue.has(key)) queue.set(key,[]);
    queue.get(key).push(row);
  }
  return '<section class="stack"><div class="panel stack"><div class="row"><h2>Order queue</h2><span class="small muted">'+rows.length+' order lines</span></div><p class="small muted">Group buys bring buyer orders together. Urgent orders appear first, then the earliest due date. All times are in MYT.</p><p class="small">'+urgentCutoffText+'</p></div>'+
    Array.from(queue.values(),members=>members[0].line.mode==='direct'?supplierOrderCard(members[0]):supplierGroupCard(members)).join('')+'</section>';
}
function eligiblePromotionOffers(){
  if(state.account && state.account.role!=='supplier') return [];
  const supplier=state.account?.role==='supplier'?state.account.company.trim().toLowerCase():null;
  return catalog.filter(item=>!supplier || item.supplier.toLowerCase()===supplier);
}
function supplierPromotions(){
  const eligible=eligiblePromotionOffers();
  const eligibleIds=new Set(eligible.map(item=>item.id));
  const active=activePromotions();
  const promotedIds=new Set(active.map(promotion=>promotion.offer));
  const availableOffers=eligible.filter(item=>available(item)>0 && !promotedIds.has(item.id));
  const remaining=featuredCapacity-active.length;
  const form=state.account && state.account.role!=='supplier'?'<p class="small muted">Use a supplier account to promote offers.</p>'
    : availableOffers.length && remaining>0
    ? '<form id="promotion-form" class="stack"><label>Offer to promote<select name="offer" required>'+options([['','Choose an offer'],...availableOffers.map(item=>[item.id,item.name+' · '+item.supplier])],'')+'</select></label><button type="submit" class="btn">Simulate promotion payment</button></form>'
    : '<p class="empty">'+(remaining<=0?'All homepage promotion spots are occupied.':eligible.length?'There are no additional in-stock offers to promote.':'Your company has no offers in the demo catalogue yet.')+'</p>';
  return '<section class="panel stack promotion-panel"><h2>Homepage promotions</h2><p>Promoted offers appear first on Home and carry a Sponsored label.</p><p class="small muted">Demo fee: '+money(promotionFee)+' per offer for '+promotionLengthDays+' days. No payment is collected.</p><p class="small muted">'+remaining+' of '+featuredCapacity+' promotion spots available.</p>'+form+
    (active.some(promotion=>eligibleIds.has(promotion.offer))?'<div class="stack"><h3>Active promotions</h3>'+active.filter(promotion=>eligibleIds.has(promotion.offer)).map(promotion=>{
      const item=itemById(promotion.offer);
      return '<div class="inset"><strong>'+esc(item.name)+'</strong><p class="small muted">'+esc(item.supplier)+' · Ends '+malaysiaTimestamp.format(new Date(promotion.expiresAt))+' MYT</p></div>';
    }).join('')+'</div>':'')+'</section>';
}
function activatePromotion(form){
  const offer=form.elements.offer.value;
  state.promotions=readPromotions();
  const active=activePromotions();
  const item=eligiblePromotionOffers().find(item=>item.id===offer);
  if(!item || available(item)<1 || active.length>=featuredCapacity || active.some(promotion=>promotion.offer===offer)){
    state.notice='This offer or promotion slot is no longer available.';
    render();
    return;
  }
  const startedAt=Date.now();
  const promotion={offer,startedAt,expiresAt:startedAt+promotionLengthDays*86400000};
  const updated=[...active,promotion];
  try {
    browserDocuments.setItem(promotionStorageKey,JSON.stringify(updated));
    state.promotions=updated;
    state.notice='Demo promotion is active on Home.';
  } catch { state.notice='This browser could not save the demo promotion.'; }
  render();
}
const commissionPercent=12;
function settlementFor(line){
  const products=line.goods;
  const supplierDelivery=methodProviders[line.method]==='supplier'?line.transport:0;
  const commission=Math.round(products*commissionPercent/100);
  return {products,supplierDelivery,commission,rate:commissionPercent,net:products+supplierDelivery-commission};
}
const fulfilmentStates={held:'Payment held · Awaiting fulfilment',shipped:'Shipped · Payment held',pickup:'Ready for pickup · Payment held',received:'Received · Payment released',issue:'Issue reported · Payment on hold'};
function buyerOrderActions(order){
  if(!order.fulfilment) return '';
  const actions=order.fulfilment==='shipped' || order.fulfilment==='pickup'?
    '<div class="actions">'+button(order.fulfilment==='pickup'?'Confirm pickup':'Confirm received','order-received',order.id)+
    button('Report an issue','order-issue',order.id,'secondary')+'</div>':'';
  const rating=order.fulfilment==='received'?(order.rating?
    '<p class="small">Your supplier rating · '+order.rating+' / 5</p>':
    '<form class="actions" data-rate-order="'+esc(order.id)+'"><label>Rate supplier<select name="rating" required>'+options([['','Choose a rating'],['5','5 · Excellent'],['4','4 · Good'],['3','3 · Okay'],['2','2 · Poor'],['1','1 · Very poor']],'')+'</select></label><button class="btn secondary">Save rating</button></form>'):'';
  return '<section class="inset stack"><h3>Delivery & settlement</h3><p>'+fulfilmentStates[order.fulfilment]+'</p>'+actions+rating+'</section>';
}
function historyProductReview(order,line,index){
  const item=itemById(line.id);
  const review=savedProductReview(order,index);
  const score=item?productReviewSummary(productReviews(item)):'';
  let content='<p class="small muted">You can rate this product after confirming receipt or pickup.</p>';
  if(!order.fulfilment) content='<p class="small muted">Rating is available for confirmed demo purchases.</p>';
  else if(review) content='<p class="small"><strong>Your rating</strong> · '+review.rating+' / 5</p>'+(review.comment?'<p class="small">'+esc(review.comment)+'</p>':'');
  else if(order.fulfilment==='received'){
    const stars=[1,2,3,4,5].map(star=>'<label class="choice"><input type="radio" name="rating" value="'+star+'" required aria-label="'+star+(star===1?' star':' stars')+'">'+star+' ★</label>').join('');
    content='<form class="stack product-review-form" data-rate-product="'+esc(order.id)+'" data-line-index="'+index+'">'+
      '<fieldset><legend><strong>Rate product</strong></legend><div class="choices">'+stars+'</div></fieldset>'+
      '<label>Product review (optional)<textarea name="comment" maxlength="400" placeholder="What did you think of the product?"></textarea></label><button class="btn secondary">Save product review</button></form>';
  }
  return '<section class="product-reviews" aria-label="Product ratings and reviews"><h4>Product ratings &amp; reviews</h4>'+
    (score?'<p class="small">'+score+'</p>':'')+'<div class="product-review">'+content+'</div></section>';
}
function supplierCanManage(supplier){
  return !state.account || (state.account.role==='supplier' && state.account.company.toLowerCase()===supplier.toLowerCase());
}
function supplierOrderActions(order,line){
  if(!order.fulfilment) return '';
  const settlement=order.settlement ?? settlementFor(line);
  return '<div class="stack fulfilment-action"><p class="small">'+fulfilmentStates[order.fulfilment]+'</p><p class="small muted">Supplier payout · '+money(settlement.net)+'</p>'+
    (order.fulfilment==='held' && supplierCanManage(line.supplier)?
      button(line.method==='pickup'?'Mark ready for pickup':'Mark shipped','order-dispatch',order.id,'secondary'):'')+'</div>';
}
function saveSampleProductReview(id,lineIndex,rating,comment){
  const order=sampleHistoryOrders().find(entry=>entry.id===id);
  if(!order?.lines[lineIndex] || savedProductReview(order,lineIndex) || !Number.isInteger(rating) || rating<1 || rating>5) return;
  try {
    const samples=readDemoData(sampleReviewStorageKey);
    const review={rating,comment:comment.trim().slice(0,400),sample:true};
    browserDocuments.setItem(sampleReviewStorageKey,JSON.stringify({...samples,[id]:{...samples[id],[lineIndex]:review}}));
  } catch {state.notice='The sample review could not be saved.';}
  render();
}
function updateOrder(id,action,rating=0,comment='',lineIndex=0){
  const update=()=>{
    syncOrders();
    const order=state.orders.find(order=>order.id===id);
    if(!order?.fulfilment) return;
    const line=order.lines[0];
    const owned=buyerHistory().some(entry=>entry.id===id);
    let changes;
    if(action==='order-dispatch' && order.fulfilment==='held' && supplierCanManage(line.supplier))
      changes={fulfilment:line.method==='pickup'?'pickup':'shipped'};
    if(owned && ['shipped','pickup'].includes(order.fulfilment)){
      if(action==='order-received') changes={fulfilment:'received',releasedAt:new Date().toISOString()};
      if(action==='order-issue') changes={fulfilment:'issue'};
    }
    if(owned && action==='rate' && order.fulfilment==='received' && !order.rating && Number.isInteger(rating) && rating>=1 && rating<=5) changes={rating};
    if(owned && action==='rate-product' && order.fulfilment==='received' && Number.isInteger(lineIndex) &&
      order.lines[lineIndex] && !savedProductReview(order,lineIndex) && Number.isInteger(rating) && rating>=1 && rating<=5)
      changes={productReviews:{...order.productReviews,[lineIndex]:{rating,comment:comment.trim().slice(0,400)}}};
    if(!changes) return;
    const next={...order,...changes};
    const orders=state.orders.map(entry=>entry.id===id?next:entry);
    try {
      browserDocuments.setItem(orderStorageKey,JSON.stringify(orders));
      state.orders=orders;
      if(state.receipt?.id===id) state.receipt=next;
    } catch {state.notice='The demo update could not be saved.';}
    render();
  };
  if(navigator.locks) void navigator.locks.request(demoKey('smartpool-demo-order-capacity'),update);
  else update();
}
function supplierRating(supplier){
  const scores=state.orders.filter(order=>order.fulfilment==='received' && order.rating && order.lines[0]?.supplier===supplier).map(order=>order.rating);
  return {count:scores.length,average:scores.length?scores.reduce((sum,rating)=>sum+rating,0)/scores.length:0};
}
function ratingBadge(supplier){
  const score=supplierRating(supplier);
  return score.count?' · ★ '+score.average.toFixed(1)+' ('+score.count+')':'';
}
function supplierPayouts(){
  if(state.account && state.account.role!=='supplier') return '<p class="empty">Use a supplier account to view payout details.</p>';
  const orders=state.orders.filter(order=>order.fulfilment && supplierCanManage(order.lines[0].supplier));
  const entries=orders.map(order=>({order,settlement:order.settlement ?? settlementFor(order.lines[0])}));
  const held=entries.reduce((sum,{order,settlement})=>sum+(order.fulfilment!=='received'?settlement.net:0),0);
  const released=entries.reduce((sum,{order,settlement})=>sum+(order.fulfilment==='received'?settlement.net:0),0);
  return '<section class="stack"><div class="panel stack"><h2>Supplier payouts</h2><p class="small muted">Demo settlement. Buyer confirmation releases the payout after platform commission. Reported issues keep the payout on hold.</p><p class="small muted">The demo commission is '+commissionPercent+'% of product value. Delivery fees go to the party providing transport.</p></div>'+
    '<div class="history-overview payout-overview" aria-label="Payout summary"><div><span>On hold</span><strong>'+money(held)+'</strong></div><div><span>Released in demo</span><strong>'+money(released)+'</strong></div></div>'+
    (entries.length?entries.map(({order,settlement})=>{
      const item=order.lines[0];
      const status=order.fulfilment==='received'?'Released in demo':order.fulfilment==='issue'?'Issue reported · On hold':'On hold';
      return '<article class="panel stack payout-card"><div class="row"><div><p class="small muted">'+esc(order.id)+' · '+esc(item.supplier)+'</p><h3>'+esc(item.name)+'</h3><p class="small muted">'+esc(order.buyer)+'</p></div><span class="service-tag">'+status+'</span></div>'+
        '<dl class="cost-breakdown">'+costRow('Product sales',settlement.products)+
        (settlement.supplierDelivery?costRow('Supplier delivery fee',settlement.supplierDelivery):'')+
        costRow('Platform commission ('+settlement.rate+'%)',-settlement.commission)+costRow('Net supplier payout',settlement.net,true)+'</dl>'+
        (order.releasedAt?'<p class="small muted">Released '+malaysiaTimestamp.format(new Date(order.releasedAt))+' MYT</p>':'')+'</article>';
    }).join(''):'<p class="empty">Confirmed demo orders will appear here.</p>')+'</section>';
}
function supplierRankings(){
  const ranked=suppliers.map(name=>({name,...supplierRating(name)})).sort((a,b)=>b.average-a.average || b.count-a.count || a.name.localeCompare(b.name));
  return '<section class="panel stack"><h2>Supplier rankings</h2><p class="small muted">Ranked by ratings from confirmed demo deliveries and pickups.</p>'+
    ranked.map(({name,count,average})=>'<div class="row inset"><strong>'+esc(name)+'</strong><span class="small">'+(count?'★ '+average.toFixed(1)+' · '+count+' review'+(count===1?'':'s'):'Unrated')+'</span></div>').join('')+'</section>';
}
function supplierSettings(){
  const companies=state.account?.role==='supplier'?[state.account.company]:suppliers;
  if(state.account && state.account.role!=='supplier') return '<p class="empty">Use a supplier account to edit fulfilment settings.</p>';
  return '<section class="panel stack"><h2>Pickup & dispatch settings</h2><p class="small muted">Set dispatch origin and tell buyers where and when to collect. Preset locations are illustrative.</p>'+
    companies.map(company=>{
      const point=supplierFulfilment(company);
      return '<details class="inset"><summary>'+esc(company)+'</summary><form class="stack settings-form" data-fulfilment-company="'+esc(company)+'"><label>Dispatch area<select name="area">'+areaOptions(point.area)+'</select></label>'+[
        ['address','Pickup address',point.address],['hours','Opening hours',point.hours],['instructions','Pickup instructions',point.instructions]
      ].map(([key,label,value])=>'<label>'+label+'<input name="'+key+'" maxlength="180" required value="'+esc(value)+'"></label>').join('')+
      '<button class="btn secondary">Save pickup settings</button></form></details>';
    }).join('')+'</section>';
}
function saveSupplierSettings(form){
  const company=form.dataset.fulfilmentCompany;
  if(!supplierCanManage(company)) return;
  const point=Object.fromEntries(Array.from(new FormData(form),([key,value])=>[key,value.trim()]));
  if(Object.values(point).some(value=>!value)) return;
  try {
    const settings=readDemoData(demoKey('smartpool-fulfilment-v1'));
    browserDocuments.setItem(demoKey('smartpool-fulfilment-v1'),JSON.stringify({...settings,[company]:point}));
    form.querySelector('button').textContent='Saved';
  } catch {form.querySelector('button').textContent='Could not save';}
}
function activeMembership(){
  const key=buyerAccountKey();
  const membership=key && readDemoData('smartpool-members-demo-v1')[key];
  return !!(membership && membership.expires>Date.now());
}
function membershipPanel(){
  return '<div class="inset stack"><h3>SmartPool membership</h3><p class="small">Demo plan · RM 9 per 30 days. Includes up to RM 5 off delivery per order.</p>'+
    (activeMembership()?'<p class="small"><strong>Demo membership active</strong></p>':button('Activate demo membership','activate-membership','','secondary'))+'</div>';
}
function activateMembership(){
  const key=buyerAccountKey();
  if(!key || activeMembership()) return;
  try {
    const memberships=readDemoData('smartpool-members-demo-v1');
    browserDocuments.setItem('smartpool-members-demo-v1',JSON.stringify({...memberships,[key]:{expires:Date.now()+30*86400000}}));
    render();
  } catch {state.notice='Demo membership could not be saved.';render();}
}
function memberVoucherControl(line){
  return '<div id="member-voucher">'+(line.method!=='pickup' && activeMembership()?
    '<label class="choice"><input type="checkbox" name="memberVoucher" '+(line.useVoucher?'checked':'')+'> Use member delivery voucher</label>':'')+'</div>';
}
function supplier(){
  const tabs = [['orders','Orders'],['payouts','Payouts'],['catalogue','Catalogue'],['promotions','Promotions'],['settings','Fulfilment'],['rankings','Rankings']].map(([id,label])=>
    '<button type="button" class="chip" data-action="supplier-tab" data-value="'+id+'" aria-pressed="'+(state.supplierTab===id)+'">'+label+'</button>').join('');
  return title('Supplier workspace','Review incoming orders and manage catalogue prices.')+
    '<div class="tabs" aria-label="Supplier workspace views">'+tabs+'</div>'+
    ({orders:supplierOrders,payouts:supplierPayouts,catalogue:supplierCatalogue,promotions:supplierPromotions,settings:supplierSettings,rankings:supplierRankings}[state.supplierTab])();
}
function applyOrderStock(order){
  for(const line of order.lines){
    const item=itemById(line.id);
    if(!item) continue;
    item.stock=Math.max(0,item.stock-line.qty);
    if(item.mode!=='direct') item.pledged+=line.qty;
  }
}
function syncOrders(){
  const stored=loadOrders();
  const known=new Set(state.orders.map(order=>order.id));
  stored.filter(order=>!known.has(order.id)).forEach(applyOrderStock);
  state.orders=stored;
}
function submitCheckout(form){
  const submit=form.querySelector('button[type="submit"]');
  const pendingLine=state.cart[state.checkoutIndex];
  if(!pendingLine || submit.disabled) return;
  submit.disabled=true;
  const confirm=()=>{
    if(state.page!=='checkout' || state.cart[state.checkoutIndex]!==pendingLine) return;
    confirmOrder(form);
  };
  if(navigator.locks){
    navigator.locks.request(demoKey('smartpool-demo-order-capacity'),confirm).catch(()=>{
      state.notice='The order could not be confirmed. Try again.';
      render();
    }).finally(()=>{submit.disabled=false;});
  } else {
    try { confirm(); } finally { submit.disabled=false; }
  }
}
function confirmOrder(form){
  const index=state.checkoutIndex;
  const pending=state.cart[index];
  if(!pending) return;
  syncOrders();
  const item=itemById(pending.id);
  if(!quantityAllowed(item,pending.qty,pending.qty)){
    state.notice='Availability changed before checkout. Review the remaining quantity.';
    render();
    return;
  }
  const quantity=main.querySelector('[data-cart-index] input[name="qty"]');
  if(!quantity?.checkValidity() || Number(quantity.value)!==pending.qty){quantity?.reportValidity();return;}
  const blank=Array.from(form.elements).find(field=>field.willValidate && field.required && !field.value.trim());
  if(blank){
    blank.setCustomValidity('Complete this field before confirming.');
    blank.reportValidity();
    return;
  }
  const now = new Date();
  const {line,totals}=checkoutPricing(index,now);
  const lines=[{...line,street:line.method==='pickup'?'':(line.street ?? '').trim(),locality:line.locality.trim()}];
  const id='SP-'+now.getTime().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
  const receipt = {id,buyer:state.buyer.trim(),buyerAccount:buyerAccountKey(),guestKey:guestOrderKey(true),orderedAt:now.toISOString(),fulfilment:'held',settlement:settlementFor(lines[0]),totals,lines};
  const orders = [receipt,...state.orders];
  try { browserDocuments.setItem(orderStorageKey,JSON.stringify(orders)); }
  catch {
    state.notice='The order could not be saved. Your cart is still available.';
    render();
    return;
  }
  applyOrderStock(receipt);
  state.orders=orders;
  state.receipt=receipt;
  state.cart.splice(index,1);
  saveCart();
  state.checkoutIndex=null;
  state.match=null;
  go('receipt');
}
const accountStorageKey = demoKey('smartpool-demo-accounts-v1');
const sessionStorageKey = demoKey('smartpool-demo-session-v1');
function readAccounts(){
  const records = JSON.parse(browserDocuments.getItem(accountStorageKey) ?? '[]');
  return Array.isArray(records)?records:[];
}
function restoreAccount(){
  try {
    const username=browserSession.getItem(sessionStorageKey);
    state.account=readAccounts().find(account=>account.username===username)?.profile ?? null;
    if(state.account) useAccountProfile(state.account);
  } catch { /* Browsing remains available without browser storage. */ }
}
function useAccountProfile(profile){
  if(!state.buyer.trim()) state.buyer=profile.company || profile.fullName;
  if(!state.areaChosen && state.cart.length===0){
    Object.assign(state.request,{area:profile.area,locality:profile.locality,postcode:profile.postcode});
    state.match=null;
  }
  for(const line of state.cart) fillSavedAddress(line);
}
function fillSavedAddress(line){
  const profile=state.account;
  if(!profile || line.method==='pickup' || line.area!==profile.area) return;
  if(line.locality && line.locality.trim().toLowerCase()!==profile.locality.toLowerCase()) return;
  if(line.postcode && line.postcode!==profile.postcode) return;
  for(const key of ['street','locality','postcode']){
    if(!line[key]) line[key]=profile[key];
  }
}
function logOutAccount(){
  const profile=state.account;
  try { browserSession.removeItem(sessionStorageKey); } catch { /* No persisted session to clear. */ }
  if(profile){
    if(state.buyer===(profile.company || profile.fullName)) state.buyer='';
    if(!state.areaChosen) Object.assign(state.request,{area:'Kuala Lumpur',locality:'',postcode:''});
    for(const line of state.cart){
      if(line.area===profile.area && line.street===profile.street){
        line.street='';
        if(line.locality===profile.locality) line.locality='';
        if(line.postcode===profile.postcode) line.postcode='';
      }
    }
    state.match=null;
  }
  state.account=null;
  restoreCart();
  state.accountMode='login';
  state.accountNotice='';
  state.recoveryCode='';
  state.receipt=null;
  state.historyId='';state.historyQuery='';state.historyMode='';state.sampleHistory=false;
  render();
}
const bytesToHex = bytes => Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('');
async function passwordDigest(password,salt){
  const encode = new TextEncoder();
  const key = await crypto.subtle.importKey('raw',encode.encode(password),'PBKDF2',false,['deriveBits']);
  const digest = await crypto.subtle.deriveBits({name:'PBKDF2',salt:encode.encode(salt),iterations:150000,hash:'SHA-256'},key,256);
  return bytesToHex(new Uint8Array(digest));
}
async function newRecovery(salt){
  const code=bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
  const digest=await passwordDigest(code,salt);
  return {code:code.match(/.{8}/g).join('-'),digest};
}
async function generateRecoveryCode(control){
  control.disabled=true;
  try {
    const username=browserSession.getItem(sessionStorageKey);
    const existing=readAccounts().find(record=>record.username===username);
    if(!existing) return;
    const recovery=await newRecovery(existing.salt);
    if(browserSession.getItem(sessionStorageKey)!==username) return;
    const records=readAccounts();
    browserDocuments.setItem(accountStorageKey,JSON.stringify(records.map(record=>
      record.username===username?{...record,recoveryDigest:recovery.digest}:record)));
    state.recoveryCode=recovery.code;
    state.accountNotice='';
    if(state.page==='account') render();
  } catch {
    state.accountNotice='Could not create a recovery code. Try again.';
    if(state.page==='account') render();
  } finally { control.disabled=false; }
}
function recoveryForm(){
  return title('Reset your password','Use the recovery code saved when you created your demo account.')+
    '<section class="panel account-panel account-login"><form id="recovery-form" class="stack">'+
    '<label>Username<input name="username" autocomplete="username" maxlength="32" required></label>'+
    '<label>Recovery code<input name="recoveryCode" autocomplete="off" spellcheck="false" maxlength="40" required></label>'+
    '<label>New password<input name="newPassword" type="password" autocomplete="new-password" minlength="8" maxlength="128" required></label>'+
    '<p id="account-message" class="status" role="status"></p><button type="submit" class="btn">Reset password</button>'+
    '<button type="button" class="account-text-button" data-action="account-mode" data-value="login">Back to log in</button></form></section>';
}
async function resetDemoPassword(form){
  const submit=form.querySelector('button[type="submit"]');
  if(submit.disabled) return;
  const message=form.querySelector('#account-message');
  const {username,recoveryCode,newPassword}=Object.fromEntries(new FormData(form));
  const user=username.trim().toLowerCase();
  const code=recoveryCode.replace(/[\s-]/g,'').toLowerCase();
  submit.disabled=true;
  try {
    const record=readAccounts().find(account=>account.username===user);
    if(!record?.recoveryDigest || (await passwordDigest(code,record.salt))!==record.recoveryDigest){
      message.textContent='Check your username and recovery code.';
      return;
    }
    const digest=await passwordDigest(newPassword,record.salt);
    const records=readAccounts();
    const latest=records.find(account=>account.username===user);
    if(latest?.recoveryDigest!==record.recoveryDigest){
      message.textContent='This recovery code is no longer valid.';
      return;
    }
    browserDocuments.setItem(accountStorageKey,JSON.stringify(records.map(account=>
      account.username===user?{...account,digest,recoveryDigest:null}:account)));
    state.accountMode='login';
    state.accountNotice='Password reset. Log in with your new password.';
    if(state.page==='account') render();
  } catch {
    message.textContent='Could not reset the password. Try again.';
  } finally { submit.disabled=false; }
}
const accountRoles = {buyer:'Buyer',supplier:'Supplier'};
function account(){

  if(state.account){
    const profile=state.account;
    const supplierProfile=profile.role==='supplier';
    return title('Your account',supplierProfile?'Manage your sign-in and company details.':'Manage your sign-in and saved checkout details.')+
      '<section class="panel stack account-panel"><div><h2>'+esc(profile.fullName)+'</h2><p class="small muted">'+(supplierProfile?'Supplier':'Buyer')+' · '+esc(profile.email)+'</p></div>'+
      (profile.phone?'<p><strong>Phone number</strong><br>'+esc(profile.phone)+'</p>':'')+
      (profile.company?'<p><strong>Company</strong><br>'+esc(profile.company)+'</p>':'')+
      (supplierProfile?'<div><strong>'+esc(profile.businessCategory)+'</strong><p>'+esc(profile.products)+'</p>'+(profile.businessPhone?'<p class="small muted">'+esc(profile.businessPhone)+'</p>':'')+'</div>':'')+
      '<p><strong>'+(supplierProfile?'Business address':'Saved delivery address')+'</strong><br>'+esc(shippingAddress({...profile,method:'courier'}))+'</p>'+
      (supplierProfile?'':membershipPanel())+'<div class="inset stack"><h3>Password recovery</h3>'+(state.recoveryCode?'<p class="small">Save this one-time recovery code.</p><code class="recovery-code">'+esc(state.recoveryCode)+'</code>':'<p class="small muted">Create a recovery code to reset your password if you forget it.</p>')+
      (state.accountNotice?'<p class="small" role="status">'+esc(state.accountNotice)+'</p>':'')+button('Generate recovery code','generate-recovery','','secondary')+'</div>'+
      '<div class="actions">'+button(supplierProfile?'Open supplier workspace':'Continue shopping','nav',supplierProfile?'supplier':'home')+(supplierProfile?'':button('Order history','nav','history','secondary'))+button('Log out','log-out','','secondary')+'</div></section>';
  }
  if(state.accountMode==='recovery') return recoveryForm();
  const isSignup=state.accountMode==='signup';
  const tabs = [['login','Log in'],['signup','Sign up']].map(([mode,label])=>
    '<button type="button" class="chip" data-action="account-mode" data-value="'+mode+'" aria-pressed="'+(state.accountMode===mode)+'">'+label+'</button>').join('');
  const login = '<label>Username<input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="32" '+(isSignup?'pattern="[A-Za-z0-9_.]{3,32}" title="Use 3–32 letters, numbers, dots or underscores"':'')+' required></label>'+
    '<label>Password<input name="password" type="password" autocomplete="'+(isSignup?'new-password':'current-password')+'" '+(isSignup?'minlength="8" ':'')+'maxlength="128" required></label>';
  const supplierSignup = state.signupRole==='supplier';
  const roles = '<fieldset class="role-options"><legend>Account type</legend>'+Object.entries(accountRoles).map(([id,label])=>
    '<label class="role-choice"><input type="radio" name="role" value="'+id+'" '+(state.signupRole===id?'checked':'')+'><span><strong>'+label+'</strong><small>'+(id==='buyer'?'Shop and join group buys':'Supply products and manage orders')+'</small></span></label>').join('')+'</fieldset>';
  const profile = '<section class="stack"><h3>Personal details</h3><div class="fields"><label>Full name<input name="fullName" autocomplete="name" maxlength="100" required></label><label>Email<input name="email" type="email" autocomplete="email" maxlength="254" required></label><label class="wide">Phone number<input name="phone" type="tel" autocomplete="tel" maxlength="30" placeholder="e.g. +60 12 345 6789" required></label><label class="wide"><span id="company-label">'+(supplierSignup?'Company name':'Company name (optional)')+'</span><input name="company" autocomplete="organization" maxlength="100" '+(supplierSignup?'required':'')+'></label></div></section>'+
    '<fieldset id="supplier-signup-fields" class="signup-supplier-fields" '+(supplierSignup?'':'hidden disabled')+'><legend>Business details</legend><div class="fields"><label>Supplier type<select name="businessCategory" required>'+options([['','Choose a supplier type'],...Object.keys(categories),'Other'],'')+'</select></label><label>Business phone (optional)<input name="businessPhone" type="tel" autocomplete="tel" maxlength="30"></label><label class="wide">Main products or services<textarea name="products" required maxlength="500" placeholder="e.g. Wholesale paper cups and food containers"></textarea></label></div></fieldset>'+
    '<section class="stack"><h3 id="signup-address-heading">'+(supplierSignup?'Business address':'Delivery address')+'</h3><div class="fields"><label class="wide">Street address<input name="street" autocomplete="street-address" maxlength="160" required></label><label><span id="signup-area-label">'+(supplierSignup?'State or federal territory':'Delivery area')+'</span><select name="area" autocomplete="address-level1">'+areaOptions(state.request.area)+'</select></label><label>City, town or district<input name="locality" autocomplete="address-level2" maxlength="100" required></label><label>Postcode<input name="postcode" autocomplete="postal-code" inputmode="numeric" maxlength="5" pattern="[0-9]{5}" title="Enter a 5-digit Malaysian postcode" required></label></div></section>';
  return title('Your SmartPool account','Log in or create an account to save your delivery details.')+
    '<section class="panel account-panel'+(isSignup?'':' account-login')+'"><div class="tabs" aria-label="Account access">'+tabs+'</div><form class="stack" id="account-form" data-mode="'+state.accountMode+'">'+
    (isSignup?roles:'')+'<div class="fields">'+login+'</div>'+(isSignup?profile:'')+
    '<p class="small muted">Demo account. Use sample details and a password you do not use elsewhere.</p><p id="account-message" class="status" role="status">'+esc(state.accountNotice)+'</p>'+
    '<button type="submit" class="btn">'+(isSignup?'Create account':'Log in')+'</button>'+
    (isSignup?'':'<button type="button" class="account-text-button" data-action="account-mode" data-value="recovery">Forgot password?</button>')+'</form></section>';
}
async function submitAccount(form){
  const submit=form.querySelector('button[type="submit"]');
  if(submit.disabled) return;
  const message=form.querySelector('#account-message');
  const signup=form.dataset.mode==='signup';
  const fields=Object.fromEntries(new FormData(form));
  const username=fields.username.trim().toLowerCase();
  const password=fields.password;
  const role=fields.role==='supplier'?'supplier':'buyer';
  const requiredDetails=['fullName','street','locality',...(role==='supplier'?['company','businessCategory','products']:[])];
  if(!username || !password.trim() || (signup && requiredDetails.some(key=>!fields[key]?.trim()))){
    message.textContent='Complete the required fields.';
    return;
  }
  if(signup && !/^\+?[\d ()-]+$/.test(fields.phone.trim())){
    message.textContent='Enter a valid phone number.';
    form.elements.phone.focus();
    return;
  }
  if(signup){
    const digits=fields.phone.replace(/\D/g,'').length;
    if(digits<7 || digits>15){
      message.textContent='Enter a phone number with 7 to 15 digits.';
      form.elements.phone.focus();
      return;
    }
  }
  message.textContent='';
  submit.disabled=true;
  try {
    const records=readAccounts();
    let record=records.find(account=>account.username===username);
    if(signup){
      if(record){message.textContent='That username is already taken.';return;}
      const salt=bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
      const digest=await passwordDigest(password,salt);
      const keys=['fullName','email','phone','company','street','area','locality','postcode'];
      if(role==='supplier') keys.push('businessCategory','businessPhone','products');
      const profile={role,...Object.fromEntries(keys.map(key=>[key,fields[key].trim()]))};
      const recovery=await newRecovery(salt);
      record={username,salt,digest,profile,recoveryDigest:recovery.digest};
      const latest=readAccounts();
      if(latest.some(account=>account.username===username)){message.textContent='That username is already taken.';return;}
      browserDocuments.setItem(accountStorageKey,JSON.stringify([...latest,record]));
      state.recoveryCode=recovery.code;
    } else if(!record || (await passwordDigest(password,record.salt))!==record.digest){
      message.textContent='Check your username and password.';
      return;
    }
    browserSession.setItem(sessionStorageKey,username);
    state.account=record.profile;
    restoreCart();
    state.historyId='';state.historyQuery='';state.historyMode='';state.sampleHistory=false;
    state.accountNotice='';
    useAccountProfile(record.profile);
    saveCart();
    if(state.page==='account'){
      if(!signup && record.profile.role==='supplier') go('supplier');
      else render();
    }
  } catch {
    message.textContent='Account access requires browser storage and a secure local preview.';
  } finally { submit.disabled=false; }
}
const chatStorageKey=demoKey('smartpool-demo-chats-v1');
function threadOwner(){
  if(state.account){
    try {return 'account:'+browserSession.getItem(sessionStorageKey);} catch {return 'session';}
  }
  return 'guest:'+(guestOrderKey(true) ?? 'session');
}
function readThread(key){
  const saved=readDemoData(chatStorageKey);
  return ephemeralChats[key] ?? saved[key] ?? [];
}
function formatChatTime(stamp){
  return malaysiaTimestamp.format(new Date(stamp));
}
function chatReply(item,message){
  if(item){
    if(/pickup|pick up|self.collect|自提|取货/i.test(message)){
      if(!item.methods.includes('pickup')) return 'This offer lists delivery options only. Open the offer to see available transport.';
      const point=supplierFulfilment(item.supplier);
      return 'The demo pickup point is '+point.address+' ('+point.hours+'). '+point.instructions;
    }
    if(/stock|units|available|数量|库存/i.test(message)){
      const qty=available(item);
      return qty?'This offer currently has up to '+qty.toLocaleString()+' units available in the demo. Check the offer for a current quote.':
        'This offer currently has no units available. Open Group Buys to look for another offer.';
    }
    if(/deliver|shipping|when|运费|配送|到货/i.test(message)) return 'Choose a delivery area and quantity on the product page to see estimated fees and dates for this offer.';
    return 'This is a demo conversation for '+item.name+'. You can ask about stock, delivery or pickup to preview a reply.';
  }
  if(/refund|issue|missing|damag|退款|破损|投诉/i.test(message))
    return 'Open Cart → Order history and select your order. If it is shipped or ready for pickup, use Report an issue to pause demo settlement.';
  if(/status|track|order|订单|进度/i.test(message))
    return 'Open Cart → Order history and select an order to view its delivery and settlement status.';
  if(/delivery|shipping|运费|配送/i.test(message))
    return 'The offer and checkout show estimated delivery costs based on the supplier’s dispatch area, your delivery area and shipment weight.';
  return 'Welcome to SmartPool demo support. Ask about order status, delivery fees or reporting an issue.';
}
function chatMessages(messages,item){
  const greeting=item?'Hi! This is the demo seller chat for '+item.name+'.':'Hi! This is SmartPool demo support. How can we help?';
  return '<div class="chat-bubble chat-reply"><p>'+esc(greeting)+'</p></div>'+messages.map(entry=>
    '<div class="chat-bubble '+(entry.sender==='buyer'?'chat-own':'chat-reply')+'"><p>'+esc(entry.text)+'</p><small>'+esc(formatChatTime(entry.at))+' MYT</small></div>'
  ).join('');
}
function openChat(kind,id=''){
  const item=kind==='seller'?itemById(id):null;
  if(kind==='seller' && !item) return;
  const key=threadOwner()+'|'+(item?'seller:'+item.id:'platform');
  openConversation={key,item};
  const title=item?'Chat with '+item.supplier:'SmartPool support';
  const topics=item?['What stock is available?','How does pickup work?','How much is delivery?']:['Where is my order?','How do I report an issue?','How are delivery fees calculated?'];
  chatDialog.dataset.layout=isMobile()?'mobile':'desktop';
  chatDialog.innerHTML='<div class="chat-layout"><header class="drawer-head"><div><h2 id="chat-title">'+esc(title)+'</h2><p class="small muted">'+esc(item?item.name:'Platform customer service')+'</p></div><button type="button" class="drawer-close" data-action="close-chat" aria-label="Close chat">×</button></header>'+
    '<p class="chat-demo small">Demo replies · Messages stay in this browser.</p><div class="chat-log" role="log" aria-label="Conversation" aria-live="polite">'+chatMessages(readThread(key),item)+'</div>'+
    '<div class="chat-topics" aria-label="Suggested questions">'+topics.map(text=>'<button type="button" class="chip" data-action="chat-topic" data-value="'+esc(text)+'">'+esc(text)+'</button>').join('')+'</div>'+
    '<form id="chat-form" class="chat-compose"><input name="message" aria-label="Message" maxlength="400" placeholder="Type a message" required><button class="btn">Send</button></form></div>';
  chatDialog.showModal();
  const log=chatDialog.querySelector('.chat-log');
  log.scrollTop=log.scrollHeight;
}
function sendChat(form){
  if(!openConversation || !chatDialog.open) return;
  const text=form.elements.message.value.trim();
  if(!text){form.elements.message.focus();return;}
  const {item,key}=openConversation;
  const at=new Date().toISOString();
  const messages=[...readThread(key),{sender:'buyer',text,at},{sender:'demo',text:chatReply(item,text),at}].slice(-60);
  try {
    browserDocuments.setItem(chatStorageKey,JSON.stringify({...readDemoData(chatStorageKey),[key]:messages}));
    delete ephemeralChats[key];
  } catch {ephemeralChats[key]=messages;}
  const log=chatDialog.querySelector('.chat-log');
  log.innerHTML=chatMessages(messages,item);
  log.scrollTop=log.scrollHeight;
  form.reset();
  form.elements.message.focus();
}
chatDialog.addEventListener('close',()=>{openConversation=null;});
function alignProductDetail(){
  const split=main.querySelector('.buy-detail');
  if(!split) return;
  const card=split.querySelector('.offer-card.selected');
  const offset=card?card.getBoundingClientRect().top-split.getBoundingClientRect().top:0;
  split.style.setProperty('--offer-row-offset',Math.max(0,offset)+'px');
}
const productLayoutObserver=new ResizeObserver(alignProductDetail);
function keepSelectedOfferVisible(previousTop){
  if(previousTop===undefined) return;
  const selected=main.querySelector('.buy-detail .offer-card.selected');
  if(!selected) return;
  const top=Math.max(16,Math.min(previousTop,window.innerHeight-280));
  const delta=selected.getBoundingClientRect().top-top;
  if(Math.abs(delta)>1) window.scrollBy(0,delta);
}
function render(){
  drawer.dataset.layout=isMobile()?'mobile':'desktop';
  chatDialog.dataset.layout=drawer.dataset.layout;
  app.dataset.view=state.view;
  app.dataset.page=state.page;
  app.dataset.layout=isMobile()?'mobile':'desktop';
  for(const toggle of document.querySelectorAll('.toggle button[data-view]')) toggle.setAttribute('aria-pressed',String(toggle.dataset.view===state.view));
  navigation();
  const authPage=state.page==='account' && !state.account;
  app.dataset.auth=String(authPage);
  const accountEntry=document.querySelector('#account-entry');
  accountEntry.textContent=authPage?'Back to home':state.account?'Account':'Log in / Sign up';
  accountEntry.dataset.value=authPage?'home':'account';
  const pages = {home,buys,match,cart,checkout,receipt:receiptPage,supplier,account,history};
  main.innerHTML = pages[state.page]()+'<p class="status" id="notice" role="status">'+esc(state.notice)+'</p>';
  productLayoutObserver.disconnect();
  const catalogue=main.querySelector('.buy-detail #catalog');
  if(catalogue){
    alignProductDetail();
    productLayoutObserver.observe(catalogue);
  }
}
function go(page){
  state.page=page;
  state.notice='';
  if(page==='supplier' || page==='history') syncOrders();
  if(page!=='checkout'){state.checkoutIndex=null;state.editingAddress=null;}
  if(page==='buys'){state.product=null;state.productOrigin='';}
  render();
  window.scrollTo(0,0);
}
function addLines(lines){
  if(lines.some(line=>{
    const item=itemById(line.id);
    return !item || !availableMethods(item,line.area).includes(line.method) || !quantityAllowed(item,line.qty);
  })) return false;
  lines.forEach(fillSavedAddress);
  state.cart.push(...lines);
  saveCart();
  state.receipt=null;
  state.match=null;
  go('cart');
  state.notice=lines.length>1?'Both groups added to cart. Open each to check out.':'Added to cart.';
  document.querySelector('#notice').textContent=state.notice;
  return true;
}
const addLine = line => addLines([line]);
function validateMatch(){
  const form = document.querySelector('#match-form');
  const invalid = Array.from(form.elements).find(field=>field.willValidate && !field.validity.valid);
  if(!invalid) return true;
  invalid.reportValidity();
  document.querySelector('#form-status').textContent='Check the '+invalid.labels[0].textContent.toLowerCase()+' field.';
  invalid.focus();
  return false;
}
document.addEventListener('click',event=>{
  const control = event.target.closest('button');
  if(!control) return;
  if(control.dataset.view){
    state.view=control.dataset.view;
    render();
    return;
  }
  const {action,value}=control.dataset;
  if(!action) return;
  switch(action){
    case 'nav': go(value); break;
    case 'seller-chat': openChat('seller',value);break;
    case 'platform-chat': openChat('platform');break;
    case 'close-chat': chatDialog.close();break;
    case 'chat-topic': {
      const form=chatDialog.querySelector('#chat-form');
      form.elements.message.value=value;
      form.elements.message.focus();
      break;
    }
    case 'fresh-demo': {
      const url=new URL(location.href);
      url.searchParams.set('run',Date.now().toString(36));
      location.assign(url);
      break;
    }
    case 'pitch-scenario':
      state.filters={...defaultFilters};state.query='Black nitrile gloves';
      state.page='buys';state.product='gloves';state.productOrigin='';
      state.quantity=10;state.method='pickup';
      setDeliveryArea('Kuala Lumpur');
      render();
      main.querySelector('.product-detail')?.scrollIntoView({block:'start'});
      break;
    case 'browse-offers': {
      const preset=homeShortcuts.find(shortcut=>shortcut.id===value);
      state.filters={...defaultFilters,...preset?.filters};
      state.query='';
      go('buys');
      break;
    }
    case 'account-mode':
      state.accountMode=value;state.accountNotice='';render();window.scrollTo(0,0);break;
    case 'generate-recovery': void generateRecoveryCode(control);break;
    case 'log-out': logOutAccount();break;
    case 'category': {
      state.filters.category=value;
      state.filters.typeFilter='';
      state.product=null;
      render();
      Array.from(main.querySelectorAll('[data-action="category"]')).find(chip=>chip.dataset.value===value)?.focus({preventScroll:true});
      break;
    }
    case 'open-filters': openFilters();break;
    case 'close-filters': drawer.close();break;
    case 'clear-filters': applyFilters({...defaultFilters});break;
    case 'remove-filter': {
      const filters={...state.filters};
      if(value==='price'){filters.minPrice='';filters.maxPrice='';}
      else filters[value]='';
      applyFilters(filters);
      break;
    }
    case 'reset-filter-draft': {
      const form=control.form;
      for(const key of Object.keys(defaultFilters)) form.elements[key].value='';
      form.elements.typeFilter.innerHTML=typeOptions('','');
      updateFilterPreview(form);
      break;
    }
    case 'sample-history': state.sampleHistory=true;state.historyId='';state.historyQuery='';state.historyMode='';render();break;
    case 'close-sample-history': state.sampleHistory=false;state.historyId='';state.historyQuery='';state.historyMode='';render();break;
    case 'history-order': state.historyId=value;render();main.querySelector('#history-detail')?.focus();break;
    case 'close-history-order': {
      const id=state.historyId;
      state.historyId='';
      render();
      Array.from(main.querySelectorAll('[data-action="history-order"]')).find(control=>control.dataset.value===id)?.focus();
      break;
    }
    case 'buy-again': reviewPreviousOffer(value);break;
    case 'product': {
      const previousTop=control.closest('.offer-card')?.getBoundingClientRect().top;
      const item=itemById(value);
      state.productOrigin='';
      state.page='buys';state.product=value;
      state.quantity=item.mode==='instant'?Math.min(minimumQuantity(item),available(item)):Math.min(100,available(item));
      const {filterTransport,deliveryService}=state.filters;
      const methodsForArea=availableMethods(item,state.request.area);
      state.method=methodsForArea.find(method=>(!filterTransport || methodProviders[method]===filterTransport) && (!deliveryService || methodServices[method]===deliveryService)) ?? methodsForArea[0] ?? '';
      state.notice='';
      render();
      if(isMobile()) window.scrollTo(0,0);
      else keepSelectedOfferVisible(previousTop);
      break;
    }
    case 'clear-product': {
      const productId=state.product;
      state.product=null;
      if(state.productOrigin==='history'){
        state.productOrigin='';
        go('history');
        break;
      }
      render();
      const opener=Array.from(main.querySelectorAll('[data-action="product"]')).find(button=>button.dataset.value===productId);
      (opener ?? main.querySelector('[data-action="open-filters"]'))?.focus();
      break;
    }
    case 'close-match-results':
      state.match=null;
      main.querySelector('#match-results').outerHTML=matchResults();
      main.querySelector('#match-form button[type="submit"]').focus();
      break;
    case 'match-add': {
      const {results,request}=state.match;
      const line=results[Number(value)];
      if(!addLine({...line,other:request.other.trim()})){state.notice='Availability changed. Run the match again.';render();}
      break;
    }
    case 'add-split-offer': {
      syncOrders();
      const item=itemById(state.product);
      const reviewed=splitOffers(item,Number(state.quantity)).find(plan=>plan.lines.length && splitOfferKey(plan)===value);
      if(!reviewed || !addLines(reviewed.lines)){
        state.notice='Availability changed. Review the quantities again.';
        render();
      }
      break;
    }
    case 'use-available-units': {
      const input=main.querySelector('#add-form input[name="qty"]');
      input.value=available(itemById(state.product));
      input.dispatchEvent(new Event('input',{bubbles:true}));
      input.focus();
      break;
    }
    case 'use-checkout-available': {
      const line=state.cart[state.checkoutIndex];
      const input=main.querySelector('[data-cart-index] input[name="qty"]');
      input.value=available(itemById(line.id),line.qty);
      input.dispatchEvent(new Event('input',{bubbles:true}));
      input.focus();
      break;
    }
    case 'edit-checkout-address':
      state.editingAddress=state.cart[state.checkoutIndex];
      redrawCheckoutAddress(state.checkoutIndex,'[data-address-field="street"]');
      break;
    case 'save-checkout-address': {
      const address=main.querySelector('.cart-address');
      const invalid=Array.from(address.querySelectorAll('input')).find(input=>!input.checkValidity() || !input.value.trim());
      if(invalid){
        if(invalid.value && !invalid.value.trim()) invalid.setCustomValidity('Enter an address value.');
        invalid.reportValidity();invalid.focus();break;
      }
      state.editingAddress=null;
      redrawCheckoutAddress(state.checkoutIndex,'.address-change');
      break;
    }
    case 'select-checkout': {
      const index=Number(value);
      if(state.cart[index]){
        state.checkoutIndex=index;
        go('checkout');
      }
      break;
    }
    case 'remove': state.cart.splice(Number(value),1);saveCart();state.match=null;render();break;
    case 'order-dispatch': case 'order-received': case 'order-issue': updateOrder(value,action);break;
    case 'activate-membership': activateMembership();break;
    case 'supplier-tab': state.supplierTab=value;render();break;
  }
});
function refreshCheckoutQuantity(field){
  const index=Number(field.form.dataset.cartIndex);
  const line=state.cart[index];
  const item=itemById(line.id);
  const pending=Number(field.value);
  const valid=quantityAllowed(item,pending,line.qty);
  const warning=document.querySelector('#checkout-quantity-warning');
  warning.innerHTML=valid?'':capacityHint(item,pending,line.qty,'use-checkout-available');
  document.querySelector('#checkout-form button[type="submit"]').disabled=!valid;
  if(valid){
    line.qty=pending;
    field.max=available(item,line.qty);
    state.match=null;
    const row=field.closest('.cart-row');
    row.querySelector('[name="deliveryMethod"]').innerHTML=deliveryOptions(item,line,line.method,line.qty);
    refreshCartPricing(index,row);
  }
}
function refreshCartPricing(index,row){
  const {line,totals}=checkoutPricing(index);
  const destination=row.querySelector('.checkout-destination');
  if(destination) destination.textContent=deliveryLabel(line);
  row.querySelector('.cart-line-pricing').innerHTML=deliverySummary(line)+costBreakdown(line,'');
  document.querySelector('#cart-order-pricing').innerHTML=costBreakdown(totals,'Order total');
}
document.addEventListener('input',event=>{
  const field=event.target;
  if(field.form?.id==='catalog-filter-form'){
    if(field.name==='category'){
      const currentType=field.form.elements.typeFilter.value;
      const visibleTypes=field.value?categories[field.value]:activeTypes;
      field.form.elements.typeFilter.innerHTML=typeOptions(field.value,visibleTypes.includes(currentType)?currentType:'');
    }
    updateFilterPreview(field.form);
  }
  if(field.name==='role' && field.form?.id==='account-form'){
    state.signupRole=field.value;
    const supplierSignup=field.value==='supplier';
    const form=field.form;
    const companyFields=form.querySelector('#supplier-signup-fields');
    companyFields.disabled=companyFields.hidden=!supplierSignup;
    form.elements.company.required=supplierSignup;
    form.querySelector('#company-label').textContent=supplierSignup?'Company name':'Company name (optional)';
    form.querySelector('#signup-address-heading').textContent=supplierSignup?'Business address':'Delivery address';
    form.querySelector('#signup-area-label').textContent=supplierSignup?'State or federal territory':'Delivery area';
  }
  if(field.name==='qty' && field.form?.dataset.cartIndex!==undefined) refreshCheckoutQuantity(field);
  if(field.name==='deliveryMethod' && field.form?.dataset.cartIndex!==undefined){
    const index=Number(field.form.dataset.cartIndex);
    const line=state.cart[index];
    if(availableMethods(itemById(line.id),line.area).includes(field.value)){
      line.method=field.value;
      state.match=null;
      const row=field.closest('.cart-row');
      if(line.method!=='pickup' && state.editingAddress!==line) fillSavedAddress(line);
      redrawCheckoutAddress(index);
      document.querySelector('#member-voucher').outerHTML=memberVoucherControl(line);
      refreshCartPricing(index,row);
    }
  }
  if(field.form?.id==='checkout-form'){
    const key=field.dataset.addressField;
    if(field.name==='memberVoucher'){
      state.cart[state.checkoutIndex].useVoucher=field.checked;
      refreshCartPricing(state.checkoutIndex,main.querySelector('.cart-row'));
    } else if(key){
      const index=Number(field.dataset.addressIndex);
      const line=state.cart[index];
      const row=field.closest('.cart-row');
      const item=itemById(line.id);
      if(key==='area'){
        const address=row.querySelector('.cart-address');
        const usable=availableMethods(item,field.value).filter(method=>method!=='pickup');
        if(!usable.length){
          field.value=line.area;
          address.querySelector('.address-change-status').textContent='This offer has no delivery option for that area.';
          return;
        }
        Object.assign(line,{area:field.value,street:'',locality:'',postcode:''});
        const switched=!usable.includes(line.method);
        if(switched) line.method=usable[0];
        if(state.editingAddress!==line) fillSavedAddress(line);
        redrawCheckoutAddress(index,'[data-address-field="area"]');
        if(switched) row.querySelector('.address-change-status').textContent='Delivery method changed to '+methods[line.method]+'.';
      } else {
        line[key]=field.value;
        field.setCustomValidity(field.value && !field.value.trim()?'Enter an address value.':'');
      }
      if(key==='locality' || key==='area'){
        row.querySelector('[name="deliveryMethod"]').innerHTML=deliveryOptions(item,line,line.method,line.qty);
        refreshCartPricing(index,row);
      }
    } else if(field.name==='buyer'){
      state.buyer=field.value;
      field.setCustomValidity(field.value.trim()?'':'Enter a buyer or company name.');
    }
  }
  if(field.form?.id==='checkout-form' || field.form?.dataset.cartIndex!==undefined) saveCart();
  if(field.id==='history-search' || field.id==='history-mode'){
    if(field.id==='history-search') state.historyQuery=field.value;
    else state.historyMode=field.value;
    document.querySelector('#history-list').innerHTML=historyList(historyOrders());
  }
  if(field.id==='search'){
    state.query=field.value;
    const homeTitle=document.querySelector('#home-offers-title');
    if(homeTitle) homeTitle.textContent=homeOfferTitle();
    document.querySelector('#catalog').innerHTML=catalogGrid();
    alignProductDetail();
  }
  if(field.form?.id==='match-form'){
    const hadMatch=Boolean(state.match);
    if(field.name==='area'){
      const form=field.form;
      setDeliveryArea(field.value);
      form.elements.locality.value=state.request.locality;
      form.elements.postcode.value=state.request.postcode;
      for(const radio of form.elements.method){
        radio.parentElement.hidden=Boolean(radio.value) && !areaAllows(field.value,radio.value);
        radio.checked=radio.value===state.request.method;
      }
      form.elements.service.innerHTML=matchServiceOptions(field.value,state.request.service);
      document.querySelector('#match-area-note').hidden=!restrictedAreas.has(field.value);
    } else state.request[field.name]=field.value;
    if(hadMatch){
      state.match=null;
      document.querySelector('#match-results').outerHTML=matchResults();
    }
  }
  if(field.form?.id==='add-form'){
    const item=itemById(state.product);
    if(field.name==='area'){
      const form=field.form;
      setDeliveryArea(field.value);
      const choices=availableMethods(item,field.value);
      if(!choices.includes(state.method)) state.method=choices[0] ?? '';
      form.elements.transport.innerHTML=deliveryOptions(item);
      form.elements.transport.disabled=!state.method;
      form.querySelector('button:not([type="button"])').disabled=!state.method || !quantityAllowed(item,Number(state.quantity));
      document.querySelector('#detail-area-note').hidden=!restrictedAreas.has(field.value);
    }
    if(field.name==='qty'){
      state.quantity=field.value;
      field.form.elements.transport.innerHTML=deliveryOptions(item);
    }
    if(field.name==='transport') state.method=field.value;
    field.form.querySelector('button:not([type="button"])').disabled=!state.method || !quantityAllowed(item,Number(state.quantity));
    document.querySelector('#detail-urgent').hidden=state.method!=='urgent';
    document.querySelector('#detail-quote').innerHTML=quote(item);
  }
});
document.addEventListener('submit',event=>{
  const form=event.target;
  event.preventDefault();
  if(form.id==='chat-form'){sendChat(form);return;}
  if(form.dataset.rateProduct){
    const id=form.dataset.rateProduct;
    const rating=Number(form.elements.rating.value);
    const comment=form.elements.comment.value;
    const index=Number(form.dataset.lineIndex);
    if(state.sampleHistory) saveSampleProductReview(id,index,rating,comment);
    else updateOrder(id,'rate-product',rating,comment,index);
    return;
  }
  if(form.dataset.rateOrder){updateOrder(form.dataset.rateOrder,'rate',Number(form.elements.rating.value));return;}
  if(form.dataset.fulfilmentCompany){saveSupplierSettings(form);return;}
  if(form.id==='promotion-form'){
    activatePromotion(form);
    return;
  }
  if(form.id==='recovery-form'){
    void resetDemoPassword(form);
    return;
  }
  if(form.id==='account-form'){
    void submitAccount(form);
    return;
  }
  if(form.id==='checkout-form'){
    submitCheckout(form);
    return;
  }
  if(form.id==='catalog-filter-form'){
    applyFilters(updateFilterPreview(form));
    return;
  }
  if(form.id==='match-form' && validateMatch()){
    const request={...state.request};
    state.match={request,results:matchRequest(request)};
    render();
    document.querySelector('#match-results').focus();
  }
  if(form.id==='add-form'){
    addLine({id:state.product,qty:Number(state.quantity),method:state.method,...deliveryFields(state.request),other:''});
  }
  if(form.dataset.cartIndex!==undefined) refreshCheckoutQuantity(form.elements.qty);
  if(form.dataset.supplierId){
    const item=itemById(form.dataset.supplierId);
    item.stock=Number(form.elements.stock.value);
    item.price=Math.round(Number(form.elements.price.value)*100);
    state.match=null;
    state.notice=item.name+' updated.';
    render();
  }
});
breakpoint.addEventListener('change',()=>{if(state.view==='auto') render();});
state.promotions=readPromotions();
state.orders=loadOrders();
state.orders.forEach(applyOrderStock);
restoreAccount();
restoreCart();
if(state.account) useAccountProfile(state.account);
render();
