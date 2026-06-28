export type Piece = {
  name: string;
  tuningId: string;
  dynasty: string;
  description: string;
};

export const PIECES: Piece[] = [
  // ── 正調 ──────────────────────────────────────────
  { name: '《流水》',     tuningId: 'zhengdiao', dynasty: '先秦',  description: '伯牙鍾子期，高山流水遇知音' },
  { name: '《高山》',     tuningId: 'zhengdiao', dynasty: '先秦',  description: '與《流水》並稱，表達峨峨之志' },
  { name: '《平沙落雁》', tuningId: 'zhengdiao', dynasty: '唐',    description: '秋江萬里，雁陣南飛' },
  { name: '《梅花三弄》', tuningId: 'zhengdiao', dynasty: '晉',    description: '桓伊笛曲移琴，泛音三疊' },
  { name: '《酒狂》',     tuningId: 'zhengdiao', dynasty: '魏晉',  description: '阮籍假醉佯狂，嘯傲魏晉之際' },
  { name: '《漁樵問答》', tuningId: 'zhengdiao', dynasty: '宋',    description: '漁夫樵子論道，意境悠然' },
  { name: '《普庵咒》',   tuningId: 'zhengdiao', dynasty: '宋',    description: '普庵禪師作，梵音繚繞' },
  { name: '《春曉吟》',   tuningId: 'zhengdiao', dynasty: '清',    description: '山野春曉，鳥啼花發' },
  { name: '《關山月》',   tuningId: 'zhengdiao', dynasty: '漢',    description: '戍邊思鄉，關山明月' },
  { name: '《鶴鳴九皋》', tuningId: 'zhengdiao', dynasty: '宋',    description: '鶴鳴深谷，聲達九皋' },
  { name: '《列子御風》', tuningId: 'zhengdiao', dynasty: '唐',    description: '御風而行，超然物外' },
  { name: '《陽春》',     tuningId: 'zhengdiao', dynasty: '先秦',  description: '陽春之曲，和者蓋寡' },
  { name: '《白雪》',     tuningId: 'zhengdiao', dynasty: '先秦',  description: '與陽春並稱，曲高和寡' },
  { name: '《滄海龍吟》', tuningId: 'zhengdiao', dynasty: '明',    description: '龍吟滄海，氣象萬千' },
  { name: '《山居秋暝》', tuningId: 'zhengdiao', dynasty: '清',    description: '空山新雨後，天氣晚來秋' },
  { name: '《神人暢》',   tuningId: 'zhengdiao', dynasty: '先秦',  description: '堯之樂，天地神人共和' },
  { name: '《玉樓春曉》', tuningId: 'zhengdiao', dynasty: '明',    description: '春日曙光，玉樓朝霽' },
  { name: '《秋塞吟》',   tuningId: 'zhengdiao', dynasty: '漢',    description: '昭君出塞，琵琶新聲移琴' },
  { name: '《鳳求凰》',   tuningId: 'zhengdiao', dynasty: '漢',    description: '司馬相如撫琴私奔，情意綿綿' },

  // ── 緊五弦 ────────────────────────────────────────
  { name: '《陽關三疊》', tuningId: 'jinsixian', dynasty: '唐',    description: '王維送別詩入曲，情深意重' },
  { name: '《憶故人》',   tuningId: 'jinsixian', dynasty: '近代',  description: '月夜思舊友，幽怨深沉' },
  { name: '《搗衣》',     tuningId: 'jinsixian', dynasty: '唐',    description: '秋夜搗衣聲，寄托閨思' },
  { name: '《長相思》',   tuningId: 'jinsixian', dynasty: '唐',    description: '相思入骨，曲調纏綿' },

  // ── 慢三弦 ────────────────────────────────────────
  { name: '《廣陵散》',   tuningId: 'mansanxian', dynasty: '魏晉', description: '嵇康臨刑所奏，絕世遺音' },
  { name: '《離騷》',     tuningId: 'mansanxian', dynasty: '戰國', description: '屈原長詩入琴，幽憤深沉' },
  { name: '《胡笳十八拍》', tuningId: 'mansanxian', dynasty: '漢', description: '蔡文姬思歸，十八拍泣血' },

  // ── 緊二慢五（蕤賓調）────────────────────────────
  { name: '《瀟湘水雲》', tuningId: 'jinerManwu', dynasty: '宋',   description: '郭楚望望九嶷山，水雲蒼茫' },
  { name: '《龍翔操》',   tuningId: 'jinerManwu', dynasty: '宋',   description: '雲中龍翔，意氣縱橫' },
  { name: '《瀟湘夜雨》', tuningId: 'jinerManwu', dynasty: '明',   description: '瀟湘雨夜，羈旅情深' },
  { name: '《秋江夜泊》', tuningId: 'jinerManwu', dynasty: '明',   description: '秋江月夜，舟泊孤影' },

  // ── 慢一弦（鳧鶿調）─────────────────────────────
  { name: '《鳧鶿》',     tuningId: 'manyixian', dynasty: '明',    description: '野鴨棲水，天真自在' },
  { name: '《秋鴻》',     tuningId: 'manyixian', dynasty: '明',    description: '秋空鴻雁，萬里飄零' },
  { name: '《獲麟》',     tuningId: 'manyixian', dynasty: '先秦',  description: '孔子感麟而絕筆，嗚呼哀哉' },

  // ── 慢六弦（清商調）─────────────────────────────
  { name: '《烏夜啼》',   tuningId: 'manliuxian', dynasty: '南北朝', description: '月夜烏啼，思念哀婉' },
  { name: '《石上流泉》', tuningId: 'manliuxian', dynasty: '唐',   description: '山石泉鳴，清冽自然' },
  { name: '《碧澗流泉》', tuningId: 'manliuxian', dynasty: '唐',   description: '碧澗幽泉，山水相映' },

  // ── 黃鐘調 ────────────────────────────────────────
  { name: '《黃鐘調意》', tuningId: 'huangzhong', dynasty: '唐',   description: '黃鐘之音，正大光明' },
  { name: '《大胡笳》',   tuningId: 'wushe',       dynasty: '漢',  description: '蔡邕舊曲，胡笳聲遠' },
  { name: '《小胡笳》',   tuningId: 'wushe',       dynasty: '漢',  description: '短小精幹，哀而不傷' },

  // ── 林鐘調 ────────────────────────────────────────
  { name: '《古風操》',   tuningId: 'linzhong',    dynasty: '唐',  description: '淳古之風，質樸自然' },

  // ── 緊三慢一 ──────────────────────────────────────
  { name: '《碣石調幽蘭》', tuningId: 'jinsanmanyi', dynasty: '南北朝', description: '現存最古老的文字譜琴曲' },
];
