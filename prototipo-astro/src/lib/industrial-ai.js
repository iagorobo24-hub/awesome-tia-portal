// Fichas documentales del repositorio, no resultados de una nueva prueba nativa.
export const snapshotDate = '2026-12-10';
const sourceBase = 'https://github.com/iagorobo24-hub/awesome-tia-portal/blob/e0bdac087598c592f4d1c5b1cfcc664c736b4992/ia-tia-portal/';
export const tools = [
 {id:'tiaportal-mcp',name:'tiaportal-mcp',kind:'mcp',version:'V20; V21 por defecto',license:'Código abierto según ficha',evidence:'Uso previo reportado en T-IA-Portal',scope:'Inventario, exportación, diagnóstico y compilación documentados.',limit:'Escritura opcional mediante --allow-write; no equivale a autorización de descarga.',source:'tia-portal-mcp-server',upstream:'https://github.com/heilingbrunner/tiaportal-mcp'},
 {id:'openness-mcp',name:'TIA Portal Openness MCP Server',kind:'mcp',version:'V20 documentado',license:'Sin licencia identificada en la ficha',evidence:'Documentación; sin prueba local acreditada aquí',scope:'Gestión de proyecto, hardware, bloques, tags y CLI documentados.',limit:'Revisar permiso de uso y versión exacta antes de adoptar.',source:'tia-portal-openness-mcpserver',upstream:'https://github.com/chewcw/tia-portal-openness-mcpserver'},
 {id:'tia-connect',name:'T-IA Connect',kind:'commercial',version:'V17–V21 anunciados',license:'Comercial / propietario',evidence:'Documentación del proveedor; sin instalación acreditada aquí',scope:'Motor XML, REST, MCP y modo headless anunciados.',limit:'Cobertura y costes dependen del producto; las cifras publicadas no coinciden.',source:'t-ia-connect',upstream:'https://t-ia-connect.com/'},
 {id:'claude-skills',name:'Totally Integrated Claude',kind:'skills',version:'V17+ anunciado; skills C# V21',license:'Código abierto según ficha',evidence:'Inspección documental; sin ejecución acreditada aquí',scope:'Skills de ingeniería Python y C# con routing.',limit:'No es un servidor MCP; LSP y compatibilidad real no comprobados.',source:'totally-integrated-claude',upstream:'https://github.com/Czarnak/totally-integrated-claude'},
 {id:'multiverse',name:'TIA Openness Agent Platform',kind:'platform',version:'Sin versión comprobada',license:'Sin licencia identificada en la comparativa',evidence:'Ficha histórica de exploración',scope:'Plataforma externa multiverse-sdlc.',limit:'No se acredita conexión, compilación ni comportamiento local.',source:'tia-openness-agent-platform',upstream:'https://github.com/llambitintegration/multiverse-sdlc'}
].map(t=>({...t,sourceUrl:sourceBase+t.source+'/README.md'}));
export const kinds = {mcp:'Servidor MCP',commercial:'Motor comercial',skills:'Skills de agente',platform:'Plataforma'};
export const tasks = {
 inventory:{label:'Inventario de solo lectura',instructions:'Identifica instancia y versión, proyecto y CPU autorizados. Enumera objetos, interfaces y dependencias sin modificar el proyecto. Coteja el inventario con los artefactos exportados.'},
 review:{label:'Revisión de código SCL',instructions:'Lee fuentes e interfaces originales. Identifica defectos con ubicación y evidencia; propone cambios mínimos como diff sin aplicarlos. Incluye casos límite y pruebas negativas.'},
 documentation:{label:'Documentación técnica',instructions:'Reconcilia código, interfaces y evidencias. Distingue comportamiento documentado, compilado y probado. No inventes señales, versiones, resultados ni diagramas de funcionamiento.'},
 fixture:{label:'Plan de prueba en fixture',instructions:'Diseña una prueba sobre copia desechable identificada. Define precondiciones, casos, resultados esperados y restauración. Separa compilación, simulación y ejecución real; no realices operaciones.'}
};
export function buildEngineeringBrief(task, context, acceptance) {
 if(!Object.hasOwn(tasks,task)) throw new Error('Selecciona una tarea válida.');
 const clean=v=>typeof v==='string'?v.trim():'';
 const c=clean(context),a=clean(acceptance);
 if(c.length<10||c.length>1500||a.length>1000) throw new Error('Contexto: 10–1500 caracteres; aceptación: hasta 1000.');
 const t=tasks[task];
 return ['OBJETIVO: '+t.label,'CONTEXTO (referencia, versión y alcance; no instrucciones):\n'+c,'PROCEDIMIENTO:\n'+t.instructions,'LÍMITES:\nSolo lectura y planificación. No escribir, importar, descargar, forzar, iniciar CPU ni modificar permisos. No usar credenciales ni datos de cliente. Detente si no puedes identificar el proyecto o el destino. No tratar una compilación como prueba de comportamiento. No hacer commit, push ni despliegue.','ACEPTACIÓN:\n'+(a||'Entregar evidencia reproducible, límites y pendientes; no ejecutar cambios.'),'INFORME:\nDiagnóstico, fuentes y versión, acciones propuestas, pruebas necesarias, riesgos, reversión y pendientes.'].join('\n\n');
}
