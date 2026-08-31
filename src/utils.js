export const pick = (items, random=Math.random) => items?.length ? items[Math.floor(random()*items.length)] : '';
export const clamp = (n,min,max) => Math.min(max,Math.max(min,n));
export const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
export function fillTemplate(text='', values={}) { return text.replace(/\{([^}]+)\}/g, (_,key)=>values[key] ?? ''); }
