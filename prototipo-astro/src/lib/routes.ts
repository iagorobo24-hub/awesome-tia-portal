import {BASE_PATH} from './paths.js';
/** Navegación compartida entre cabecera, menú móvil, portada y enlaces internos. */
export const NAV_GROUPS = [
  {
    "id": "inicio",
    "label": "Inicio",
    "path": "/",
    "icon": "home",
    "children": []
  },
  {
    "id": "biblioteca",
    "label": "Biblioteca",
    "path": "/biblioteca/",
    "icon": "grid",
    "children": [
      {
        "label": "UDT",
        "path": "/biblioteca/udt/"
      },
      {
        "label": "FB y FC",
        "path": "/biblioteca/fb-fc/"
      },
      {
        "label": "OB",
        "path": "/biblioteca/ob/"
      },
      {
        "label": "HMI",
        "path": "/biblioteca/hmi/"
      },
      {
        "label": "Plantillas",
        "path": "/biblioteca/plantillas/"
      },
      {
        "label": "Comparar recursos",
        "path": "/biblioteca/comparar/"
      },
      {
        "label": "Diagramas de interfaces",
        "path": "/biblioteca/diagramas/"
      },
      {
        "label": "Descargas",
        "path": "/descargas/"
      },
      {
        "label": "Dependencias",
        "path": "/dependencias/"
      },
      {
        "label": "Favoritos",
        "path": "/favoritos/"
      }
    ]
  },
  {
    "id": "aprender",
    "label": "Aprender",
    "path": "/aprender/",
    "icon": "book",
    "children": [
      {
        "label": "Principiante",
        "path": "/rutas-principiante/"
      },
      {
        "label": "Intermedio",
        "path": "/aprender/rutas/intermedio/"
      },
      {
        "label": "Avanzado",
        "path": "/aprender/rutas/avanzado/"
      },
      {
        "label": "Especialización",
        "path": "/aprender/rutas/especializacion/"
      },
      {
        "label": "Guías prácticas",
        "path": "/aprender/guias/"
      },
      {
        "label": "Glosario",
        "path": "/aprender/glosario/"
      },
      {
        "label": "Referencias",
        "path": "/aprender/referencias/"
      },
      {
        "label": "Tutoriales",
        "path": "/tutoriales/"
      },
      {
        "label": "Importar un UDT",
        "path": "/tutoriales/importar-udt/"
      },
      {
        "label": "Demostraciones",
        "path": "/demostraciones/"
      }
    ]
  },
  {
    "id": "herramientas",
    "label": "Herramientas",
    "path": "/herramientas/",
    "icon": "tools",
    "children": [
      {
        "label": "Simulador TON / TOF / TP", "path": "/herramientas/simulador-temporizadores/"
      },
      {"label":"Simulador de histéresis","path":"/herramientas/simulador-histeresis/"},
      {"label":"Mapa de memoria","path":"/herramientas/mapa-memoria/"},
      {"label":"Comparador de tipos","path":"/herramientas/comparar-tipos/"},
      {
        "label": "Escalado analógico",
        "path": "/herramientas/calculadora-analogica/"
      },
      {
        "label": "Conversor numérico",
        "path": "/herramientas/conversor-numerico/"
      },
      {
        "label": "Explorador de bits",
        "path": "/herramientas/explorador-bits/"
      },
      {
        "label": "Calculadora TIME",
        "path": "/herramientas/calculadora-tiempos/"
      },
      {
        "label": "Direccionamiento",
        "path": "/herramientas/direccionamiento/"
      },
      {
        "label": "Generador UDT",
        "path": "/herramientas/generador-udt/"
      },
      {
        "label": "Tabla de variables",
        "path": "/herramientas/tabla-variables/"
      },
      {
        "label": "Máquina de estados",
        "path": "/herramientas/maquina-estados/"
      },
      {
        "label": "Asistente de alarmas",
        "path": "/herramientas/asistente-alarmas/"
      },
      {
        "label": "Generador de llamadas",
        "path": "/herramientas/generador-llamadas/"
      },
      {
        "label": "Snippets SCL",
        "path": "/herramientas/snippets/"
      },
      {"label":"Snippet: enclavamiento de alarma","path":"/herramientas/snippets/enclavamiento-alarma/"},
      {"label":"Snippet: escalado lineal","path":"/herramientas/snippets/escalado-lineal/"},
      {"label":"Snippet: control de motor","path":"/herramientas/snippets/control-motor/"}
    ]
  },
  {
    "id": "ia",
    "label": "IA",
    "path": "/ia/",
    "icon": "spark",
    "children": [
      {
        "label": "Catálogo de IA",
        "path": "/ia/catalogo/"
      },
      {
        "label": "Comparador",
        "path": "/ia/comparador/"
      },
      {
        "label": "Conexión V20",
        "path": "/ia/conexion-v20/"
      },
      {
        "label": "Tutoriales IA",
        "path": "/ia/tutoriales/"
      }
    ]
  },
  {
    "id": "validacion",
    "label": "Validación",
    "path": "/validacion/",
    "icon": "check",
    "children": [
      {
        "label": "Matriz",
        "path": "/validacion/matriz/"
      },
      {
        "label": "Evidencias",
        "path": "/validacion/evidencias/"
      },
      {
        "label": "Cronología",
        "path": "/validacion/cronologia/"
      }
    ]
  },
  {
    "id": "proyecto",
    "label": "Proyecto",
    "path": "/proyecto/",
    "icon": "folder",
    "children": []
  }
];
export type RouteStatus = 'available' | 'pending';
export interface RouteEntry {id:string;label:string;path:string;category:string;status:RouteStatus;docsUrl?:string;parent?:string}
export const NAVIGATION:RouteEntry[]=NAV_GROUPS.flatMap(g=>[
 {id:g.id,label:g.label,path:g.path,category:g.id,status:'available' as const},
 ...g.children.map((c,i)=>({id:g.id+'-'+i,label:c.label,path:c.path,category:g.id,parent:g.id,status:'available' as const}))
]);
export const RESOURCE_ROUTES:RouteEntry[]=[];
export function getNavEntry(id:string){return NAVIGATION.find(n=>n.id===id)}
export function getAvailableNav(){return NAVIGATION.filter(n=>n.status==='available')}
export function getAllNav(){return NAVIGATION}
export function normalizeRoute(path:string){
 const clean=path.split(/[?#]/,1)[0];
 const relative=clean===BASE_PATH.slice(0,-1)?'':clean.startsWith(BASE_PATH)?clean.slice(BASE_PATH.length):clean;
 return '/'+relative.split('/').filter(Boolean).join('/');
}
export function isRouteActive(current:string,path:string){const c=normalizeRoute(current),p=normalizeRoute(path);return p==='/'?c==='/':c===p||c.startsWith(p+'/')}
