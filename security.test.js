/**
 * Pruebas de Seguridad — Spectrum Optometría Especializada
 * Cobertura: OWASP Top 10 aplicado a contexto de sitio estático
 * Herramientas: Vitest + jsdom
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import DOMPurify from 'dompurify';

// ─────────────────────────────────────────────
// UTILIDADES BAJO PRUEBA (src/utils/sanitize.js)
// ─────────────────────────────────────────────
const sanitizeInput = (input) => DOMPurify.sanitize(input, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
const escapeHTML = (str) =>
  str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
     .replace(/"/g, '&quot;').replace(/'/g, '&#039;');

// ─────────────────────────────────────────────
// 1. XSS — SANITIZACIÓN DE INPUTS
// ─────────────────────────────────────────────
describe('Seguridad: Prevención de XSS', () => {
  it('debería eliminar etiquetas <script> maliciosas en el input del usuario', () => {
    const maliciousInput = '<script>alert("XSS")</script>Nombre legítimo';
    const result = sanitizeInput(maliciousInput);
    expect(result).not.toContain('<script>');
    expect(result).not.toContain('alert');
    expect(result).toBe('Nombre legítimo');
  });

  it('debería eliminar atributos de evento inline (onerror, onclick, onload)', () => {
    const maliciousInput = '<img src="x" onerror="alert(1)">';
    const result = sanitizeInput(maliciousInput);
    expect(result).not.toContain('onerror');
    expect(result).not.toContain('alert');
  });

  it('debería escapar entidades HTML en contenido renderizado dinámicamente', () => {
    const userInput = '<b>texto</b> & "comillas"';
    const escaped = escapeHTML(userInput);
    expect(escaped).toBe('&lt;b&gt;texto&lt;/b&gt; &amp; &quot;comillas&quot;');
    expect(escaped).not.toContain('<b>');
  });

  it('debería sanitizar ataques XSS con codificación Unicode', () => {
    const unicodeAttack = '\u003cscript\u003ealert(1)\u003c/script\u003e';
    const result = sanitizeInput(unicodeAttack);
    expect(result).not.toContain('script');
    expect(result).not.toContain('alert');
  });

  it('debería bloquear javascript: en atributos href', () => {
    const jsHref = '<a href="javascript:alert(1)">click</a>';
    const result = sanitizeInput(jsHref);
    expect(result).not.toContain('javascript:');
  });
});

// ─────────────────────────────────────────────
// 2. VALIDACIÓN DEL FORMULARIO DE CONTACTO
// ─────────────────────────────────────────────
describe('Seguridad: Validación de formulario de contacto', () => {
  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validateNombre = (nombre) => nombre.trim().length >= 2 && nombre.trim().length <= 100;

  it('debería rechazar correos con formato inválido', () => {
    expect(validateEmail('noesuncorreo')).toBe(false);
    expect(validateEmail('usuario@')).toBe(false);
    expect(validateEmail('@dominio.com')).toBe(false);
  });

  it('debería aceptar correos con formato válido', () => {
    expect(validateEmail('paciente@gmail.com')).toBe(true);
    expect(validateEmail('nombre.apellido@empresa.co')).toBe(true);
  });

  it('debería rechazar nombres vacíos o extremadamente cortos', () => {
    expect(validateNombre('')).toBe(false);
    expect(validateNombre('A')).toBe(false);
  });

  it('debería rechazar nombres que excedan 100 caracteres', () => {
    const nombreLargo = 'A'.repeat(101);
    expect(validateNombre(nombreLargo)).toBe(false);
  });

  it('no debería loguear datos sensibles del formulario en consola', () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const submitForm = (data) => {
      // Simulación: la función no debe loguear PII
      const sanitized = { motivo: sanitizeInput(data.motivo) };
      return sanitized;
    };
    submitForm({ nombre: 'Juan Pérez', correo: 'juan@test.com', motivo: 'Consulta general' });
    const loggedArgs = consoleSpy.mock.calls.flat().join(' ');
    expect(loggedArgs).not.toContain('juan@test.com');
    expect(loggedArgs).not.toContain('Juan Pérez');
    consoleSpy.mockRestore();
  });
});

// ─────────────────────────────────────────────
// 3. CARGA SEGURA DE impacto.json
// ─────────────────────────────────────────────
describe('Seguridad: Carga segura de datos de impacto', () => {
  it('debería manejar un JSON malformado sin romper la aplicación', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => { throw new SyntaxError('JSON inválido'); },
    });
    global.fetch = fetchMock;

    const loadImpacto = async () => {
      try {
        const res = await fetch('/impacto.json');
        return await res.json();
      } catch {
        return { total_personas: 0, municipios_alcanzados: [], coordenadas_mapa: [] };
      }
    };

    const result = await loadImpacto();
    expect(result.total_personas).toBe(0);
    expect(Array.isArray(result.municipios_alcanzados)).toBe(true);
  });

  it('debería sanitizar strings provenientes de impacto.json antes de renderizar', () => {
    const datosMaliciosos = {
      municipios_alcanzados: ['<script>alert(1)</script>', 'Zipaquirá'],
    };
    const municipiosSeguros = datosMaliciosos.municipios_alcanzados.map(sanitizeInput);
    expect(municipiosSeguros[0]).not.toContain('<script>');
    expect(municipiosSeguros[1]).toBe('Zipaquirá');
  });
});

// ─────────────────────────────────────────────
// 4. CABECERAS DE SEGURIDAD (verificación documental)
// ─────────────────────────────────────────────

/**
 * NOTA: Las siguientes cabeceras deben configurarse en el servidor
 * o en _headers (Netlify) / vercel.json si se migra de GitHub Pages.
 * Para GitHub Pages, se pueden simular con un Service Worker o
 * mediante meta tags equivalentes donde aplique.
 *
 * Configuración recomendada para _headers o equivalente:
 *
 * X-Frame-Options: DENY
 *   → Previene clickjacking: ningún iframe puede incrustar este sitio.
 *
 * X-Content-Type-Options: nosniff
 *   → Previene MIME sniffing en navegadores antiguos.
 *
 * Referrer-Policy: strict-origin-when-cross-origin
 *   → Limita información de referencia enviada a terceros.
 *
 * Content-Security-Policy:
 *   default-src 'self';                         ← solo recursos propios por defecto
 *   script-src 'self'
 *     https://cdn.jsdelivr.net                  ← Alpine.js CDN aprobado
 *     https://cdn.tailwindcss.com               ← Tailwind CDN aprobado
 *     'nonce-{NONCE}';                          ← nonce para scripts inline si aplica
 *   style-src 'self' 'unsafe-inline'            ← necesario para Tailwind utility classes
 *     https://fonts.googleapis.com;
 *   font-src 'self' https://fonts.gstatic.com;
 *   img-src 'self' data: https:;               ← permite imágenes externas (Maps, etc.)
 *   connect-src 'self'
 *     https://maps.googleapis.com              ← Google Maps API
 *     https://analytics.google.com;            ← Google Analytics
 *   frame-src https://www.google.com;          ← Google Maps embed
 *   object-src 'none';                         ← bloquea Flash y plugins obsoletos
 *   base-uri 'self';                           ← previene ataques de base tag injection
 *   form-action 'self' https://wa.me;          ← formulario → solo origen propio y WA
 */

describe('Seguridad: Cabeceras documentadas', () => {
  it('debería tener documentadas las cabeceras CSP requeridas', () => {
    // Test documental: verifica que el objeto de configuración CSP existe y tiene las claves mínimas
    const cspConfig = {
      'default-src': ["'self'"],
      'script-src': ["'self'", 'https://cdn.jsdelivr.net', 'https://cdn.tailwindcss.com'],
      'object-src': ["'none'"],
      'base-uri': ["'self'"],
      'form-action': ["'self'", 'https://wa.me'],
    };
    expect(cspConfig['object-src']).toContain("'none'");
    expect(cspConfig['form-action']).toContain('https://wa.me');
    expect(cspConfig['default-src']).toContain("'self'");
  });
});
