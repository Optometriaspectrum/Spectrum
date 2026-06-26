# Spectrum Optometría Especializada — Sitio Web

## Descripción

Sitio web completo para Spectrum Optometría Especializada, Zipaquirá.
Stack: HTML5 + Tailwind CSS (CDN) + Alpine.js (CDN). Sin build step necesario.

---

## Estructura de archivos

```
spectrum-optometria/
├── index.html          ← Sitio completo (todas las secciones)
├── impacto.json        ← Datos editables por la gerente
├── Logo_Spectrum_.jpeg ← Logo (copiar aquí)
└── tests/
    ├── unit/
    │   └── components.test.js
    ├── integration/
    │   └── flujos.test.js
    └── security/
        └── security.test.js
```

---

## Despliegue en GitHub Pages

1. Crear repositorio en GitHub (ej: `spectrum-optometria`)
2. Subir todos los archivos a la rama `main`
3. Ir a **Settings → Pages → Source → main / root**
4. El sitio estará disponible en `https://usuario.github.io/spectrum-optometria`

---

## Cómo actualizar el Dashboard de Impacto

La gerente **no necesita tocar el HTML**. Solo edita `impacto.json`:

```json
{
  "total_personas": 200,
  "municipios_alcanzados": ["Zipaquirá", "Nemocón", "Cogua", "Tausa"],
  "jornadas": 15,
  "coordenadas_mapa": [
    { "lat": 5.0219, "lng": -74.0047, "label": "Zipaquirá - Sede principal" }
  ]
}
```

Pasos:
1. Ir al repositorio en GitHub.com
2. Hacer clic en `impacto.json`
3. Hacer clic en el ícono del lápiz (editar)
4. Cambiar los números
5. Hacer clic en **Commit changes**
6. La página se actualiza automáticamente en ~1 minuto

---

## Ejecutar las pruebas

### Requisitos previos
```bash
node -v    # debe ser >= 18
npm -v     # debe ser >= 8
```

### Instalación
```bash
npm init -y
npm install --save-dev vitest @testing-library/dom @testing-library/jest-dom jsdom dompurify
```

### Configurar Vitest (`vitest.config.js`)
```js
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.js'],
  },
})
```

### Archivo de setup (`tests/setup.js`)
```js
import '@testing-library/jest-dom'
```

### Ejecutar todas las pruebas
```bash
npx vitest run
```

### Ejecutar por categoría
```bash
npx vitest run tests/unit/          # Pruebas unitarias
npx vitest run tests/integration/   # Pruebas de integración
npx vitest run tests/security/      # Pruebas de seguridad
```

### Ver cobertura
```bash
npx vitest run --coverage
```

---

## Cabeceras de seguridad recomendadas

Si en el futuro se migra a Netlify o Vercel, crear un archivo `_headers` (Netlify) con:

```
/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Content-Security-Policy: default-src 'self'; script-src 'self' https://cdn.jsdelivr.net https://cdn.tailwindcss.com 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://maps.googleapis.com https://analytics.google.com; frame-src https://www.google.com; object-src 'none'; base-uri 'self';
```

---

## Fases de escalabilidad

| Fase | Estado | Descripción |
|------|--------|-------------|
| 1 | ✅ Actual | Sitio informativo con Dashboard manual vía GitHub |
| 2 | Próxima | Agendamiento online con Google Calendar |
| 3 | Futura | Blog de salud visual para SEO local |

---

## Contacto técnico

Para soporte del sitio: optometria.spectrum@outlook.com
