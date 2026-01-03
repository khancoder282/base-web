import { Elysia, t } from "elysia";
import { UserService } from "../services/user.service";

import { rbacMiddleware } from "../middlewares/rbac.middleware";

export const userController = new Elysia({ prefix: "/users", tags: ["Users"] })
    .onBeforeHandle(rbacMiddleware)
    .get("/", async ({ query }) => {
        return await UserService.getUsers({
            query: query.q,
            role: query.role,
            isActive: query.isActive === "true" ? true : query.isActive === "false" ? false : undefined,
            page: query.page ? parseInt(query.page) : 1,
            limit: query.limit ? parseInt(query.limit) : 10
        });
    }, {
        query: t.Object({
            q: t.Optional(t.String()),
            role: t.Optional(t.String()),
            isActive: t.Optional(t.String()),
            page: t.Optional(t.String()),
            limit: t.Optional(t.String())
        }),
        detail: { tags: ["Users"], summary: "Tìm kiếm người dùng nâng cao" }
    })
    .post("/", async ({ body }) => {
        return await UserService.createUser(body);
    }, {
        body: t.Object({
            email: t.String(),
            password: t.String(),
            fullName: t.Optional(t.String()),
            roles: t.Optional(t.Array(t.String())),
            providerId: t.Number()
        }),
        detail: { tags: ["Users"], summary: "Thêm người dùng mới" }
    })
    .patch("/:id", async ({ params, body }) => {
        return await UserService.updateUser(params.id, body);
    }, {
        body: t.Object({
            email: t.Optional(t.String()),
            password: t.Optional(t.String()),
            fullName: t.Optional(t.String()),
            isActive: t.Optional(t.Boolean()),
            roles: t.Optional(t.Array(t.String()))
        }),
        detail: { tags: ["Users"], summary: "Cập nhật người dùng" }
    })
    .delete("/:id", async ({ params }) => {
        return await UserService.deleteUser(params.id);
    }, {
        detail: { tags: ["Users"], summary: "Xoá người dùng" }
    });
