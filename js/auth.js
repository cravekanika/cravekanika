const cfg=window.APP_CONFIG||{};
let client=null;
if(window.supabase&&cfg.SUPABASE_URL?.startsWith("https://")&&!cfg.SUPABASE_URL.includes("YOUR_PROJECT")&&cfg.SUPABASE_ANON_KEY&&!cfg.SUPABASE_ANON_KEY.includes("YOUR_")) {
  client=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);window.supabaseClient=client;
}
const msg=document.querySelector("#authMessage");
function say(s){msg.textContent=s;}
function ready(){if(!client){say("প্রথমে js/config.js ফাইলে Supabase URL ও publishable/anon key বসাও।");return false;}return true;}
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("selected",x===b));document.querySelector("#passwordForm").hidden=b.dataset.tab!=="password";document.querySelector("#otpForm").hidden=b.dataset.tab!=="otp";}));
document.querySelector("#passwordForm").addEventListener("submit",async e=>{e.preventDefault();if(!ready())return;const f=Object.fromEntries(new FormData(e.currentTarget));const {error}=await client.auth.signInWithPassword({email:f.email,password:f.password});if(error)say(error.message);else{say("সফলভাবে sign in হয়েছে।");location.href="index.html";}});
document.querySelector("#signupForm").addEventListener("submit",async e=>{e.preventDefault();if(!ready())return;const f=Object.fromEntries(new FormData(e.currentTarget));const {data,error}=await client.auth.signUp({email:f.email,password:f.password,options:{emailRedirectTo:location.origin+"/index.html"}});if(error)say(error.message);else say(data.session?"Account created.":"ইমেইলে verification link/code পাঠানো হয়েছে। Inbox দেখো।");});
document.querySelector("#otpForm").addEventListener("submit",async e=>{e.preventDefault();if(!ready())return;const email=new FormData(e.currentTarget).get("email");const {error}=await client.auth.signInWithOtp({email,options:{shouldCreateUser:false,emailRedirectTo:location.origin+"/index.html"}});say(error?error.message:"ইমেইলে verification code পাঠানো হয়েছে।");});
document.querySelector("#verifyOtp").addEventListener("click",async()=>{if(!ready())return;const f=Object.fromEntries(new FormData(document.querySelector("#otpForm")));const {error}=await client.auth.verifyOtp({email:f.email,token:f.token,type:"email"});if(error)say(error.message);else{say("Email verified. Signed in.");location.href="index.html";}});