import {
  AutomationRule,
  Coupon,
  Course,
  EmailLogEntry,
  Lead,
  Order,
  StudentProgress,
} from '../types/platform';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function makeCoverSvg(
  fromColor: string,
  toColor: string,
  accentColor: string,
  badge: string,
  title: string
): string {
  const safeBadge = escapeXml(badge);
  const safeTitle = escapeXml(title);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${fromColor}"/>
        <stop offset="100%" stop-color="${toColor}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#bg)"/>
    <circle cx="690" cy="85" r="140" fill="${accentColor}" fill-opacity="0.18"/>
    <circle cx="110" cy="390" r="120" fill="#ffffff" fill-opacity="0.08"/>
    <rect x="52" y="48" width="228" height="34" rx="17" fill="#ffffff" fill-opacity="0.16"/>
    <text x="166" y="70" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#ffffff">${safeBadge}</text>
    <rect x="52" y="130" width="696" height="220" rx="20" fill="#0f172a" fill-opacity="0.22" stroke="#ffffff" stroke-opacity="0.18"/>
    <rect x="82" y="164" width="64" height="6" rx="3" fill="${accentColor}"/>
    <text x="82" y="218" font-family="Arial, sans-serif" font-size="30" font-weight="bold" fill="#ffffff">${safeTitle}</text>
    <rect x="82" y="256" width="180" height="44" rx="10" fill="#ffffff" fill-opacity="0.14"/>
    <text x="172" y="283" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#ffffff">Video · PDF · Slides</text>
    <rect x="278" y="256" width="160" height="44" rx="10" fill="${accentColor}" fill-opacity="0.28"/>
    <text x="358" y="283" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#ffffff">Autoevaluación</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const COVER_PRESETS: { label: string; url: string }[] = [
  {
    label: 'Índigo Automatización',
    url: makeCoverSvg('#312e81', '#4f46e5', '#38bdf8', 'AUTOMATIZACIÓN & CRM', 'Automatización Comercial'),
  },
  {
    label: 'Esmeralda E-Commerce',
    url: makeCoverSvg('#064e3b', '#059669', '#34d399', 'E-COMMERCE & CONVERSIÓN', 'Tiendas de Alta Conversión'),
  },
  {
    label: 'Violeta Email Marketing',
    url: makeCoverSvg('#4c1d95', '#7c3aed', '#f472b6', 'EMAIL & RETENCIÓN', 'Embudos de Email Marketing'),
  },
  {
    label: 'Azul IA Ventas',
    url: makeCoverSvg('#0f172a', '#1d4ed8', '#22d3ee', 'IA APLICADA A VENTAS', 'IA para Equipos Comerciales'),
  },
];

