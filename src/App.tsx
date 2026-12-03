import { useMemo, useState } from "react";
import { ArrowRight, Minus, Plus, Search, ShoppingCart, Trash2, X, Package, MessageCircle } from "lucide-react";

type Product = { id:string; name:string; price:number|null; unit:string; image?:string; category?:string };
const PRODUCTS: Product[] = [
 {id:"soap-dove",name:"Dove Beauty Soap",price:null,unit:"piece",category:"Soaps & Body Care"},
 {id:"soap-lux",name:"Lux Soap",price:null,unit:"piece",category:"Soaps & Body Care"},
 {id:"soap-lifebuoy",name:"Lifebuoy Soap",price:null,unit:"piece",category:"Soaps & Body Care"},
 {id:"shampoo-sunsilk",name:"Sunsilk Shampoo",price:null,unit:"bottle",category:"Shampoo & Hair Care"},
 {id:"shampoo-pantene",name:"Pantene Shampoo",price:null,unit:"bottle",category:"Shampoo & Hair Care"},
 {id:"shampoo-hs",name:"Head & Shoulders Shampoo",price:null,unit:"bottle",category:"Shampoo & Hair Care"},
 {id:"facewash-garnier",name:"Garnier Face Wash",price:null,unit:"tube",category:"Face Care"},
 {id:"facewash-himalaya",name:"Himalaya Face Wash",price:null,unit:"tube",category:"Face Care"},
 {id:"lotion-nivea",name:"Nivea Body Lotion",price:null,unit:"bottle",category:"Lotions & Creams"},
 {id:"lotion-vaseline",name:"Vaseline Body Lotion",price:null,unit:"bottle",category:"Lotions & Creams"},
 {id:"spray-men",name:"Men's Body Spray",price:null,unit:"piece",category:"Fragrance & Deodorants"},
 {id:"spray-women",name:"Women's Body Spray",price:null,unit:"piece",category:"Fragrance & Deodorants"},
 {id:"hair-oil",name:"Hair Oil",price:null,unit:"bottle",category:"Shampoo & Hair Care"},
 {id:"toothpaste",name:"Toothpaste",price:null,unit:"piece",category:"Oral Care"},
 {id:"toothbrush",name:"Toothbrush",price:null,unit:"piece",category:"Oral Care"},
 {id:"cream-fair",name:"Beauty Cream",price:null,unit:"jar",category:"Face Care"},
 {id:"cold-cream",name:"Cold Cream",price:null,unit:"jar",category:"Lotions & Creams"},
 {id:"powder",name:"Face Powder",price:null,unit:"piece",category:"Makeup"},
 {id:"lipstick",name:"Lipstick",price:null,unit:"piece",category:"Makeup"},
 {id:"nail-polish",name:"Nail Polish",price:null,unit:"piece",category:"Makeup"}
];
function money(n:number){return "Rs. "+n.toLocaleString("en-PK");}
function App(){
 const [page,setPage]=useState<"home"|"products"|"cart">("home");
 const [search,setSearch]=useState("");
 const [cart,setCart]=useState<Record<string,number>>({});
 const [customer,setCustomer]=useState("");
 const [phone,setPhone]=useState("");
 const [notes,setNotes]=useState("");
 const [mobile,setMobile]=useState(false);
 const items=useMemo(()=>PRODUCTS.filter(p=>p.name.toLowerCase().includes(search.toLowerCase())),[search]);
 const count=Object.values(cart).reduce((a,b)=>a+b,0);
 const total=PRODUCTS.reduce((sum,p)=>sum+(cart[p.id]||0)*(p.price??0),0);
 const add=(id:string)=>setCart(old=>({...old,[id]:(old[id]||0)+1}));
 const change=(id:string,n:number)=>setCart(old=>{const next={...old};if(n<=0)delete next[id];else next[id]=n;return next;});
 const sendOrder=()=>{
  const lines=PRODUCTS.filter(p=>cart[p.id]).map(p=>`• ${p.name} — ${cart[p.id]} ${p.unit} — ${p.price===null?"Price to confirm":money(p.price)}`);
  if(!lines.length){alert("Please add products to your cart first.");return;}
  if(!customer.trim()||!phone.trim()){alert("Please enter your name and phone number.");return;}
  const message=`*NEW ORDER — DAR SON AND COMPANY*\n\nCustomer: ${customer}\nPhone: ${phone}\n\n*Order Details*\n${lines.join("\n")}\n\n*Estimated Total: ${total>0?money(total):"To be confirmed"}*\n\nNotes: ${notes||"None"}\n\nPlease confirm availability and final amount. Thank you.`;
  window.open("https://wa.me/923201479979?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
 };
 return <div className="order-app">
  <div className="order-top"><div className="order-wrap"><span>Wholesale supply made simple</span><span>Orders accepted on WhatsApp</span></div></div>
  <header className="order-header"><div className="order-wrap order-nav"><button className="order-brand" onClick={()=>setPage("home")}><span className="order-logo">D<span>&</span></span><span><b>DAR SONS & COMPANY</b><small>WHOLESALE DISTRIBUTION</small></span></button><nav className={mobile?"order-links open":"order-links"}><button onClick={()=>{setPage("home");setMobile(false)}}>Home</button><button onClick={()=>{setPage("products");setMobile(false)}}>Products</button></nav><div className="order-actions"><button className="order-cart" onClick={()=>setPage("cart")}><ShoppingCart size={19}/><span>Cart</span>{count>0&&<i>{count}</i>}</button><button className="order-menu" onClick={()=>setMobile(!mobile)}><X size={20}/></button></div></div></header>
  {page==="home"&&<><section className="order-hero"><div className="order-wrap order-hero-inner"><div><span className="order-kicker">YOUR WHOLESALE PARTNER</span><h1>Everything your business needs.<em> Order with ease.</em></h1><p>Browse our product catalogue, add your items to cart and send your order directly through WhatsApp.</p><button className="order-primary" onClick={()=>setPage("products")}>Browse products <ArrowRight size={17}/></button><div className="order-benefits"><span>✓ Easy ordering</span><span>✓ Direct WhatsApp support</span></div></div><div className="order-hero-art"><Package size={82}/><b>Wholesale made easy</b><small>Browse · Select · Order</small></div></div></section><section className="order-wrap order-section"><div className="order-section-head"><div><span className="order-kicker">OUR CATALOGUE</span><h2>Explore our products</h2><p>Choose the products you need and send your order on WhatsApp.</p></div><button className="order-link" onClick={()=>setPage("products")}>View all <ArrowRight size={16}/></button></div><ProductGrid products={PRODUCTS.slice(0,8)} cart={cart} add={add} change={change}/></section></>}
  {page==="products"&&<section className="order-wrap order-section order-page"><span className="order-kicker">SHOP ONLINE</span><h1 className="order-page-title">Our Products</h1><p className="order-muted">Find the items you need for your business.</p><label className="order-search"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products..."/></label><ProductGrid products={items} cart={cart} add={add} change={change}/></section>}
  {page==="cart"&&<section className="order-wrap order-section order-page"><span className="order-kicker">YOUR ORDER</span><h1 className="order-page-title">Shopping Cart</h1>{count===0?<div className="order-empty"><ShoppingCart size={34}/><h3>Your cart is empty</h3><p>Browse products and add items to your order.</p><button className="order-primary" onClick={()=>setPage("products")}>Browse products</button></div>:<div className="order-cart-layout"><div className="order-cart-items">{PRODUCTS.filter(p=>cart[p.id]).map(p=><div className="order-cart-row" key={p.id}><div className="order-product-icon"><Package/></div><div className="order-cart-info"><b>{p.name}</b><small>{p.price===null?"Price on WhatsApp":money(p.price)+" / "+p.unit}</small><div className="order-qty"><button onClick={()=>change(p.id,cart[p.id]-1)}><Minus size={14}/></button><b>{cart[p.id]}</b><button onClick={()=>add(p.id)}><Plus size={14}/></button><button className="order-remove" onClick={()=>change(p.id,0)}><Trash2 size={15}/></button></div></div><strong>{p.price===null?"Confirm price":money(p.price*cart[p.id])}</strong></div>)}</div><aside className="order-checkout"><h3>Order details</h3><label>Your name<input value={customer} onChange={e=>setCustomer(e.target.value)} placeholder="Enter your name"/></label><label>Phone number<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="03XX XXXXXXX" inputMode="tel"/></label><label>Order note (optional)<textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Any instructions..."/></label><div className="order-total"><span>Estimated total</span><b>{total>0?money(total):"To be confirmed"}</b></div><button className="order-whatsapp" onClick={sendOrder}><MessageCircle size={19}/> Send order on WhatsApp</button><small>Final availability and amount will be confirmed by our team on WhatsApp.</small></aside></div>}</section>}
  <footer className="order-footer"><div className="order-wrap order-footer-inner"><div className="order-brand"><span className="order-logo">D<span>&</span></span><span><b>DAR SONS & COMPANY</b><small>WHOLESALE DISTRIBUTION</small></span></div><p>Wholesale ordering, made simple.</p><span>© {new Date().getFullYear()} Dar Sons & Company</span></div></footer>
  <button className="order-floating-cart" onClick={()=>setPage("cart")}><ShoppingCart size={19}/>{count>0&&<i>{count}</i>}</button>
 </div>
}
function ProductGrid({products,cart,add,change}:{products:Product[];cart:Record<string,number>;add:(id:string)=>void;change:(id:string,n:number)=>void}){
 if(!products.length)return <div className="order-empty"><Package size={34}/><h3>Products will appear here</h3><p>No matching products found. Try another search.</p></div>;
 return <div className="order-product-grid">{products.map(p=><article className="order-product-card" key={p.id}><div className="order-product-photo">{p.image?<img src={p.image} alt={p.name}/>:<Package size={42}/>}</div><div className="order-product-body"><small>{p.category||"WHOLESALE PRODUCT"}</small><h3>{p.name}</h3><b>{p.price===null?"Price on WhatsApp":money(p.price)} <small>{p.price===null?"":"/ "+p.unit}</small></b><div className="order-product-controls">{cart[p.id]?<><button onClick={()=>change(p.id,cart[p.id]-1)}><Minus size={14}/></button><strong>{cart[p.id]}</strong><button onClick={()=>add(p.id)}><Plus size={14}/></button></>:<button className="order-add" onClick={()=>add(p.id)}><Plus size={15}/> Add to cart</button>}</div></div></article>)}</div>;
}
export default App;
