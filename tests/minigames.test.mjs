import test from 'node:test';import assert from 'node:assert/strict';import {MiniGames} from '../src/minigames.js';import {data} from './helpers.mjs';
test('じゃんけんが完了する',()=>{const g=new MiniGames(data.minigames,()=>0);g.start('janken');const r=g.respond('グー');assert.equal(r.done,true);assert.equal(g.state,null);});
test('クイズは選択肢を返す',()=>{const g=new MiniGames(data.minigames,()=>0);const r=g.start('quiz');assert.equal(r.choices.length,3);});
test('しりとりで未知語を安全に戻す',()=>{const g=new MiniGames(data.minigames,()=>0);g.start('shiritori');assert.match(g.respond('ほげほげ').text,/まだ知らない/);});
