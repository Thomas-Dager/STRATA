# STRATA — Museo Paleontológico Interactivo

**STRATA** es una aplicación web educativa y gamificada sobre dinosaurios, eras geológicas, eventos evolutivos y paleontología actual, diseñada para jóvenes y adultos curiosos con estética de **Museo Moderno Editorial (Dark Mode)**.

---

## Arquitectura y Stack

- **Core:** Next.js 15 (App Router) + React 19 + TypeScript (`strict: true`)
- **Estilos y Animación:** Tailwind CSS v4 + Framer Motion + Lucide Icons
- **Base de Datos Local:** SQLite (`prisma/dev.db`) + Prisma ORM v6 (persistencia para un solo usuario local sin login obligatorio, más exportación/importación portátil en JSON)
- **IA Contextual:** Google Gemini API mediante el SDK oficial `@google/genai` (Interactions API en streaming). Modelo por defecto: `gemini-3.8-flash` (actualizado desde el modelo heredado `gemini-2.5-flash` descrito en el borrador inicial)
- **Imágenes Híbridas:**
  1. Paleoarte local en `/public/images/paleoart/<slug>.webp` con láminas científicas SVG de museo por clado como fallback limpio sin imágenes rotas.
  2. Evidencia fósil real desde **Wikimedia Commons** con caché persistente en SQLite (`MediaCache`) y atribución legal completa.

---

## Instalación y Uso Local

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**
   Copia `.env.example` a `.env` y `.env.local`:
   ```env
   DATABASE_URL="file:./dev.db"
   GEMINI_API_KEY="tu_clave_de_google_ai_studio"
   GEMINI_MODEL="gemini-3.8-flash"
   ```
   > Si `GEMINI_API_KEY` está vacía, toda la aplicación funciona normalmente y el panel del Paleontólogo IA muestra un aviso limpio sin errores.

3. **Inicializar base de datos SQLite y cargar el catálogo científico:**
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```
   *(En Windows con PowerShell restringido, usa `npm.cmd` y `npx.cmd`.)*

4. **Precargar caché de fósiles reales desde Wikimedia Commons (opcional):**
   ```bash
   npm run media:sync
   ```

5. **Ejecutar en desarrollo o producción:**
   ```bash
   npm run dev
   # o para producción local:
   npm run build && npm run start
   ```

---

## Añadir Paleoarte Propio

Coloca archivos `.webp` (recomendado 16:10) en `public/images/paleoart/` con el `slug` exacto de cada especie (consulta `public/images/paleoart/README.md`).

---

## Respaldo de Progreso

- **Desde la UI:** Abre **"Respaldo JSON / Perfil"** en la barra lateral o superior para exportar un `.json` con tu XP, racha, especies excavadas, lecciones e historial de chat, o restaurarlo en cualquier momento.
- **Directo en disco:** Respalda el archivo `prisma/dev.db`.

---

## Pruebas y Calidad

```bash
npm test          # Ejecuta la suite unitaria con Vitest
npm run lint      # Verifica reglas ESLint / Next.js
npm run build     # Compilación de producción
```
