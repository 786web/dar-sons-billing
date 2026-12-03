import { useMemo, useState } from "react";
import { ArrowRight, Minus, Plus, Search, ShoppingCart, Trash2, Package, MessageCircle, Sparkles } from "lucide-react";

type Product = { id:string; name:string; price:number; unit:string; image:string; category:string };
const IMG = {
 soap:"https://assets-global.website-files.com/6556a292d56eb873329f5c20/6556a292d56eb873329f5cae_Santax-Personal-care-4.jpg",
 skin:"https://mir-s3-cdn-cf.behance.net/project_modules/2800/4d3de3154796747.634875fe3df2b.png",
 mix:"https://imtiaz-i.s3.ap-southeast-1.amazonaws.com/55126/menu_image/1669184009.jpg",
 shampoo:"https://cdn.sybazzar.com/public/840-840/files/178A21197225E49-com.jpg",
 makeup:"https://cdn.giftstoindia24x7.com/ASP_Img/IMG2000/GTI445009.jpg",
 hair:"https://lahorebasket.com/cdn/shop/collections/hair_care_01be127c-2f5c-403a-857a-315e1a75c7c2.png?v=1745909522",
 care:"https://alfatah.pk/cdn/shop/collections/Skin_Hair_Care_ddbf0090-6ef2-4383-8697-6a93a30ae00d.jpg?v=1768478967",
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
function App(){
 const [page,setPage]=useState<"home"|"products"|"cart">("home");
 const [search,setSearch]=useState("");
 const [category,setCategory]=useState("All products");
 const [cart,setCart]=useState<Record<string,number>>({});
 const [customer,setCustomer]=useState("");
 const [phone,setPhone]=useState("");
 const [notes,setNotes]=useState("");
 const [mobile,setMobile]=useState(false);
 const items=useMemo(()=>PRODUCTS.filter(p=>(p.name.toLowerCase().includes(search.toLowerCase())||p.category.toLowerCase().includes(search.toLowerCase()))&&(category==="All products"||p.category===category)),[search,category]);
 const count=Object.values(cart).reduce((a,b)=>a+b,0);
 const total=PRODUCTS.reduce((sum,p)=>sum+(cart[p.id]||0)*p.price,0);
 const add=(id:string)=>setCart(old=>({...old,[id]:(old[id]||0)+1}));
 const change=(id:string,n:number)=>setCart(old=>{const next={...old};if(n<=0)delete next[id];else next[id]=n;return next;});
 const sendOrder=()=>{
  const lines=PRODUCTS.filter(p=>cart[p.id]).map(p=>`• ${p.name} — ${cart[p.id]} ${p.unit} × ${money(p.price)} = ${money(p.price*cart[p.id])}`);
  if(!lines.length){alert("Please add products to your cart first.");return;}
  if(!customer.trim()||!phone.trim()){alert("Please enter your name and phone number.");return;}
  const message=`*NEW ORDER — DAR SONS & COMPANY*\n\nCustomer: ${customer}\nPhone: ${phone}\n\n*Order Details*\n${lines.join("\n")}\n\n*Estimated Total: ${money(total)}*\n\nNote: ${notes||"None"}\n\nPlease confirm stock and final wholesale rate. Thank you.`;
  window.open("https://wa.me/923201479979?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
 };
 return <div className="order-app">
  <div className="order-top"><div className="order-wrap"><span>Wholesale supply made simple</span><span>WhatsApp orders: +92 320 1479979</span></div></div>
  <header className="order-header"><div className="order-wrap order-nav"><button className="order-brand" onClick={()=>setPage("home")}><span className="order-logo">D<span>&</span></span><span><b>DAR SONS & COMPANY</b><small>WHOLESALE DISTRIBUTION</small></span></button><nav className={mobile?"order-links open":"order-links"}><button onClick={()=>{setPage("home");setMobile(false)}}>Home</button><button onClick={()=>{setPage("products");setMobile(false)}}>Products</button></nav><div className="order-actions"><button className="order-cart" onClick={()=>setPage("cart")}><ShoppingCart size={19}/><span>Cart</span>{count>0&&<i>{count}</i>}</button><button className="order-menu" onClick={()=>setMobile(!mobile)}><span>☰</span></button></div></div></header>
  {page==="home"&&<><section className="order-hero"><div className="order-wrap order-hero-inner"><div><span className="order-kicker">YOUR WHOLESALE PARTNER</span><h1>Beauty & personal care.<em> Wholesale made easy.</em></h1><p>Shop everyday cosmetics and personal-care essentials. Add products to your cart and send your order directly to our WhatsApp team.</p><button className="order-primary" onClick={()=>setPage("products")}>Explore catalogue <ArrowRight size={17}/></button><div className="order-benefits"><span>✓ Easy ordering</span><span>✓ Direct WhatsApp support</span><span>✓ 20 catalogue items</span></div></div><div className="order-hero-art"><img src={IMG.skin} alt="Beauty and personal care collection"/><div><b>Everyday care essentials</b><small>Browse · Select · Order</small></div></div></div></section><section className="order-wrap order-section"><div className="order-section-head"><div><span className="order-kicker">SHOP BY CATEGORY</span><h2>Explore our products</h2><p>Cosmetics, skin care, hair care and daily essentials.</p></div><button className="order-link" onClick={()=>setPage("products")}>View all <ArrowRight size={16}/></button></div><div className="order-category-pills">{CATEGORIES.slice(1).map(c=><button key={c} onClick={()=>{setCategory(c);setPage("products")}}>{c}</button>)}</div><ProductGrid products={PRODUCTS.slice(0,8)} cart={cart} add={add} change={change}/></section></>}
  {page==="products"&&<section className="order-wrap order-section order-page"><span className="order-kicker">SHOP ONLINE</span><h1 className="order-page-title">Our Products</h1><p className="order-muted">Browse the catalogue and add your required items.</p><label className="order-search"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products or categories..."/></label><div className="order-category-pills">{CATEGORIES.map(c=><button className={category===c?"active":""} key={c} onClick={()=>setCategory(c)}>{c}</button>)}</div><ProductGrid products={items} cart={cart} add={add} change={change}/><p className="order-price-note">Displayed prices are indicative market reference prices, not confirmed wholesale quotations. Final wholesale rates and stock will be confirmed on WhatsApp.</p></section>}
  {page==="cart"&&<section className="order-wrap order-section order-page"><span className="order-kicker">YOUR ORDER</span><h1 className="order-page-title">Shopping Cart</h1>{count===0?<div className="order-empty"><ShoppingCart size={34}/><h3>Your cart is empty</h3><p>Browse products and add items to your order.</p><button className="order-primary" onClick={()=>setPage("products")}>Browse products</button></div>:<div className="order-cart-layout"><div className="order-cart-items">{PRODUCTS.filter(p=>cart[p.id]).map(p=><div className="order-cart-row" key={p.id}><img className="order-cart-thumb" src={p.image} alt={p.name}/><div className="order-cart-info"><b>{p.name}</b><small>{money(p.price)} / {p.unit}</small><div className="order-qty"><button onClick={()=>change(p.id,cart[p.id]-1)}><Minus size={14}/></button><b>{cart[p.id]}</b><button onClick={()=>add(p.id)}><Plus size={14}/></button><button className="order-remove" onClick={()=>change(p.id,0)}><Trash2 size={15}/></button></div></div><strong>{money(p.price*cart[p.id])}</strong></div>)}</div><aside className="order-checkout"><h3>Order details</h3><label>Your name<input value={customer} onChange={e=>setCustomer(e.target.value)} placeholder="Enter your name"/></label><label>Phone number<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="03XX XXXXXXX" inputMode="tel"/></label><label>Order note (optional)<textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Any instructions..."/></label><div className="order-total"><span>Estimated total</span><b>{money(total)}</b></div><button className="order-whatsapp" onClick={sendOrder}><MessageCircle size={19}/> Send order on WhatsApp</button><small>Final availability and wholesale amount will be confirmed by our team on WhatsApp.</small></aside></div>}</section>}
  <footer className="order-footer"><div className="order-wrap order-footer-inner"><div className="order-brand"><span className="order-logo">D<span>&</span></span><span><b>DAR SONS & COMPANY</b><small>WHOLESALE DISTRIBUTION</small></span></div><p>Wholesale ordering, made simple.</p><a href="https://wa.me/923201479979" target="_blank" rel="noreferrer">WhatsApp: +92 320 1479979</a><span>© {new Date().getFullYear()} Dar Sons & Company</span></div></footer>
  <button className="order-floating-cart" onClick={()=>setPage("cart")}><ShoppingCart size={19}/>{count>0&&<i>{count}</i>}</button>
 </div>
}
function ProductGrid({products,cart,add,change}:{products:Product[];cart:Record<string,number>;add:(id:string)=>void;change:(id:string,n:number)=>void}){
 if(!products.length)return <div className="order-empty"><Package size={34}/><h3>No matching products</h3><p>Try another product name or category.</p></div>;
 return <div className="order-product-grid">{products.map(p=><article className="order-product-card" key={p.id}><div className="order-product-photo"><img src={p.image} alt={p.name} loading="lazy"/></div><div className="order-product-body"><small>{p.category}</small><h3>{p.name}</h3><b>{money(p.price)} <small>/ {p.unit}</small></b><div className="order-product-controls">{cart[p.id]?<><button onClick={()=>change(p.id,cart[p.id]-1)}><Minus size={14}/></button><strong>{cart[p.id]}</strong><button onClick={()=>add(p.id)}><Plus size={14}/></button></>:<button className="order-add" onClick={()=>add(p.id)}><Plus size={15}/> Add to cart</button>}</div></div></article>)}</div>;
}
export default App;