export const SEED_COURSES: Course[] = [
  {
    id: 'course-automatizacion-crm',
    title: 'Automatización Comercial y Embudos CRM de Alto Impacto',
    subtitle: 'Diseña flujos automáticos de captación, nutrición y cierre de ventas sin fricción.',
    category: 'Automatización & CRM',
    level: 'Intermedio',
    price: 129,
    originalPrice: 179,
    coverImage: COVER_PRESETS[0].url,
    instructor: 'Dra. Sofía Mendoza',
    duration: '6h 30m',
    rating: 4.9,
    studentsCount: 342,
    published: true,
    presentation:
      'Este programa práctico capacita a emprendedores, directores comerciales y equipos de marketing para construir un motor comercial automatizado de principio a fin: desde la captación de prospectos hasta la conversión en el checkout y el seguimiento post-compra.',
    objectives: [
      'Estructurar un embudo de ventas digital conectado con CRM y reglas automáticas.',
      'Configurar disparadores de correo electrónico basados en comportamiento real del usuario.',
      'Reducir el abandono de carrito mediante secuencias de recuperación oportunas.',
      'Medir tasa de conversión, valor promedio de pedido e ingresos recurrentes en tiempo real.',
    ],
    methodology:
      'Aprendizaje 100% aplicado por módulos secuenciales. Cada módulo combina una clase magistral en video, una guía operativa descargable en PDF y una presentación ejecutiva con plantillas listas para implementar. Al finalizar, validarás tu dominio mediante una autoevaluación interactiva.',
    passingScore: 70,
    modules: [
      {
        id: 'mod-crm-1',
        order: 1,
        title: 'Módulo 1: Arquitectura del Embudo Comercial Digital',
        description: 'Mapeo de etapas TOFU, MOFU y BOFU, puntos de fuga y captura efectiva de leads.',
        duration: '2h 00m',
        video: {
          title: 'Clase 1: Del visitante anónimo al cliente recurrente',
          url: 'demo://video-embudo-comercial',
          duration: '24:15',
          summary:
            'Analizamos cómo estructurar páginas de aterrizaje, formularios con consentimiento RGPD/privacidad y micro-conversiones medibles.',
        },
        pdf: {
          title: 'Guía PDF: Blueprint de Embudo Comercial 2026',
          url: 'demo://pdf-blueprint-embudo',
          pages: 18,
          summary:
            'Manual paso a paso para definir tu propuesta de valor, formulario de lead magnet y matriz de seguimiento por etapa.',
          keyPoints: [
            'Definir una promesa clara en el primer pliegue de la tienda online.',
            'Solicitar únicamente nombre y correo electrónico con casilla explícita de privacidad.',
            'Etiquetar el origen del prospecto (source) para atribución comercial.',
            'Disparar el correo de bienvenida en menos de 60 segundos.',
          ],
        },
        presentation: {
          title: 'Slides: Métricas Base del Embudo',
          url: 'demo://slides-embudo',
          slides: [
            {
              title: '1. ¿Por qué fallan las tiendas sin automatización?',
              bullets: [
                'El 78% de los visitantes no compra en la primera visita.',
                'Sin captura de lead, el tráfico pagado u orgánico se pierde.',
                'La respuesta tardía reduce la intención de compra hasta en un 60%.',
              ],
              note: 'Enfatizar la importancia de conectar tienda + CRM desde el día uno.',
            },
            {
              title: '2. Los 3 pilares del sistema conectado',
              bullets: [
                'Captación: formulario limpio con aceptación legal.',
                'Conversión: carrito ágil con cupones y confirmación inmediata.',
                'Retención: aula virtual fluida + seguimiento automatizado.',
              ],
              note: 'Mostrar cómo estos pilares coinciden con la arquitectura de esta plataforma.',
            },
            {
              title: '3. KPIs esenciales de control semanal',
              bullets: [
                'Tasa de registro de leads sobre visitas.',
                'Tasa de conversión Lead → Cliente.',
                'Valor medio del carrito (AOV) con y sin cupón.',
              ],
              note: 'Revisar ejemplos reales en el Panel de Métricas.',
            },
          ],
        },
      },
      {
        id: 'mod-crm-2',
        order: 2,
        title: 'Módulo 2: Disparadores Automáticos y Recuperación de Carritos',
        description: 'Reglas basadas en eventos: bienvenida, compra confirmada y carrito abandonado.',
        duration: '2h 15m',
        video: {
          title: 'Clase 2: Diseño de reglas y personalización dinámica',
          url: 'demo://video-disparadores-crm',
          duration: '28:40',
          summary:
            'Aprende a redactar asuntos de alta apertura, usar variables dinámicas como {{nombre}} y programar ventanas de envío óptimas.',
        },
        pdf: {
          title: 'Playbook PDF: 4 Flujos Esenciales de Automatización',
          url: 'demo://pdf-playbook-flujos',
          pages: 22,
          summary:
            'Plantillas probadas para correo de bienvenida, confirmación de compra, recuperación de carrito y seguimiento post-venta.',
          keyPoints: [
            'Bienvenida inmediata con recurso prometido y cupón de primera compra.',
            'Confirmación de compra con acceso directo al Aula Virtual.',
            'Recordatorio de carrito abandonado a las 2 horas con incentivo controlado.',
            'Seguimiento post-compra para impulsar la finalización del curso.',
          ],
        },
        presentation: {
          title: 'Slides: Anatomía de un Flujo Automatizado',
          url: 'demo://slides-flujos',
          slides: [
            {
              title: '1. Evento disparador (Trigger)',
              bullets: [
                'Registro de formulario -> Bienvenida.',
                'Checkout completado -> Acceso y recibo.',
                'Salida con ítems en carrito -> Recordatorio.',
              ],
              note: 'Cada regla debe tener un único objetivo claro.',
            },
            {
              title: '2. Reglas de cupones promocionales',
              bullets: [
                'Cupones porcentuales para elevar conversión inicial.',
                'Cupones de monto fijo con compra mínima para proteger margen.',
                'Validación estricta de fecha de vigencia en el checkout.',
              ],
              note: 'Evitar descuentos permanentes que erosionen el valor percibido.',
            },
          ],
        },
      },
      {
        id: 'mod-crm-3',
        order: 3,
        title: 'Módulo 3: Optimización, Analítica y Escalamiento',
        description: 'Interpretación de paneles comerciales, pruebas A/B y fidelización de estudiantes.',
        duration: '2h 15m',
        video: {
          title: 'Clase 3: Tablero de mando comercial y toma de decisiones',
          url: 'demo://video-analitica-crm',
          duration: '26:10',
          summary:
            'Cómo detectar qué cursos generan mayor ingreso neto y cómo elevar la tasa de finalización dentro del aula virtual.',
        },
        pdf: {
          title: 'Checklist PDF: Auditoría Mensual de Conversión',
          url: 'demo://pdf-auditoria-conversion',
          pages: 14,
          summary:
            'Lista de verificación operativa para revisar entregabilidad, cupones activos y tasas de aprobación de alumnos.',
          keyPoints: [
            'Revisar mensualmente los cursos con mayor volumen de ventas e ingresos.',
            'Detectar cupones vencidos y renovar campañas estacionales.',
            'Analizar la tasa de conversión global entre leads captados y ventas cerradas.',
          ],
        },
        presentation: {
          title: 'Slides: Escalamiento con Datos Reales',
          url: 'demo://slides-escalamiento',
          slides: [
            {
              title: '1. De la intuición a la métrica',
              bullets: [
                'Ingresos totales vs. margen después de cupones.',
                'Ranking de cursos más vendidos para priorizar pauta.',
                'Seguimiento del progreso estudiantil para generar testimonios.',
              ],
              note: 'Un estudiante que termina el curso tiene 3x más probabilidad de volver a comprar.',
            },
            {
              title: '2. Preparación para Fase 2',
              bullets: [
                'Certificación verificable al superar la autoevaluación.',
                'Programa de referidos y afiliados para crecimiento orgánico.',
              ],
              note: 'Conecta el éxito del alumno con nuevos ingresos.',
            },
          ],
        },
      },
    ],
    quiz: [
      {
        id: 'q-crm-1',
        type: 'multiple_choice',
        question: '¿Cuál es el objetivo principal del formulario de captura de leads en la tienda online?',
        options: [
          'Convertir visitantes en prospectos identificados con su consentimiento para iniciar flujos de nutrición',
          'Reemplazar por completo el carrito de compras',
          'Ocultar el precio de los cursos hasta el final del mes',
          'Evitar que el usuario acceda al temario del curso',
        ],
        correctIndex: 0,
        explanation:
          'Capturar nombre y correo con aceptación de privacidad permite activar correos de bienvenida y nutrir al prospecto hasta la compra.',
      },
      {
        id: 'q-crm-2',
        type: 'true_false',
        question: 'Verdadero o Falso: Un cupón promocional debe validar su fecha de vigencia antes de aplicarse al total del carrito.',
        options: ['Verdadero', 'Falso'],
        correctIndex: 0,
        explanation:
          'Correcto. Validar la vigencia evita aplicar descuentos vencidos y protege la rentabilidad de las campañas.',
      },
      {
        id: 'q-crm-3',
        type: 'multiple_choice',
        question: '¿Qué automatización se activa cuando un usuario agrega cursos al carrito pero no finaliza el pago?',
        options: [
          'Correo de confirmación de certificado',
          'Recordatorio de carrito abandonado',
          'Eliminación automática del curso del catálogo',
          'Desactivación del aula virtual',
        ],
        correctIndex: 1,
        explanation:
          'El recordatorio de carrito abandonado recupera ventas perdidas recordando los cursos pendientes.',
      },
      {
        id: 'q-crm-4',
        type: 'true_false',
        question: 'Verdadero o Falso: La tasa de conversión mide la proporción de leads o prospectos que finalmente completan una compra.',
        options: ['Verdadero', 'Falso'],
        correctIndex: 0,
        explanation:
          'Exacto. Es uno de los indicadores clave para evaluar la efectividad del embudo comercial.',
      },
    ],
  },
  {
    id: 'course-ecommerce-conversion',
    title: 'E-Commerce Rentable: Tiendas Online de Alta Conversión',
    subtitle: 'Optimiza fichas de producto, checkout y promociones para multiplicar tus ventas digitales.',
    category: 'E-Commerce & Ventas',
    level: 'Básico',
    price: 99,
    originalPrice: 139,
    coverImage: COVER_PRESETS[1].url,
    instructor: 'Carlos Valdivia',
    duration: '5h 15m',
    rating: 4.8,
    studentsCount: 485,
    published: true,
    presentation:
      'Aprende a construir y optimizar experiencias de compra claras, rápidas y persuasivas. Descubrirás cómo estructurar catálogos filtrables, fichas detalladas que responden objeciones y carritos sin fricción.',
    objectives: [
      'Diseñar tarjetas de catálogo que equilibren claridad visual y llamada a la acción.',
      'Redactar páginas de detalle orientadas a beneficios, metodología y resultados.',
      'Implementar estrategias de cupones porcentuales y fijos sin sacrificar rentabilidad.',
    ],
    methodology:
      'Metodología basada en casos reales de tiendas de infoproductos. Cada uno de los 3 módulos secuenciales incluye video explicativo, guía PDF descargable y diapositivas ejecutivas.',
    passingScore: 70,
    modules: [
      {
        id: 'mod-ec-1',
        order: 1,
        title: 'Módulo 1: Diseño de Catálogo y Psicología de Compra',
        description: 'Jerarquía visual, filtros útiles y estructura persuasiva de tarjetas.',
        duration: '1h 40m',
        video: {
          title: 'Clase 1: Catálogos que guían la decisión',
          url: 'demo://video-ec-1',
          duration: '21:10',
          summary: 'Cómo reducir la parálisis por análisis mediante categorías claras y buscadores inmediatos.',
        },
        pdf: {
          title: 'Guía PDF: Checklist UX para Tiendas de Cursos',
          url: 'demo://pdf-ec-1',
          pages: 15,
          summary: 'Estándares de usabilidad para desktop, tableta y dispositivos móviles.',
          keyPoints: [
            'Mostrar precio, duración y número de módulos en la tarjeta.',
            'Permitir añadir al carrito en un solo clic o inspeccionar el detalle completo.',
          ],
        },
        presentation: {
          title: 'Slides: Patrones de Alta Conversión',
          url: 'demo://slides-ec-1',
          slides: [
            {
              title: '1. Claridad por encima de adornos',
              bullets: ['El usuario decide en 5 segundos si el curso resuelve su problema.', 'El contraste entre CTA primario y secundario dirige la acción.'],
              note: 'Usar botones consistentes en todo el catálogo.',
            },
            {
              title: '2. Responsive First',
              bullets: ['Más del 60% del tráfico consulta desde móvil.', 'Grillas adaptativas de 1, 2 y 3 columnas.'],
              note: 'Probar siempre el carrito lateral en pantallas pequeñas.',
            },
          ],
        },
      },
      {
        id: 'mod-ec-2',
        order: 2,
        title: 'Módulo 2: Fichas de Detalle que Eliminan Objeciones',
        description: 'Presentación, objetivos de aprendizaje, metodología y temario transparente.',
        duration: '1h 45m',
        video: {
          title: 'Clase 2: Estructura obligatoria de una ficha ganadora',
          url: 'demo://video-ec-2',
          duration: '19:45',
          summary: 'Por qué detallar objetivos y metodología eleva la confianza del comprador.',
        },
        pdf: {
          title: 'Plantilla PDF: Copywriting para Cursos Online',
          url: 'demo://pdf-ec-2',
          pages: 12,
          summary: 'Fórmulas prácticas para redactar objetivos medibles y temarios atractivos.',
          keyPoints: [
            'Cada objetivo debe iniciar con un verbo de acción observable.',
            'Mostrar los tipos de recursos incluidos en cada módulo (video, PDF, slides).',
          ],
        },
        presentation: {
          title: 'Slides: Arquitectura de la Ficha de Curso',
          url: 'demo://slides-ec-2',
          slides: [
            {
              title: '1. Los 4 bloques clave',
              bullets: ['Presentación clara', 'Objetivos de aprendizaje', 'Metodología práctica', 'Temario modular'],
              note: 'Sin estos bloques, aumenta la tasa de rebote.',
            },
          ],
        },
      },
      {
        id: 'mod-ec-3',
        order: 3,
        title: 'Módulo 3: Carrito, Cupones y Confirmación Instantánea',
        description: 'Checkout fluido, cálculo automático de descuentos y entrega inmediata.',
        duration: '1h 50m',
        video: {
          title: 'Clase 3: Del carrito al acceso al Aula Virtual',
          url: 'demo://video-ec-3',
          duration: '23:30',
          summary: 'Cómo diseñar un cierre de compra rápido con feedback claro al aplicar cupones.',
        },
        pdf: {
          title: 'Guía PDF: Política Inteligente de Cupones',
          url: 'demo://pdf-ec-3',
          pages: 10,
          summary: 'Cuándo usar porcentaje vs. monto fijo y cómo controlar fechas de caducidad.',
          keyPoints: [
            'Usar monto fijo en carritos de ticket alto.',
            'Comunicar claramente el ahorro obtenido antes de confirmar la compra.',
          ],
        },
        presentation: {
          title: 'Slides: Cero Fricción en el Checkout',
          url: 'demo://slides-ec-3',
          slides: [
            {
              title: '1. Confirmación inmediata',
              bullets: ['Habilitar el curso en "Mis Cursos" al instante.', 'Enviar recibo y bienvenida automatizada por correo.'],
              note: 'La entrega instantánea reduce tickets de soporte.',
            },
          ],
        },
      },
    ],
    quiz: [
      {
        id: 'q-ec-1',
        type: 'multiple_choice',
        question: '¿Qué elementos debe mostrar obligatoriamente la vista de detalle de un curso?',
        options: [
          'Presentación, Objetivos de aprendizaje, Metodología y Temario por módulos',
          'Únicamente el precio y una imagen decorativa',
          'Solo el nombre del instructor sin temario',
          'Un formulario de 20 campos obligatorios',
        ],
        correctIndex: 0,
        explanation:
          'Estos cuatro pilares informan al comprador qué aprenderá, cómo lo logrará y cuál es el contenido exacto.',
      },
      {
        id: 'q-ec-2',
        type: 'true_false',
        question: 'Verdadero o Falso: El cálculo automático del total en el carrito debe actualizarse inmediatamente al aplicar o quitar un cupón válido.',
        options: ['Verdadero', 'Falso'],
        correctIndex: 0,
        explanation: 'Sí, la transparencia inmediata en subtotal, descuento y total mejora la confianza en el checkout.',
      },
      {
        id: 'q-ec-3',
        type: 'multiple_choice',
        question: '¿Qué ocurre justo después de confirmar la compra de un curso?',
        options: [
          'El curso queda disponible en el Aula Virtual del estudiante y se registra la venta',
          'El curso se oculta de la plataforma durante 7 días',
          'Se borra el historial de métricas',
          'Se deshabilitan los módulos',
        ],
        correctIndex: 0,
        explanation: 'La integración tienda-aula permite acceso inmediato y actualización automática de métricas.',
      },
    ],
  },
  {
    id: 'course-email-marketing',
    title: 'Email Marketing y Secuencias Automatizadas de Venta',
    subtitle: 'Redacta campañas que convierten suscriptores en alumnos fieles en piloto automático.',
    category: 'Marketing Digital',
    level: 'Intermedio',
    price: 89,
    originalPrice: 119,
    coverImage: COVER_PRESETS[2].url,
    instructor: 'Lucía Fernández',
    duration: '4h 50m',
    rating: 4.9,
    studentsCount: 278,
    published: true,
    presentation:
      'Domina el canal con mayor retorno de inversión en negocios digitales. Aprenderás a diseñar plantillas claras, segmentar audiencias y automatizar secuencias completas para cada momento del ciclo de vida del cliente.',
    objectives: [
      'Redactar correos de bienvenida con altas tasas de apertura y clics.',
      'Estructurar secuencias post-compra que fidelizan y promueven la finalización del curso.',
      'Monitorear logs de envío y auditar el rendimiento de cada automatización.',
    ],
    methodology:
      'Enfoque taller con análisis de plantillas reales, videos breves al grano, guías PDF de copywriting y presentaciones descargables en cada módulo.',
    passingScore: 70,
    modules: [
      {
        id: 'mod-em-1',
        order: 1,
        title: 'Módulo 1: Fundamentos de Captación y Bienvenida',
        description: 'Construcción de listas saludables con consentimiento explícito.',
        duration: '1h 30m',
        video: {
          title: 'Clase 1: La importancia del primer correo',
          url: 'demo://video-em-1',
          duration: '18:20',
          summary: 'Cómo causar una primera impresión memorable cuando un lead deja su correo.',
        },
        pdf: {
          title: 'Guía PDF: 10 Asuntos de Alta Apertura',
          url: 'demo://pdf-em-1',
          pages: 11,
          summary: 'Estructuras de asunto probadas sin caer en spam ni clickbait.',
          keyPoints: [
            'Personalizar con el nombre del suscriptor.',
            'Entregar valor inmediato desde el primer párrafo.',
          ],
        },
        presentation: {
          title: 'Slides: Consentimiento y Entregabilidad',
          url: 'demo://slides-em-1',
          slides: [
            {
              title: '1. Calidad antes que cantidad',
              bullets: ['Una lista con consentimiento explícito abre y compra más.', 'Evitar correos genéricos sin llamada a la acción.'],
              note: 'Resaltar la casilla obligatoria de privacidad en formularios.',
            },
          ],
        },
      },
      {
        id: 'mod-em-2',
        order: 2,
        title: 'Módulo 2: Secuencias Transaccionales y de Recuperación',
        description: 'Confirmaciones de compra y rescate elegante de carritos pendientes.',
        duration: '1h 40m',
        video: {
          title: 'Clase 2: Mensajes transaccionales que venden',
          url: 'demo://video-em-2',
          duration: '22:05',
          summary: 'Aprovecha la atención máxima de los correos de confirmación y carrito.',
        },
        pdf: {
          title: 'Manual PDF: Secuencia de Carrito Abandonado',
          url: 'demo://pdf-em-2',
          pages: 16,
          summary: 'Tiempos ideales, tono empático y uso estratégico de cupones.',
          keyPoints: [
            'Recordar el beneficio del curso, no solo el precio.',
            'Incluir enlace directo para retomar la compra.',
          ],
        },
        presentation: {
          title: 'Slides: Automatización por Comportamiento',
          url: 'demo://slides-em-2',
          slides: [
            {
              title: '1. El momento correcto',
              bullets: ['Confirmación: inmediata.', 'Carrito abandonado: ventana corta.', 'Seguimiento: días posteriores al acceso.'],
              note: 'Mostrar ejemplos en el configurador de reglas.',
            },
          ],
        },
      },
      {
        id: 'mod-em-3',
        order: 3,
        title: 'Módulo 3: Seguimiento Post-Compra y Retención',
        description: 'Acompañamiento al estudiante y generación de compras repetidas.',
        duration: '1h 40m',
        video: {
          title: 'Clase 3: Fidelización después del checkout',
          url: 'demo://video-em-3',
          duration: '20:15',
          summary: 'Cómo motivar el avance por los módulos y preparar la oferta del siguiente nivel.',
        },
        pdf: {
          title: 'Plantilla PDF: Email de Seguimiento Post-Compra',
          url: 'demo://pdf-em-3',
          pages: 9,
          summary: 'Guion completo para check-in de progreso y recopilación de feedback.',
          keyPoints: [
            'Preguntar si el alumno ya completó el Módulo 1.',
            'Ofrecer soporte rápido y recordar la autoevaluación final.',
          ],
        },
        presentation: {
          title: 'Slides: Ciclo de Vida del Estudiante',
          url: 'demo://slides-em-3',
          slides: [
            {
              title: '1. Retención activa',
              bullets: ['Felicitar hitos de progreso.', 'Recomendar cursos complementarios tras aprobar.'],
              note: 'Cierra el ciclo comercial con elegancia.',
            },
          ],
        },
      },
    ],
    quiz: [
      {
        id: 'q-em-1',
        type: 'true_false',
        question: 'Verdadero o Falso: El correo de bienvenida debe esperar al menos 7 días antes de enviarse tras el registro del lead.',
        options: ['Verdadero', 'Falso'],
        correctIndex: 1,
        explanation: 'Falso. Debe enviarse de inmediato mientras el interés del prospecto está en su punto más alto.',
      },
      {
        id: 'q-em-2',
        type: 'multiple_choice',
        question: '¿Qué variable dinámica permite personalizar un correo con el nombre del destinatario?',
        options: ['{{nombre}}', '{{precio_bruto}}', '{{error_404}}', '{{servidor}}'],
        correctIndex: 0,
        explanation: 'Las etiquetas como {{nombre}} se reemplazan automáticamente con los datos reales del lead o cliente.',
      },
      {
        id: 'q-em-3',
        type: 'multiple_choice',
        question: '¿Cuál es el propósito del correo de seguimiento post-compra?',
        options: [
          'Acompañar al estudiante en sus primeros módulos, fomentar la finalización y fortalecer la relación',
          'Cancelar la matrícula del comprador',
          'Eliminar los cupones del sistema',
          'Bloquear el acceso al PDF',
        ],
        correctIndex: 0,
        explanation: 'El seguimiento post-compra mejora la experiencia del alumno y aumenta la recompra.',
      },
    ],
  },
  {
    id: 'course-ia-ventas',
    title: 'IA Aplicada a Ventas, Contenidos y Atención Comercial',
    subtitle: 'Multiplica la productividad de tu equipo comercial creando materiales y flujos con IA.',
    category: 'Productividad & IA',
    level: 'Avanzado',
    price: 149,
    originalPrice: 199,
    coverImage: COVER_PRESETS[3].url,
    instructor: 'Ing. Mateo Quiroga',
    duration: '7h 10m',
    rating: 5.0,
    studentsCount: 194,
    published: true,
    presentation:
      'Integra asistentes inteligentes en la creación de temarios, guiones de venta, segmentación de leads y análisis de métricas. Un curso avanzado orientado a resultados medibles.',
    objectives: [
      'Generar propuestas comerciales y secuencias de correo personalizadas con prompts estructurados.',
      'Estructurar recursos educativos multimedia (video, PDF y slides) en una fracción del tiempo.',
      'Interpretar tendencias de ingresos y conversión para ajustar ofertas académicas.',
    ],
    methodology:
      'Cuatro módulos secuenciales con demostraciones prácticas en video, guías PDF de prompts y presentaciones de arquitectura operativa.',
    passingScore: 75,
    modules: [
      {
        id: 'mod-ia-1',
        order: 1,
        title: 'Módulo 1: Ingeniería de Prompts para Ventas',
        description: 'Frameworks para copywriting comercial, objeciones y propuestas.',
        duration: '1h 50m',
        video: {
          title: 'Clase 1: Contexto, rol y formato en prompts comerciales',
          url: 'demo://video-ia-1',
          duration: '25:00',
          summary: 'Aprende a evitar respuestas genéricas alimentando a la IA con tu propuesta de valor real.',
        },
        pdf: {
          title: 'Compendio PDF: 25 Prompts para Equipos de Venta',
          url: 'demo://pdf-ia-1',
          pages: 24,
          summary: 'Prompts listos para adaptar fichas de curso, asuntos de email y respuestas rápidas.',
          keyPoints: ['Definir audiencia objetivo y tono de marca.', 'Iterar sobre objeciones reales de clientes.'],
        },
        presentation: {
          title: 'Slides: IA como Copiloto Comercial',
          url: 'demo://slides-ia-1',
          slides: [
            {
              title: '1. Velocidad con criterio humano',
              bullets: ['La IA redacta el borrador en segundos.', 'El equipo valida veracidad, oferta y tono.'],
              note: 'Nunca automatizar sin revisión de calidad.',
            },
          ],
        },
      },
      {
        id: 'mod-ia-2',
        order: 2,
        title: 'Módulo 2: Producción Ágil de Cursos y Recursos',
        description: 'Creación asistida de guiones, presentaciones y evaluaciones.',
        duration: '1h 45m',
        video: {
          title: 'Clase 2: Del temario a la autoevaluación en horas',
          url: 'demo://video-ia-2',
          duration: '23:15',
          summary: 'Flujo de trabajo para producir video, PDF y diapositivas coherentes por módulo.',
        },
        pdf: {
          title: 'Guía PDF: Diseño Instruccional Asistido',
          url: 'demo://pdf-ia-2',
          pages: 19,
          summary: 'Cómo alinear cada pregunta del quiz con los objetivos declarados.',
          keyPoints: ['Asegurar al menos 3 módulos progresivos.', 'Incluir explicaciones claras en cada respuesta.'],
        },
        presentation: {
          title: 'Slides: Fábrica de Contenidos',
          url: 'demo://slides-ia-2',
          slides: [
            {
              title: '1. Consistencia multimedia',
              bullets: ['Video para explicar', 'PDF para profundizar', 'Slides para sintetizar'],
              note: 'Tres formatos que cubren distintos estilos de aprendizaje.',
            },
          ],
        },
      },
      {
        id: 'mod-ia-3',
        order: 3,
        title: 'Módulo 3: Calificación de Leads y Automatización Inteligente',
        description: 'Priorización de prospectos y personalización de campañas.',
        duration: '1h 45m',
        video: {
          title: 'Clase 3: Lead scoring y mensajes oportunos',
          url: 'demo://video-ia-3',
          duration: '21:50',
          summary: 'Cómo combinar reglas determinísticas con contenido personalizado.',
        },
        pdf: {
          title: 'Manual PDF: Matriz de Lead Scoring',
          url: 'demo://pdf-ia-3',
          pages: 15,
          summary: 'Criterios simples para detectar leads listos para comprar.',
          keyPoints: ['Interacción con correos de bienvenida.', 'Uso de cupones o visita repetida al catálogo.'],
        },
        presentation: {
          title: 'Slides: Automatización Inteligente',
          url: 'demo://slides-ia-3',
          slides: [
            {
              title: '1. Reglas claras + IA',
              bullets: ['Disparadores confiables', 'Copys adaptados al segmento'],
              note: 'Mantener trazabilidad en el log de envíos.',
            },
          ],
        },
      },
      {
        id: 'mod-ia-4',
        order: 4,
        title: 'Módulo 4: Analítica Predictiva y Métricas de Crecimiento',
        description: 'Lectura ejecutiva de KPIs y proyección de ingresos.',
        duration: '1h 50m',
        video: {
          title: 'Clase 4: Decisiones ejecutivas basadas en datos',
          url: 'demo://video-ia-4',
          duration: '24:40',
          summary: 'Cómo usar el panel de métricas para duplicar la conversión sin duplicar presupuesto.',
        },
        pdf: {
          title: 'Guía PDF: Tablero Ejecutivo de Ventas',
          url: 'demo://pdf-ia-4',
          pages: 14,
          summary: 'Interpretación de ingresos, leads, ventas y cursos estrella.',
          keyPoints: ['Detectar cuellos de botella entre lead y pago.', 'Optimizar ofertas con datos históricos.'],
        },
        presentation: {
          title: 'Slides: Hoja de Ruta Escalable',
          url: 'demo://slides-ia-4',
          slides: [
            {
              title: '1. Mejora continua',
              bullets: ['Medir cada campaña', 'Ajustar cupones y mensajes', 'Escalar lo que convierte'],
              note: 'Cierre del programa avanzado.',
            },
          ],
        },
      },
    ],
    quiz: [
      {
        id: 'q-ia-1',
        type: 'multiple_choice',
        question: '¿Qué tres formatos de recurso por módulo fortalecen distintos estilos de aprendizaje en el aula virtual?',
        options: [
          'Video, Documento PDF y Presentación',
          'Solo audio sin texto',
          'Únicamente código binario',
          'Hojas de cálculo vacías',
        ],
        correctIndex: 0,
        explanation: 'Combinar video, PDF descargable y presentación ofrece explicación visual, lectura profunda y síntesis.',
      },
      {
        id: 'q-ia-2',
        type: 'true_false',
        question: 'Verdadero o Falso: Al publicar un curso en la plataforma es recomendable validar que tenga al menos 3 módulos secuenciales.',
        options: ['Verdadero', 'Falso'],
        correctIndex: 0,
        explanation: 'Correcto. Garantiza una ruta formativa completa y progresiva para el estudiante.',
      },
      {
        id: 'q-ia-3',
        type: 'true_false',
        question: 'Verdadero o Falso: La IA debe reemplazar por completo la revisión humana de precios, cupones y promesas comerciales.',
        options: ['Verdadero', 'Falso'],
        correctIndex: 1,
        explanation: 'Falso. La supervisión humana garantiza exactitud comercial, ética y coherencia con el negocio.',
      },
    ],
  },
];

