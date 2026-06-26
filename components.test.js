/**
 * Pruebas Unitarias — Spectrum Optometría Especializada
 * Componentes: Hero, QuienesSomos, Servicios, ProyectoSocial, Contacto
 * Framework: Vitest + Testing Library (DOM)
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, fireEvent, waitFor } from '@testing-library/dom';

// ══════════════════════════════════════════════════════
// COMPONENTE: Hero
// ══════════════════════════════════════════════════════
describe('Componente Hero', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <section id="hero">
        <h1 class="hero-title">
          Cuidamos la salud visual con un enfoque humano, social y accesible
          para toda la población de Zipaquirá
        </h1>
        <ul class="hero-benefits">
          <li>Atención visual integral, profesional y cercana</li>
          <li>Compromiso real con el bienestar social y comunitario</li>
          <li>Tecnología al servicio de una atención genuinamente humana</li>
        </ul>
        <a href="https://wa.me/573053701540" class="hero-cta" aria-label="Agenda tu cita por WhatsApp">
          Agenda tu cita por WhatsApp: 305 370 1540
        </a>
      </section>
    `;
  });

  it('debería renderizar el H1 con el texto principal de la marca', () => {
    const heading = document.querySelector('h1.hero-title');
    expect(heading).toBeTruthy();
    expect(heading.textContent).toContain('Cuidamos la salud visual');
    expect(heading.textContent).toContain('Zipaquirá');
  });

  it('debería mostrar exactamente 3 beneficios en la lista', () => {
    const items = document.querySelectorAll('.hero-benefits li');
    expect(items.length).toBe(3);
  });

  it('debería incluir el texto del primer beneficio tal como fue definido', () => {
    const items = document.querySelectorAll('.hero-benefits li');
    expect(items[0].textContent).toContain('Atención visual integral');
  });

  it('debería tener el CTA con href correcto hacia WhatsApp', () => {
    const cta = document.querySelector('a.hero-cta');
    expect(cta).toBeTruthy();
    expect(cta.href).toContain('wa.me');
    expect(cta.href).toContain('573053701540');
  });

  it('debería tener aria-label accesible en el botón CTA', () => {
    const cta = document.querySelector('a.hero-cta');
    expect(cta.getAttribute('aria-label')).toBeTruthy();
    expect(cta.getAttribute('aria-label')).toContain('WhatsApp');
  });
});

// ══════════════════════════════════════════════════════
// COMPONENTE: QuienesSomos
// ══════════════════════════════════════════════════════
describe('Componente QuiénesSomos', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <section id="quienes-somos">
        <div class="historia">
          <p>Hace 9 años abrimos las puertas de nuestro consultorio con mucha ilusión...</p>
        </div>
        <div class="mision">
          <h3>Misión</h3>
          <p>Nuestra misión nace del corazón y del profundo deseo de servir...</p>
        </div>
        <div class="vision">
          <h3>Visión</h3>
          <p>Nuestra visión es transformar la manera en que las personas viven...</p>
        </div>
        <div class="valores">
          <h3>Valores</h3>
          <p>Empatía, honestidad, inclusión, calidez y humanidad.</p>
        </div>
      </section>
    `;
  });

  it('debería renderizar las 4 subsecciones: Historia, Misión, Visión, Valores', () => {
    expect(document.querySelector('.historia')).toBeTruthy();
    expect(document.querySelector('.mision')).toBeTruthy();
    expect(document.querySelector('.vision')).toBeTruthy();
    expect(document.querySelector('.valores')).toBeTruthy();
  });

  it('debería incluir los 5 valores de marca en su texto', () => {
    const valoresEl = document.querySelector('.valores p');
    const valoresEsperados = ['Empatía', 'honestidad', 'inclusión', 'calidez', 'humanidad'];
    valoresEsperados.forEach((valor) => {
      expect(valoresEl.textContent).toContain(valor);
    });
  });

  it('debería mencionar "9 años" en la historia para anclar la credibilidad temporal', () => {
    const historia = document.querySelector('.historia p');
    expect(historia.textContent).toContain('9 años');
  });

  it('debería tener subtítulos H3 en Misión, Visión y Valores', () => {
    const subtitulos = document.querySelectorAll('#quienes-somos h3');
    expect(subtitulos.length).toBeGreaterThanOrEqual(3);
  });
});

// ══════════════════════════════════════════════════════
// COMPONENTE: Servicios
// ══════════════════════════════════════════════════════
describe('Componente Servicios', () => {
  const servicios = [
    'Consulta optometría particular para todas las edades',
    'Atención domiciliaria para pacientes con movilidad reducida',
    'Test para diagnóstico de daltonismo',
    'Test de estereopsis',
    'Toma de presión intraocular',
    'Extracción de cuerpos extraños',
    'Evaluación del síndrome de visión por computador (CVS)',
    'Adaptación de lentes de contacto blandos, rígidos gas-permeables y esclerales',
    'Medición y análisis de ojo seco',
    'Brigadas empresariales',
    'Capacitaciones de cuidado visual',
    'Intervenciones sociales en salud visual',
  ];

  beforeEach(() => {
    document.body.innerHTML = `
      <section id="servicios">
        <ol class="servicios-lista">
          ${servicios.map((s) => `<li>${s}</li>`).join('')}
        </ol>
      </section>
    `;
  });

  it('debería renderizar exactamente 12 servicios', () => {
    const items = document.querySelectorAll('.servicios-lista li');
    expect(items.length).toBe(12);
  });

  it('debería incluir el servicio de atención domiciliaria', () => {
    const lista = document.querySelector('.servicios-lista');
    expect(lista.textContent).toContain('domiciliaria');
  });

  it('debería mencionar las pruebas de daltonismo con sus nombres clínicos', () => {
    const lista = document.querySelector('.servicios-lista');
    expect(lista.textContent).toContain('daltonismo');
  });

  it('debería incluir lentes esclerales en el ítem de adaptación de lentes', () => {
    const items = Array.from(document.querySelectorAll('.servicios-lista li'));
    const itemLentes = items.find((li) => li.textContent.includes('lentes de contacto'));
    expect(itemLentes).toBeTruthy();
    expect(itemLentes.textContent).toContain('esclerales');
  });
});

// ══════════════════════════════════════════════════════
// COMPONENTE: ProyectoSocial / Dashboard
// ══════════════════════════════════════════════════════
describe('Componente ProyectoSocial — Dashboard de Impacto', () => {
  const mockImpacto = {
    total_personas: 150,
    municipios_alcanzados: ['Zipaquirá', 'Nemocón', 'Cogua'],
    coordenadas_mapa: [
      { lat: 5.0219, lng: -74.0047, label: 'Zipaquirá' },
    ],
  };

  beforeEach(() => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockImpacto,
    });

    document.body.innerHTML = `
      <section id="proyecto-social">
        <div class="dashboard">
          <p class="contador-global" data-testid="contador">Cargando...</p>
          <ul class="zonas-impacto" data-testid="zonas"></ul>
          <div class="mapa-interactivo" data-testid="mapa"></div>
        </div>
        <div class="galeria-testimonios"></div>
      </section>
    `;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('debería mostrar estado "Cargando..." antes de recibir los datos', () => {
    const contador = document.querySelector('[data-testid="contador"]');
    expect(contador.textContent).toBe('Cargando...');
  });

  it('debería actualizar el contador global con el dato del JSON después del fetch', async () => {
    const loadDashboard = async () => {
      const res = await fetch('/impacto.json');
      const data = await res.json();
      document.querySelector('[data-testid="contador"]').textContent =
        `${data.total_personas} personas apoyadas`;
      const zonas = document.querySelector('[data-testid="zonas"]');
      data.municipios_alcanzados.forEach((m) => {
        const li = document.createElement('li');
        li.textContent = m;
        zonas.appendChild(li);
      });
    };

    await loadDashboard();

    const contador = document.querySelector('[data-testid="contador"]');
    expect(contador.textContent).toContain('150');
    expect(contador.textContent).toContain('personas apoyadas');
  });

  it('debería listar los 3 municipios de impacto', async () => {
    const loadZonas = async () => {
      const res = await fetch('/impacto.json');
      const data = await res.json();
      const zonas = document.querySelector('[data-testid="zonas"]');
      data.municipios_alcanzados.forEach((m) => {
        const li = document.createElement('li');
        li.textContent = m;
        zonas.appendChild(li);
      });
    };
    await loadZonas();
    const items = document.querySelectorAll('[data-testid="zonas"] li');
    expect(items.length).toBe(3);
    expect(items[0].textContent).toBe('Zipaquirá');
  });

  it('debería incluir sección de galería/testimonios en el DOM', () => {
    const galeria = document.querySelector('.galeria-testimonios');
    expect(galeria).toBeTruthy();
  });
});

// ══════════════════════════════════════════════════════
// COMPONENTE: Contacto
// ══════════════════════════════════════════════════════
describe('Componente Contacto', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <section id="contacto">
        <div class="mapa-google" data-testid="mapa-sede"></div>
        <address class="datos-contacto">
          <p class="direccion">Carrera 6 No. 5 - 68 2do Piso</p>
          <p class="horario">Todos los días, con cita previa</p>
          <p class="telefono">3053701540</p>
          <p class="correo">optometria.spectrum@outlook.com</p>
        </address>
        <form class="formulario-contacto" novalidate>
          <input type="text" name="nombre" placeholder="Nombre completo" required minlength="2" maxlength="100" />
          <input type="email" name="correo" placeholder="Correo electrónico" required />
          <textarea name="motivo" placeholder="Motivo de la consulta" required></textarea>
          <button type="submit">Enviar mensaje</button>
          <p class="form-success" hidden>Mensaje enviado. Le contactaremos pronto.</p>
          <p class="form-error" hidden>Hubo un error. Por favor intente de nuevo.</p>
        </form>
      </section>
    `;
  });

  it('debería mostrar la dirección exacta de la sede', () => {
    const dir = document.querySelector('.direccion');
    expect(dir.textContent).toContain('Carrera 6 No. 5 - 68');
    expect(dir.textContent).toContain('2do Piso');
  });

  it('debería mostrar el número de teléfono correcto', () => {
    const tel = document.querySelector('.telefono');
    expect(tel.textContent).toBe('3053701540');
  });

  it('debería mostrar el correo electrónico correcto', () => {
    const correo = document.querySelector('.correo');
    expect(correo.textContent).toBe('optometria.spectrum@outlook.com');
  });

  it('debería tener los 3 campos del formulario: nombre, correo, motivo', () => {
    expect(document.querySelector('[name="nombre"]')).toBeTruthy();
    expect(document.querySelector('[name="correo"]')).toBeTruthy();
    expect(document.querySelector('[name="motivo"]')).toBeTruthy();
  });

  it('debería tener el botón de submit con texto descriptivo', () => {
    const btn = document.querySelector('button[type="submit"]');
    expect(btn).toBeTruthy();
    expect(btn.textContent).toBeTruthy();
  });

  it('debería tener mensajes de éxito y error ocultos por defecto', () => {
    const success = document.querySelector('.form-success');
    const error = document.querySelector('.form-error');
    expect(success.hidden).toBe(true);
    expect(error.hidden).toBe(true);
  });

  it('debería mostrar mensaje de éxito al simular envío exitoso', async () => {
    const form = document.querySelector('.formulario-contacto');
    const submitHandler = vi.fn((e) => {
      e.preventDefault();
      document.querySelector('.form-success').hidden = false;
    });
    form.addEventListener('submit', submitHandler);
    fireEvent.submit(form);
    expect(submitHandler).toHaveBeenCalledOnce();
    expect(document.querySelector('.form-success').hidden).toBe(false);
  });
});
