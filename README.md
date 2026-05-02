# Herramienta de benchmarking dinámico

Aplicación web (Next.js) para **definir una rúbrica**, **parametrizar la escala de evaluación**, **comparar marcas** y **tabular resultados** de estudios de benchmarking. Los datos se guardan en el navegador (**localStorage**); no requiere servidor propio.

**Autoría académica:** Mariana Escobar Peralta · Jorge Andrés Ramírez Sierra · Máster en Diseño de Experiencia de Usuario (UNIR) · 2026.

### Inicio rápido

```bash
npm install
npm run dev
```

Abre en el navegador [http://localhost:3000](http://localhost:3000). Para servir la versión compilada: `npm run build` y luego `npm start`.

---

## Requisitos en tu computadora

- **Node.js** 20 o superior ([nodejs.org](https://nodejs.org/))
- **npm** (incluido con Node)

Comprueba la versión:

```bash
node -v
npm -v
```

---

## Cómo clonar y ejecutar el proyecto

1. **Clona** el repositorio (sustituye la URL por la de tu remoto):

   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd SOFTWARE
   ```

   Si la carpeta del proyecto tiene otro nombre, usa `cd <nombre-de-la-carpeta>`.

2. **Instala dependencias** (solo la primera vez o tras cambiar `package.json`):

   ```bash
   npm install
   ```

3. **Arranca el servidor de desarrollo**:

   ```bash
   npm run dev
   ```

4. **Abre el navegador** en [http://localhost:3000](http://localhost:3000).

5. **Compilar para producción** (opcional):

   ```bash
   npm run build
   npm start
   ```

   Por defecto la app servida con `npm start` suele estar en el puerto **3000**.

---

## Qué puedes hacer en la aplicación

| Área | Descripción |
|------|-------------|
| **Estudio** | Título, personas que realizan el estudio y descripción del contexto. |
| **Rúbrica** | Añadir o quitar **macros** y **subcategorías**; la matriz y los gráficos se actualizan al vuelo. |
| **Escala** | Rango numérico (mín./máx.), paso de los inputs y **franjas cualitativas** (etiquetas + intervalos) para colores y leyendas. |
| **Marcas** | Columnas dinámicas con nombre, color HEX para gráficos y puntuaciones por celda. |
| **Exportar** | **CSV** (solo tabla de puntuaciones), **JSON** (copia completa del estudio), **PDF** (informe con metadatos y tabla), **SVG/PNG** de cada gráfico (nombres según título del estudio y marcas). |
| **Importar** | **CSV**: reconstruye rúbrica y marcas a partir de las filas y columnas del archivo (útil para compartir la matriz). **JSON**: restaura todo el estudio tal cual se exportó. |

### CSV frente a JSON

- **CSV** · Pensado para intercambiar la **matriz** con quien use la misma convención de columnas (`Macro`, `Subcategoría`, luego una columna por marca). Al importar se **regeneran IDs** de marcas y categorías; el **título, autores, descripción y escala** del estado actual se mantienen salvo que sobrescribas desde JSON.
- **JSON** · Copia **completa** (metadatos, rúbrica, escala, marcas, colores y notas). Es la opción recomendada para **backup** o para pasar el estudio a otra persona sin pérdida de estructura interna.

El CSV exportado incluye **BOM UTF-8** para abrirlo bien en Excel.

### Archivos de gráficos (SVG / PNG)

Los nombres incluyen **prefijo del tipo de gráfico**, opcionalmente **slug del título del estudio** (campo “Título del estudio”), las **marcas** reflejadas en ese archivo (para radar y barras: solo las marcas visibles en el panel; para mapa de calor: todas), más **fecha y hora** para evitar colisiones (`radar-benchmark-mi-estudio-cecotec-2026-05-01-143055`). Si solo hay una marca visible en radar/barras, aparecerá su nombre en el archivo (p. ej. `cecotec`). Los **PNG** se generan como captura del bloque con la misma tipografía **Poppins** que la interfaz; los **SVG** incluyen referencia a Google Fonts para verse coherentes al abrirlos fuera del navegador.

---

## Scripts npm

| Comando | Uso |
|---------|-----|
| `npm run dev` | Desarrollo con recarga en caliente. |
| `npm run build` | Genera la versión optimizada. |
| `npm start` | Sirve la build (tras `npm run build`). |
| `npm run lint` | Ejecuta ESLint. |

---

## Privacidad y datos

Todo queda en **este navegador**. Si borras datos del sitio o usas otro equipo, necesitas exportar **JSON** (o CSV + volver a configurar rúbrica/escala).

---

## Ideas y mejoras futuras (recomendaciones)

Propuestas opcionales para evolucionar la herramienta; puedes priorizar las que encajen con vuestro flujo de trabajo:

1. **Validación de escala** · Avisar si las franjas cualitativas no cubren todo el rango numérico o se solapan de forma conflictiva.
2. **Plantillas de rúbrica** · Guardar y cargar perfiles (p. ej. “e-commerce”, “apps B2B”) sin tocar el resto del estudio.
3. **Exportación Excel (.xlsx)** · Para equipos que trabajan solo en hojas de cálculo con formato complejo.
4. **Backend opcional** · Sincronización en la nube o en red interna para equipos distribuidos (implica autenticación y políticas de datos).
5. **Historial / versiones** · Registro de cambios o “snapshots” antes de importar un archivo grande.
6. **Modo presentación** · Vista limpia solo lectura para defender el benchmark en clase o con stakeholders.
7. **Informe PDF enriquecido** · Incrustar capturas de gráficos automáticamente o plantillas institucionales UNIR.

Si querés, esto se puede convertir en roadmap priorizado según tiempo de desarrollo y evaluación del curso.

---

## Licencia y uso

Proyecto académico. Conservá los créditos de autoría si republicás o derivás el trabajo.
