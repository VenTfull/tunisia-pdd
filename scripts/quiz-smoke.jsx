import React from 'react';
import {createRoot} from 'react-dom/client';
import {QuizView} from '../src/components/QuizView';
import {QUESTIONS} from '../src/data/questions';
import assert from 'node:assert/strict';
import {flushSync} from 'react-dom';
import {mock} from 'node:test';
class Element {
 constructor(tag){this.nodeName=this.tagName=tag.toUpperCase();this.nodeType=1;this.ownerDocument=global.document;this.children=[];this.style={};this.attributes={}}
 addEventListener(){} removeEventListener(){}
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
root.unmount();
mock.timers.reset();
console.log('Quiz tests passed');
