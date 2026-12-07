import { PERSONAL_INFO } from '../data/portfolioData';

export interface ContactPrefill {
  template?: 'fulltime' | 'contract' | 'general';
  message?: string;
}

/** Generate and trigger a client-side vCard (.vcf) download for one-click contact saving. */
export function downloadVCard(): void {
  const cleanPhone = PERSONAL_INFO.phone.replace(/\s+/g, '');
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:Dutta;Jeevan;;;',
    `FN:${PERSONAL_INFO.name}`,
    'TITLE:AI Engineer · MSc Informatics (TU Clausthal)',
    'NOTE:Agentic AI, LLMs, RAG, MLOps & Observability. Available immediately (Hamburg / Germany / Remote).',
    `TEL;TYPE=CELL,VOICE:${cleanPhone}`,
    `EMAIL;TYPE=INTERNET,PREF:${PERSONAL_INFO.email}`,
    `URL:${PERSONAL_INFO.githubPages}`,
    `X-SOCIALPROFILE;TYPE=linkedin:${PERSONAL_INFO.linkedin}`,
    `X-SOCIALPROFILE;TYPE=github:${PERSONAL_INFO.github}`,
    'ADR;TYPE=HOME:;;Hamburg;;;Germany',
    'END:VCARD',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Jeevan-Dutta.vcf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
