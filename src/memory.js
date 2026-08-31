import {comparable} from './normalizer.js';
const SENSITIVE=/(住所|電話番号|メール|パスワード|学校名|何年何組|位置情報|病名)/;
const LIMIT=30;
const rules=[
  {key:'favorite_character',bucket:'characters',re:/(.+?)(?:が好き|推し)/},
  {key:'favorite_song',bucket:'songs',re:/(.+?)(?:を弾いてる|を練習してる)/},
  {key:'favorite_food',bucket:'food',re:/(.+?)(?:が好き|を食べたい)/},
];
export function extractMemory(text,topic={}){
  if(!text||SENSITIVE.test(text)) return [];
  const hints=topic.memory_hints||[]; const updates=[];
  for(const rule of rules){const m=text.match(rule.re);if(!m)continue;const value=m[1].trim();if(!value||value.length>LIMIT)continue;let bucket=rule.bucket;
    if(hints.includes('favorite_anime')||topic.tags?.includes('anime')) bucket='anime';
    else if(hints.includes('favorite_music')||topic.tags?.includes('music')) bucket='music';
    else if(hints.includes('favorite_animal')) bucket='animals';
    else if(hints.includes('favorite_game')) bucket='games';
    updates.push({slot:bucket,value}); break;
  } return updates;
}
export function applyMemory(memory,updates=[]){for(const {slot,value} of updates){if(!memory.favorites?.[slot])continue;if(!memory.favorites[slot].some(v=>comparable(v)===comparable(value)))memory.favorites[slot].push(value);}return memory;}
export function forgetMatching(memory,text){const needle=comparable(text.replace(/忘れて/g,'').replace(/[をはのこと]/g,''));let count=0;for(const list of Object.values(memory.favorites||{})){for(let i=list.length-1;i>=0;i--){const value=comparable(list[i]);if(!needle||value.includes(needle)||needle.includes(value)){list.splice(i,1);count++;}}}return count;}
export function recall(memory){const all=Object.values(memory.favorites||{}).flat();return all.length?`覚えてるニャワン！ ${all.slice(-2).join('と')}が好きニャワン！`:'まだ好きなものを聞いていないニャワン。教えてほしいニャワン！';}
