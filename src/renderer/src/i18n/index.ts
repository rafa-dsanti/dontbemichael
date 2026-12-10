/**
 * i18n bootstrap: react-i18next with inline Brazilian Portuguese and English strings.
 *
 * Brazilian Portuguese (`pt-BR`) is the default when no saved choice exists in
 * localStorage (`cth.language`). It deliberately does not read
 * `navigator.language`; users can switch anytime in Settings -> General.
 */
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { DEFAULT_GOD_NAME } from '@shared/godIdentity';
import en from './locales/en.json';
import ptBR from './locales/pt-BR.json';

export const LANGUAGES = [
  { code: 'pt-BR', label: 'Português (Brasil)' },
  { code: 'en', label: 'English' }
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]['code'];

const STORAGE_KEY = 'cth.language';
const SUPPORTED: readonly string[] = LANGUAGES.map((l) => l.code);

function syncDocumentLang(lng: string): void {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lng;
  }
}

/** The saved choice, or Brazilian Portuguese. Never reads the OS locale. */
function detectLanguage(): string {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED.includes(saved as LanguageCode)) return saved;
  } catch { /* localStorage unavailable */ }
  return 'pt-BR';
}

/** Switch language now and persist the choice for next launch. */
export function setLanguage(lng: string): void {
  if (!SUPPORTED.includes(lng)) return;
  void i18n.changeLanguage(lng);
  syncDocumentLang(lng);
  try { window.localStorage.setItem(STORAGE_KEY, lng); } catch { /* best-effort */ }
}

/**
 * The orchestrator's display name, for every string that talks about it.
 *
 * The user can rename the god, and roughly forty strings mention it. Baking
 * "Michael" into the locale files would silently undo that rename everywhere at
 * once — a bug this codebase has already fixed three times in the spawn path.
 * So the locales say `{{godName}}` and the live name is supplied here as an
 * i18next DEFAULT VARIABLE, which means no call site has to pass it. A call site
 * that needs a variant (an upper-cased title, say) still overrides it by passing
 * `godName` explicitly.
 */
export function setGodName(name: string | undefined | null): void {
  const next = name?.trim() || DEFAULT_GOD_NAME;
  const interpolation = i18n.options.interpolation ?? (i18n.options.interpolation = {});
  const vars = interpolation.defaultVariables ?? (interpolation.defaultVariables = {});
  if (vars.godName === next) return;
  vars.godName = next;
  // react-i18next re-renders on this event. Without it a rename would only
  // reach strings that happened to re-render for some other reason.
  i18n.emit('languageChanged', i18n.language);
}

/** The name strings get as {{godName}}, for a name used as a value (a list
 *  row addressed to Michael) rather than inside a sentence. */
export function godNameNow(): string {
  const v = i18n.options.interpolation?.defaultVariables as { godName?: unknown } | undefined;
  return typeof v?.godName === 'string' && v.godName ? v.godName : DEFAULT_GOD_NAME;
}

const initialLanguage = detectLanguage();
syncDocumentLang(initialLanguage);

void i18n
  .use(initReactI18next)
  .init({
    resources: { 'pt-BR': { translation: ptBR }, en: { translation: en } },
    lng: initialLanguage,
    fallbackLng: 'en',
    supportedLngs: ['pt-BR', 'en'],
    // Resources are bundled inline, so nothing ever suspends — the string is
    // there at init time. Keeping this false lets every component call
    // useTranslation() without wrapping the tree in <Suspense>.
    react: { useSuspense: false },
    // `defaultVariables` is what lets every {{godName}} string resolve without
    // its call site knowing god's name. setGodName() keeps it current.
    interpolation: { escapeValue: false, defaultVariables: { godName: DEFAULT_GOD_NAME } },
    returnNull: false
  });

export default i18n;
