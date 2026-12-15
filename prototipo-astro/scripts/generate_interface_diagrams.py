"""WEB09.5 - Generate SVG interfaces from repository source, never from manual guesses."""
from pathlib import Path
import argparse, hashlib, html, json, re, os, tempfile, xml.etree.ElementTree as ET
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
SOURCES={
 "fc-escalado":"bloques-de-funcion/fc-escalado/FC_Escalado.scl",
 "fb-alarmlatch":"bloques-de-funcion/fb-alarm-latch/FB_AlarmLatch.scl",
 "udt-alarm":"tipos-de-datos/udt-alarm/udt-alarm.xml",
 "udt-analoginput":"tipos-de-datos/udt-analog-input/udt-analog-input.xml",
 "udt-drive":"tipos-de-datos/udt-drive/udt-drive.xml",
 "udt-motor":"tipos-de-datos/udt-motor/udt-motor.xml",
 "udt-valve":"tipos-de-datos/udt-valve/udt-valve.xml",
}
def esc(s):return html.escape(str(s),quote=True)
def digest(b):return hashlib.sha256(b).hexdigest()
def local(e):return e.tag.rsplit("}",1)[-1]
def parse_scl(data):
 s=data.decode("utf-8-sig").replace("\r\n","\n")
 head=re.search(r'^\s*(FUNCTION_BLOCK|FUNCTION)\s+"([^"]+)"',s,re.M)
 if not head:raise ValueError("unrecognized SCL header")
 fields=[]
 for kind,body in re.findall(r'^\s*(VAR_INPUT|VAR_OUTPUT|VAR_IN_OUT)\s*\n(.*?)^\s*END_VAR',s,re.M|re.S):
  for line in body.splitlines():
   parts=line.split("//",1)
   line=parts[0].strip()
   description=parts[1].strip() if len(parts)>1 else ""
   if not line:continue
   m=re.fullmatch(r'(\w+)\s*:\s*([\w\[\]]+)(?:\s*:=\s*([^;]+))?\s*;',line)
   if not m:raise ValueError("unsupported SCL declaration: "+line)
   fields.append({"name":m[1],"type":m[2],"direction":kind,"default":m[3].strip() if m[3] else None,"description":description})
 if not fields or len({f["name"].lower() for f in fields})!=len(fields):raise ValueError("missing/duplicate ports")
 return {"name":head[2],"kind":"FC" if head[1]=="FUNCTION" else "FB","fields":fields}
def parse_xml(data):
 root=ET.fromstring(data)
 names=[e.text for e in root.iter() if local(e)=="Name" and e.text]
 sections=[e for e in root.iter() if local(e)=="Section"]
 if len(names)!=1 or len(sections)!=1:raise ValueError("unsupported UDT structure")
 def members(parent):
  result=[]
  for e in parent:
   if local(e)!="Member":continue
   name=e.attrib["Name"];typ=e.attrib["Datatype"];children=members(e)
   if not re.fullmatch(r'\w+',name) or (typ=="Struct")!=bool(children):raise ValueError("invalid UDT member")
   result.append({"name":name,"type":typ,"children":children})
  if len({x["name"].lower() for x in result})!=len(result):raise ValueError("duplicate UDT field")
  return result
 fields=members(sections[0])
 if not fields:raise ValueError("empty UDT")
 return {"name":names[0],"kind":"UDT","fields":fields}
def flatten(fields,prefix=""):
 for f in fields:
  name=prefix+f["name"]
  yield (name,f["type"])
  yield from flatten(f.get("children",[]),name+".")
def load(root):
 result={}
 for slug,rel in SOURCES.items():
  p=root/rel
  if not p.is_file() or not p.resolve().is_relative_to(root.resolve()):raise ValueError("bad source "+rel)
  raw=p.read_bytes()
  d=parse_xml(raw) if p.suffix==".xml" else parse_scl(raw)
  d.update(slug=slug,source=rel,sha256=digest(raw))
  result[slug]=d
 return result
def svg_start(w,h,name,description):
 return [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-labelledby="title desc">',f'<title id="title">{esc(name)}</title>',f'<desc id="desc">{esc(description)}</desc>',
 '<style>text{font-family:Arial,Helvetica,sans-serif;fill:#edf5fc;font-size:17px} .mono{font-family:Consolas,monospace;font-size:16px} .dim{fill:#adc3d6;font-size:14px} .accent{fill:#5ce2d2;font-weight:bold} .title{font-size:30px;font-weight:bold} .card{fill:#152535;stroke:#37556b;stroke-width:1.5} .type{fill:#9acbff;font-family:Consolas,monospace;font-size:16px}</style>',
 f'<rect width="{w}" height="{h}" rx="16" fill="#0b1420"/>']
def tx(x,y,s,cls="",anchor="start"):
 return f'<text x="{x}" y="{y}" text-anchor="{anchor}" class="{cls}">{esc(s)}</text>'
def rect(x,y,w,h,cls="card"):
 return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" class="{cls}"/>'
