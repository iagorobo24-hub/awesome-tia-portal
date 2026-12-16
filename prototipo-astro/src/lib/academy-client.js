import {lessons,tracks} from './academy-data.js';
import {PROGRESS_KEY,readProgress,saveProgress} from './academy-progress.js';
const known=lessons.map(l=>l.id);
let storage;try{storage=window.localStorage}catch{storage=null}
let done=readProgress(storage,known);
const status=document.getElementById('academy-status');
const say=t=>{if(status)status.textContent=t};
function render(){
 document.querySelectorAll('[data-lesson-complete]').forEach(e=>{const completed=done.includes(e.dataset.lessonComplete);e.textContent=completed?'Completada':'Pendiente';e.dataset.completed=String(completed)});
 document.querySelectorAll('[data-progress-track]').forEach(e=>{const t=tracks.find(t=>t.id===e.dataset.progressTrack),ids=t?t.lessons.map(l=>l.id):known;const n=ids.filter(id=>done.includes(id)).length;e.querySelector('progress').max=ids.length;e.querySelector('progress').value=n;e.querySelector('[data-progress-text]').textContent=n+' / '+ids.length+' lecciones'});
 document.querySelectorAll('[data-complete]').forEach(b=>{const completed=done.includes(b.dataset.complete);b.textContent=completed?'Marcar como pendiente':'Marcar como completada';b.setAttribute('aria-pressed',String(completed))});
}
function update(values){done=values;const ok=saveProgress(storage,done,known);render();say(ok?'Progreso guardado en este navegador.':'Almacenamiento no disponible: progreso solo durante esta visita.')}
document.querySelectorAll('[data-complete]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.complete;if(!known.includes(id))return;update(done.includes(id)?done.filter(x=>x!==id):[...done,id])}));
document.querySelector('[data-reset-progress]')?.addEventListener('click',()=>{if(confirm('¿Borrar todo el progreso local de la academia?'))update([])});
document.querySelectorAll('[data-academy-quiz]').forEach(form=>form.addEventListener('submit',e=>{e.preventDefault();const lesson=lessons.find(l=>l.id===form.dataset.academyQuiz);const answer=form.querySelector('input:checked');const result=form.querySelector('[data-quiz-result]');if(!lesson||!answer){result.textContent='Selecciona una respuesta.';return}const correct=Number(answer.value)===lesson.correct;result.textContent=(correct?'Correcto. ':'Revisa la respuesta. ')+lesson.explanation;result.dataset.correct=String(correct)}));
window.addEventListener('storage',e=>{if(e.key===PROGRESS_KEY||e.key===null){done=readProgress(storage,known);render()}});
render();
