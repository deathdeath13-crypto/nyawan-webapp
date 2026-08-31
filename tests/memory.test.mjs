import test from 'node:test';import assert from 'node:assert/strict';import {extractMemory,applyMemory,forgetMatching} from '../src/memory.js';import {mergeState} from '../src/storage.js';
test('好みを端末用の短い記憶に抽出',()=>{const m=mergeState();const u=extractMemory('あずにゃんが好き',{tags:['anime'],memory_hints:['favorite_anime']});applyMemory(m,u);assert.deepEqual(m.favorites.anime,['あずにゃん']);});
test('機微情報は保存しない',()=>assert.deepEqual(extractMemory('住所は東京が好き',{tags:[]}),[]));
test('忘れてで該当記憶を削除',()=>{const m=mergeState({favorites:{food:['りんご']}});assert.equal(forgetMatching(m,'りんごを忘れて'),1);assert.deepEqual(m.favorites.food,[]);});