export const SEED_COUPONS: Coupon[] = [
  {
    id: 'cpn-bienvenido20',
    code: 'BIENVENIDO20',
    description: '20% de descuento para nuevos leads y primera compra',
    type: 'percentage',
    value: 20,
    validUntil: '2027-12-31',
    active: true,
    usageCount: 18,
  },
  {
    id: 'cpn-lanzamiento30',
    code: 'LANZAMIENTO30',
    description: '$30 USD de descuento fijo en compras desde $80 USD',
    type: 'fixed',
    value: 30,
    validUntil: '2027-06-30',
    active: true,
    usageCount: 9,
    minPurchase: 80,
  },
  {
    id: 'cpn-vip15',
    code: 'VIP15',
    description: '15% de descuento especial para comunidad CRM',
    type: 'percentage',
    value: 15,
    validUntil: '2027-03-31',
    active: true,
    usageCount: 5,
  },
  {
    id: 'cpn-expirado',
    code: 'BLACK2025',
    description: 'Campaña pasada (cupón expirado para pruebas de validación)',
    type: 'percentage',
    value: 40,
    validUntil: '2025-11-30',
    active: true,
    usageCount: 42,
  },
];

export const SEED_LEADS: Lead[] = [
  {
    id: 'lead-1',
    name: 'Valeria Paredes',
    email: 'valeria.paredes@empresa.com',
    privacyAccepted: true,
    source: 'Formulario Hero Tienda',
    createdAt: '2026-12-08T10:15:00Z',
    welcomeEmailSent: true,
  },
  {
    id: 'lead-2',
    name: 'Andrés Salgado',
    email: 'andres.salgado@ventaspro.io',
    privacyAccepted: true,
    source: 'Descarga Guía Gratuita',
    createdAt: '2026-12-09T14:32:00Z',
    welcomeEmailSent: true,
  },
  {
    id: 'lead-3',
    name: 'Camila Ordoñez',
    email: 'camila@estudioacademia.es',
    privacyAccepted: true,
    source: 'Formulario Hero Tienda',
    createdAt: '2026-12-09T18:05:00Z',
    welcomeEmailSent: true,
  },
  {
    id: 'lead-4',
    name: 'Rodrigo Méndez',
    email: 'rodrigo.mendez@pymedigital.com',
    privacyAccepted: true,
    source: 'Newsletter Catálogo',
    createdAt: '2026-12-10T09:20:00Z',
    welcomeEmailSent: true,
  },
  {
    id: 'lead-5',
    name: 'Elena Navarro',
    email: 'elena.navarro@consultoria.net',
    privacyAccepted: true,
    source: 'Formulario Hero Tienda',
    createdAt: '2026-12-10T15:40:00Z',
    welcomeEmailSent: true,
  },
];

