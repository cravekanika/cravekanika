import { Router } from "express";
import { publicSupabase } from "../supabase.js";
const router=Router();
router.get("/restaurants",async(req,res)=>{
 if(!publicSupabase)return res.json({restaurants:[]});
 const {data,error}=await publicSupabase.from("restaurants").select("id,name,cuisine,rating,delivery_time,image_url,menu_items(id,name,price,category)").eq("is_active",true).order("name");
 if(error)return res.status(500).json({error:"Could not load restaurants"});
 const restaurants=(data||[]).map(r=>({id:r.id,name:r.name,cuisine:r.cuisine,rating:r.rating||"New",time:r.delivery_time||"30–40 min",image:r.image_url,category:r.cuisine?.split(" ")[0]||"All",items:r.menu_items||[]}));
 res.json({restaurants});
});
router.get("/restaurants/:id/menu",async(req,res)=>{
 if(!publicSupabase)return res.status(503).json({error:"Catalog database is not configured"});
 const {data,error}=await publicSupabase.from("menu_items").select("id,name,description,price,category,image_url").eq("restaurant_id",req.params.id).eq("is_available",true);
 if(error)return res.status(500).json({error:"Could not load menu"});
 res.json({items:data||[]});
});
export default router;
