import { NextResponse } from "next/server";
export async function POST(req:Request){const res=NextResponse.json({ok:true});res.cookies.delete("vw_access_token");return res;}
