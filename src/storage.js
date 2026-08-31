const KEY='nyawan-state-v1';
export const defaults={schemaVersion:2,nickname:'',favorites:{anime:[],characters:[],music:[],songs:[],food:[],animals:[],games:[],schoolSubjects:[]},lessons:{ballet:[],piano:[]},recentEvents:[],lastSeenAt:null,friendshipPoints:0,daily:{date:'',points:0},settings:{speechEnabled:true,rate:1.08,pitch:1.8,alwaysShowText:false},welcomed:false};
const clone=v=>JSON.parse(JSON.stringify(v));
export function mergeState(saved={}) { const d=clone(defaults); const legacy=!saved.schemaVersion||saved.schemaVersion<2;const merged={...d,...saved,favorites:{...d.favorites,...saved.favorites},lessons:{...d.lessons,...saved.lessons},settings:{...d.settings,...saved.settings},daily:{...d.daily,...saved.daily}};if(legacy){merged.schemaVersion=2;merged.settings.rate=1.08;merged.settings.pitch=1.8;}return merged; }
export function loadStorage(store=globalThis.localStorage){try{return mergeState(JSON.parse(store.getItem(KEY)||'{}'));}catch{return mergeState();}}
export function saveStorage(data,store=globalThis.localStorage){try{store.setItem(KEY,JSON.stringify(data));return true;}catch{return false;}}
export function clearStorage(store=globalThis.localStorage){try{store.removeItem(KEY);return true;}catch{return false;}}
export {KEY};
