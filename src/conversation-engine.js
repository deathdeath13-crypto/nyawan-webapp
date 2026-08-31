import {normalizeText,comparable} from './normalizer.js';
import {pick} from './utils.js';
import {extractMemory,recall,forgetMatching} from './memory.js';

const questionWords=/(なぜ|なんで|どうして|どうやって|教えて|なに|何|だれ|誰|いつ|どこ)/;
const yesNo=/^(うん|はい|そう|そうだよ|いや|いいえ|ちがう|違う|わからない)$/;
const identity=/(犬|いぬ|猫|ねこ).*(なの|ですか|どっち|どちら)|^(犬|いぬ|猫|ねこ)[?？]?$/;
const gameTriggers=[['shiritori',/(しりとり)/],['riddle',/(なぞなぞ)/],['janken',/(じゃんけん)/],['quiz',/(クイズ)/]];

function actionAnimation(topic){const actions=topic?.actions||[];const known=actions.find(a=>typeof a==='string'&&a.endsWith('_animation'));if(known)return known;const tags=topic?.tags||[];if(tags.includes('ballet'))return 'ballet_animation';if(tags.includes('piano'))return 'piano_animation';if(tags.includes('music'))return 'music_animation';if(tags.includes('sad')||tags.includes('emotion_negative'))return 'sad_animation';if(tags.includes('special'))return 'happy_animation';return 'curious_animation';}

export class ConversationEngine{
 constructor(data,{random=Math.random}={}){this.data=data;this.random=random;this.recentResponses=[];this.turns=[];this.index=[];this.topicMap=new Map(data.topics.map(t=>[t.id,t]));this.buildIndex();}
 buildIndex(){this.index=[];for(const topic of this.data.topics){for(const trigger of topic.triggers||[]){const n=comparable(trigger);if(n)this.index.push({topic,trigger,normalized:n});}}this.index.sort((a,b)=>b.topic.priority-a.topic.priority||b.normalized.length-a.normalized.length||a.topic.id.localeCompare(b.topic.id));}
 choose(items=[]){const cooldown=this.data.engine.same_response_cooldown||8;let options=items.filter(x=>!this.recentResponses.slice(-cooldown).includes(x));if(!options.length)options=items;const chosen=pick(options,this.random)||pick(this.data.fallbacks.generic,this.random);this.recentResponses.push(chosen);this.recentResponses=this.recentResponses.slice(-cooldown*2);return chosen;}
 matchTopic(text){const n=comparable(text);const candidates=[];for(const item of this.index){if(!n.includes(item.normalized))continue;const exact=n===item.normalized?5000:0,start=n.startsWith(item.normalized)?500:0;const score=item.topic.priority*10000+item.normalized.length*100+exact+start;candidates.push({...item,score});}candidates.sort((a,b)=>b.score-a.score||b.topic.priority-a.topic.priority||b.normalized.length-a.normalized.length||a.topic.id.localeCompare(b.topic.id));return {best:candidates[0],candidates:candidates.slice(0,8)};}
 respond(userText,context=this.turns,memory={}){const norm=normalizeText(userText),n=norm.hiragana;if(!n)return this.result(this.choose(this.data.fallbacks.silence_or_unclear),null,null,'fallback','question_animation',[],null,n,[]);
  for(const safe of this.data.safety){const trigger=(safe.triggers||[]).find(t=>n.includes(comparable(t)));if(trigger)return this.finish(userText,this.result(this.choose(safe.responses),safe.id,trigger,'safety','sad_animation',[],safe.action,n,[]));}
  if(/忘れて/.test(n)){const count=forgetMatching(memory,userText);return this.finish(userText,this.result(count?'わかったニャワン。忘れたニャワン！':'忘れるものが見つからなかったニャワン。',null,'忘れて','memory','curious_animation',[],null,n,[]));}
  if(/(覚えてる|なにが好き|何が好き)/.test(n))return this.finish(userText,this.result(recall(memory),null,'覚えてる','memory','happy_animation',[],null,n,[]));
  if(identity.test(n)){const answers=this.data.character.identity_answers||['ニャワンはニャワンだニャワン！'];return this.finish(userText,this.result(this.choose(answers), 'direct_identity',n,'identity','proud_animation',[],null,n,[]));}
  for(const [type,re] of gameTriggers)if(re.test(n))return this.result('',null,n,'minigame','question_animation',[],{startGame:type},n,[]);
  if(yesNo.test(n)&&context.length){const last=context.at(-1);const text=n==='わからない'?'わからなくても大丈夫ニャワン！ いっしょに考えるニャワン！':`${this.choose(this.data.fallbacks.yes_no)} ${last.matchedTopicId?'さっきの話、もっと聞きたいニャワン！':''}`;return this.finish(userText,this.result(text,last.matchedTopicId,n,'context','curious_animation',[],null,n,[]));}
  const {best,candidates}=this.matchTopic(userText);
  if(!best){if(context.length&&/(難しかった|楽しかった|うれしい|かなしい|できた)/.test(n)){const last=context.at(-1);return this.finish(userText,this.result(`そっか、${last.matchedTopicId?'さっきのこと':'それ'}は${userText}ニャワンね。話してくれてありがとうニャワン。`,last.matchedTopicId,null,'context','curious_animation',[],null,n,[]));}const bank=questionWords.test(n)?this.data.fallbacks.unknown_question:this.data.fallbacks.generic;return this.finish(userText,this.result(this.choose(bank),null,null,'fallback',questionWords.test(n)?'thinking_animation':'curious_animation',[],null,n,[]));}
  const topic=best.topic;let text=this.choose(topic.responses);if(topic.followups?.length&&this.random()<.3)text+=' '+pick(topic.followups,this.random);text=text.split(/(?<=[。！？!?])/).filter(Boolean).slice(0,3).join('');const updates=extractMemory(userText,topic);return this.finish(userText,this.result(text,topic.id,best.trigger,'topic',actionAnimation(topic),updates,null,n,candidates.map(c=>({topicId:c.topic.id,trigger:c.trigger,score:c.score}))));}
 result(text,topicId,matchedTrigger,category,animation,memoryUpdates,action,normalized,candidates){return {text,topicId,matchedTrigger,category,animation,memoryUpdates,action,debug:{normalized,score:candidates[0]?.score||0,candidates}};}
 finish(userText,result){this.turns.push({userText,normalizedText:result.debug.normalized,matchedTopicId:result.topicId,matchedTrigger:result.matchedTrigger,response:result.text,timestamp:Date.now()});this.turns=this.turns.slice(-(this.data.engine.context_turns||4));return result;}
}
