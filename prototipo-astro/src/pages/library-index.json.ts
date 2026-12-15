import {getLibrary} from '../lib/library';
export const prerender=true;
export async function GET(){
 return new Response(JSON.stringify({schemaVersion:1,resources:await getLibrary()}),{headers:{'Content-Type':'application/json; charset=utf-8'}});
}
