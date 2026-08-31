export const state={phase:'idle',currentTopicId:null,currentAnimation:'idle',recentTurns:[],recentResponses:[],minigame:null,speechEnabled:true,recognitionAvailable:false,lastRecognitionError:'none'};
export function setPhase(next){state.phase=next;document.body.dataset.phase=next;document.dispatchEvent(new CustomEvent('nyawan:phase',{detail:next}));}
