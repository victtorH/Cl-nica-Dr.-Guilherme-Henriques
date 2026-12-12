export interface TreatmentItem {
  id: string;
  index: string;
  name: string;
  tagline: string;
  metricValue: string;
  metricLabel: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
}

export interface PrecisionPillar {
  id: string;
  tabLabel: string;
  title: string;
  description: string;
  metric: string;
  metricCaption: string;
}

export interface SuiteView {
  id: string;
  label: string;
  caption: string;
  image: string;
  imageAlt: string;
}

export interface ClinicValuePillar {
  id: string;
  index: string;
  title: string;
  description: string;
}

export const CLINIC_INFO = {
  fullName: 'Clínica Dr. Guilherme Henriques — Odontologia Estética e Reabilitadora',
  shortName: 'Clínica Dr. Guilherme Henriques',
  whatsappName: 'Clínica Guilherme Henriques Odontologia',
  subtitle: 'Odontologia Estética e Reabilitadora',
  doctorName: 'Dr. Guilherme Henriques Neves',
  doctorInstagramHandle: '@gui.henriques._',
  doctorInstagramUrl: 'https://www.instagram.com/gui.henriques._/',
  instagramHandle: '@clinica.drguilherme',
  instagramUrl: 'https://www.instagram.com/clinica.drguilherme/',
  bioLinksLabel: 'canva.link/oelmbxjfuj3pqtn',
  bioLinksUrl: 'https://canva.link/oelmbxjfuj3pqtn',
  whatsappDigits: '5511992159417',
  whatsappFormatted: '+55 11 99215-9417',
  defaultWhatsappMessage:
    'Olá, tudo bem? Gostaria de agendar uma consulta na Clínica Dr. Guilherme. Vocês poderiam me passar as informações?',
  locationDisplay: 'Av. Imirim — São Paulo, SP',
  locationShort: 'Av. Imirim · São Paulo',
  mapsUrl:
    'https://www.google.com/maps/place/Av.+Imirim,+1579+-+Imirim,+S%C3%A3o+Paulo+-+SP,+02465-200/@-23.4924438,-46.6517532,17z/data=!3m1!4b1!4m6!3m5!1s0x94cef7be6741753f:0x8fb5f613374f2730!8m2!3d-23.4924438!4d-46.6491783!16s%2Fg%2F11c27txhkt',
  tagline: 'Transformando sorrisos, elevando a autoestima.',
  preLaunchHeadline: 'Em breve, data de inauguração!',
  preLaunchSummary:
    'Fachada finalizada e últimos ajustes internos na Av. Imirim. Garanta sua prioridade na agenda de abertura pelo WhatsApp.',
} as const;

export const IMAGES = {
  logoMonogram: '/assets/aistudio/image_3e155435.png',
  heroToothGlass: '/assets/aistudio/Gemini_Generated_Image_cukfsecukfsecukf_43e54266.jpeg',
  cardLentes: '/src/assets/images/card_lentes_gold_water_1797031237770.jpg',
  cardClareamento: '/src/assets/images/card_clareamento_prism_1797031237771.jpg',
  cardAlinhador: '/src/assets/images/card_alinhador_glass_1797031239568.jpg',
  methodScan: '/src/assets/images/method_optical_scan_1797031240512.jpg',
  clinicSuite: '/src/assets/images/clinic_luxury_suite_1797029942976.jpg',
  clinicLounge: '/src/assets/images/suite_lounge_marble_1797031241295.jpg',
  clinicInstruments: '/src/assets/images/treatment_precision_mirror_1797029942184.jpg',
} as const;

