import { db } from "../lib/db";
import { hashPassword, comparePassword, generateRefreshToken } from "../utils/auth.util";
import { sendEmail } from "../utils/email.util";
import * as jwt from "jsonwebtoken";
import { renderTemplate } from "../utils/template.util";

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";
const ACCESS_TOKEN_EXPIRES = "15m";

export class AuthService {
    static async login(email: string, password: string, userAgent?: string, ipAddress?: string) {
        const user = await db.user.findUnique({ where: { email } });
        if (!user || !user.password) {
            throw new Error("Invalid credentials");
        }

        const isMatch = await comparePassword(password, user.password);
        if (!isMatch) {
            throw new Error("Invalid credentials");
        }

        const accessToken = jwt.sign(
            { id: user.id, email: user.email, roles: user.roles },
            JWT_SECRET,
            { expiresIn: ACCESS_TOKEN_EXPIRES }
        );

        const refreshToken = generateRefreshToken(accessToken);
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + (Number(Bun.env.REFRESH_TOKEN_EXPIRES) || 7));

        await db.session.create({
            data: {
                userId: user.id,
                refreshToken,
                expiresAt,
                userAgent,
                ipAddress,
            },
        });

        return {
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                roles: user.roles,
            },
            accessToken,
            refreshToken,
        };
    }

    static async logout(refreshToken: string) {
        await db.session.update({
            where: { refreshToken },
            data: {
                isActive: false,
            },
        });
    }

    static async refresh(oldRefreshToken: string) {
        const session = await db.session.findUnique({
            where: { refreshToken: oldRefreshToken, isActive: true },
            include: { user: true },
        });

        if (!session || !session.isActive || session.expiresAt < new Date()) {
            throw new Error("Invalid or expired refresh token");
        }

        const accessToken = jwt.sign(
            { id: session.user.id, email: session.user.email, roles: session.user.roles },
            JWT_SECRET,
            { expiresIn: ACCESS_TOKEN_EXPIRES }
        );

        const newRefreshToken = generateRefreshToken(accessToken);
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        await db.session.update({
            where: { id: session.id },
            data: {
                refreshToken: newRefreshToken,
                expiresAt,
            },
        });

        return { accessToken, refreshToken: newRefreshToken };
    }

    static async forgotPassword(email: string) {
        const user = await db.user.findUnique({ where: { email } });
        if (!user) {
            // Don't reveal user existence for security, but we'll return true
            return true;
        }

        // Generate a temporary reset token (JWT)
        const resetToken = jwt.sign({ id: user.id, type: "reset" }, JWT_SECRET, { expiresIn: "1h" });
        const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:3000"}/reset-password?token=${resetToken}`;

        const html = renderTemplate("forgot-password", {
            fullName: user.fullName || "bạn",
            email: user.email,
            resetUrl
        });

        return await sendEmail(email, "Đặt lại mật khẩu - Base App", html);
    }

    static async changePassword(userId: string, oldPass: string, newPass: string) {
        const user = await db.user.findUnique({ where: { id: userId } });
        if (!user || !user.password) throw new Error("User not found");

        const isMatch = await comparePassword(oldPass, user.password);
        if (!isMatch) throw new Error("Mật khẩu cũ không chính xác");

        const hashedNewPass = await hashPassword(newPass);
        await db.user.update({
            where: { id: userId },
            data: { password: hashedNewPass },
        });

        return true;
    }

    static async updateProfile(userId: string, data: { fullName?: string; avatar?: string }) {
        return await db.user.update({
            where: { id: userId },
            data,
        });
    }

    static async loginWithSSO(profile: {
        email: string;
        fullName?: string;
        avatar?: string;
        providerId: number;
        ssoId: string
    }, userAgent?: string, ipAddress?: string) {
        // Tìm user theo email hoặc theo provider + ssoId
        let user = await db.user.findFirst({
            where: {
                OR: [
                    { email: profile.email },
                    { AND: [{ providerId: profile.providerId }, { providerSsoId: profile.ssoId }] }
                ]
            }
        });

        if (!user) {
            // Tạo user mới nếu chưa có
            user = await db.user.create({
                data: {
                    email: profile.email,
                    fullName: profile.fullName,
                    avatar: profile.avatar,
                    providerId: profile.providerId,
                    providerSsoId: profile.ssoId,
                    isActive: true,
                    roles: ["USER"]
                }
            });
        } else {
            // Cập nhật thông tin nếu user đã tồn tại (ví dụ avatar mới)
            user = await db.user.update({
                where: { id: user.id },
                data: {
                    fullName: user.fullName || profile.fullName,
                    avatar: user.avatar || profile.avatar,
                    providerId: profile.providerId, // Link/Cập nhật providerId
                    providerSsoId: profile.ssoId
                }
            });
        }

        // Tạo Tokens và Session (copy logic từ login)
        const accessToken = jwt.sign(
            { id: user.id, email: user.email, roles: user.roles },
            JWT_SECRET,
            { expiresIn: ACCESS_TOKEN_EXPIRES }
        );

        const refreshToken = generateRefreshToken(accessToken);
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + (Number(Bun.env.REFRESH_TOKEN_EXPIRES) || 7));

        await db.session.create({
            data: {
                userId: user.id,
                refreshToken,
                expiresAt,
                userAgent,
                ipAddress,
            },
        });

        return {
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                roles: user.roles,
            },
            accessToken,
            refreshToken,
        };
    }
}
