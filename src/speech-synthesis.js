export class Speaker{
 constructor(settings,onState=()=>{}){this.settings=settings;this.onState=onState;this.voice=null;this.refresh=()=>{const voices=speechSynthesis.getVoices();this.voice=voices.find(v=>v.lang==='ja-JP')||voices.find(v=>v.lang?.startsWith('ja'))||null;};if('speechSynthesis'in globalThis){this.refresh();speechSynthesis.addEventListener?.('voiceschanged',this.refresh);}}
 speak(text){if(!this.settings.speechEnabled||!('speechSynthesis'in globalThis))return Promise.resolve();speechSynthesis.cancel();return new Promise(resolve=>{const u=new SpeechSynthesisUtterance(text);u.lang='ja-JP';u.rate=Number(this.settings.rate)||1.08;u.pitch=Number(this.settings.pitch)||1.8;u.volume=1;if(this.voice)u.voice=this.voice;u.onstart=()=>this.onState('speaking');u.onend=u.onerror=()=>{this.onState('idle');resolve();};speechSynthesis.speak(u);});}
 stop(){if('speechSynthesis'in globalThis)speechSynthesis.cancel();}
 diagnostics(){const voices='speechSynthesis'in globalThis?speechSynthesis.getVoices():[];return {synthesis:'speechSynthesis'in globalThis,japaneseVoice:voices.some(v=>v.lang?.startsWith('ja'))};}
}
