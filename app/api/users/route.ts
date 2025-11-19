import prisma from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const users = await prisma.user.findMany();
  return NextResponse.json(users);
}

/* post request  */
export async function POST(request: NextRequest) {
  console.log("📩 POST /api/users called");
  try {
    const json = await request.json();
    console.log("Receive data", json);
    const newUser = await prisma.user.create({
      data: {
        name: json.name,
        email: json.email,
      },
    });

    return NextResponse.json(newUser);
  } catch (error) {
    console.error("error creating user", error);
    return NextResponse.json(
      { error: "failed to create user" },
      { status: 500 }
    );
  }
}

/* Delete Request  */

export async function DELETE(request: NextRequest) {
  try {
    const data = await request.json();

    await prisma.user.delete({
      where: { id: data.id },
    });

    return NextResponse.json({ message: "User deleted" });
  } catch (err: any) {
    return NextResponse.json(
      { message: "Failed to delete user", error: err.message },
      { status: 500 }
    );
  }
}
/* update request  */
export async function PUT(request: NextRequest) {
  try {
    const { id, name, email } = await request.json();
    if (!id || !name || !email) {
      return NextResponse.json(
        { error: "Missing filed requied" },
        { status: 400 }
      );
    }
    const updateUser = await prisma.user.update({
      where: { id },
      data: { name, email },
    });
    return NextResponse.json(updateUser, { status: 200 });
  } catch (error: any) {
    console.error("Error updating user", error);
    return NextResponse.json(
      { error: "failed to update user", details: error.message },
      { status: 500 }
    );
  }
}
