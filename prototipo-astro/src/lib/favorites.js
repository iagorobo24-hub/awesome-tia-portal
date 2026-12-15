// Preferencias locales, sin cuentas, red ni almacenamiento de información técnica.
const key='tia-portal-favorites-v1';
function load(){try{const value=JSON.parse(localStorage.getItem(key)??'[]');return new Set(Array.isArray(value)?value.filter(s=>typeof s==='string'&&/^[a-z0-9-]{1,100}$/.test(s)).slice(0,200):[])}catch{return new Set()}}
let saved=load();
let feedbackTimer;
function announce(message){const status=document.getElementById('favorite-status');if(!status)return;clearTimeout(feedbackTimer);status.textContent=message;feedbackTimer=setTimeout(()=>{status.textContent=''},4000)}
function render(){
 document.querySelectorAll('button[data-favorite]').forEach(button=>{
  const active=saved.has(button.dataset.favorite);
  button.setAttribute('aria-pressed',String(active));
  const name=button.dataset.resourceName;
  button.setAttribute('aria-label',(active?'Quitar ':'Guardar ')+name+(active?' de favoritos':' en favoritos'));
  button.title=active?'Quitar de favoritos':'Guardar en favoritos';
  button.querySelector('.favorite-label').textContent=active?'Guardado':'Guardar';
 });
 let count=0;
 document.querySelectorAll('[data-favorite-item]').forEach(item=>{item.hidden=!saved.has(item.dataset.favoriteItem);if(!item.hidden)count++;});
 const empty=document.getElementById('favorites-empty');if(empty)empty.hidden=count!==0;
 const summary=document.getElementById('favorites-summary');if(summary)summary.textContent=count+' recurso'+(count===1?' guardado':'s guardados');
}
document.addEventListener('click',event=>{
 const button=event.target instanceof Element?event.target.closest('button[data-favorite]'):null;
 if(!button)return;
 const slug=button.dataset.favorite;if(!slug||!/^[a-z0-9-]{1,100}$/.test(slug))return;
 const next=new Set(saved);if(next.has(slug))next.delete(slug);else next.add(slug);
 try{localStorage.setItem(key,JSON.stringify([...next]));saved=next;render();document.dispatchEvent(new Event('portal-favorites-changed'));announce(saved.has(slug)?'Recurso guardado en favoritos.':'Recurso eliminado de favoritos.')}
 catch{announce('El navegador no permite guardar favoritos.')}
 if(button.closest('[data-favorite-item]')?.hidden)document.getElementById('favorites-summary')?.focus();
});
window.addEventListener('storage',e=>{if(e.key===key||e.key===null){saved=load();render()}});
render();
