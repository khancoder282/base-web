// This file is auto-generated. Do not edit manually.
export const router = {
    "/*": ["OPTIONS"],
    "/api/**": ["DELETE","GET","PATCH","POST"],
    "/api/auth/**": ["GET","PATCH","POST"],
    "/api/auth/change-password": ["POST"],
    "/api/auth/forgot-password": ["POST"],
    "/api/auth/login": ["POST"],
    "/api/auth/logout": ["POST"],
    "/api/auth/me": ["GET"],
    "/api/auth/profile": ["PATCH"],
    "/api/auth/refresh": ["POST"],
    "/api/config": ["GET"],
    "/api/users/": ["GET","POST"],
    "/api/users/**": ["DELETE","GET","PATCH","POST"],
    "/api/users/:id": ["DELETE","PATCH"]
} as const;

export type AppRouter = typeof router;
export type RouterPath = keyof AppRouter;

export type RouterPermissions = {
    [K in RouterPath]?: AppRouter[K][number][];
};