export const TREATMENTS: TreatmentItem[] = [
  {
    id: 'lentes',
    index: '01',
    name: 'Estética & Lentes',
    tagline: 'Lâminas ultrafinas com textura de esmalte natural e harmonia facial.',
    metricValue: '0,2 mm',
    metricLabel: 'porcelana',
    image: IMAGES.cardLentes,
    imageAlt: 'Lentes de porcelana translúcidas flutuando sobre água preta com reflexo dourado',
    ctaLabel: 'Agendar Estética',
  },
  {
    id: 'clareamento',
    index: '02',
    name: 'Clareamento a Laser',
    tagline: 'Luminosidade controlada com protocolo confortável e mínima sensibilidade.',
    metricValue: 'Protocolo',
    metricLabel: 'personalizado',
    image: IMAGES.cardClareamento,
    imageAlt: 'Arcada cerâmica iluminada por feixe dourado refratado em prisma de cristal sobre pedra preta',
    ctaLabel: 'Agendar Clareamento',
  },
  {
    id: 'reabilitacao',
    index: '03',
    name: 'Reabilitação & Alinhadores',
    tagline: 'Alinhamento digital e reabilitação oral completa para função e estética.',
    metricValue: '3D',
    metricLabel: 'planejamento',
    image: IMAGES.cardAlinhador,
    imageAlt: 'Alinhador ortodôntico transparente sobre pedestal preto fosco com filete dourado',
    ctaLabel: 'Agendar Reabilitação',
  },
];

export const BOOKING_TREATMENT_OPTIONS = [
  { id: 'avaliacao', label: 'Avaliação Geral' },
  { id: 'lentes', label: 'Estética & Lentes' },
  { id: 'clareamento', label: 'Clareamento a Laser' },
  { id: 'reabilitacao', label: 'Reabilitação / Outras' },
] as const;

export const PRECISION_PILLARS: PrecisionPillar[] = [
  {
    id: 'escaneamento',
    tabLabel: '01. 3D',
    title: 'Planejamento digital sob medida',
    description:
      'Diagnóstico preciso com tecnologia atual para visualizar cada etapa da estética e da reabilitação oral.',
    metric: '100%',
    metricCaption: 'planejamento digital',
  },
  {
    id: 'humanizado',
    tabLabel: '02. Cuidado',
    title: 'Cuidado completo e humanizado',
    description:
      'Escuta atenta, consultas sem pressa e protocolos confortáveis sob a condução do Dr. Guilherme Henriques Neves.',
    metric: 'Todas',
    metricCaption: 'especialidades',
  },
  {
    id: 'excelencia',
    tabLabel: '03. Inovação',
    title: 'Máxima excelência e conforto',
    description:
      'Materiais de alta performance e acabamento natural para transformar sorrisos e elevar a autoestima.',
    metric: 'GH',
    metricCaption: 'padrão clínico',
  },
];

export const PRE_LAUNCH_PILLARS: ClinicValuePillar[] = [
  {
    id: 'especialidades',
    index: '01',
    title: 'Todas as especialidades',
    description: 'Odontologia Estética, Reabilitadora e prevenção integradas no mesmo espaço.',
  },
  {
    id: 'humanizado',
    index: '02',
    title: 'Cuidado completo e humanizado',
    description: 'Atendimento próximo, transparente e pensado no seu conforto do início ao fim.',
  },
  {
    id: 'inovacao',
    index: '03',
    title: 'Excelência e inovação',
    description: 'Estrutura nova na Av. Imirim com tecnologia moderna para resultados naturais.',
  },
];

export const SUITE_VIEWS: SuiteView[] = [
  {
    id: 'suite-principal',
    label: 'Consultório',
    caption: 'Ambiente planejado para máxima excelência, conforto acústico e atendimento sem pressa.',
    image: IMAGES.clinicSuite,
    imageAlt: 'Consultório odontológico minimalista em pedra preta, cadeira branco-pérola e iluminação dourada',
  },
  {
    id: 'lounge',
    label: 'Recepção',
    caption: 'Fachada finalizada e últimos ajustes internos na Av. Imirim — São Paulo, SP.',
    image: IMAGES.clinicLounge,
    imageAlt: 'Recepção minimalista em pedra escura, balcão de mármore branco e iluminação linear dourada',
  },
  {
    id: 'instrumentacao',
    label: 'Precisão',
    caption: 'Instrumentação de alta precisão e rigor de biossegurança em todas as especialidades.',
    image: IMAGES.clinicInstruments,
    imageAlt: 'Espelho clínico e sonda odontológica de precisão com acabamento dourado sobre pedra branca',
  },
];
