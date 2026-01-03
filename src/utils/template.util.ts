import Handlebars from "handlebars";
import { readFileSync } from "fs";
import { join } from "path";

export const renderTemplate = (templateName: string, data: any) => {
    try {
        const templatePath = join(process.cwd(), "src/templates", `${templateName}.hbs`);
        const templateSource = readFileSync(templatePath, "utf-8");
        const template = Handlebars.compile(templateSource);
        return template(data);
    } catch (error) {
        console.error(`Error rendering template ${templateName}:`, error);
        throw new Error("Could not render email template");
    }
};
