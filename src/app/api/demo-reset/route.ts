import { clerkClient, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getOrCreateDbUser } from "@/lib/actions/users";
import { isDemoEmail } from "@/lib/demo";
import { prisma } from "@/lib/prisma";

async function requireDemoUser() {
  const user = await currentUser();
  const userEmail = user?.emailAddresses[0]?.emailAddress;

  if (!user || !isDemoEmail(userEmail)) {
    return null;
  }

  return user;
}

export async function POST(request: Request) {
  try {
    const demoUser = await requireDemoUser();

    if (!demoUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const resetAppointments = Boolean(body?.appointments);
    const resetPlan = Boolean(body?.plan);

    if (!resetAppointments && !resetPlan) {
      return NextResponse.json(
        { error: "Choose appointments, plan, or both to reset." },
        { status: 400 },
      );
    }

    const result: {
      appointmentsDeleted?: number;
      planReset?: boolean;
    } = {};

    if (resetAppointments) {
      const dbUser = await getOrCreateDbUser();

      if (dbUser) {
        const deleted = await prisma.appointment.deleteMany({
          where: { userId: dbUser.id },
        });
        result.appointmentsDeleted = deleted.count;
      } else {
        result.appointmentsDeleted = 0;
      }
    }

    if (resetPlan) {
      const client = await clerkClient();
      const subscription = await client.billing.getUserBillingSubscription(
        demoUser.id,
      );

      const paidItems = subscription.subscriptionItems.filter(
        (item) => item.status === "active" && item.plan && !item.plan.isDefault,
      );

      for (const item of paidItems) {
        await client.billing.cancelSubscriptionItem(item.id, { endNow: true });
      }

      result.planReset = true;
    }

    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("Demo reset failed:", error);
    return NextResponse.json(
      { error: "Unable to reset the demo account." },
      { status: 500 },
    );
  }
}
