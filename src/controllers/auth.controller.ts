import { Elysia, t } from "elysia";
import { AuthService } from "../services/auth.service";

import { authHook } from "../middlewares/auth.middleware";

export const authController = new Elysia({ prefix: "/auth", tags: ["Auth"] })
    .use(authHook)
    .post("/login", async ({ body, cookie: { accessToken, refreshToken } }) => {
        const { email, password } = body as any;
        const result = await AuthService.login(email, password);

        // Set cookies
        accessToken.value = result.accessToken;
        accessToken.httpOnly = true;
        accessToken.maxAge = 15 * 60; // 15m
        accessToken.path = "/";

        refreshToken.value = result.refreshToken;
        refreshToken.httpOnly = true;
        refreshToken.maxAge = Number(Bun.env.REFETCH_TOKEN_MAX_DAY || "7") * 24 * 60 * 60; // 7d
        refreshToken.path = "/";

        return result;
    }, {
        body: t.Object({
            email: t.String(),
            password: t.String()
        }),
        detail: { tags: ["Auth"], summary: "Đăng nhập" }
    })
    .post("/refresh", async ({ cookie: { refreshToken, accessToken } }) => {
        const token = refreshToken.value;
        if (!token || typeof token !== 'string') throw new Error("No refresh token");

        const result = await AuthService.refresh(token);

        accessToken.value = result.accessToken;
        refreshToken.value = result.refreshToken;

        return result;
    }, {
        cookie: t.Object({
            refreshToken: t.String()
        }),
        detail: { tags: ["Auth"], summary: "Lấy lại access token mới" }
    })
    .post("/forgot-password", async ({ body }) => {
        const { email } = body as any;
        return await AuthService.forgotPassword(email);
    }, {
        body: t.Object({ email: t.String() }),
        detail: { tags: ["Auth"], summary: "Quên mật khẩu" }
    })
    .get("/me", async ({ user }) => {
        if (!user) throw new Error("Unauthorized");
        return user;
    }, {
        detail: { tags: ["Auth"], summary: "Lấy thông tin người dùng hiện tại" }
    })
    .post("/logout", async ({ cookie: { accessToken, refreshToken } }) => {
        accessToken.remove();
        await AuthService.logout(refreshToken.value as string);
        refreshToken.remove();
        return { success: true };
    }, {
        detail: { tags: ["Auth"], summary: "Đăng xuất" }
    });

// Đăng ký SSO Routes động
import { getEnabledSSOProviders, PROVIDERS } from "../constants/providers";
import { ssoConfig } from "../config/sso";

const enabledProviders = getEnabledSSOProviders();

