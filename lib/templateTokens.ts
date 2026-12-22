// viewflow/lib/templateTokens.ts

export interface TemplateToken {
  token: string;
  label: string;
  sample: string;
}

/** Agency-specific values that override the default preview samples. */
export interface TemplateTokenOverrides {
  agencyName?: string;
  agentPhone?: string;
  emailSignature?: string;
}

/**
 * Placeholders available in the email / WhatsApp reminder templates,
 * with the sample values used for the live preview in Settings.
 */
export const TEMPLATE_TOKENS: TemplateToken[] = [
  { token: '{clientName}', label: 'Client Name', sample: 'Sarah Jenkins' },
  { token: '{propertyTitle}', label: 'Property Title', sample: 'Modern Waterfront Luxury Villa' },
  { token: '{viewingDate}', label: 'Viewing Date', sample: 'Tomorrow (Wed, Oct 22)' },
  { token: '{viewingTime}', label: 'Viewing Time', sample: '10:00 AM' },
  { token: '{duration}', label: 'Duration', sample: '45 mins' },
  { token: '{location}', label: 'Address / City', sample: '124 Marina Blvd, Miami, FL' },
  { token: '{agencyName}', label: 'Agency Name', sample: 'ViewFlow Premier Real Estate' },
  { token: '{agentPhone}', label: 'Agent Phone', sample: '+1 (555) 019-2834' },
  { token: '{emailSignature}', label: 'Email Signature', sample: 'Best regards,\nViewFlow Team' },
];

/**
 * Template tokens with the agency's own name / phone / signature
 * substituted into the preview samples when set.
 */
export function getTemplateTokens(overrides: TemplateTokenOverrides = {}): TemplateToken[] {
  const samples: Record<string, string | undefined> = {
    '{agencyName}': overrides.agencyName || undefined,
    '{agentPhone}': overrides.agentPhone || undefined,
    '{emailSignature}': overrides.emailSignature || undefined,
  };
  return TEMPLATE_TOKENS.map((t) =>
    samples[t.token] ? { ...t, sample: samples[t.token] as string } : t
  );
}
