export function katakanaToHiragana(text='') { return text.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0)-0x60)); }
export function normalizeText(input='') {
  const original=String(input);
  const normalized=original.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase().replace(/[！!？?。、，,．・「」『』【】（）()\[\]：:；;…〜~]/g,'').replace(/\s/g,'');
  return {original, normalized, hiragana:katakanaToHiragana(normalized)};
}
export const comparable = input => normalizeText(input).hiragana;
