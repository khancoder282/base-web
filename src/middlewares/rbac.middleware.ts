import { ROLES } from "../constants/roles";

export const rbacMiddleware = (context: any) => {
    const { path, user, error, request } = context;
    const method = request.method;

    if (!user) {
        return error(401, "Unauthorized");
    }

    const userRoles: string[] = user.roles || [];

    // Kiểm tra từng Role của user
    for (const roleName of userRoles) {
        const permissionsConfig = ROLES[roleName];

        // Nếu roleName không tồn tại trong ROLES hoặc giá trị là undefined -> Toàn quyền (ADMIN)
        // Lưu ý: Nếu roleName có trong ROLES nhưng giá trị là undefined thì là toàn quyền.
        // Nếu roleName không có trong ROLES thì skip.
        if (!(roleName in ROLES)) continue;

        if (permissionsConfig === undefined) {
            return;
        }

        // Duyệt qua các entries của permission object
        const entries = Object.entries(permissionsConfig);
        const hasAccess = entries.some(([permPath, allowedMethods]) => {
            let isPathMatch = false;

            if (permPath.endsWith("/**")) {
                const base = permPath.slice(0, -3) || "/";
                isPathMatch = path === base || path.startsWith(base.endsWith("/") ? base : base + "/");
            } else {
                isPathMatch = path === permPath;
            }

            if (!isPathMatch) return false;

            // Kiểm tra method
            return (allowedMethods as string[]).length === 0 || (allowedMethods as string[]).includes(method);
        });


        if (hasAccess) {
            return;
        }
    }

    return error(403, "Forbidden: Bạn không có quyền truy cập endpoint này");
};
