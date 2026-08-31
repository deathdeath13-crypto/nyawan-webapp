import test from 'node:test';import assert from 'node:assert/strict';import {normalizeText,comparable} from '../src/normalizer.js';
test('NFKC・小文字・記号除去',()=>assert.equal(normalizeText(' ＢＡＢＹＭＥＴＡＬ！ ').normalized,'babymetal'));
test('カタカナをひらがなで比較',()=>assert.equal(comparable('ポプテピ！'),'ぽぷてぴ'));
test('原文を保持',()=>assert.equal(normalizeText(' こんにちは！ ').original,' こんにちは！ '));