export const SEED_ORDERS: Order[] = [
  {
    id: 'ORD-1041',
    customerName: 'Valeria Paredes',
    customerEmail: 'valeria.paredes@empresa.com',
    items: [
      {
        courseId: 'course-automatizacion-crm',
        title: 'Automatización Comercial y Embudos CRM de Alto Impacto',
        price: 129,
      },
    ],
    subtotal: 129,
    discount: 25.8,
    couponCode: 'BIENVENIDO20',
    total: 103.2,
    paymentMethod: 'Tarjeta de Crédito / Débito',
    createdAt: '2026-12-08T12:10:00Z',
  },
  {
    id: 'ORD-1042',
    customerName: 'Andrés Salgado',
    customerEmail: 'andres.salgado@ventaspro.io',
    items: [
      {
        courseId: 'course-ecommerce-conversion',
        title: 'E-Commerce Rentable: Tiendas Online de Alta Conversión',
        price: 99,
      },
      {
        courseId: 'course-email-marketing',
        title: 'Email Marketing y Secuencias Automatizadas de Venta',
        price: 89,
      },
    ],
    subtotal: 188,
    discount: 30,
    couponCode: 'LANZAMIENTO30',
    total: 158,
    paymentMethod: 'PayPal / Billetera Digital',
    createdAt: '2026-12-09T16:45:00Z',
  },
  {
    id: 'ORD-1043',
    customerName: 'Camila Ordoñez',
    customerEmail: 'camila@estudioacademia.es',
    items: [
      {
        courseId: 'course-ia-ventas',
        title: 'IA Aplicada a Ventas, Contenidos y Atención Comercial',
        price: 149,
      },
    ],
    subtotal: 149,
    discount: 0,
    total: 149,
    paymentMethod: 'Tarjeta de Crédito / Débito',
    createdAt: '2026-12-10T11:05:00Z',
  },
  {
    id: 'ORD-1044',
    customerName: 'Estudiante Demo',
    customerEmail: 'estudiante@demo.com',
    items: [
      {
        courseId: 'course-automatizacion-crm',
        title: 'Automatización Comercial y Embudos CRM de Alto Impacto',
        price: 129,
      },
    ],
    subtotal: 129,
    discount: 0,
    total: 129,
    paymentMethod: 'Acceso Demo Precargado',
    createdAt: '2026-12-10T13:00:00Z',
  },
];

