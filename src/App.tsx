import { useEffect, useMemo, useRef, useState } from "react";
import VoiceOrderAssistant from "./VoiceOrderAssistant";
import { ArrowRight, Minus, Plus, Search, ShoppingCart, Trash2, Package, MessageCircle } from "lucide-react";

type Product = { id:string; name:string; price:number; unit:string; image:string; category:string };
const IMG = {
 soap:"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85",
 skin:"https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=900&q=85",
 mix:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=85",
 shampoo:"https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=85",
 makeup:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=85",
 hair:"https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=900&q=85",
 care:"https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=900&q=85",
};
const PRODUCTS: Product[] = [
 {id:"soap-dove",name:"Dove Beauty Cream Bar 106g",price:395,unit:"piece",image:IMG.soap,category:"Soaps & Body Care"},
 {id:"soap-lux",name:"Lux Rose Glow Soap 172g",price:190,unit:"piece",image:IMG.soap,category:"Soaps & Body Care"},
 {id:"soap-lifebuoy",name:"Lifebuoy Soap 98g",price:119,unit:"piece",image:IMG.soap,category:"Soaps & Body Care"},
 {id:"soap-dettol",name:"Dettol Original Soap 160g",price:199,unit:"piece",image:IMG.soap,category:"Soaps & Body Care"},
 {id:"shampoo-sunsilk",name:"Sunsilk Shampoo 380ml",price:760,unit:"bottle",image:IMG.shampoo,category:"Shampoo & Hair Care"},
 {id:"shampoo-pantene",name:"Pantene Shampoo 400ml",price:1795,unit:"bottle",image:IMG.shampoo,category:"Shampoo & Hair Care"},
 {id:"shampoo-hs",name:"Head & Shoulders Shampoo 185ml",price:470,unit:"bottle",image:IMG.shampoo,category:"Shampoo & Hair Care"},
 {id:"shampoo-lifebuoy",name:"Lifebuoy Shampoo 175ml",price:310,unit:"bottle",image:IMG.hair,category:"Shampoo & Hair Care"},
 {id:"facewash-garnier",name:"Garnier Face Wash 100ml",price:651,unit:"tube",image:IMG.mix,category:"Face Care"},
 {id:"facewash-himalaya",name:"Himalaya Face Wash 50ml",price:445,unit:"tube",image:IMG.skin,category:"Face Care"},
 {id:"lotion-nivea",name:"Nivea Body Lotion 250ml",price:1599,unit:"bottle",image:IMG.skin,category:"Lotions & Creams"},
 {id:"lotion-vaseline",name:"Vaseline Body Lotion 100ml",price:410,unit:"bottle",image:IMG.skin,category:"Lotions & Creams"},
 {id:"spray-dove",name:"Dove Body Spray 250ml",price:1590,unit:"piece",image:IMG.mix,category:"Fragrance & Deodorants"},
 {id:"spray-brut",name:"Brut Body Spray 200ml",price:950,unit:"piece",image:IMG.care,category:"Fragrance & Deodorants"},
 {id:"hair-oil",name:"Vatika Almond Hair Oil 100ml",price:390,unit:"bottle",image:IMG.hair,category:"Shampoo & Hair Care"},
 {id:"toothpaste-closeup",name:"Closeup Toothpaste 66g",price:220,unit:"piece",image:IMG.care,category:"Oral Care"},
 {id:"toothpaste-colgate",name:"Colgate Herbal Toothpaste 200g",price:415,unit:"piece",image:IMG.care,category:"Oral Care"},
 {id:"cream-ponds",name:"Pond's Moisturiser Cream 75g",price:499,unit:"jar",image:IMG.skin,category:"Lotions & Creams"},
 {id:"cold-cream-ponds",name:"Pond's Cold Cream 99g",price:850,unit:"jar",image:IMG.makeup,category:"Lotions & Creams"},
 {id:"makeup-bundle",name:"Beauty & Makeup Essentials",price:750,unit:"set",image:IMG.makeup,category:"Makeup"},
];
const CATEGORIES = ["All products",...Array.from(new Set(PRODUCTS.map(p=>p.category)))];
function money(n:number){return "Rs. "+n.toLocaleString("en-PK");}
function imageFallback(label:string){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="520" viewBox="0 0 720 520"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f5eee2"/><stop offset="1" stop-color="#e8ded0"/></linearGradient></defs><rect width="720" height="520" fill="url(#g)"/><rect x="285" y="105" width="150" height="260" rx="28" fill="#1b2b38"/><rect x="325" y="70" width="70" height="48" rx="8" fill="#bd9457"/><rect x="305" y="185" width="110" height="95" rx="8" fill="#f3d49c"/><text x="360" y="225" text-anchor="middle" font-family="Arial" font-size="20" font-weight="bold" fill="#1b2b38">DAR SONS</text><text x="360" y="250" text-anchor="middle" font-family="Arial" font-size="13" fill="#1b2b38">${label}</text><text x="360" y="435" text-anchor="middle" font-family="Arial" font-size="22" font-weight="bold" letter-spacing="5" fill="#8b6a3d">PERSONAL CARE</text></svg>`;
 return "data:image/svg+xml;charset=UTF-8,"+encodeURIComponent(svg);
}
function handleImageError(event:React.SyntheticEvent<HTMLImageElement>,label:string){
 const img=event.currentTarget;
 if(!img.dataset.fallback){img.dataset.fallback="true";img.src=imageFallback(label);}
}
function App(){
 const [page,setPage]=useState<"home"|"products"|"cart">("home");
 const [search,setSearch]=useState("");
 const [category,setCategory]=useState("All products");
 const [cart,setCart]=useState<Record<string,number>>({});
 const [customer,setCustomer]=useState("");
 const [phone,setPhone]=useState("");
 const [address,setAddress]=useState("");
 const [transport,setTransport]=useState("");
 const [notes,setNotes]=useState("");
 const [discount,setDiscount]=useState(0);
 const [paymentMethod,setPaymentMethod]=useState("Cash");
 const welcomeStartedRef=useRef(false);
 const welcomeFinishedRef=useRef(false);
 const speakWelcome=()=>{
  if(!("speechSynthesis" in window)||welcomeStartedRef.current||welcomeFinishedRef.current)return;
  const synth=window.speechSynthesis;
  const utterance=new SpeechSynthesisUtterance("السلام علیکم دوستو! دار سنز اینڈ کمپنی میں آپ کو خوش آمدید کہتے ہیں۔");
  const voices=synth.getVoices();
  const voice=voices.find(v=>v.lang.toLowerCase()==="ur-pk")||voices.find(v=>v.lang.toLowerCase().startsWith("ur"))||voices.find(v=>/urdu/i.test(v.name));
  if(voice){utterance.voice=voice;utterance.lang=voice.lang;}else{utterance.lang="ur-PK";}
  utterance.rate=0.90;utterance.pitch=1.02;utterance.volume=1;
  utterance.onstart=()=>{welcomeStartedRef.current=true;};
  utterance.onend=()=>{welcomeStartedRef.current=false;welcomeFinishedRef.current=true;};
  utterance.onerror=()=>{welcomeStartedRef.current=false;};
  synth.speak(utterance);
 };
 useEffect(()=>{
  if(!("speechSynthesis" in window))return;
  const synth=window.speechSynthesis;
  const retryTimers:number[]=[];
  // Try automatically as soon as the page and Urdu voices are ready.
  const tryWelcome=()=>{if(!welcomeStartedRef.current&&!welcomeFinishedRef.current)speakWelcome();};
  retryTimers.push(window.setTimeout(tryWelcome,500));
  retryTimers.push(window.setTimeout(tryWelcome,1300));
  retryTimers.push(window.setTimeout(tryWelcome,2400));
  const onVoicesChanged=()=>tryWelcome();
  const onFirstInteraction=()=>tryWelcome();
  synth.addEventListener?.("voiceschanged",onVoicesChanged);
  window.addEventListener("pointerdown",onFirstInteraction,true);
  window.addEventListener("touchstart",onFirstInteraction,true);
  window.addEventListener("keydown",onFirstInteraction,true);
  return ()=>{
   retryTimers.forEach(window.clearTimeout);
   synth.removeEventListener?.("voiceschanged",onVoicesChanged);
   window.removeEventListener("pointerdown",onFirstInteraction,true);
   window.removeEventListener("touchstart",onFirstInteraction,true);
   window.removeEventListener("keydown",onFirstInteraction,true);
  };
 },[]);
 const [mobile,setMobile]=useState(false);
 const items=useMemo(()=>PRODUCTS.filter(p=>(p.name.toLowerCase().includes(search.toLowerCase())||p.category.toLowerCase().includes(search.toLowerCase()))&&(category==="All products"||p.category===category)),[search,category]);
 const count=Object.values(cart).reduce((a,b)=>a+b,0);
 const total=PRODUCTS.reduce((sum,p)=>sum+(cart[p.id]||0)*p.price,0);
 const add=(id:string)=>setCart(old=>({...old,[id]:(old[id]||0)+1}));
 const change=(id:string,n:number)=>setCart(old=>{const next={...old};if(n<=0)delete next[id];else next[id]=n;return next;});
 const openCatalogue=()=>{
  // Do not cancel or interrupt the opening welcome if it has not played yet.
  if(!welcomeStartedRef.current&&!welcomeFinishedRef.current)speakWelcome();
  else if("speechSynthesis" in window){
   const synth=window.speechSynthesis;
   const utterance=new SpeechSynthesisUtterance("کیٹلاگ میں خوش آمدید۔ کیا آپ چاہیں گے کہ میں آپ کا آرڈر فارم بھرنے میں مدد کروں؟");
   const voices=synth.getVoices();
   const urduVoice=voices.find(v=>v.lang.toLowerCase()==="ur-pk")||voices.find(v=>v.lang.toLowerCase().startsWith("ur"))||voices.find(v=>/urdu/i.test(v.name));
   if(urduVoice){utterance.voice=urduVoice;utterance.lang=urduVoice.lang;}else{utterance.lang="ur-PK";}
   utterance.rate=0.88;utterance.pitch=1.02;utterance.volume=1;
   synth.speak(utterance);
  }
  setPage("products");
 };
 const downloadInvoice=()=>{
  const selected=PRODUCTS.filter(p=>cart[p.id]);
  if(!selected.length){alert("Please add products to your cart first.");return;}
  if(!customer.trim()||!phone.trim()){alert("Please enter your name and phone number first.");return;}
  const orderId="DS-"+Date.now().toString().slice(-8);
  const date=new Date().toLocaleString("en-PK",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Karachi"});
  const safe=(v:string)=>v.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]||c));
  const subtotal=total; const discountAmount=Math.min(subtotal,Math.max(0,discount)); const grandTotal=subtotal-discountAmount;
  const rows=selected.map((p,i)=>'<tr><td>'+(i+1)+'</td><td>'+safe(p.name)+'<small>'+safe(p.unit)+'</small></td><td>'+cart[p.id]+'</td><td>'+money(p.price)+'</td><td>'+money(p.price*cart[p.id])+'</td></tr>').join("");
  const win=window.open("","_blank","width=900,height=1000");
  if(!win){alert("Please allow pop-ups to create your PDF invoice.");return;}
  win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>DAR SONS Invoice ${orderId}</title><style>*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#172b42;margin:0;padding:34px;background:#fff}.sheet{max-width:850px;margin:auto}.head{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:4px solid #174c78;padding-bottom:22px}.brand{font-size:27px;font-weight:800;letter-spacing:1px}.sub{color:#54718a;font-size:12px;letter-spacing:2px;margin-top:5px}.invoice{background:#e8f2fa;border:1px solid #a9c5da;border-radius:10px;padding:16px 24px;min-width:220px}.invoice h1{margin:0 0 12px;color:#174c78;font-size:26px}.muted{color:#526b80;font-size:13px}.details{display:flex;justify-content:space-between;gap:30px;padding:24px 4px;border-bottom:1px solid #b9cbd8}.details h3{color:#174c78;margin:0 0 10px}.details p{margin:5px 0}.section{margin:24px 0 12px;color:#174c78;font-size:20px}table{width:100%;border-collapse:collapse;margin-top:12px}th{background:#dcebf6;color:#173f62;text-align:left}th,td{border:1px solid #b8cad8;padding:12px 10px;font-size:13px}td small{display:block;color:#718394;margin-top:4px}.totals{width:340px;margin:16px 0 0 auto;background:#edf5fa;padding:15px;border:1px solid #c5d8e5}.totals div{display:flex;justify-content:space-between;padding:5px 0}.grand{font-size:19px;font-weight:800;color:#174c78;border-top:2px solid #9db8cc;margin-top:7px;padding-top:10px!important}.payment{margin-top:24px;padding:14px;background:#f3f7fa}.thanks{margin-top:25px;padding:18px;text-align:center;background:#dcebf6;color:#174c78;font-weight:bold}.sign{display:flex;justify-content:space-between;margin-top:55px}.sign span{width:40%;border-top:1px solid #7891a4;padding-top:8px;font-size:12px}.foot{font-size:10px;color:#718394;margin-top:28px;border-top:1px solid #d3dfe7;padding-top:12px}@media print{body{padding:0}.sheet{max-width:none}@page{size:A4;margin:14mm}}</style></head><body><main class="sheet"><header class="head"><div><div class="brand">DAR SONS &amp; COMPANY</div><div class="sub">WHOLESALE DISTRIBUTION</div><p class="muted">Cosmetics &amp; Personal Care Products</p></div><div class="invoice"><h1>INVOICE</h1><b>Bill No:</b> ${orderId}<p><b>Date:</b> ${date}</p></div></header><section class="details"><div><h3>Customer Details</h3><p><b>Name:</b> ${safe(customer.trim())}</p><p><b>Phone:</b> ${safe(phone.trim())}</p></div><div><h3>Order Information</h3><p><b>Payment:</b> ${safe(paymentMethod)}</p><p><b>Status:</b> Order received / confirmation pending</p></div></section><h2 class="section">Order Items</h2><table><thead><tr><th>Sr.</th><th>Product / Item Description</th><th>Qty</th><th>Unit Price</th><th>Amount</th></tr></thead><tbody>${rows}</tbody></table><div class="totals"><div><span>Subtotal</span><b>${money(subtotal)}</b></div><div><span>Discount</span><b>- ${money(discountAmount)}</b></div><div class="grand"><span>Grand Total</span><b>${money(grandTotal)}</b></div></div><div class="payment"><b>Payment Method:</b> ${safe(paymentMethod)}</div><div class="thanks">Thank you for shopping with DAR SONS &amp; COMPANY<br><small>We appreciate your business.</small></div><div class="sign"><span>Customer Signature</span><span>Authorized Signature / Stamp</span></div><div class="foot">Note: This is an order invoice. Product availability and final wholesale rates are subject to confirmation. All prices in PKR.</div></main><script>window.onload=()=>setTimeout(()=>window.print(),400)</script></body></html>`);
  win.document.close();
 };
 const sendOrder=()=>{
  const selected=PRODUCTS.filter(p=>cart[p.id]);
  if(!selected.length){alert("Please add products to your cart first.");return;}
  if(!customer.trim()||!phone.trim()){alert("Please enter your name and phone number.");return;}
  const orderId="DS-"+Date.now().toString().slice(-8);
  const date=new Date().toLocaleString("en-PK",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Karachi"});
  const lines=selected.map((p,i)=>`${i+1}. ${p.name}\n   ${cart[p.id]} ${p.unit} × ${money(p.price)} = *${money(p.price*cart[p.id])}*`);
  const discountAmount=Math.min(total,Math.max(0,discount));
  const message=[
   "*DAR SONS & COMPANY*",
   "*WHOLESALE ORDER / BILL*",
   "━━━━━━━━━━━━━━━━━━━━",
   `Order No: ${orderId}`,
   `Date: ${date}`,
   "━━━━━━━━━━━━━━━━━━━━",
   "*CUSTOMER DETAILS*",
   `Name: ${customer.trim()}`,
   `Phone: ${phone.trim()}`,
   `Address: ${address.trim()}`,
   `Transport: ${transport.trim()}`,
   "━━━━━━━━━━━━━━━━━━━━",
   "*ORDER ITEMS*",
   ...lines,
   "━━━━━━━━━━━━━━━━━━━━",
   `*TOTAL ITEMS: ${count}*`,
   `Subtotal: ${money(total)}`,
   `Discount: -${money(discountAmount)}`,
   `*GRAND TOTAL: ${money(total-discountAmount)}*`,
   `Payment method: ${paymentMethod}`,
   "━━━━━━━━━━━━━━━━━━━━",
   `Note: ${notes.trim()||"None"}`,
   "",
   "Please confirm product availability and final wholesale rates.",
   "Thank you for shopping with Dar Sons & Company."
  ].join("\n");
  const whatsappUrl="https://wa.me/923201479979?text="+encodeURIComponent(message);
  window.open(whatsappUrl,"_blank","noopener,noreferrer");
  const supabaseUrl=import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey=import.meta.env.VITE_SUPABASE_ANON_KEY;
  if(supabaseUrl&&supabaseKey){
   fetch(supabaseUrl+"/rest/v1/storefront_orders",{
    method:"POST",
    headers:{"Content-Type":"application/json","apikey":supabaseKey,"Authorization":"Bearer "+supabaseKey,"Prefer":"return=minimal"},
    body:JSON.stringify({
     customer_name:customer.trim(),
     phone:phone.trim(),
     notes:notes.trim()||null,
     items:selected.map(p=>({product_id:p.id,name:p.name,quantity:cart[p.id],unit:p.unit,unit_price:p.price,line_total:p.price*cart[p.id]})),
     total:total,
     status:"new"
    })
   }).then(response=>{
    if(!response.ok) response.text().then(detail=>console.error("Order database save failed:",detail));
   }).catch(error=>console.error("Order database save failed:",error));
  }
 };
 return <div className="order-app">
  <div className="order-top"><div className="order-wrap"><span>Wholesale supply made simple</span><span>WhatsApp orders: +92 320 1479979</span></div></div>
  <header className="order-header"><div className="order-wrap order-nav"><button className="order-brand" onClick={()=>setPage("home")}><span className="order-logo">D<span>&</span></span><span><b>DAR SONS & COMPANY</b><small>WHOLESALE DISTRIBUTION</small></span></button><nav className={mobile?"order-links open":"order-links"}><button onClick={()=>{setPage("home");setMobile(false)}}>Home</button><button onClick={()=>{openCatalogue();setMobile(false)}}>Products</button></nav><div className="order-actions"><button className="order-cart" onClick={()=>setPage("cart")}><ShoppingCart size={19}/><span>Cart</span>{count>0&&<i>{count}</i>}</button><button className="order-menu" onClick={()=>setMobile(!mobile)}><span>☰</span></button></div></div></header>
  <VoiceOrderAssistant active={page==="products" || (page==="cart" && count>0)} page={page} name={customer} phone={phone} address={address} transport={transport} setName={setCustomer} setPhone={setPhone} setAddress={setAddress} setTransport={setTransport}/>
  {page==="home"&&<><section className="order-hero"><div className="order-wrap order-hero-inner"><div><span className="order-kicker">YOUR WHOLESALE PARTNER</span><h1>Beauty & personal care.<em> Wholesale made easy.</em></h1><p>Shop everyday cosmetics and personal-care essentials. Add products to your cart and send your order directly to our WhatsApp team.</p><button className="order-primary" onClick={()=>openCatalogue()}>Explore catalogue <ArrowRight size={17}/></button><div className="order-benefits"><span>✓ Easy ordering</span><span>✓ Direct WhatsApp support</span><span>✓ 20 catalogue items</span></div></div><div className="order-hero-art"><img src={IMG.skin} alt="Beauty and personal care collection" onError={e=>handleImageError(e,"BEAUTY CARE")}/><div><b>Everyday care essentials</b><small>Browse · Select · Order</small></div></div></div></section><section className="order-wrap order-section"><div className="order-section-head"><div><span className="order-kicker">SHOP BY CATEGORY</span><h2>Explore our products</h2><p>Cosmetics, skin care, hair care and daily essentials.</p></div><button className="order-link" onClick={()=>openCatalogue()}>View all <ArrowRight size={16}/></button></div><div className="order-category-pills">{CATEGORIES.slice(1).map(c=><button key={c} onClick={()=>{setCategory(c);openCatalogue()}}>{c}</button>)}</div><ProductGrid products={PRODUCTS.slice(0,8)} cart={cart} add={add} change={change}/></section></>}
  {page==="products"&&<section className="order-wrap order-section order-page"><span className="order-kicker">SHOP ONLINE</span><h1 className="order-page-title">Our Products</h1><p className="order-muted">Browse the catalogue and add your required items.</p><label className="order-search"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products or categories..."/></label><div className="order-category-pills">{CATEGORIES.map(c=><button className={category===c?"active":""} key={c} onClick={()=>setCategory(c)}>{c}</button>)}</div><ProductGrid products={items} cart={cart} add={add} change={change}/><p className="order-price-note">Displayed prices are indicative market reference prices, not confirmed wholesale quotations. Final wholesale rates and stock will be confirmed on WhatsApp.</p></section>}
  {page==="cart"&&<section className="order-wrap order-section order-page"><span className="order-kicker">YOUR ORDER</span><h1 className="order-page-title">Shopping Cart</h1>{count===0?<div className="order-empty"><ShoppingCart size={34}/><h3>Your cart is empty</h3><p>Browse products and add items to your order.</p><button className="order-primary" onClick={()=>openCatalogue()}>Browse products</button></div>:<div className="order-cart-layout"><div className="order-cart-items">{PRODUCTS.filter(p=>cart[p.id]).map(p=><div className="order-cart-row" key={p.id}><img className="order-cart-thumb" src={p.image} alt={p.name} onError={e=>handleImageError(e,p.category)}/><div className="order-cart-info"><b>{p.name}</b><small>{money(p.price)} / {p.unit}</small><div className="order-qty"><button onClick={()=>change(p.id,cart[p.id]-1)}><Minus size={14}/></button><b>{cart[p.id]}</b><button onClick={()=>add(p.id)}><Plus size={14}/></button><button className="order-remove" onClick={()=>change(p.id,0)}><Trash2 size={15}/></button></div></div><strong>{money(p.price*cart[p.id])}</strong></div>)}</div><aside className="order-checkout"><h3>Order details</h3><label>Your name<input value={customer} onChange={e=>setCustomer(e.target.value)} placeholder="Enter your name"/></label><label>Phone number<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="03XX XXXXXXX" inputMode="tel"/></label><label>Complete address<input value={address} onChange={e=>setAddress(e.target.value)} placeholder="House, street, city"/></label><label>Transport name<input value={transport} onChange={e=>setTransport(e.target.value)} placeholder="Transport company name"/></label><label>Order note (optional)<textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Any instructions..."/></label><label>Payment method<select value={paymentMethod} onChange={e=>setPaymentMethod(e.target.value)}><option>Cash</option><option>JazzCash</option><option>EasyPaisa</option><option>Bank Transfer</option></select></label><label>Discount (Rs.)<input type="number" min="0" max={total} value={discount} onChange={e=>setDiscount(Math.max(0,Number(e.target.value)||0))}/></label><div className="order-total"><span>Grand total</span><b>{money(Math.max(0,total-Math.min(total,discount)))}</b></div><button className="order-whatsapp" onClick={downloadInvoice}>Download / Print PDF Invoice</button><button className="order-whatsapp" onClick={sendOrder}><MessageCircle size={19}/> Send order on WhatsApp</button><small>Final availability and wholesale amount will be confirmed by our team on WhatsApp.</small></aside></div>}</section>}
  <footer className="order-footer"><div className="order-wrap order-footer-inner"><div className="order-brand"><span className="order-logo">D<span>&</span></span><span><b>DAR SONS & COMPANY</b><small>WHOLESALE DISTRIBUTION</small></span></div><p>Wholesale ordering, made simple.</p><a href="https://wa.me/923201479979" target="_blank" rel="noreferrer">WhatsApp: +92 320 1479979</a><span>© {new Date().getFullYear()} Dar Sons & Company</span></div></footer>
  <button className="order-floating-cart" onClick={()=>setPage("cart")}><ShoppingCart size={19}/>{count>0&&<i>{count}</i>}</button>
 </div>
}
function ProductGrid({products,cart,add,change}:{products:Product[];cart:Record<string,number>;add:(id:string)=>void;change:(id:string,n:number)=>void}){
 if(!products.length)return <div className="order-empty"><Package size={34}/><h3>No matching products</h3><p>Try another product name or category.</p></div>;
 return <div className="order-product-grid">{products.map(p=><article className="order-product-card" key={p.id}><div className="order-product-photo"><img src={p.image} alt={p.name} loading="lazy" onError={e=>handleImageError(e,p.category)}/></div><div className="order-product-body"><small>{p.category}</small><h3>{p.name}</h3><b>{money(p.price)} <small>/ {p.unit}</small></b><div className="order-product-controls">{cart[p.id]?<><button onClick={()=>change(p.id,cart[p.id]-1)}><Minus size={14}/></button><strong>{cart[p.id]}</strong><button onClick={()=>add(p.id)}><Plus size={14}/></button></>:<button className="order-add" onClick={()=>add(p.id)}><Plus size={15}/> Add to cart</button>}</div></div></article>)}</div>;
}
export default App;
