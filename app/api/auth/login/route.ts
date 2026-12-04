import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
export async function GET() {
 const id=process.env.VERCEL_CLIENT_ID;
 if(!id) return NextResponse.json({error:"Vercel OAuth is not configured. Add VERCEL_CLIENT_ID and VERCEL_CLIENT_SECRET in Vercel project settings."},{status:503});
 const state=randomBytes(24).toString("hex");
 const url=new URL("https://vercel.com/integrations/new");
 url.searchParams.set("client_id",id);
 url.searchParams.set("redirect_uri",process.env.VERCEL_REDIRECT_URI || `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback`);
 url.searchParams.set("state",state);
 const response=NextResponse.redirect(url);
 response.cookies.set("vw_oauth_state",state,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",maxAge:600,path:"/"});
 return response;
}
