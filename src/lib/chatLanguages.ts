export type ChatLanguage = 'auto' | 'bn' | 'en' | 'ar' | 'ja';

export interface ChatLanguageOption {
  id: ChatLanguage;
  label: string;
  native: string;
  flag: string;
}

export const chatLanguages: ChatLanguageOption[] = [
  { id: 'auto', label: 'Auto-detect', native: 'Automatic', flag: 'A' },
  { id: 'bn', label: 'Bengali', native: 'বাংলা', flag: 'বাং' },
  { id: 'en', label: 'English', native: 'English', flag: 'EN' },
  { id: 'ar', label: 'Arabic (UAE)', native: 'العربية', flag: 'ع' },
  { id: 'ja', label: 'Japanese', native: '日本語', flag: '日' },
];

const bnRange = [0x0980, 0x09ff];
const arRange = [0x0600, 0x06ff];
const jpRange = [0x3040, 0x30ff];
const jpKanjiRange = [0x4e00, 0x9fff];

function inRanges(char: string, ranges: [number, number][]): boolean {
  const code = char.codePointAt(0) ?? 0;
  return ranges.some(([lo, hi]) => code >= lo && code <= hi);
}

// Script-based detection: Bengali, Arabic and Japanese have unique character
// ranges. Latin text is treated as English (the app's other supported language).
export function detectLanguage(text: string): Exclude<ChatLanguage, 'auto'> {
  const counts = { bn: 0, ar: 0, ja: 0, en: 0 };
  for (const char of text) {
    if (inRanges(char, [[bnRange[0], bnRange[1]]])) counts.bn++;
    else if (inRanges(char, [[arRange[0], arRange[1]]])) counts.ar++;
    else if (inRanges(char, [[jpRange[0], jpRange[1]], [jpKanjiRange[0], jpKanjiRange[1]]])) counts.ja++;
    else if (/[a-zA-Z]/.test(char)) counts.en++;
  }
  const detected = (Object.keys(counts) as (keyof typeof counts)[]).sort(
    (a, b) => counts[b] - counts[a],
  )[0];
  return detected;
}
