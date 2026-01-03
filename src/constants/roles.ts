import type { RouterPermissions } from "../../tmp/router";

export const ROLES: Record<string, RouterPermissions | undefined> = {
    ADMIN: undefined,
    USER: {
        "/api/auth/login": ["POST"],
        "/api/auth/change-password": ["POST"],
    },
    MANAGER: {
        "/api/auth/**": [],
        "/api/users/**": [],
    },
};
