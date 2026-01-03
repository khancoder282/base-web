export const ssoConfig = {
    google: {
        clientId: Bun.env.GOOGLE_CLIENT_ID || "",
        clientSecret: Bun.env.GOOGLE_CLIENT_SECRET || "",
        redirectUri: Bun.env.GOOGLE_REDIRECT_URI || "http://localhost:3000/auth/sso/google/callback",
    },
    github: {
        clientId: Bun.env.GITHUB_CLIENT_ID || "",
        clientSecret: Bun.env.GITHUB_CLIENT_SECRET || "",
        redirectUri: Bun.env.GITHUB_REDIRECT_URI || "http://localhost:3000/auth/sso/github/callback",
    },
    microsoft: {
        clientId: Bun.env.MICROSOFT_CLIENT_ID || "",
        clientSecret: Bun.env.MICROSOFT_CLIENT_SECRET || "",
        redirectUri: Bun.env.MICROSOFT_REDIRECT_URI || "http://localhost:3000/auth/sso/microsoft/callback",
        tenantId: Bun.env.MICROSOFT_TENANT_ID || "common",
    },
    apple: {
        clientId: Bun.env.APPLE_CLIENT_ID || "",
        teamId: Bun.env.APPLE_TEAM_ID || "",
        keyId: Bun.env.APPLE_KEY_ID || "",
        certificate: Bun.env.APPLE_CERTIFICATE || "", // PKCS8 certificate (private key)
        redirectUri: Bun.env.APPLE_REDIRECT_URI || "http://localhost:3000/auth/sso/apple/callback",
    }
};
