import { Elysia, t } from "elysia";
import { jwt } from "@elysiajs/jwt";

export const authHook = (app: Elysia) => app
    .use(
        jwt({
            name: "jwt",
            secret: process.env.JWT_SECRET || "supersecret",
            schema: t.Object({
                id: t.String(),
                email: t.String(),
                roles: t.Array(t.String())
            })
        })
    )
    .derive(async ({ jwt, cookie: { accessToken }, headers }) => {
        const authHeader = headers["authorization"];
        const token = authHeader?.startsWith("Bearer ")
            ? authHeader.substring(7)
            : accessToken.value;

        if (!token || typeof token !== 'string') {
            return { user: null };
        }

        const payload = await jwt.verify(token);
        if (!payload) {
            return { user: null };
        }

        return {
            user: payload as { id: string; email: string; roles: string[] } | null
        };
    });
