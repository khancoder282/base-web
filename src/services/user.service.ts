import { db } from "../lib/db";
import { hashPassword } from "../utils/auth.util";

export interface UserFilter {
    query?: string;
    role?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
}

export class UserService {
    static async getUsers(filter: UserFilter) {
        const { query, role, isActive, page = 1, limit = 10 } = filter;
        const skip = (page - 1) * limit;

        const where: any = {};
        if (query) {
            where.OR = [
                { email: { contains: query, mode: "insensitive" } },
                { fullName: { contains: query, mode: "insensitive" } },
                { username: { contains: query, mode: "insensitive" } },
            ];
        }
        if (role) {
            where.roles = { has: role };
        }
        if (isActive !== undefined) {
            where.isActive = isActive;
        }

        const [users, total] = await Promise.all([
            db.user.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: "desc" },
            }),
            db.user.count({ where }),
        ]);

        return {
            users,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    static async createUser(data: any) {
        const password = data.password ? await hashPassword(data.password) : undefined;
        return await db.user.create({
            data: {
                ...data,
                password,
            },
        });
    }

    static async updateUser(id: string, data: any) {
        if (data.password) {
            data.password = await hashPassword(data.password);
        }
        return await db.user.update({
            where: { id },
            data,
        });
    }

    static async deleteUser(id: string) {
        return await db.user.delete({
            where: { id },
        });
    }
}