export const SEED_AUTOMATION_RULES: AutomationRule[] = [
  {
    id: 'rule-welcome',
    trigger: 'lead_welcome',
    name: 'Correo de bienvenida al registrarse',
    description: 'Se dispara al instante cuando un visitante completa el formulario de captación de leads.',
    enabled: true,
    delayLabel: 'Inmediato (0 min)',
    subject: '¡Bienvenido/a {{nombre}}! Aquí tienes tus recursos y 20% OFF',
    bodyTemplate:
      'Hola {{nombre}},\n\nGracias por sumarte a nuestra comunidad de Automatización Comercial y E-Commerce. Ya activamos tus novedades semanales.\n\nComo regalo de bienvenida, puedes usar el cupón {{cupon}} en nuestra tienda online para obtener un 20% de descuento en cualquier curso.\n\nExplora el catálogo y da tu siguiente paso profesional.\n\nUn saludo,\nEquipo Comercial',
  },
  {
    id: 'rule-purchase',
    trigger: 'purchase_confirmation',
    name: 'Confirmación de compra y acceso al Aula',
    description: 'Envía el comprobante de compra y habilita el acceso inmediato al Aula Virtual.',
    enabled: true,
    delayLabel: 'Inmediato al pagar',
    subject: 'Confirmación de tu compra {{orden}} — ¡Ya puedes entrar al Aula Virtual!',
    bodyTemplate:
      'Hola {{nombre}},\n\n¡Tu inscripción ha sido confirmada con éxito!\n\nDetalle de tu orden {{orden}}:\n- Curso(s): {{curso}}\n- Total pagado: {{total}}\n\nTus módulos (video, PDF y presentación) ya están desbloqueados en la pestaña "Aula Virtual > Mis Cursos".\n\n¡Mucho éxito en tu aprendizaje!',
  },
  {
    id: 'rule-abandoned',
    trigger: 'abandoned_cart',
    name: 'Recordatorio de carrito abandonado',
    description: 'Recupera carritos pendientes enviando un recordatorio con incentivo controlado.',
    enabled: true,
    delayLabel: 'Después de 2 horas',
    subject: '{{nombre}}, dejaste cursos pendientes en tu carrito',
    bodyTemplate:
      'Hola {{nombre}},\n\nNotamos que guardaste {{curso}} en tu carrito por {{total}}, pero no completaste la inscripción.\n\nAún estás a tiempo de asegurar tu plaza hoy. Si deseas un empujón extra, aplica el código BIENVENIDO20 antes de que finalice la campaña.\n\nRetoma tu carrito con un clic cuando quieras.',
  },
  {
    id: 'rule-followup',
    trigger: 'post_purchase_followup',
    name: 'Seguimiento post-compra y progreso',
    description: 'Impulsa la finalización de los módulos secuenciales y la autoevaluación final.',
    enabled: true,
    delayLabel: '+3 días tras la compra',
    subject: '¿Cómo vas con {{curso}}, {{nombre}}?',
    bodyTemplate:
      'Hola {{nombre}},\n\nHan pasado unos días desde tu inscripción en {{curso}}. Queremos asegurarnos de que estés aprovechando los videos, PDFs y presentaciones de cada módulo.\n\nRecuerda marcar tus módulos como completados para avanzar y desbloquear la autoevaluación final.\n\n¿Tienes alguna duda? Responde a este mensaje y nuestro equipo te apoya.',
  },
];

