"use server";

import { MotorcycleFormSchema } from "@/features/addMotorcycle/schemas/motorcycleFormSchema";
import { Motorcycle, Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import { auth } from "@/utils/auth";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import z from "zod";

export const getAllMotorcycles = async (
  userID: string,
): Promise<Motorcycle[]> => {
  return await prisma.motorcycle.findMany({
    where: {
      userId: userID,
    },
  });
};

type createMotorcycleInput = z.infer<typeof MotorcycleFormSchema>;
export const createMotorcycle = async (data: createMotorcycleInput) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user.id) throw new Error("Unauthorized");

  revalidatePath("/collection");
  return await prisma.motorcycle.create({
    data: {
      color: data.color,
      fuelType: data.fuelType,
      model: data.model,
      year: Number(data.year),
      manufacturer: data.manufacturer,
      user: {
        connect: session.user,
      },
      powerHP: Number(data.powerHP),
      odoMeter: data.odoMeter,
    },
  });
};

export const deleteMotorcyle = async (id: string) => {
  return await prisma.motorcycle.delete({
    where: {
      id,
    },
  });
};

export const updateMotorcycle = async (
  data: createMotorcycleInput,
  id: string,
) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) throw new Error("Not permitted to update motorcycle");

  const motorcycle = await prisma.motorcycle.findUnique({
    where: {
      id,
    },
  });

  if (!motorcycle) throw new Error(`Motorcycle with ID={${id}} does not exist`);

  try {
    revalidatePath("/collection");
    await prisma.motorcycle.update({
      where: {
        id,
        userId: session.user.id,
      },
      data: {
        color: data.color,
        fuelType: data.fuelType,
        model: data.model,
        year: Number(data.year),
        manufacturer: data.manufacturer,
        powerHP: Number(data.powerHP),
        odoMeter: data.odoMeter,
      },
    });
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2025"
    ) {
      throw new Error(`Motorcycle with ID={${id}} not found or not yours`);
    }
    throw e;
  }
};
