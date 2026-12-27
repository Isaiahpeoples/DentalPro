"use server";

import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "../prisma";

export async function syncUser() {
  try {
    const user = await currentUser();
    if (!user) return;

    const existingUser = await prisma.user.findUnique({ where: { clerkId: user.id } });
    if (existingUser) return existingUser;

    const email = user.emailAddresses[0]?.emailAddress;
    if (!email) return;

    const dbUser = await prisma.user.create({
      data: {
        clerkId: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email,
        phone: user.phoneNumbers[0]?.phoneNumber,
      },
    });

    return dbUser;
  } catch (error) {
    console.log("Error in syncUser server action", error);
  }
}

export async function getOrCreateDbUser() {
  const dbUser = await syncUser();
  if (dbUser) return dbUser;

  const user = await currentUser();
  if (!user) return null;

  return prisma.user.findUnique({ where: { clerkId: user.id } });
}
