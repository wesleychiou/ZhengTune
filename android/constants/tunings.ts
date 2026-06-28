export type StringNote = {
  string: number;
  nameZh: string;
  noteName: string;
  frequency: number;
  solfege: string;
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

// 標準頻率（A4=440Hz）
// Bb1=58.27, B1=61.74, C2=65.41, Db2=69.30, D2=73.42, Eb2=77.78,
// E2=82.41, F2=87.31, Gb2=92.50, G2=98.00, Ab2=103.83, A2=110.00,
// Bb2=116.54, B2=123.47, C3=130.81, D3=146.83, E3=164.81

export const TUNINGS: Tuning[] = [
  {
    id: 'zhengdiao',
    nameZh: '正調',
    nameEn: 'Standard',
    alias: '仲呂調 / F大調體系',
    strings: makeStrings(
      ['C2', 'D2', 'F2', 'G2', 'A2', 'C3', 'D3'],
      [65.41, 73.42, 87.31, 98.00, 110.00, 130.81, 146.83],
      ['5', '6', '1', '2', '3', '5', '6']
    ),
    examples: ['《流水》', '《平沙落雁》', '《酒狂》', '《梅花三弄》'],
  },
  {
    id: 'jinsixian',
    nameZh: '緊五弦',
    nameEn: 'Tight 5th',
    alias: '側商調',
    strings: makeStrings(
      ['C2', 'D2', 'F2', 'G2', 'Bb2', 'C3', 'D3'],
      [65.41, 73.42, 87.31, 98.00, 116.54, 130.81, 146.83],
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
      ['C2', 'D2', 'Eb2', 'G2', 'A2', 'C3', 'D3'],
      [65.41, 73.42, 77.78, 98.00, 110.00, 130.81, 146.83],
      ['5', '6', 'b7', '2', '3', '5', '6']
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
      [58.27, 65.41, 73.42, 87.31, 98.00, 116.54, 130.81],
      ['4', '5', '6', '1', '2', '4', '5']
    ),
    examples: ['《瀟湘水雲》', '《龍翔操》'],
  },
  {
    id: 'manyixian',
    nameZh: '慢一弦',
    nameEn: 'Loose 1st',
    alias: '鳧鶿調',
    strings: makeStrings(
      ['B1', 'D2', 'F2', 'G2', 'A2', 'C3', 'D3'],
      [61.74, 73.42, 87.31, 98.00, 110.00, 130.81, 146.83],
      ['4#', '6', '1', '2', '3', '5', '6']
    ),
    examples: ['《鳧鶿》', '《秋鴻》'],
  },
  {
    id: 'manliuxian',
    nameZh: '慢六弦',
    nameEn: 'Loose 6th',
    alias: '清商調',
    strings: makeStrings(
      ['C2', 'D2', 'F2', 'G2', 'A2', 'B2', 'D3'],
      [65.41, 73.42, 87.31, 98.00, 110.00, 123.47, 146.83],
      ['5', '6', '1', '2', '3', '4#', '6']
    ),
    examples: ['《烏夜啼》', '《石上流泉》'],
  },
  {
    id: 'huangzhong',
    nameZh: '黃鐘調',
    nameEn: 'Huangzhong',
    alias: '正調上移大二度',
    strings: makeStrings(
      ['D2', 'E2', 'G2', 'A2', 'B2', 'D3', 'E3'],
      [73.42, 82.41, 98.00, 110.00, 123.47, 146.83, 164.81],
      ['5', '6', '1', '2', '3', '5', '6']
    ),
    examples: ['《黃鐘調意》', '《高山》'],
  },
  {
    id: 'linzhong',
    nameZh: '林鐘調',
    nameEn: 'Linzhong',
    alias: '慢五弦',
    strings: makeStrings(
      ['C2', 'D2', 'F2', 'G2', 'Ab2', 'C3', 'D3'],
      [65.41, 73.42, 87.31, 98.00, 103.83, 130.81, 146.83],
      ['5', '6', '1', '2', 'b3', '5', '6']
    ),
    examples: ['《神人暢》', '《獲麟》'],
  },
  {
    id: 'wushe',
    nameZh: '無射調',
    nameEn: 'Wushe',
    alias: '瑟調',
    strings: makeStrings(
      ['C2', 'D2', 'F2', 'G2', 'Bb2', 'C3', 'Eb3'],
      [65.41, 73.42, 87.31, 98.00, 116.54, 130.81, 155.56],
      ['5', '6', '1', '2', '4', '5', 'b7']
    ),
    examples: ['《大胡笳》', '《小胡笳》'],
  },
  {
    id: 'qingshang',
    nameZh: '清商調',
    nameEn: 'Qingshang',
    alias: '夾鐘均',
    strings: makeStrings(
      ['C2', 'D2', 'F2', 'G2', 'Ab2', 'C3', 'D3'],
      [65.41, 73.42, 87.31, 98.00, 103.83, 130.81, 146.83],
      ['5', '6', '1', '2', 'b3', '5', '6']
    ),
    examples: ['《楚歌》', '《思親操》'],
  },
  {
    id: 'jinsanmanyi',
    nameZh: '緊三慢一',
    nameEn: 'Tight 3rd, Loose 1st',
    alias: '慢角緊徵',
    strings: makeStrings(
      ['B1', 'D2', 'E2', 'G2', 'A2', 'C3', 'D3'],
      [61.74, 73.42, 82.41, 98.00, 110.00, 130.81, 146.83],
      ['4#', '6', '7', '2', '3', '5', '6']
    ),
    examples: ['《碣石調幽蘭》'],
  },
  {
    id: 'jinerjinsanmanqi',
    nameZh: '緊五慢七',
    nameEn: 'Tight 5th, Loose 7th',
    alias: '商調',
    strings: makeStrings(
      ['C2', 'D2', 'F2', 'G2', 'Bb2', 'C3', 'Db3'],
      [65.41, 73.42, 87.31, 98.00, 116.54, 130.81, 138.59],
      ['5', '6', '1', '2', '4', '5', 'b6']
    ),
    examples: ['《長清》', '《短清》'],
  },
];

export const DEFAULT_TUNING = TUNINGS[0];

export function getFrequency(baseFreq: number, a4: number): number {
  return baseFreq * (a4 / 440);
}
