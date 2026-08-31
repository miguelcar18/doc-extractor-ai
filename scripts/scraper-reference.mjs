/*
    * Descripción: Este archivo es una referencia de cómo funciona scraper.mjs
*/

/*
    * Carga el archivo .env automáticamente
*/
import 'dotenv/config';

/*
    * Importa la librería Zod. Zod sirve para definir "esquemas" (estructuras estrictas de datos). Aquí se usa para obligar a la IA a que devuelva la información * exactamente en el formato que necesitas (como un título en texto y puntos en números), en lugar de que la IA responda con un texto desordenado.
*/
import { z } from "zod/v4";

/*
    * Importa las herramientas principales de la librería Stagehand.
    * localBrowser: Es una herramienta para abrir una instancia real de Chromium/Chrome en tu computadora (sin interfaz visible) para que el programa pueda *
    * navegar por internet.
    * Stagehand: Es la "caja de herramientas" principal que contiene los métodos para controlar el navegador y ejecutar las extracciones.
*/
import { localBrowser, Stagehand } from "@browserbasehq/stagehand";

/*
    * Inicia una instancia del navegador en segundo plano
    * headless: true significa que el navegador se ejecutará en segundo plano sin abrir el navegador como tal
*/
const browser = await localBrowser.launch({ headless: true });

/*
    * Crea el agente de Inteligencia Artificial de Stagehand y lo conecta con la instancia del navegador
    * especificandole el modelo de IA que se va a usar
    * Al dia de hoy 29/08/2026 el modelo de IA de gemini es el google/gemini-3.6-flash
*/
const stagehand = await Stagehand.create({
    browser,
    model: {
        modelName: process.env.MODEL_NAME || "google/gemini-3.6-flash",
        apiKey: process.env.OPENAI_API_KEY,
    },
    logging: { level: "info", format: "pretty" },
});

/*
    * Obtiene la pestaña o página actual que está abierta en el navegador
*/
const page = await browser.context.activePage();

/*
    * Si por alguna razón el navegador arrancó pero no hay ninguna pestaña abierta, detiene el script y lanza un error
*/
if (!page) throw new Error("Stagehand initialized without an active page");

/*
    * Abre la URL especificada
*/
await page.goto("https://news.ycombinator.com");

/*
    * Es el comando principal. Le dice a la IA: "Analiza la página actual y extrae la información basándose en las reglas que se dan abajo"
*/
const result = await stagehand.extract(
    "Extract the top 5 stories",
    z.object({
        stories: z.array(
            z.object({
                title: z.string(),
                points: z.number(),
            }),
        ),
    }),
);

/*
    * Imprime en la terminal de comandos la información estructurada que la IA logró extraer.
*/
console.log(result.data.stories);

/*
    * Cierra la instancia del navegador y libera los recursos
*/
await stagehand.close();
await browser.close();