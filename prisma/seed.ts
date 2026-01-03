import { db } from "../src/lib/db";
import { hashPassword } from "../src/utils/auth.util";

async function main() {
    console.log("🌱 Bắt đầu seeding...");

    const email = "k.coder.282@gmail.com";
    const fullName = "Khan Trần";
    const password = "Demo@123";

    const hashedPassword = await hashPassword(password);

    const user = await db.user.upsert({
        where: { email },
        update: {
            fullName,
            password: hashedPassword,
            roles: ["ADMIN"],
            isActive: true
        },
        create: {
            email,
            fullName,
            password: hashedPassword,
            roles: ["ADMIN"],
            providerId: 1, // Default local provider
            isActive: true
        },
    });

    console.log(`✅ Đã tạo/cập nhật tài khoản: ${user.email}`);
    console.log("✨ Seeding hoàn tất!");
}

main()
    .catch((e) => {
        console.error("❌ Lỗi seeding:", e);
        process.exit(1);
    })
    .finally(async () => {
        // Since we are using an adapter with a pool, we should ideally close it if needed,
        // but for a simple seed script prisma handle disconnect.
    });
