import { currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isDemoEmail } from "@/lib/demo";

export async function GET() {
  const user = await currentUser();
  const userEmail = user?.emailAddresses[0]?.emailAddress;

  return NextResponse.json({
    isDemo: Boolean(user && isDemoEmail(userEmail)),
  });
}
