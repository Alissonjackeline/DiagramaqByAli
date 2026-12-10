# Matriz de riesgos editable (React + TypeScript + Tailwind)

```bash
npm install
npm run dev     # desarrollo
npm run build   # producción
```

- Usa la misma clave de localStorage que la versión HTML (`matriz-riesgos-v1`), así que tus datos guardados se conservan en el mismo navegador/origen.
- Estilos con **Tailwind CSS v4** (plugin de Vite). Los colores y el punto de quiebre móvil (760 px) están en `src/index.css`, dentro de `@theme`.

## Estructura

```
src/
├── config/tabs.tsx         # registro de pestañas: para agregar una, se añade un elemento aquí
├── hooks/                  # useAutosave, useConfirm, useRiskFilters, useCanvasDraw, useMessage
├── components/
│   ├── ui/                 # Button, Field (Input/Select/Textarea), Card, Tag, TabNav, EditableTitle...
│   ├── matriz/             # FiltersCard, RisksTable, HeatMap, BarsChart, LevelSummary
│   └── tabs/               # MatrizTab, IshikawaTab, PlantUmlTab, DiagramTab
├── lib/                    # dibujo en canvas, datos, almacenamiento, lógica de riesgos (sin React)
├── styles/levels.ts        # colores por nivel de riesgo
├── types.ts
└── App.tsx                 # solo compone: estado + autoguardado + navegación
```

## Cómo se aplica SOLID

- **S**: cada archivo hace una sola cosa. Ejemplos: `useAutosave` solo guarda, `RisksTable` solo muestra la tabla, `filterRisks` (en `lib/risk.ts`) solo filtra.
- **O**: nuevas pestañas se agregan en `config/tabs.tsx` (o un diagrama en `lib/diagrams.ts`) sin tocar `App` ni `TabNav`.
- **L**: todas las pestañas se renderizan igual desde el registro (`TabDef.render`), así que son intercambiables.
- **I**: los componentes reciben solo lo que usan (p. ej. `RisksTable` recibe filas y callbacks, no todo el estado).
- **D**: `useAutosave` recibe la función de guardado por parámetro y no conoce `localStorage`; `App` le inyecta `save`.
