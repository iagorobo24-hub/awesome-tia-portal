import {claveRecurso} from './dependencies.js';
import {toUrl} from './paths.js';

export const typeLabels={udt:'UDT',fb:'FB',fc:'FC',ob:'OB','hmi-faceplate':'Faceplate HMI','hmi-pantalla':'Pantalla HMI',plantilla:'Plantilla'};
export const statusLabels={verified:'Verificado',imported:'Importable',documented:'Documentado',planned:'Planificado',wip:'En curso'};
export const levelLabels={basico:'Básico',medio:'Intermedio',avanzado:'Avanzado'};
export const formatLabels={scl:'SCL',xml:'XML',evidence:'Evidencia JSON',image:'Captura',harness:'Arnés histórico',csv:'CSV',auxiliary:'Auxiliar',zip:'ZIP'};
export const sourceLabels={scl:'SCL',xml:'XML exportado','xml-manual':'XML escrito a mano'};
export const fold=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export function flattenFields(fields,prefix=''){
 return (fields??[]).flatMap(f=>[{...f,path:prefix+f.name},...flattenFields(f.children,prefix+f.name+'.')]);
}
export function buildLibrary(docs,manifest,interfaces){
 const index=new Map(docs.map(d=>[claveRecurso(d.id),d]));
 const relation=ref=>{const target=index.get(claveRecurso(ref));return {ref,id:target?.id??null,name:target?.data.name??target?.id??ref,href:target?toUrl('/biblioteca/ficha/'+target.id+'/'):null}};
 return docs.map(({id,data})=>{
  const artifacts=(manifest[id]??[]).map(e=>({...e,href:toUrl(e.href)}));
  const iface=Object.values(interfaces).find(x=>x.slug===id)??null;
  return {id,name:data.name??id,description:data.description??'',repoPath:data.repo_path??null,type:data.type??'',status:data.status??'documented',level:data.level??'',tia:data.tia_version??'',compat:data.tia_compat??[],plc:data.plc_family??[],hmi:data.hmi_panel??[],tags:data.tags??[],sources:data.source??[],build:data.build??null,run:data.run??null,evidence:(data.evidence??[]).map(file=>({file,href:artifacts.find(a=>a.file===file&&a.type==='evidence')?.href??null})),depends:(data.depends_on??[]).map(relation),usedBy:(data.used_by??[]).map(relation),artifacts,formats:[...new Set(artifacts.map(a=>a.type))].sort(),interface:iface,href:toUrl('/biblioteca/ficha/'+id+'/')};
 }).sort((a,b)=>a.name.localeCompare(b.name,'es')||a.id.localeCompare(b.id));
}
export function matchesResource(item,filters,saved=new Set()){
 const haystack=fold([item.name,item.description,item.type,...item.tags].join(' '));
 return fold(filters.q).split(/\s+/).every(word=>haystack.includes(word))
 &&(!filters.type||item.type===filters.type)&&(!filters.status||item.status===filters.status)
 &&(!filters.level||item.level===filters.level)&&(!filters.tiaVersion||item.tia===filters.tiaVersion||item.compat.includes(filters.tiaVersion))
 &&(!filters.plcFamily||item.plc.includes(filters.plcFamily))
 &&(!filters.artifact||(filters.artifact==='yes'?item.artifacts.length>0:item.artifacts.length===0))
 &&(!filters.format||item.formats.includes(filters.format))&&(!filters.favorite||saved.has(item.id));
}
export function selectedResources(resources,ids,max=resources.length){
 const byId=new Map(resources.map(r=>[r.id,r]));return [...new Set(ids)].filter(id=>byId.has(id)).slice(0,max).map(id=>byId.get(id));
}
export function selectionManifest(resources,ids){
 return {schemaVersion:1,portal:'Awesome TIA Portal',scope:'Selección documental; no es un proyecto importable ni acredita compatibilidad conjunta.',resources:selectedResources(resources,ids).map(r=>({id:r.id,name:r.name,status:r.status,tia:r.tia,compat:r.compat,plc:r.plc,depends:r.depends,href:r.href,artifacts:r.artifacts}))};
}
