import { Elysia } from "elysia";
import { db as prisma } from "../lib/db";

export const loggingMiddleware = (app: Elysia) =>
    app
        .derive(() => {
            return {
                startTime: performance.now()
            };
        })
        .onAfterHandle(async ({ request, store, set, body, query, params, path, request: { method }, startTime, route, response }) => {
            // Only log if the route is defined in our router
            if (!path.startsWith("/api")) return;

            const duration = performance.now() - startTime;

            // Extract user from store if available (set by auth middleware)
            const user = (store as any).user;

            let ip = request.headers.get("x-forwarded-for") || "unknown";
            if (ip === "unknown" && (request as any).server?.requestIP) {
                ip = (request as any).server?.requestIP(request)?.address || "unknown";
            }

            const userAgent = request.headers.get("user-agent");

            const sanitize = (data: any): any => {
                if (!data || typeof data !== 'object') return data;
                const sensitiveKeys = ['password', 'token', 'accessToken', 'refreshToken', 'secret'];
                const copy = Array.isArray(data) ? [...data] : { ...data };

                if (Array.isArray(copy)) {
                    return copy.map(item => sanitize(item));
                }

                for (const key in copy) {
                    if (sensitiveKeys.includes(key)) {
                        copy[key] = '***';
                    } else if (typeof copy[key] === 'object') {
                        copy[key] = sanitize(copy[key]);
                    }
                }
                return copy;
            };

            // Fire-and-forget logging (don't await)
            prisma.auditLog.create({
                data: {
                    userId: user?.id,
                    method,
                    path,
                    statusCode: typeof set.status === 'number' ? set.status : 200,
                    duration,
                    ipAddress: ip,
                    userAgent,
                    body: body ? sanitize(body) : undefined,
                    responseBody: response ? sanitize(response) : undefined,
                    query: query ? sanitize(query) : undefined,
                    params: params ? sanitize(params) : undefined,
                }
            }).catch(error => {
                console.error("Failed to write audit log:", error);
            });
        });
