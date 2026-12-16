import documentaries from '../../../assets/documentary-media.json';
import {createHash} from 'node:crypto';
export function getStaticPaths(){return documentaries.map(clip=>({params:{slug:clip.slug},props:{clip}}))}
export function GET({props}){
 const data=props.clip.transcript+'\n',entry=props.clip.files.find(f=>f.file==='transcript.txt');
 if(Buffer.byteLength(data,'utf8')!==entry.size||createHash('sha256').update(data).digest('hex')!==entry.sha256)throw Error('Transcript identity mismatch');
 return new Response(data,{headers:{'Content-Type':'text/plain; charset=utf-8'}});
}
