import { NextRequest, NextResponse } from "next/server";
export async function GET(req:NextRequest) {
 const code=req.nextUrl.searchParams.get("code"); const state=req.nextUrl.searchParams.get("state");
 if(!code || !state || state!==req.cookies.get("vw_oauth_state")?.value) return NextResponse.redirect(new URL("/?error=oauth_state",req.url));
 const clientId=process.env.VERCEL_CLIENT_ID; const clientSecret=process.env.VERCEL_CLIENT_SECRET;
 if(!clientId || !clientSecret) return NextResponse.redirect(new URL("/?error=oauth_config",req.url));
 const redirectUri=process.env.VERCEL_REDIRECT_URI || `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback`;
 const tokenRes=await fetch("https://api.vercel.com/v2/oauth/access_token",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({client_id:clientId,client_secret:clientSecret,code,redirect_uri:redirectUri})});
 if(!tokenRes.ok) return NextResponse.redirect(new URL("/?error=oauth_exchange",req.url));
 const token=await tokenRes.json(); const response=NextResponse.redirect(new URL("/",req.url));
 response.cookies.set("vw_access_token",token.access_token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",maxAge:60*60*24*30,path:"/"});
 response.cookies.delete("vw_oauth_state"); return response;
}
