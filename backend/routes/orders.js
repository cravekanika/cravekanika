import { Router } from "express";
import { adminSupabase } from "../supabase.js";
const router=Router();
async function requireUser(req,res,next){
 if(!adminSupabase)return res.status(503).json({error:"Backend Supabase service key is not configured"});
 const token=(req.headers.authorization||"").replace(/^Bearer\s+/i,"");
 if(!token)return res.status(401).json({error:"Please sign in first"});
 const {data,error}=await adminSupabase.auth.getUser(token);
 if(error||!data.user)return res.status(401).json({error:"Invalid or expired session"});
 req.user=data.user;next();
}
router.post("/orders",requireUser,async(req,res)=>{
 const {customer_name,phone,address,payment_method="cod",items}=req.body||{};
 if(!customer_name||!phone||!address||address.length<8||!Array.isArray(items)||!items.length||items.length>30)return res.status(400).json({error:"Please provide valid delivery details and order items"});
 if(payment_method!=="cod")return res.status(400).json({error:"Only Cash on Delivery is enabled in this starter"});
 const safeItems=items.map(x=>({name:String(x.name||"").slice(0,100),price:Number(x.price),quantity:Number(x.quantity)}));
 if(safeItems.some(x=>!x.name||!Number.isFinite(x.price)||x.price<1||x.price>100000||!Number.isInteger(x.quantity)||x.quantity<1||x.quantity>50))return res.status(400).json({error:"Invalid item details"});
 // Demo-safe order snapshot. In production, calculate prices from menu_items in DB, never trust client prices.
 const total=safeItems.reduce((s,x)=>s+x.price*x.quantity,0);
 const {data:order,error}=await adminSupabase.from("orders").insert({user_id:req.user.id,customer_name:String(customer_name).slice(0,100),phone:String(phone).slice(0,20),delivery_address:String(address).slice(0,1000),payment_method,status:"placed",total_amount:total}).select().single();
 if(error)return res.status(500).json({error:"Could not create order"});
 const rows=safeItems.map(x=>({order_id:order.id,item_name:x.name,unit_price:x.price,quantity:x.quantity}));
 const {error:itemError}=await adminSupabase.from("order_items").insert(rows);
 if(itemError){await adminSupabase.from("orders").delete().eq("id",order.id);return res.status(500).json({error:"Could not save order items"});}
 res.status(201).json({order});
});
router.get("/orders/my",requireUser,async(req,res)=>{
 const {data,error}=await adminSupabase.from("orders").select("id,status,total_amount,payment_method,created_at,order_items(item_name,unit_price,quantity)").eq("user_id",req.user.id).order("created_at",{ascending:false}).limit(50);
 if(error)return res.status(500).json({error:"Could not load orders"});
 res.json({orders:data||[]});
});
export default router;
