export class Recognizer{
 constructor({onStart,onResult,onError,onEnd,timeout=8000}={}){this.handlers={onStart,onResult,onError,onEnd};this.timeout=timeout;this.recognition=null;this.timer=null;this.active=false;}
 get Constructor(){return globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;}
 get available(){return Boolean(this.Constructor);}
 create(){const r=new this.Constructor();r.lang='ja-JP';r.continuous=false;r.interimResults=false;r.maxAlternatives=1;r.onstart=()=>{this.active=true;this.resetTimer();this.handlers.onStart?.();};r.onresult=e=>{clearTimeout(this.timer);this.handlers.onResult?.(e.results[0][0].transcript);};r.onerror=e=>{clearTimeout(this.timer);this.handlers.onError?.(e.error||'unknown');};r.onend=()=>{clearTimeout(this.timer);this.active=false;this.handlers.onEnd?.();};this.recognition=r;return r;}
 resetTimer(){clearTimeout(this.timer);this.timer=setTimeout(()=>{try{this.recognition?.abort();}catch{}this.recognition=null;this.active=false;this.handlers.onError?.('timeout');this.handlers.onEnd?.();},this.timeout);}
 start(){if(!this.available){this.handlers.onError?.('unsupported');return false;}if(this.active){this.cancel();return false;}try{this.create().start();this.resetTimer();return true;}catch{this.recognition=null;this.handlers.onError?.('start-failed');return false;}}
 cancel(){clearTimeout(this.timer);try{this.recognition?.abort();}catch{}this.active=false;}
}