def block(d):
 ins=[f for f in d["fields"] if f["direction"]=="VAR_INPUT"]
 outs=[f for f in d["fields"] if f["direction"]=="VAR_OUTPUT"]
 if len(ins)+len(outs)!=len(d["fields"]):raise ValueError("IN_OUT layout requires review")
 w=1080; top=146; row=62; h=top+max(len(ins),len(outs))*row+110
 desc="; ".join(f'{f["direction"]} {f["name"]}: {f["type"]}' for f in d["fields"])
 a=svg_start(w,h,d["name"]+" - interfaz SCL",desc)
 a += [tx(32,42,"AWESOME TIA PORTAL / INTERFAZ","accent"),tx(32,85,d["name"],"title"),
 tx(32,116,"Entradas (VAR_INPUT)"),tx(1048,116,"Salidas (VAR_OUTPUT)","","end"),
 rect(418,top-12,244,max(len(ins),len(outs))*row+12),
 tx(540,top+42,d["kind"]+" / SCL","accent","middle"),tx(540,top+75,"Void - salida =>" if d["kind"]=="FC" else "DB de instancia","dim","middle")]
 for side,ports in (("input",ins),("output",outs)):
  for i,f in enumerate(ports):
   y=top+18+i*row
   left=side=="input"
   x=32 if left else 690
   a += [rect(x,y-20,358,54),tx(x+12,y+1,f["name"],"mono"),
         tx(x+12,y+23,f["type"]+("  := "+f["default"] if f["default"] else ""),"dim")]
   x1,x2=(390,418) if left else (662,690)
   a += [f'<path d="M{x1} {y+6} H{x2}" stroke="#5ce2d2" stroke-width="2.5" fill="none"/>',
   f'<path d="M{x2-7} {y+1} L{x2} {y+6} L{x2-7} {y+11}" stroke="#5ce2d2" fill="none" stroke-width="2"/>']
 a += [tx(32,h-53,"Fuente: "+Path(d["source"]).name+" | SHA-256 "+d["sha256"][:16]+"...","dim"),
 tx(32,h-29,"Esquema documental de interfaz. No acredita una nueva prueba industrial.","dim"),"</svg>"]
 return "\n".join(a)+"\n",w,h
def udt(d):
 # Each top-level Struct gets a card; a flat UDT is a single card.
 # Nested member rows preserve hierarchy and every source datatype.
 fields=d["fields"]
 groups=[]
 if all(f["children"] for f in fields):
  groups=[(f["name"]+" : "+f["type"],list(flatten(f["children"]))) for f in fields]
 elif all(not f["children"] for f in fields):
  groups=[("Campos de "+d["name"],list(flatten(fields)))]
 else:raise ValueError("mixed structure needs explicit layout review")
 w=1080;gap=18;pad=30;cw=(w-2*pad-gap)/2;row=28
 if len(groups)==1:cw=w-2*pad
 positions=[];y=150
 for i in range(0,len(groups),2):
  pair=groups[i:i+2];ch=max(66+row*len(rows) for _,rows in pair)
  for j,(title,rows) in enumerate(pair):positions.append((pad+j*(cw+gap),y,cw,ch,title,rows))
  y+=ch+gap
 h=int(y+82)
 desc="; ".join(name+": "+typ for name,typ in flatten(fields))
 a=svg_start(w,h,d["name"]+" - estructura",desc)
 a += [tx(30,40,"AWESOME TIA PORTAL / ESTRUCTURA UDT","accent"),tx(30,85,d["name"],"title"),
 tx(30,117,f"{len(fields)} miembros de primer nivel | {sum(1 for _ in flatten(fields))} miembros totales, incluidas estructuras","dim")]
 for x,y,cw,ch,title,rows in positions:
  a += [rect(x,y,cw,ch),tx(x+16,y+29,title,"accent")]
  for i,(name,typ) in enumerate(rows):
   yy=y+61+i*row
   a += [tx(x+16,yy,name,"mono"),tx(x+cw-16,yy,typ,"type","end")]
 a += [tx(30,h-52,"Fuente: "+Path(d["source"]).name+" | SHA-256 "+d["sha256"][:16]+"...","dim"),
 tx(30,h-28,"Estructura XML original, no diagrama de cableado ni ejecucion PLC.","dim"),"</svg>"]
 return "\n".join(a)+"\n",w,h

def payload(root=ROOT):
 proto=root/"prototipo-astro"
 result=load(root)
 files={}
 for slug,d in result.items():
  svg,w,h=udt(d) if d["kind"]=="UDT" else block(d)
  ET.fromstring(svg)
  d.update(width=w,height=h,svg_sha256=digest(svg.encode("utf-8")))
  files[proto/"public"/"diagramas"/(slug+".svg")]=svg.encode("utf-8")
 files[proto/"src"/"assets"/"interfaces.json"]=(json.dumps(result,ensure_ascii=False,indent=2)+"\n").encode("utf-8")
 return files
def sync(root=ROOT,check=False):
 files=payload(root)
 changed=[]
 for p,b in files.items():
  if not p.resolve().is_relative_to((root/"prototipo-astro").resolve()) or p.is_symlink():raise ValueError("unsafe output")
  if not p.is_file() or p.read_bytes()!=b:changed.append(p)
 if check:
  if changed:raise ValueError("diagram assets stale: "+", ".join(str(p) for p in changed))
  return len(files)
 for p in changed:
  p.parent.mkdir(parents=True,exist_ok=True)
  with tempfile.NamedTemporaryFile(dir=p.parent,prefix=".diagram-",delete=False) as f:
   temp=Path(f.name);f.write(files[p])
  try:os.replace(temp,p)
  finally:
   if temp.exists():temp.unlink()
 return len(files)
if __name__=="__main__":
 parser=argparse.ArgumentParser(description="Generate documentary diagrams from original SCL/XML")
 parser.add_argument("--check",action="store_true")
 args=parser.parse_args()
 print("Interface artifacts:",sync(check=args.check))
