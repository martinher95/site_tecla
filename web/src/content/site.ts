export const site = {
  name: 'Tecla Parque Industrial',
  /** Somente HTTP enquanto o site usar S3 sem CloudFront. Troque para https ao ativá-lo. */
  url: 'http://teclaparque.com',
  email: 'teclaparque@gmail.com',
  address: {
    street: 'Estrada Municipal Ver. Klaus Lennertz',
    district: 'Urubuquara',
    city: 'Garuva',
    state: 'SC',
    postalCode: '89248-000',
  },
  /** Números em E.164 sem o "+", formato exigido pelo wa.me. */
  phones: {
    realEstate: { label: 'Imobiliário', display: '(11) 99951-8465', number: '5511999518465' },
    admin: { label: 'Administrativo', display: '(47) 99131-6099', number: '5547991316099' },
    marketing: { label: 'Marketing', display: '(47) 99185-8852', number: '5547991858852' },
  },
  social: {
    facebook: 'https://www.facebook.com/Tecla-Parque-Industrial-105554662058962',
    instagram: 'https://www.instagram.com/teclaparqueindustrial/',
  },
} as const;

export const hero = {
  title: 'Galpões e terrenos industriais para locação em Garuva/SC',
  description: 'Espaço para indústria e logística a 6 km da BR-101 e a 39 km do porto de Itapoá.',
} as const;

export const highlights = [
  { value: '360.000 m²', label: 'de área aproximada' },
  { value: '6 km', label: 'da rodovia BR-101' },
  { value: '39 km', label: 'do porto de Itapoá' },
] as const;

export const distances = [
  { place: 'Rodovia BR-101', km: 6 },
  { place: 'Porto de Itapoá', km: 39 },
  { place: 'Aeroporto de Joinville', km: 42 },
  { place: 'Porto de Paranaguá', km: 85 },
  { place: 'Aeroporto Internacional Afonso Pena (Curitiba)', km: 90 },
  { place: 'Aeroporto Internacional de Navegantes', km: 115 },
  { place: 'Porto de Itajaí', km: 120 },
] as const;

export const services = [
  { title: 'Locação de galpões', description: 'Galpões para indústria, armazenagem e distribuição.' },
  { title: 'Locação de terrenos', description: 'Áreas para pátio, operação e armazenamento de contêineres.' },
  { title: 'Consultoria', description: 'Auxílio no projeto e na construção de galpões industriais.' },
] as const;

export const milestones = [
  { year: 2012, text: 'Fundação do parque industrial.' },
  {
    year: 2021,
    text: 'Escolhido para abrigar as instalações da Tenenge, empresa do grupo Odebrecht, que trabalhou na construção do Terminal de Gás Sul.',
  },
  { year: 2022, text: 'Aquisição de uma área adjacente de mais de 100.000 m² para expansão.' },
] as const;

export const faq = [
  {
    id: 'licencas',
    question: 'Que tipo de licença os terrenos possuem?',
    answer: 'Além da documentação cartorária, a Tecla oferece terrenos com licença ambiental.',
  },
  {
    id: 'locacao',
    question: 'Os imóveis estão à venda ou para locação?',
    answer: 'Os galpões e terrenos estão disponíveis somente para locação.',
  },
  {
    id: 'beneficios',
    question: 'Por que instalar minha empresa na Tecla?',
    answer:
      'O parque fica próximo a grandes centros, rodovias e portos, e oferece terrenos e galpões com pátio a preços condizentes com o mercado.',
  },
] as const;