export const SEED_EMAIL_LOGS: EmailLogEntry[] = [
  {
    id: 'log-1',
    ruleId: 'rule-welcome',
    trigger: 'lead_welcome',
    ruleName: 'Correo de bienvenida al registrarse',
    recipientName: 'Valeria Paredes',
    recipientEmail: 'valeria.paredes@empresa.com',
    subject: '¡Bienvenido/a Valeria Paredes! Aquí tienes tus recursos y 20% OFF',
    bodyPreview:
      'Hola Valeria Paredes, gracias por sumarte a nuestra comunidad. Usa el cupón BIENVENIDO20 para obtener un 20% de descuento.',
    sentAt: '2026-12-08T10:15:10Z',
    status: 'Enviado',
  },
  {
    id: 'log-2',
    ruleId: 'rule-purchase',
    trigger: 'purchase_confirmation',
    ruleName: 'Confirmación de compra y acceso al Aula',
    recipientName: 'Valeria Paredes',
    recipientEmail: 'valeria.paredes@empresa.com',
    subject: 'Confirmación de tu compra ORD-1041 — ¡Ya puedes entrar al Aula Virtual!',
    bodyPreview:
      'Tu inscripción en Automatización Comercial y Embudos CRM de Alto Impacto ($103.20) ha sido confirmada.',
    sentAt: '2026-12-08T12:10:05Z',
    status: 'Enviado',
  },
  {
    id: 'log-3',
    ruleId: 'rule-abandoned',
    trigger: 'abandoned_cart',
    ruleName: 'Recordatorio de carrito abandonado',
    recipientName: 'Elena Navarro',
    recipientEmail: 'elena.navarro@consultoria.net',
    subject: 'Elena Navarro, dejaste cursos pendientes en tu carrito',
    bodyPreview:
      'Notamos que guardaste E-Commerce Rentable: Tiendas Online de Alta Conversión en tu carrito. Aplica BIENVENIDO20.',
    sentAt: '2026-12-10T17:45:00Z',
    status: 'Enviado',
  },
];

export const SEED_ENROLLED_COURSE_IDS: string[] = ['course-automatizacion-crm'];

export const SEED_STUDENT_PROGRESS: Record<string, StudentProgress> = {
  'course-automatizacion-crm': {
    completedModuleIds: ['mod-crm-1'],
  },
};
