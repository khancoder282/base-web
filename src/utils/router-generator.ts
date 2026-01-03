import { writeFileSync, mkdirSync, existsSync, readFileSync } from "fs";
import { join } from "path";

const ignorePaths = ["/swagger"];

export const generateRoutesFile = (routes: any[]) => {
    try {
        const tmpDir = join(process.cwd(), "tmp");
        if (!existsSync(tmpDir)) {
            mkdirSync(tmpDir);
        }

        const routeMap: Record<string, Set<string>> = {};
        const rawPaths = Array.from(new Set(routes.map(r => r.path)));

        const addPathMethod = (p: string, m: string) => {
            if (!routeMap[p]) routeMap[p] = new Set();
            routeMap[p].add(m);
        };

        routes.forEach(route => {
            const { path, method } = route;
            addPathMethod(path, method);

            const segments = path.split("/").filter(Boolean);
            if (rawPaths.some(rp => rp !== "/" && rp.startsWith("/"))) {
                addPathMethod("/**", method);
            }

            let current = "";
            for (let i = 0; i < segments.length; i++) {
                current += `/${segments[i]}`;
                const prefixWithSlash = current === "/" ? "/" : current + "/";
                if (rawPaths.some(rp => rp.startsWith(prefixWithSlash))) {
                    addPathMethod(`${current}/**`, method);
                }
            }
        });

        const sortedPaths = Object.keys(routeMap).sort();
        const output: Record<string, string[]> = {};
        sortedPaths.forEach(p => {
            output[p] = Array.from(routeMap[p]).sort();
        });

        const content = `// This file is auto-generated. Do not edit manually.
export const router = {
${sortedPaths.filter(p => !ignorePaths.find(ip => p.startsWith(ip)) && !["/", "/**"].includes(p)).map(p => `    "${p}": ${JSON.stringify(output[p])}`).join(",\n")}
} as const;

export type AppRouter = typeof router;
export type RouterPath = keyof AppRouter;

export type RouterPermissions = {
    [K in RouterPath]?: AppRouter[K][number][];
};
`;

        const routerPath = join(tmpDir, "router.ts");
        let existingContent = "";
        if (existsSync(routerPath)) {
            existingContent = readFileSync(routerPath, "utf-8");
        }

        if (existingContent !== content) {
            writeFileSync(routerPath, content);
            console.log("📝 Đã cập nhật tmp/router.ts với strict types.");
        }
    } catch (error) {
        console.error("❌ Lỗi khi tạo file router:", error);
    }
};
