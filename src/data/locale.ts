export type LanguageCode = 'en' | 'th';

export interface LocaleStrings {
  crest: string;
  tagline: string;
  startBtn: string;
  resetBtn: string;
  langBtn: string;
  controls: Array<[string, string]>;
  flaskLabel: string;
  soulsLabel: string;
  levelLabel: string;
  shrineTitle: string;
  shrineSub: string;
  availSouls: string;
  nextCost: string;
  riseBtn: string;
  restPrompt: string;
  attrVitality: [string, string];
  attrEndurance: [string, string];
  attrStrength: [string, string];
  attrIntelligence: [string, string];
}

export const LOCALES: Record<LanguageCode, LocaleStrings> = {
  en: {
    crest: '2D DARK FANTASY SOULSLIKE',
    tagline: 'Steel, Sorcery, and Adaptive Bosses in a Shattered Ashen Kingdom.',
    startBtn: 'Enter the Ashen Kingdom',
    resetBtn: 'New Pilgrimage (Reset Save)',
    langBtn: 'Language: EN',
    controls: [
      ['Move / Jump', 'A D / Space'],
      ['Dodge Roll (i-frames)', 'Shift'],
      ['Light / Heavy Sword', 'J / U or Mouse'],
      ['Parry / Riposte', 'Q'],
      ['Cast / Switch Spell', 'C / Tab'],
      ['Crimson Flask / Shrine', 'R / E'],
    ],
    flaskLabel: 'Flask',
    soulsLabel: 'SOUL ESSENCE',
    levelLabel: 'Level',
    shrineTitle: 'ASHEN SHRINE SANCTUARY',
    shrineSub: 'Channel Soul Essence into vessel strength. Enemies outside have risen anew.',
    availSouls: 'Available Souls:',
    nextCost: 'Next Level Cost:',
    riseBtn: 'Rise From Shrine [Esc]',
    restPrompt: '[E] Rest at Ashen Shrine',
    attrVitality: ['Vitality', 'Max Health'],
    attrEndurance: ['Endurance', 'Max Stamina & Regen'],
    attrStrength: ['Strength', 'Sword Damage'],
    attrIntelligence: ['Intelligence', 'Max Mana & Spell Power'],
  },
  th: {
    crest: 'เกมแอ็กชันแฟนตาซี 2D เดินข้างแนว SOULSLIKE',
    tagline: 'คมดาบ เวทมนตร์ และบอส AI ที่เรียนรู้จังหวะการต่อสู้ของคุณในอาณาจักรเถ้าถ่าน',
    startBtn: 'เข้าสู่อาณาจักรเถ้าถ่าน',
    resetBtn: 'เริ่มการเดินทางใหม่ (ล้างเซฟ)',
    langBtn: 'ภาษา: ไทย',
    controls: [
      ['เดิน / กระโดด', 'A D / Space'],
      ['กลิ้งหลบ (อมตะชั่วคราว)', 'Shift'],
      ['ฟันเบา / ฟันหนัก', 'J / U หรือ เมาส์'],
      ['ปัดป้อง (Parry)', 'Q'],
      ['ร่ายเวท / สลับเวท', 'C / Tab'],
      ['ขวดยาเลือด / พักศาลไฟ', 'R / E'],
    ],
    flaskLabel: 'ขวดยา',
    soulsLabel: 'จิตวิญญาณ (SOULS)',
    levelLabel: 'เลเวล',
    shrineTitle: 'ศาลไฟแห่งเถ้าถ่าน',
    shrineSub: 'หลอมรวมจิตวิญญาณเพื่อเพิ่มพลังให้ร่าง ศัตรูภายนอกจะฟื้นคืนชีพอีกครั้ง',
    availSouls: 'Souls คงเหลือ:',
    nextCost: 'ใช้เลเวลถัดไป:',
    riseBtn: 'ลุกออกจากศาลไฟ [Esc]',
    restPrompt: '[E] พักที่ศาลไฟแห่งเถ้าถ่าน',
    attrVitality: ['Vitality (พลังชีวิต)', 'เพิ่ม HP สูงสุด'],
    attrEndurance: ['Endurance (ความอึด)', 'เพิ่ม Stamina และอัตราฟื้นฟู'],
    attrStrength: ['Strength (พละกำลัง)', 'เพิ่มพลังโจมตีดาบ'],
    attrIntelligence: ['Intelligence (ปัญญา)', 'เพิ่ม Mana และพลังเวท'],
  },
};