enabledProviders.forEach(provider => {
    authController
        .get(`/sso/${provider}`, async ({ cookie: { ssoState, ssoCodeVerifier }, redirect }) => {
            const { Google, GitHub, MicrosoftEntraId, Apple, generateState, generateCodeVerifier } = await import("arctic");

            let url: URL;
            const state = generateState();
            ssoState.value = state;
            ssoState.path = "/";
            ssoState.httpOnly = true;
            ssoState.maxAge = 600;

            switch (provider) {
                case "google": {
                    const google = new Google(ssoConfig.google.clientId, ssoConfig.google.clientSecret, ssoConfig.google.redirectUri);
                    const codeVerifier = generateCodeVerifier();
                    ssoCodeVerifier.value = codeVerifier;
                    ssoCodeVerifier.path = "/";
                    ssoCodeVerifier.httpOnly = true;
                    ssoCodeVerifier.maxAge = 600;
                    url = google.createAuthorizationURL(state, codeVerifier, ["profile", "email"]);
                    break;
                }
                case "github": {
                    const github = new GitHub(ssoConfig.github.clientId, ssoConfig.github.clientSecret, ssoConfig.github.redirectUri);
                    url = github.createAuthorizationURL(state, ["user:email"]);
                    break;
                }
                case "microsoft": {
                    const microsoft = new MicrosoftEntraId(ssoConfig.microsoft.tenantId, ssoConfig.microsoft.clientId, ssoConfig.microsoft.clientSecret, ssoConfig.microsoft.redirectUri);
                    const codeVerifier = generateCodeVerifier();
                    ssoCodeVerifier.value = codeVerifier;
                    ssoCodeVerifier.path = "/";
                    ssoCodeVerifier.httpOnly = true;
                    ssoCodeVerifier.maxAge = 600;
                    url = microsoft.createAuthorizationURL(state, codeVerifier, ["User.Read"]);
                    break;
                }
                case "apple": {
                    const certificate = new TextEncoder().encode(ssoConfig.apple.certificate);
                    const apple = new Apple(ssoConfig.apple.clientId, ssoConfig.apple.teamId, ssoConfig.apple.keyId, certificate, ssoConfig.apple.redirectUri);
                    url = apple.createAuthorizationURL(state, ["name", "email"]);
                    break;
                }
                default:
                    throw new Error("Unsupported provider");
            }

            return redirect(url.toString());
        }, {
            detail: { tags: ["Auth"], summary: `Đăng nhập bằng ${provider} (Redirect)` }
        })
        .get(`/sso/${provider}/callback`, async ({ query, cookie: { ssoState, ssoCodeVerifier, accessToken, refreshToken }, redirect, request }) => {
            const { code, state } = query as { code: string; state: string };
            const storedState = ssoState.value as string;
            const storedVerifier = ssoCodeVerifier.value as string;

            if (!code || !state || !storedState || state !== storedState) {
                throw new Error("Invalid state or code");
            }

            const { Google, GitHub, MicrosoftEntraId, Apple } = await import("arctic");
            let profile: any;

            switch (provider) {
                case "google": {
                    const google = new Google(ssoConfig.google.clientId, ssoConfig.google.clientSecret, ssoConfig.google.redirectUri);
                    const tokens = await google.validateAuthorizationCode(code, storedVerifier);
                    const res = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
                        headers: { Authorization: `Bearer ${tokens.accessToken()}` }
                    });
                    const user: any = await res.json();
                    profile = { email: user.email, fullName: user.name, avatar: user.picture, providerId: PROVIDERS.GOOGLE, ssoId: user.sub };
                    break;
                }
                case "github": {
                    const github = new GitHub(ssoConfig.github.clientId, ssoConfig.github.clientSecret, ssoConfig.github.redirectUri);
                    const tokens = await github.validateAuthorizationCode(code);
                    const res = await fetch("https://api.github.com/user", {
                        headers: { Authorization: `Bearer ${tokens.accessToken()}` }
                    });
                    const user: any = await res.json();
                    if (!user.email) {
                        const emailRes = await fetch("https://api.github.com/user/emails", {
                            headers: { Authorization: `Bearer ${tokens.accessToken()}` }
                        });
                        const emails: any[] = await emailRes.json();
                        user.email = emails.find(e => e.primary && e.verified)?.email || emails[0].email;
                    }
                    profile = { email: user.email, fullName: user.name || user.login, avatar: user.avatar_url, providerId: PROVIDERS.GITHUB, ssoId: String(user.id) };
                    break;
                }
                case "microsoft": {
                    const microsoft = new MicrosoftEntraId(ssoConfig.microsoft.tenantId, ssoConfig.microsoft.clientId, ssoConfig.microsoft.clientSecret, ssoConfig.microsoft.redirectUri);
                    const tokens = await microsoft.validateAuthorizationCode(code, storedVerifier);
                    const res = await fetch("https://graph.microsoft.com/v1.0/me", {
                        headers: { Authorization: `Bearer ${tokens.accessToken()}` }
                    });
                    const user: any = await res.json();
                    profile = { email: user.mail || user.userPrincipalName, fullName: user.displayName, providerId: PROVIDERS.MICROSOFT, ssoId: user.id };
                    break;
                }
                case "apple": {
                    const certificate = new TextEncoder().encode(ssoConfig.apple.certificate);
                    const apple = new Apple(ssoConfig.apple.clientId, ssoConfig.apple.teamId, ssoConfig.apple.keyId, certificate, ssoConfig.apple.redirectUri);
                    const tokens = await apple.validateAuthorizationCode(code);
                    const idToken = tokens.idToken();
                    const { decodeIdToken } = await import("arctic");
                    const claims: any = decodeIdToken(idToken);
                    profile = { email: claims.email, providerId: PROVIDERS.APPLE, ssoId: claims.sub };
                    break;
                }
            }

            const result = await AuthService.loginWithSSO(profile, request.headers.get("user-agent") || undefined);
            accessToken.value = result.accessToken;
            accessToken.path = "/";
            refreshToken.value = result.refreshToken;
            refreshToken.path = "/";

            return redirect("/");
        }, {
            query: t.Object({ code: t.String(), state: t.String() }),
            detail: { tags: ["Auth"], summary: `Xử lý callback từ ${provider}` }
        });
});
