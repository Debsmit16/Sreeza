import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { validateBody, registerSchema } from "@/lib/validations";
import { errorResponse, ConflictError } from "@/lib/errors";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, email, password } = validateBody(registerSchema, body);

        const normalizedEmail = email.toLowerCase();

        // Check if user exists
        const [existing] = await db
            .select({ id: users.id })
            .from(users)
            .where(eq(users.email, normalizedEmail))
            .limit(1);

        if (existing) {
            throw new ConflictError("An account with this email already exists");
        }

        // Hash password with 12 salt rounds
        const passwordHash = await bcrypt.hash(password, 12);

        // Create user
        const [newUser] = await db
            .insert(users)
            .values({
                name,
                email: normalizedEmail,
                passwordHash,
            })
            .returning({ id: users.id, name: users.name, email: users.email });

        return NextResponse.json(
            { user: newUser, message: "Account created successfully" },
            { status: 201 }
        );
    } catch (error) {
        return errorResponse(error);
    }
}
