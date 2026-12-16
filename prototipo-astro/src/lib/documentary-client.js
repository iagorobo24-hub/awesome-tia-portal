document.querySelectorAll('[data-documentary]').forEach(card=>{
 const video=card.querySelector('video'),status=card.querySelector('[data-media-status]');
 let requested=null;
 function seek(){
  if(requested===null||video.readyState===0)return;
  try{video.currentTime=Math.max(0,Math.min(requested,video.duration||requested));status.textContent='Capítulo seleccionado: '+Math.floor(requested/60).toString().padStart(2,'0')+':'+String(requested%60).padStart(2,'0');requested=null}catch{status.textContent='No se pudo seleccionar el capítulo. Usa los controles del reproductor.'}
 }
 card.querySelectorAll('[data-seek]').forEach(button=>button.addEventListener('click',()=>{requested=Number(button.dataset.seek);if(video.readyState===0){status.textContent='Cargando metadatos del vídeo…';video.preload='metadata';video.load()}else seek()}));
 video.addEventListener('loadedmetadata',seek);
 video.addEventListener('error',()=>{requested=null;status.textContent='Vídeo no disponible. Consulta la transcripción y la evidencia.'});
});
