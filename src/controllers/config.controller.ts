import { Elysia } from "elysia";
import { PROVIDERS, getEnabledSSOProviders } from "../constants/providers";
import { ROLES } from "../constants/roles";

export const configController = new Elysia({ prefix: "/config", tags: ["Config"] })
    .get("", () => {
        return {
            providers: PROVIDERS,
            enabledSSO: getEnabledSSOProviders(),
            roles: Object.keys(ROLES), // Chỉ trả về tên các role
        };
    }, {
        detail: { tags: ["Config"], summary: "Lấy cấu hình hằng số của hệ thống" }
    });
