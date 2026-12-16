document.querySelectorAll('[data-documentary]').forEach(card=>{
 const video=card.querySelector('video'),status=card.querySelector('[data-media-status]');
 let requested=null,loading=false;
 const format=t=>Math.floor(t/60).toString().padStart(2,'0')+':'+String(t%60).padStart(2,'0');
 function acknowledge(){
  if(requested===null||video.seeking||Math.abs(video.currentTime-requested)>.25)return;
  status.textContent='Capítulo seleccionado: '+format(requested);requested=null;
 }
 function seek(){
  if(requested===null||video.readyState===0)return;
  loading=false;
  try{
   requested=Math.max(0,Math.min(requested,video.duration||requested));
   status.textContent='Buscando capítulo '+format(requested)+'…';
   video.currentTime=requested;acknowledge();
  }catch{requested=null;status.textContent='No se pudo seleccionar el capítulo. Usa los controles del reproductor.'}
 }
 card.querySelectorAll('[data-seek]').forEach(button=>button.addEventListener('click',()=>{
  requested=Number(button.dataset.seek);
  if(video.readyState===0){
   status.textContent='Cargando metadatos del vídeo…';
   if(!loading){loading=true;video.preload='metadata';video.load()}
  }else seek();
 }));
 video.addEventListener('loadedmetadata',seek);
 video.addEventListener('seeked',acknowledge);
 const failed=()=>{loading=false;requested=null;status.textContent='Vídeo no disponible. Consulta la transcripción y la evidencia.'};
 video.addEventListener('error',failed);video.querySelector('source')?.addEventListener('error',failed);
});
