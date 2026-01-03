export const PROVIDERS = {
    LOCAL: 1,
    GOOGLE: 2,
    GITHUB: 3,
    MICROSOFT: 4,
    APPLE: 5
} as const;

export type ProviderId = typeof PROVIDERS[keyof typeof PROVIDERS];

export const SSO_PROVIDERS = ["google", "github", "microsoft", "apple"] as const;
export type SSOProvider = typeof SSO_PROVIDERS[number];

/**
 * Kiểm tra các provider nào được cấu hình đầy đủ trong biến môi trường
 */
export const getEnabledSSOProviders = (): SSOProvider[] => {
    const enabled: SSOProvider[] = [];

    if (Bun.env.GOOGLE_CLIENT_ID && Bun.env.GOOGLE_CLIENT_SECRET) enabled.push("google");
    if (Bun.env.GITHUB_CLIENT_ID && Bun.env.GITHUB_CLIENT_SECRET) enabled.push("github");
    if (Bun.env.MICROSOFT_CLIENT_ID && Bun.env.MICROSOFT_CLIENT_SECRET) enabled.push("microsoft");
    if (Bun.env.APPLE_CLIENT_ID && Bun.env.APPLE_CLIENT_SECRET) enabled.push("apple");

    return enabled;
};
