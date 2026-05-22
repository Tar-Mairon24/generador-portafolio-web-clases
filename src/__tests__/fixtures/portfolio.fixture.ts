import type { PortfolioData, Unit, Evidence, Attachment } from '@types/portfolio'

/**
 * Valid portfolio fixture for testing
 */
export const validPortfolioFixture: PortfolioData = {
  metadata: {
    titulo: 'Mi Portafolio de Computo en la Nube',
    autor: 'Juan Pérez',
    institucion: 'TecNM Saltillo',
    semestre: '10mo',
    carrera: 'Ingeniería en Sistemas Computacionales',
    materia: 'Computo en la Nube',
    profesor: 'Dr. Carlos López',
    fecha: '2024-05-21',
  },
  introduccion: 'Esta es una introducción al portafolio...',
  objetivos: 'Los objetivos del portafolio son...',
  unidades: [
    {
      numero: 1,
      titulo: 'Unidad 1: Fundamentos de Cloud Computing',
      descripcion: 'Conceptos básicos de computación en la nube',
      objetivos: 'Entender los conceptos fundamentales',
      evidencias: [
        {
          id: 'ev-1-1',
          titulo: 'Investigación sobre proveedores de cloud',
          tipo: 'investigacion',
          fecha: '2024-01-15',
          contenido: 'Análisis de AWS, Azure y Google Cloud',
          adjuntos: [
            {
              nombre: 'analisis-proveedores.pdf',
              ruta: '/attachments/unidad1/analisis-proveedores.pdf',
              tipo: 'pdf',
              tamaño: 1024000,
            },
          ],
        },
      ],
    },
    {
      numero: 2,
      titulo: 'Unidad 2: Servicios en la Nube',
      descripcion: 'Tipos de servicios cloud',
      objetivos: 'Clasificar servicios cloud',
      evidencias: [
        {
          id: 'ev-2-1',
          titulo: 'Comparativa de servicios IaaS, PaaS, SaaS',
          tipo: 'documento',
          fecha: '2024-02-20',
          contenido: 'Comparación detallada de servicios',
          adjuntos: [],
        },
      ],
    },
  ],
  reflexionFinal: 'Reflexión sobre el aprendizaje...',
  conclusion: 'Conclusiones del portafolio...',
  anexos: 'Anexos y referencias...',
}

/**
 * Minimal valid portfolio fixture
 */
export const minimalPortfolioFixture: PortfolioData = {
  metadata: {
    titulo: 'Portafolio Mínimo',
    autor: 'Test User',
    institucion: 'Test Institution',
    semestre: '1ro',
    carrera: 'Test Career',
    materia: 'Test Subject',
    profesor: 'Test Professor',
    fecha: '2024-01-01',
  },
  introduccion: 'Introduction',
  objetivos: 'Objectives',
  unidades: [
    {
      numero: 1,
      titulo: 'Unit 1',
      descripcion: 'Description',
      objetivos: 'Objectives',
      evidencias: [
        {
          id: 'ev-1',
          titulo: 'Evidence 1',
          tipo: 'documento',
          fecha: '2024-01-01',
          contenido: 'Content',
          adjuntos: [],
        },
      ],
    },
  ],
  reflexionFinal: 'Reflection',
  conclusion: 'Conclusion',
  anexos: 'Annexes',
}

/**
 * Portfolio with all 5 units
 */
export const fullPortfolioFixture: PortfolioData = {
  ...validPortfolioFixture,
  unidades: Array.from({ length: 5 }, (_, i) => ({
    numero: (i + 1) as 1 | 2 | 3 | 4 | 5,
    titulo: `Unidad ${i + 1}`,
    descripcion: `Descripción de la unidad ${i + 1}`,
    objetivos: `Objetivos de la unidad ${i + 1}`,
    evidencias: [
      {
        id: `ev-${i + 1}-1`,
        titulo: `Evidencia 1 de Unidad ${i + 1}`,
        tipo: 'documento',
        fecha: '2024-01-01',
        contenido: `Contenido de evidencia ${i + 1}-1`,
        adjuntos: [],
      },
      {
        id: `ev-${i + 1}-2`,
        titulo: `Evidencia 2 de Unidad ${i + 1}`,
        tipo: 'investigacion',
        fecha: '2024-01-02',
        contenido: `Contenido de evidencia ${i + 1}-2`,
        adjuntos: [
          {
            nombre: `documento-${i + 1}-2.pdf`,
            ruta: `/attachments/unidad${i + 1}/documento-${i + 1}-2.pdf`,
            tipo: 'pdf',
            tamaño: 512000,
          },
        ],
      },
    ],
  })),
}

/**
 * Portfolio with various attachment types
 */
export const portfolioWithAttachmentsFixture: PortfolioData = {
  ...validPortfolioFixture,
  unidades: [
    {
      numero: 1,
      titulo: 'Unidad con Adjuntos',
      descripcion: 'Unidad con varios tipos de adjuntos',
      objetivos: 'Probar diferentes tipos de archivos',
      evidencias: [
        {
          id: 'ev-1-1',
          titulo: 'Evidencia con PDF',
          tipo: 'documento',
          fecha: '2024-01-01',
          contenido: 'Contenido',
          adjuntos: [
            {
              nombre: 'documento.pdf',
              ruta: '/attachments/unidad1/documento.pdf',
              tipo: 'pdf',
              tamaño: 1024000,
            },
          ],
        },
        {
          id: 'ev-1-2',
          titulo: 'Evidencia con Imagen',
          tipo: 'documento',
          fecha: '2024-01-02',
          contenido: 'Contenido',
          adjuntos: [
            {
              nombre: 'imagen.png',
              ruta: '/attachments/unidad1/imagen.png',
              tipo: 'imagen',
              tamaño: 512000,
            },
          ],
        },
        {
          id: 'ev-1-3',
          titulo: 'Evidencia con Código',
          tipo: 'codigo',
          fecha: '2024-01-03',
          contenido: 'Contenido',
          adjuntos: [
            {
              nombre: 'script.js',
              ruta: '/attachments/unidad1/script.js',
              tipo: 'codigo',
              tamaño: 256000,
            },
          ],
        },
      ],
    },
  ],
}

/**
 * Portfolio with special characters and edge cases
 */
export const portfolioWithSpecialCharsFixture: PortfolioData = {
  metadata: {
    titulo: 'Portafolio con <caracteres> & "especiales"',
    autor: 'José María García-López',
    institucion: 'TecNM Saltillo (Campus Principal)',
    semestre: '10mo',
    carrera: 'Ingeniería en Sistemas Computacionales',
    materia: 'Computo en la Nube',
    profesor: 'Dr. Carlos López',
    fecha: '2024-05-21',
  },
  introduccion: 'Introducción con <html> y & caracteres especiales',
  objetivos: 'Objetivos con "comillas" y \'apóstrofos\'',
  unidades: [
    {
      numero: 1,
      titulo: 'Unidad 1: Conceptos & Fundamentos',
      descripcion: 'Descripción con <tags> y caracteres especiales',
      objetivos: 'Objetivos con "comillas"',
      evidencias: [
        {
          id: 'ev-1-1',
          titulo: 'Evidencia con <html> & caracteres',
          tipo: 'documento',
          fecha: '2024-01-01',
          contenido: 'Contenido con <script> y & caracteres',
          adjuntos: [],
        },
      ],
    },
  ],
  reflexionFinal: 'Reflexión con caracteres especiales',
  conclusion: 'Conclusión con caracteres especiales',
  anexos: 'Anexos con caracteres especiales',
}
