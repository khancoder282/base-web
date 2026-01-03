import { Elysia, t } from "elysia";
import { swagger } from "@elysiajs/swagger";
import { authController } from "./controllers/auth.controller";
import { userController } from "./controllers/user.controller";
import { configController } from "./controllers/config.controller";
import { authHook } from "./middlewares/auth.middleware";
import { rbacMiddleware } from "./middlewares/rbac.middleware";
import { AuthService } from "./services/auth.service";
import { generateRoutesFile } from "./utils/router-generator";
import { cors } from "@elysiajs/cors";


import { loggingMiddleware } from "./middlewares/logging.middleware";

export const app = new Elysia()
  .use(cors())
  .use(loggingMiddleware)
  .onStart(({ routes }) => {
    generateRoutesFile(routes);
  })
  .use(authHook)
  .get("/", () => "Hello Elysia", {
    detail: {
      tags: ["General"],
      summary: "Endpoint kiểm tra",
      description: "Endpoint đơn giản để kiểm tra server hoạt động",
    },
  })
  // Register routes under /api
  .group("/api", (api) => api
    .use(configController)
    .use(authController)

    // Protected routes (Cần RBAC)
    .group("/auth", (auth) => auth
      .onBeforeHandle(rbacMiddleware)
      .patch("/profile", async ({ user, body }) => {
        return await AuthService.updateProfile(user!.id, body);
      }, {
        body: t.Object({
          fullName: t.Optional(t.String()),
          avatar: t.Optional(t.String())
        }),
        detail: { tags: ["Auth"], summary: "Cập nhật profile" }
      })
      .post("/change-password", async ({ user, body }) => {
        return await AuthService.changePassword(user!.id, body.oldPassword, body.newPassword);
      }, {
        body: t.Object({
          oldPassword: t.String(),
          newPassword: t.String()
        }),
        detail: { tags: ["Auth"], summary: "Đổi mật khẩu" }
      })
    )

    // User routes - cần auth và rbac
    .use(userController)
  )
  .use(
    swagger({
      documentation: {
        info: {
          title: "Base App API Documentation",
          version: "1.0.0",
          description: "API documentation cho hệ thống Base App",
        },
        tags: [
          { name: "Auth", description: "Xác thực và phân quyền" },
          { name: "Users", description: "Quản lý người dùng" },
          { name: "General", description: "Các endpoint chung" },
          { name: "Config", description: "Cấu hình hệ thống" },
        ],
        components: {
          securitySchemes: {
            bearerAuth: {
              type: "http",
              scheme: "bearer",
              bearerFormat: "JWT",
            },
          },
        },
      },
    })
  )
  .listen(Bun.env.PORT || 3000);

export type App = typeof app;


console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port} `
);
console.log(
  `📚 Swagger documentation available at http://${app.server?.hostname}:${app.server?.port}/swagger`
);

