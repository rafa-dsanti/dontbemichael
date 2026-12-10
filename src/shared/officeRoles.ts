/**
 * Each Office character's job — the same in every business type, the way it was
 * in the show (owner's rule, 2026-09-23).
 *
 * A business type chooses WHICH characters are on its team and how each job
 * reads for that trade (a restaurant's Oscar watches food cost; a CPA's watches
 * retainers). It never changes WHAT the job is: Oscar is always finance, Dwight
 * always sales. `office-pack-fixtures.test.cjs` holds every shipped pack to this
 * map, so a pack can't quietly give a character a different job again.
 *
 * Michael is not here: he is the office manager on every team, not a pack role.
 */

export const OFFICE_ROLES = {
  oscar: { role: 'Finanças', folder: 'Finance' },
  dwight: { role: 'Diretoria de Vendas', folder: 'Sales' },
  kelly: { role: 'Atendimento ao Cliente', folder: 'Support' },
  pam: { role: 'Administração Executiva', folder: 'Admin' },
  ryan: { role: 'Marketing', folder: 'Marketing' },
  sadiq: { role: 'Segurança de TI', folder: 'Security' },
  toby: { role: 'Gerente de RH', folder: 'HR' },
  nick: { role: 'Engenharia de TI', folder: 'IT' },
  creed: { role: 'Controle de Qualidade', folder: 'Quality' },
  meredith: { role: 'Cadeia de Suprimentos', folder: 'Supply Chain' },
  darryl: { role: 'Estoque e Envios', folder: 'Inventory' }
} as const;

/** The departments the studio seats people in; `team` is the general pod. */
export type OfficeDepartment = 'front-desk' | 'support' | 'sales' | 'finance' | 'marketing' | 'people' | 'it' | 'operations' | 'team';

/** The fields a department is read from. */
export interface DepartmentSource { id: string; character?: string; description?: string; sourceCard?: string }

const KEYWORDS: [RegExp, OfficeDepartment][] = [
  [/\b(sales|business development|account exec|vendas|comercial)/i, 'sales'],
  [/\b(admin|administra|assistant|assistente|front desk|reception|recep|executive|executiv|office coordinator)/i, 'front-desk'],
  [/\b(support|suporte|customer|cliente|atendimento|service|success|help ?desk)/i, 'support'],
  [/\b(financ|finanç|accountan|accounting|contabil|bookkeep|billing|faturamento|payroll|folha|cfo|controller)/i, 'finance'],
  [/\b(market|social|content|conteúdo|brand|marca|seo|community|comunidade)/i, 'marketing'],
  [/\b(hr\b|rh\b|human resources|recursos humanos|people|pessoas|recruit|recrut|talent|talento)/i, 'people'],
  // "IT" / "TI" only in capitals: the word "it" in a role line is not a department.
  [/\b(IT|TI)\b/, 'it'],
  [/\b(engineer|engenharia|security|segurança|developer|desenvolv|devops|systems|sistemas)/i, 'it'],
  [/\b(supply|suprimentos|inventory|estoque|shipping|envios|expedição|logistic|logística|quality|qualidade|warehouse|armazém|procure|purchas|compras)/i, 'operations']
];

const ROLES = OFFICE_ROLES as Record<string, { role: string }>;

function fromText(text?: string): OfficeDepartment | null {
  if (!text) return null;
  for (const [re, dept] of KEYWORDS) if (re.test(text)) return dept;
  return null;
}

/** The department a team member sits in, the same in the studio and in main
 *  (Company foundations reads a member's job from it). The job card they were
 *  hired with decides first (a hire can bring a job that is not the
 *  character's usual one); a pack member's id is its card's. Then the
 *  character's usual job, then the start of their role line, else the general
 *  team pod. */
export function departmentOf(a: DepartmentSource): OfficeDepartment {
  const card = a.sourceCard?.split('/').pop();
  return fromText(card ? ROLES[card]?.role : undefined)
    ?? (a.sourceCard ? null : fromText(ROLES[a.id]?.role))
    ?? (a.sourceCard ? null : fromText(a.character ? ROLES[a.character]?.role : undefined))
    ?? fromText(a.description?.slice(0, 60))
    ?? 'team';
}
