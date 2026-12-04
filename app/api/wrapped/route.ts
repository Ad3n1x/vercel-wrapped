import { NextRequest,NextResponse } from "next/server";
export async function GET(req:NextRequest) {
 const token=req.cookies.get("vw_access_token")?.value;
 if(!token) return NextResponse.json({error:"Sign in to view your Wrapped."},{status:401});
 const headers={Authorization:`Bearer ${token}`};
 const [userRes,projectsRes,deploymentsRes]=await Promise.all([
  fetch("https://api.vercel.com/v2/user",{headers,cache:"no-store"}),
  fetch("https://api.vercel.com/v9/projects?limit=100",{headers,cache:"no-store"}),
  fetch("https://api.vercel.com/v6/deployments?limit=100&since=1767225600000",{headers,cache:"no-store"})
 ]);
 if(userRes.status===401||projectsRes.status===401||deploymentsRes.status===401) return NextResponse.json({error:"Vercel session expired. Please sign in again."},{status:401});
 if(!userRes.ok||!projectsRes.ok||!deploymentsRes.ok) return NextResponse.json({error:"Vercel API could not return your account data."},{status:502});
 const [u,p,d]=await Promise.all([userRes.json(),projectsRes.json(),deploymentsRes.json()]);
 const deployments=d.deployments||[]; const projects=p.projects||[];
 const counts=new Map<string,number>(); for(const dep of deployments){const n=dep.name||dep.projectId||"Unknown";counts.set(n,(counts.get(n)||0)+1);}
 const sorted=[...counts.entries()].sort((a,b)=>b[1]-a[1]);
 return NextResponse.json({user:{name:u.user?.name||u.user?.username||"",username:u.user?.username||"",avatar:u.user?.avatar? `https://vercel.com/api/www/avatar/${u.user.avatar}?s=80`:""},totals:{projects:p.pagination?.count??projects.length,deployments:deployments.length,production:deployments.filter((x:any)=>x.target==="production").length,ready:deployments.filter((x:any)=>x.readyState==="READY").length,failed:deployments.filter((x:any)=>x.readyState==="ERROR").length},projects:projects.map((x:any)=>({name:x.name,framework:x.framework||"",url:x.latestDeployments?.[0]?.url? `https://${x.latestDeployments[0].url}`:undefined,deployments:counts.get(x.name)||0})).sort((a:any,b:any)=>b.deployments-a.deployments),topProject:sorted[0]?.[0]||""});
}
