import bcrypt from "bcrypt";
import crypto from "crypto";

export const hashPassword = async (password: string) => {
    return await bcrypt.hash(password, 10);
};

export const comparePassword = async (password: string, hash: string) => {
    return await bcrypt.compare(password, hash);
};

export const generateRefreshToken = (accessToken: string) => {
    // Hash of access token as per user requirement
    return crypto.createHash("sha256").update(accessToken).digest("hex");
};
