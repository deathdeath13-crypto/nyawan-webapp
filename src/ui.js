export const $=s=>document.querySelector(s);
export function setSpeech(text){$('#speech').textContent=text;}
export function setHeard(text=''){$('#heard').textContent=text?`きみ：${text}`:'';}
export function setStatus(text=''){$('#status').textContent=text;}
export function setChoices(choices=[],handler){const box=$('#choices');box.replaceChildren();for(const choice of choices){const b=document.createElement('button');b.className='choice-button';b.type='button';b.textContent=choice;b.addEventListener('click',()=>handler(choice));box.append(b);}}
export function showTextInput(show=true){$('#text-form').hidden=!show;if(show)setTimeout(()=>$('#text-input').focus({preventScroll:false}),50);}
export function setFriendship(points=0){const level=points<20?1:points<50?2:points<100?3:points<200?4:5;$('#friendship').textContent=`なかよし Lv.${level}`;return level;}
export function showAdultPrompt(show){$('#adult-prompt').hidden=!show;}
export function showDebug(data){const el=$('#debug');if(!el)return;el.textContent=JSON.stringify(data,null,2);}
