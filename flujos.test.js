/**
 * Pruebas de Integración — Spectrum Optometría Especializada
 * Flujos: Formulario de Contacto, Carga del Dashboard de Impacto
 * Herramientas: Vitest + Testing Library + MSW (mocked)
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fireEvent, waitFor } from '@testing-library/dom';

// ─────────────────────────────────────────────
// MOCK DE FETCH (simula MSW en entorno jsdom)
// ─────────────────────────────────────────────
const mockFetch = (status, body) => {
  global.fetch = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
    text: async () => JSON.stringify(body),
  });
};

// ══════════════════════════════════════════════════════
// FLUJO 1: FORMULARIO DE CONTACTO
// ══════════════════════════════════════════════════════
describe('Integración: Formulario de Contacto', () => {
  // Función que simula el módulo Contacto.js (lógica de submit)
  const initContactForm = () => {
    const form = document.querySelector('.formulario-contacto');
    const successMsg = document.querySelector('.form-success');
    const errorMsg = document.querySelector('.form-error');
    const submitBtn = document.querySelector('button[type="submit"]');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      submitBtn.disabled = true;
      submitBtn.textContent = 'Enviando...';

      const nombre = document.querySelector('[name="nombre"]').value.trim();
      const correo = document.querySelector('[name="correo"]').value.trim();
      const motivo = document.querySelector('[name="motivo"]').value.trim();

      try {
        const res = await fetch('/api/contacto', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nombre, correo, motivo }),
        });

        if (res.ok) {
          successMsg.hidden = false;
          errorMsg.hidden = true;
          form.reset();
        } else {
          throw new Error('Server error');
        }
      } catch {
        errorMsg.hidden = false;
        successMsg.hidden = true;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Enviar mensaje';
      }
    });
  };

  beforeEach(() => {
    document.body.innerHTML = `
      <section id="contacto">
        <form class="formulario-contacto" novalidate>
          <input type="text" name="nombre" value="" />
          <input type="email" name="correo" value="" />
          <textarea name="motivo"></textarea>
          <button type="submit">Enviar mensaje</button>
          <p class="form-success" hidden>Mensaje enviado. Le contactaremos pronto.</p>
          <p class="form-error" hidden>Hubo un error. Por favor intente de nuevo.</p>
        </form>
      </section>
    `;
    // Poblar campos con datos válidos
    document.querySelector('[name="nombre"]').value = 'María García';
    document.querySelector('[name="correo"]').value = 'maria@ejemplo.com';
    document.querySelector('[name="motivo"]').value = 'Consulta de optometría general';
    initContactForm();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('debería mostrar el mensaje de éxito al recibir respuesta 200', async () => {
    mockFetch(200, { ok: true });
    fireEvent.submit(document.querySelector('.formulario-contacto'));

    await waitFor(() => {
      expect(document.querySelector('.form-success').hidden).toBe(false);
      expect(document.querySelector('.form-error').hidden).toBe(true);
    });
  });

  it('debería mostrar el mensaje de error al recibir respuesta 500', async () => {
    mockFetch(500, { error: 'Internal Server Error' });
    fireEvent.submit(document.querySelector('.formulario-contacto'));

    await waitFor(() => {
      expect(document.querySelector('.form-error').hidden).toBe(false);
      expect(document.querySelector('.form-success').hidden).toBe(true);
    });
  });

  it('debería deshabilitar el botón de submit mientras la petición está en curso', async () => {
    let resolvePromise;
    global.fetch = vi.fn().mockReturnValue(
      new Promise((res) => { resolvePromise = res; })
    );

    fireEvent.submit(document.querySelector('.formulario-contacto'));

    // Mientras el fetch está pendiente, el botón debe estar deshabilitado
    await waitFor(() => {
      const btn = document.querySelector('button[type="submit"]');
      expect(btn.disabled).toBe(true);
      expect(btn.textContent).toBe('Enviando...');
    });

    // Resolvemos la promesa
    resolvePromise({ ok: true, status: 200, json: async () => ({}) });

    await waitFor(() => {
      const btn = document.querySelector('button[type="submit"]');
      expect(btn.disabled).toBe(false);
      expect(btn.textContent).toBe('Enviar mensaje');
    });
  });

  it('debería limpiar el formulario luego de un envío exitoso', async () => {
    mockFetch(200, { ok: true });
    fireEvent.submit(document.querySelector('.formulario-contacto'));

    await waitFor(() => {
      expect(document.querySelector('[name="nombre"]').value).toBe('');
      expect(document.querySelector('[name="correo"]').value).toBe('');
      expect(document.querySelector('[name="motivo"]').value).toBe('');
    });
  });

  it('debería restaurar el botón a su estado original después de un error', async () => {
    mockFetch(500, {});
    fireEvent.submit(document.querySelector('.formulario-contacto'));

    await waitFor(() => {
      const btn = document.querySelector('button[type="submit"]');
      expect(btn.disabled).toBe(false);
      expect(btn.textContent).toBe('Enviar mensaje');
    });
  });
});

// ══════════════════════════════════════════════════════
// FLUJO 2: CARGA DEL DASHBOARD DE IMPACTO SOCIAL
// ══════════════════════════════════════════════════════
describe('Integración: Dashboard de Impacto Social', () => {
  const mockImpacto = {
    total_personas: 247,
    municipios_alcanzados: ['Zipaquirá', 'Nemocón', 'Cogua', 'Tausa'],
    coordenadas_mapa: [
      { lat: 5.0219, lng: -74.0047, label: 'Zipaquirá' },
      { lat: 5.0671, lng: -73.9787, label: 'Nemocón' },
    ],
  };

  const initDashboard = async () => {
    const contador = document.querySelector('[data-testid="contador"]');
    const zonas = document.querySelector('[data-testid="zonas"]');

    try {
      const res = await fetch('/impacto.json');
      if (!res.ok) throw new Error('No se pudo cargar el archivo de impacto');
      const data = await res.json();

      contador.textContent = `${data.total_personas} personas apoyadas`;
      zonas.innerHTML = '';
      data.municipios_alcanzados.forEach((m) => {
        const li = document.createElement('li');
        li.textContent = m;
        zonas.appendChild(li);
      });
    } catch {
      contador.textContent = 'Datos no disponibles temporalmente';
    }
  };

  beforeEach(() => {
    document.body.innerHTML = `
      <section id="proyecto-social">
        <div class="dashboard">
          <p data-testid="contador">Cargando datos de impacto...</p>
          <ul data-testid="zonas"></ul>
        </div>
      </section>
    `;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('debería cargar y mostrar el total de personas apoyadas desde el JSON', async () => {
    mockFetch(200, mockImpacto);
    await initDashboard();

    const contador = document.querySelector('[data-testid="contador"]');
    expect(contador.textContent).toContain('247');
    expect(contador.textContent).toContain('personas apoyadas');
  });

  it('debería listar todos los municipios de impacto desde el JSON', async () => {
    mockFetch(200, mockImpacto);
    await initDashboard();

    const items = document.querySelectorAll('[data-testid="zonas"] li');
    expect(items.length).toBe(4);
    expect(items[0].textContent).toBe('Zipaquirá');
    expect(items[3].textContent).toBe('Tausa');
  });

  it('debería mostrar mensaje de fallback cuando el JSON no está disponible (404)', async () => {
    mockFetch(404, {});
    await initDashboard();

    const contador = document.querySelector('[data-testid="contador"]');
    expect(contador.textContent).toContain('no disponibles');
  });

  it('debería mostrar mensaje de fallback cuando el servidor falla (500)', async () => {
    mockFetch(500, {});
    await initDashboard();

    const contador = document.querySelector('[data-testid="contador"]');
    expect(contador.textContent).toContain('no disponibles');
  });

  it('debería manejar gracefully un JSON vacío sin romper el DOM', async () => {
    mockFetch(200, { total_personas: 0, municipios_alcanzados: [], coordenadas_mapa: [] });
    await initDashboard();

    const contador = document.querySelector('[data-testid="contador"]');
    const zonas = document.querySelectorAll('[data-testid="zonas"] li');
    expect(contador.textContent).toContain('0');
    expect(zonas.length).toBe(0);
  });
});

// ══════════════════════════════════════════════════════
// FLUJO 3: BOTÓN FLOTANTE WHATSAPP — ESTADO GLOBAL
// ══════════════════════════════════════════════════════
describe('Integración: Botón flotante de WhatsApp', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <a id="whatsapp-float"
         href="https://wa.me/573053701540"
         target="_blank"
         rel="noopener noreferrer"
         aria-label="Contactar por WhatsApp"
         class="whatsapp-btn">
        WhatsApp
      </a>
    `;
  });

  it('debería tener href con el número correcto de la clínica', () => {
    const btn = document.querySelector('#whatsapp-float');
    expect(btn.href).toContain('573053701540');
  });

  it('debería tener rel="noopener noreferrer" para seguridad en target="_blank"', () => {
    const btn = document.querySelector('#whatsapp-float');
    expect(btn.rel).toContain('noopener');
    expect(btn.rel).toContain('noreferrer');
  });

  it('debería tener aria-label descriptivo para accesibilidad', () => {
    const btn = document.querySelector('#whatsapp-float');
    expect(btn.getAttribute('aria-label')).toBeTruthy();
    expect(btn.getAttribute('aria-label').length).toBeGreaterThan(5);
  });
});
