import { Plan } from '../types';

export function buildShareLink(calculatorType: string, formData: Record<string, any>): string {
  const params = new URLSearchParams();
  params.set('calc', calculatorType);
  Object.entries(formData).forEach(([key, value]) => {
    params.set(key, String(value));
  });
  return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
}

export function buildAggregateShareLink(plans: Plan[]): string {
  const params = new URLSearchParams();
  params.set('calc', 'aggregate');
  const encoded = btoa(encodeURIComponent(JSON.stringify(plans)));
  params.set('plans', encoded);
  return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
}

export function parseQuery(): {
  calculatorType: string | null;
  formData: Record<string, any>;
  aggregatePlans?: Plan[];
} {
  const params = new URLSearchParams(window.location.search);
  const calc = params.get('calc');
  const data: Record<string, any> = {};

  if (calc === 'aggregate') {
    const encoded = params.get('plans');
    if (encoded) {
      try {
        const decoded = decodeURIComponent(atob(encoded));
        const plans = JSON.parse(decoded) as Plan[];
        return { calculatorType: 'aggregate', formData: {}, aggregatePlans: plans };
      } catch (error) {
        console.error('Failed to parse aggregate plans from share link:', error);
        return { calculatorType: 'aggregate', formData: {}, aggregatePlans: [] };
      }
    }
    return { calculatorType: 'aggregate', formData: {}, aggregatePlans: [] };
  }

  params.forEach((value, key) => {
    if (key === 'calc') return;
    const num = Number(value);
    data[key] = isNaN(num) ? value : num;
  });
  return { calculatorType: calc, formData: data };
}
