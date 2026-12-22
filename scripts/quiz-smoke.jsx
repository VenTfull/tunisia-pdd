import React from 'react';
import {createRoot} from 'react-dom/client';
import {QuizView} from '../src/components/QuizView';
import {QUESTIONS} from '../src/data/questions';
import {citedIds, references} from '../src/data/references';
import {buildOfficialExamQuestions, buildPlanDayQuestions, getPlanDaySpec} from '../src/data/studyPlan';
import {createEmptyProgress, exportProgressJson, getDueSrsQuestionIds, importProgressJson} from '../src/lib/storage';
import {isArabicSpeechSupported, speakArabic, stopSpeech} from '../src/lib/speech';
import assert from 'node:assert/strict';
import {flushSync} from 'react-dom';
import {mock} from 'node:test';
class Element {
 constructor(tag){this.nodeName=this.tagName=tag.toUpperCase();this.nodeType=1;this.ownerDocument=global.document;this.children=[];this.style={};this.attributes={}}
 addEventListener(){} removeEventListener(){} focus(){}
 setAttribute(k,v){this.attributes[k]=v}
 removeAttribute(k){delete this.attributes[k]}
 appendChild(n){this.children.push(n);n.parentNode=this}
 insertBefore(n,b){this.children.splice(this.children.indexOf(b),0,n)}
 removeChild(n){this.children.splice(this.children.indexOf(n),1)}
 set textContent(t){this.children=[];this.value=t}
 get textContent(){return this.nodeValue??(this.value||this.children.map(c=>c.textContent).join(''))}
 all(){return [this,...this.children.flatMap(c=>c.all())]}
 click(){this[Object.keys(this).find(k=>k.startsWith('__reactProps'))].onClick()}
}
assert.equal(isArabicSpeechSupported(), false);
assert.equal(speakArabic('مرحبا'), false);
stopSpeech();
global.window=global;
global.HTMLIFrameElement=class {};
global.scrollTo=()=>{};
global.document={defaultView:global,createElement:t=>new Element(t),createElementNS:(_,t)=>new Element(t),createTextNode:t=>Object.assign(new Element('text'),{nodeType:3,nodeValue:t}),addEventListener(){},removeEventListener(){}};
const main=new Element('main');
mock.timers.enable({apis:['Date','setInterval','setTimeout'],now:100000});
const tick=ms=>flushSync(()=>mock.timers.tick(ms));
const buttons=()=>main.all().filter(n=>n.tagName==='BUTTON');
const options=()=>buttons().filter(n=>n.attributes.class?.includes('text-right'));
const click=n=>flushSync(()=>n.click());
const root=createRoot(main);
const q=QUESTIONS[0];
assert.equal(isArabicSpeechSupported(), false);
let exams=0,plan;
flushSync(()=>root.render(<QuizView mode={{type:'exam',timed:true}} questions={QUESTIONS.slice(0,3)} bookmarkIds={[]} onExamComplete={a=>{exams++;assert.equal(a.score,1)}}/>));
tick(30000);tick(350);
assert.match(main.textContent,/2 \/ 3/);
click(options()[QUESTIONS[1].correctIndex]);tick(280);
assert.match(main.textContent,/3 \/ 3/);
tick(30000);tick(350);
assert.equal(exams,1);
flushSync(()=>root.render(<QuizView key="plan" mode={{type:'plan_day',dayNumber:1}} questions={[q]} bookmarkIds={[]} onPracticeAnswer={()=>{}} onPlanDayComplete={(d,s,t)=>plan=[d,s,t]}/>));
for(const answer of [q.correctIndex===0?1:0,q.correctIndex]){
 click(options()[answer]);click(buttons().at(-1));
}
assert.deepEqual(plan,[1,0,1]);
assert.match(main.textContent,/Ваш ответ/);

// Day 4 has 20 questions, so 17 correct answers hit the threshold exactly.
const spec = getPlanDaySpec(4);
assert.equal(spec.kind, 'consolidate_pack');
const pack = buildPlanDayQuestions(spec, QUESTIONS, createEmptyProgress());
assert.equal(pack.length, 20);
const completions = [];
for (const score of [16, 17, 20]) {
  flushSync(() => root.render(
    <QuizView key={score} mode={{type: 'plan_day', dayNumber: spec.day}} questions={pack}
      bookmarkIds={[]} onPracticeAnswer={() => {}} onPlanDayComplete={(...args) => completions.push(args)} />
  ));
  for (const [i, question] of pack.entries()) {
    const right = question.correctIndex;
    click(options()[i < score ? right : (right + 1) % question.options.length]);
    click(buttons().at(-1));
  }
  assert.deepEqual(completions.splice(0), score < 17 ? [] : [[4, score, 20]]);
}

