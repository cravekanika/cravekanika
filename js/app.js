const demoRestaurants = [
 {id:"r1",name:"The Little Oven",cuisine:"Italian · Pizza · Pasta",rating:"4.8",time:"25–35 min",image:"https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900&q=80",category:"Pizza",items:[{id:"f1",name:"Classic Margherita",price:249,category:"Pizza"},{id:"f2",name:"Farmhouse Pizza",price:329,category:"Pizza"},{id:"f3",name:"Garlic Bread",price:129,category:"Pizza"}]},
 {id:"r2",name:"Burger Social",cuisine:"Burgers · Fast Food",rating:"4.6",time:"20–30 min",image:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900&q=80",category:"Burgers",items:[{id:"f4",name:"Classic Cheese Burger",price:189,category:"Burgers"},{id:"f5",name:"Crispy Veg Burger",price:149,category:"Burgers"}]},
 {id:"r3",name:"Spice & Soul",cuisine:"Indian · Biryani · North Indian",rating:"4.7",time:"30–40 min",image:"https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=900&q=80",category:"Indian",items:[{id:"f6",name:"Chicken Biryani",price:239,category:"Indian"},{id:"f7",name:"Paneer Butter Masala",price:219,category:"Indian"}]},
 {id:"r4",name:"Sugar & Crumb",cuisine:"Desserts · Bakery",rating:"4.9",time:"15–25 min",image:"https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=900&q=80",category:"Desserts",items:[{id:"f8",name:"Chocolate Cake",price:159,category:"Desserts"},{id:"f9",name:"Brownie Sundae",price:179,category:"Desserts"}]},
 {id:"r5",name:"Fresh Press",cuisine:"Juices · Drinks · Shakes",rating:"4.5",time:"15–20 min",image:"https://images.unsplash.com/photo-1546173159-315724a31696?w=900&q=80",category:"Drinks",items:[{id:"f10",name:"Mango Shake",price:119,category:"Drinks"},{id:"f11",name:"Fresh Lime Soda",price:79,category:"Drinks"}]}
];
const grid=document.querySelector("#restaurantGrid");
let activeCategory="All", query="";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function renderRestaurants(data) {
  const filtered=data.filter(r=>(activeCategory==="All"||r.category===activeCategory)&&(`${r.name} ${r.cuisine} ${r.items.map(i=>i.name).join(" ")}`).toLowerCase().includes(query.toLowerCase()));
  document.querySelector("#resultCount").textContent=filtered.length+" places to explore";
  grid.innerHTML=filtered.length?filtered.map(r=>`<article class="restaurant-card"><div class="restaurant-image"><img loading="lazy" src="${r.image}" alt="${esc(r.name)}"><span class="rating-pill">★ ${r.rating}</span><span class="offer-pill">20% OFF</span></div><div class="restaurant-info"><h3>${esc(r.name)}</h3><p>${esc(r.cuisine)}</p><div class="restaurant-meta"><span>◷ ${r.time}</span><span>Freshly prepared</span></div><div class="food-list">${r.items.map(f=>`<button class="food-chip" data-food="${f.id}" data-name="${esc(f.name)}" data-price="${f.price}" data-restaurant="${esc(r.name)}">${esc(f.name)} <b>₹${f.price} +</b></button>`).join("")}</div></div></article>`).join(""):'<p class="muted">No matches. Try another search or category.</p>';
  grid.querySelectorAll("[data-food]").forEach(btn=>btn.addEventListener("click",()=>Cart.add({id:btn.dataset.food,name:btn.dataset.name,price:Number(btn.dataset.price),restaurant:btn.dataset.restaurant,image:btn.closest(".restaurant-card").querySelector(".restaurant-image img").src})));
}
async function loadRestaurants(){
 try { const result=await API.request("/api/restaurants"); if(result.restaurants?.length){renderRestaurants(result.restaurants.map(r=>({...r,items:r.menu_items||[]})));return;} }
 catch(e){ console.info("Using demo menu until Supabase catalog is configured."); }
 renderRestaurants(demoRestaurants);
}
window.showToast=(message)=>{const el=document.querySelector("#toast");el.textContent=message;el.classList.add("show");clearTimeout(window.__toastTimer);window.__toastTimer=setTimeout(()=>el.classList.remove("show"),2200);};
const drawer=document.querySelector("#cartDrawer"), backdrop=document.querySelector("#drawerBackdrop");
function openCart(){drawer.classList.add("open");backdrop.classList.add("open");drawer.setAttribute("aria-hidden","false");}
function closeCart(){drawer.classList.remove("open");backdrop.classList.remove("open");drawer.setAttribute("aria-hidden","true");}
document.querySelector("#cartOpen").addEventListener("click",openCart);
document.querySelector("#cartClose").addEventListener("click",closeCart);
backdrop.addEventListener("click",closeCart);
document.querySelector("#categories").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;activeCategory=b.dataset.category;document.querySelectorAll(".category").forEach(x=>x.classList.toggle("active",x===b));renderRestaurants(demoRestaurants);});
function search(){query=document.querySelector("#searchInput").value.trim();renderRestaurants(demoRestaurants);document.querySelector("#restaurants").scrollIntoView({behavior:"smooth"});}
document.querySelector("#searchButton").addEventListener("click",search);
document.querySelector("#searchInput").addEventListener("keydown",e=>{if(e.key==="Enter")search();});
document.querySelector("#accountButton").addEventListener("click",()=>location.href="login.html");
document.querySelector("#checkoutButton").addEventListener("click",()=>{if(!Cart.count()){showToast("Your bag is empty");return;}closeCart();document.querySelector("#checkoutDialog").showModal();});
document.querySelector("#checkoutClose").addEventListener("click",()=>document.querySelector("#checkoutDialog").close());
document.querySelector("#checkoutForm").addEventListener("submit",async e=>{
 e.preventDefault();const session=window.supabaseClient?await window.supabaseClient.auth.getSession():{data:{session:null}};
 if(!session.data.session){showToast("Please sign in before placing your order");location.href="login.html";return;}
 const form=Object.fromEntries(new FormData(e.currentTarget));const items=Cart.getItems().map(x=>({menu_item_id:x.id,quantity:x.quantity}));
 try{const result=await API.request("/api/orders",{method:"POST",headers:{Authorization:"Bearer "+session.data.session.access_token},body:JSON.stringify({customer_name:form.name,phone:form.phone,address:form.address,payment_method:form.payment_method,items:Cart.getItems().map(x=>({name:x.name,price:x.price,quantity:x.quantity}))})});Cart.clear();e.currentTarget.reset();document.querySelector("#checkoutDialog").close();showToast("Order placed! Order #"+result.order.id.slice(0,8));}
 catch(err){showToast(err.message||"Could not place order");}
});
document.querySelector("#year").textContent=new Date().getFullYear();
loadRestaurants();