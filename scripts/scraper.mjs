import 'dotenv/config';
import { z } from "zod/v4";
import { localBrowser, Stagehand } from "@browserbasehq/stagehand";

const browser = await localBrowser.launch({ headless: true });

const stagehand = await Stagehand.create({
    browser,
    model: {
        modelName: process.env.MODEL_NAME || "google/gemini-3.6-flash",
        apiKey: process.env.OPENAI_API_KEY,
    },
    logging: { level: "info", format: "pretty" },
});

const page = await browser.context.activePage();

if (!page) throw new Error("Stagehand initialized without an active page");

await page.goto("https://www.microsoft.com/en-us/procurement/supplier-conduct.aspx");

const result = await stagehand.extract(
    "Busca el documento oficial del Código de Conducta para Proveedores (Supplier Code of Conduct). Necesito que extraigas la dirección web real (URL) del documento.",
    z.object({
        url_documento: z.string().describe("OBLIGATORIO: Debe ser una URL absoluta y completa que comience con 'https://'. Extrae el valor del atributo 'href' del enlace. NO devuelvas números de ID internos. Si el código está en el texto de la página, devuelve la URL actual."),
        formato: z.string().describe("El formato del documento: 'pdf', 'html', 'doc'")
    }),
);

console.log("Documento encontrado:", JSON.stringify(result.data));

await stagehand.close();
await browser.close();