const quotas = {
  circulation: 7, priority: 4, signs: 4, penalties_points: 3, overtaking: 3,
  driver_vehicle: 2, parking: 2, first_aid: 2, maintenance_eco: 2, hazmat: 1,
};
const exam = buildOfficialExamQuestions(QUESTIONS, createEmptyProgress());
assert.equal(exam.length, 30);
assert.equal(new Set(exam.map(item => item.id)).size, 30);
for (const [category, count] of Object.entries(quotas)) {
  assert.equal(exam.filter(item => item.category === category).length, count, category);
  assert.ok(QUESTIONS.some(item => item.category === category && citedIds.has(item.id)), category);
}
assert.equal(references.flatMap(([ids]) => ids).length, citedIds.size);

const progress = createEmptyProgress();
progress.currentPlanDay = 9;
progress.srs = {
  c01: [0, 1, 0, 1], c02: [5, 4, 0, 2], c03: [2, 10, 1, 3],
  c04: [4, 8, 3, 4], c05: [1, 9, 0, 5], c06: [2, 8, 1, 6], c07: [3, 6, 3, 7],
};
assert.deepEqual(getDueSrsQuestionIds(progress), ['c07', 'c06', 'c04', 'c05']);
progress.bookmarkIds = ['c01'];
progress.answeredIds = {c01: false};
progress.completedPlanDays = {1: {score: 13, total: 15, completedAt: new Date().toISOString()}};
let saved, writes = 0;
Object.defineProperty(global, 'localStorage', {configurable: true, value: {
  setItem(key, value) { assert.equal(key, 'tunisia_pdd_progress_v2'); saved = value; writes++; },
}});
assert.deepEqual(importProgressJson(exportProgressJson(progress)), progress);
assert.deepEqual(JSON.parse(saved), progress);
for (const raw of ['{', 'null', '[]', '{}', '{"other":true}',
  JSON.stringify({...progress, srs: {c01: null}}), JSON.stringify({...progress, examHistory: [null]})]) {
  assert.throws(() => importProgressJson(raw), /JSON|копии/);
}
assert.equal(writes, 1);

// Both back buttons must share the guard after the first exam question.
let back, exits = 0;
global.Telegram = {WebApp: {BackButton: {
  onClick(cb) { back = cb; }, offClick() { back = undefined; }, show() {}, hide() {},
}}};
const button = label => buttons().find(b => b.textContent === label);
flushSync(() => root.render(
  <QuizView key="guard" mode={{type: 'exam', timed: false}} questions={exam}
    bookmarkIds={[]} onExit={() => exits++} />
));
click(options()[0]);
tick(280);
click(button('Назад'));
assert.match(main.textContent, /Прервать экзамен/);
click(button('Продолжить экзамен'));
assert.doesNotMatch(main.textContent, /Прервать экзамен/);
flushSync(() => back());
assert.equal(exits, 0);
click(button('Выйти'));
assert.equal(exits, 1);

// A restart must review the shuffled deck, even when the original correct index moved.
flushSync(() => root.render(
  <QuizView key="restart" mode={{type: 'practice'}} questions={[q]}
    bookmarkIds={[]} onPracticeAnswer={() => {}} />
));
click(options()[q.correctIndex]);
click(buttons().at(-1));
const random = mock.method(Math, 'random', () => 0);
click(button('Заново'));
random.mock.restore();
assert.ok(options()[0].textContent.includes(q.options[1].ar));
const wrong = q.options[(q.correctIndex + 1) % q.options.length];
click(options()[q.correctIndex]); // Fisher-Yates with random = 0 rotates options one place left.
click(buttons().at(-1));
assert.match(main.textContent, /Ваш ответ/);
assert.ok(main.textContent.includes(wrong.ru));
root.unmount();

// Prefer Tunisian Arabic, then Saudi Arabic, then any Arabic voice.
let voices = ['fr-FR', 'ar-EG', 'ar-SA', 'ar-TN'];
let spoken, cancels = 0;
global.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
global.speechSynthesis = {
  getVoices: () => voices.map(lang => ({lang})),
  speak(utterance) { spoken = utterance; },
  cancel() { cancels++; },
};
for (const lang of ['ar-TN', 'ar-SA', 'ar-EG']) {
  assert.equal(speakArabic(q.questionAr, lang === 'ar-SA'), true);
  assert.equal(spoken.voice.lang, lang);
  assert.equal(spoken.rate, lang === 'ar-SA' ? 0.78 : 1);
  voices.pop();
}
assert.equal(cancels, 3);
voices = [];
assert.equal(speakArabic(q.questionAr), true);
assert.equal(spoken.lang, 'ar-TN');
spoken.onerror({error: 'language-unavailable'});
assert.equal(spoken.lang, 'ar-SA');
stopSpeech();
global.speechSynthesis.speak = () => { throw new Error('Unavailable'); };
assert.equal(speakArabic(q.questionAr), false);
mock.timers.reset();
console.log('Quiz tests passed');
