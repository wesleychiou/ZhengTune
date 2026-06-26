export type StringNote = {
  string: number;     // 1–7
  nameZh: string;     // 一弦 etc.
  noteName: string;   // C2, D2 etc.
  frequency: number;  // Hz at A4=440
  solfege: string;    // 5 6 1 2 3 5 6
};

export type Tuning = {
  id: string;
  nameZh: string;
  nameEn: string;
  alias: string;
  strings: StringNote[];
  examples: string[];
};

const STRING_NAMES_ZH = ['一弦', '二弦', '三弦', '四弦', '五弦', '六弦', '七弦'];

function makeStrings(
  noteNames: string[],
  frequencies: number[],
  solfeges: string[]
): StringNote[] {
  return noteNames.map((noteName, i) => ({
    string: i + 1,
    nameZh: STRING_NAMES_ZH[i],
    noteName,
    frequency: frequencies[i],
    solfege: solfeges[i],
  }));
}

// 以 A4=440Hz 計算各音的標準頻率
// C2=65.406, D2=73.416, E2=82.407, F2=87.307, G2=97.999, A2=110.000,
// Bb2=116.541, B2=123.471, C3=130.813, D3=146.832, E3=164.814, F3=174.614, G3=195.998

export const TUNINGS: Tuning[] = [
  {
    id: 'zhengdiao',
    nameZh: '正調',
    nameEn: 'Standard',
    alias: '仲呂調 / F大調體系',
    strings: makeStrings(
      ['C2', 'D2', 'F2', 'G2', 'A2', 'C3', 'D3'],
      [65.406, 73.416, 87.307, 97.999, 110.000, 130.813, 146.832],
      ['5', '6', '1', '2', '3', '5', '6']
    ),
    examples: ['《流水》', '《平沙落雁》', '《酒狂》'],
  },
  {
    id: 'jinsixian',
    nameZh: '緊五弦',
    nameEn: 'Tight 5th',
    alias: '側商調',
    strings: makeStrings(
      ['C2', 'D2', 'F2', 'G2', 'Bb2', 'C3', 'D3'],
      [65.406, 73.416, 87.307, 97.999, 116.541, 130.813, 146.832],
      ['5', '6', '1', '2', '4', '5', '6']
    ),
    examples: ['《陽關三疊》', '《憶故人》'],
  },
  {
    id: 'mansanxian',
    nameZh: '慢三弦',
    nameEn: 'Loose 3rd',
    alias: '淒涼調',
    strings: makeStrings(
      ['B1', 'C2', 'D2', 'F2', 'G2', 'B2', 'C3'],
      [61.735, 65.406, 73.416, 87.307, 97.999, 123.471, 130.813],
      ['1', '2', '3', '5', '6', '1', '2']
    ),
    examples: ['《廣陵散》', '《離騷》'],
  },
  {
    id: 'jinerManwu',
    nameZh: '緊二慢五',
    nameEn: 'Ruibin',
    alias: '蕤賓調',
    strings: makeStrings(
      ['Bb1', 'C2', 'D2', 'F2', 'G2', 'Bb2', 'C3'],
      [58.270, 65.406, 73.416, 87.307, 97.999, 116.541, 130.813],
      ['4', '5', '6', '1', '2', '4', '5']
    ),
    examples: ['《瀟湘水雲》', '《龍翔操》'],
  },
];

export const DEFAULT_TUNING = TUNINGS[0];

export function getFrequency(baseFreq: number, a4: number): number {
  return baseFreq * (a4 / 440);
}
