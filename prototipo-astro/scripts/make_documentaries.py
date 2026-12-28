"""Create short, silent, documentary explainers from historical evidence.
No native capture, no PLC connection, no invented observations.
Requires existing Pillow, ffmpeg and ffprobe. Output is internal for review.
"""
from pathlib import Path
import argparse, hashlib, json, os, re, subprocess, tempfile
from PIL import Image,ImageDraw,ImageFont
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
W,H=1920,1080
BG="#0b1420"; PANEL="#152535"; INK="#edf5fc"; MUTED="#adc3d6"; ACCENT="#5ce2d2"; LINE="#36556c"; BLUE="#9acbff"
FONTDIR=Path(os.environ.get("WINDIR","C:/Windows"))/"Fonts"
def font(size,bold=False,mono=False):
 return ImageFont.truetype(str(FONTDIR/("consola.ttf" if mono else "arialbd.ttf" if bold else "arial.ttf")),size)
def sha(p):
 with p.open("rb") as f:return hashlib.file_digest(f,"sha256").hexdigest()
def run(args):
 return subprocess.run(args,capture_output=True,check=True,timeout=240,encoding="utf-8",errors="replace",creationflags=subprocess.BELOW_NORMAL_PRIORITY_CLASS if os.name=="nt" else 0).stdout
def rect(d,xy,fill=PANEL,outline=LINE,radius=24):
 d.rounded_rectangle(xy,radius=radius,fill=fill,outline=outline,width=2)
def text(d,x,y,s,size=44,bold=False,color=INK,mono=False):
 f=font(size,bold,mono)
 if d.textlength(s,font=f)>W-x-76:raise ValueError("Text wider than canvas: "+s)
 d.text((x,y),s,font=f,fill=color)
def wrap(d,body,maxwidth,size=42):
 f=font(size);out=[];line=""
 for word in body.split():
  cand=(line+" "+word).strip()
  if d.textlength(cand,font=f)>maxwidth and line:
   out.append(line);line=word
  else:line=cand
 if line:out.append(line)
 return out
def paragraph(d,x,y,body,maxwidth=1650,size=42,leading=1.35,color=INK):
 for line in wrap(d,body,maxwidth,size):
  text(d,x,y,line,size,color=color);y+=int(size*leading)
 return y
def stamp(n):
 return f"00:{n//60:02}:{n%60:02}.000"
# Fuentes cuyo unico cambio desde la evidencia es el autor de la cabecera (28/12/2026).
HEADER_ONLY_CHANGES={"fb-alarmlatch":"16ba2266b1974812eaa6c85cc74535ae95bc311382b883f0a6836cd0d16c8aae"}
def get_evidence(slug,folder,source):
 p=ROOT/folder/"evidencia-plcsim-2026-10-21.json"
 e=json.loads(p.read_text(encoding="utf-8-sig"))
 assert e["date"]=="2026-10-21"
 assert sha(ROOT/folder/source).lower()==HEADER_ONLY_CHANGES.get(slug,e["sourceSha256"]).lower()
 checks=e["checks"];cases={r["case"]:r for r in checks["observedTransitions"]}
 assert len(cases)==9 and checks["planExecution"]["failed"]==0
 return p,e,cases
def evidence(slug):
 if slug=="fc-escalado":
  p,e,c=get_evidence(slug,"bloques-de-funcion/fc-escalado","FC_Escalado.scl")
  assert e["checks"]["planExecution"]["passed"]==33
  assert [(c[k]["observed"]) for k in ("escala-mitad","fuera-de-rango-no-satura","rango-degenerado")]==["50","108.507","7.5"]
  title="FC_Escalado"
  shots=[
   {"title":"De valor crudo a unidades de ingeniería","tag":"INTERFAZ SCL","main":"5 entradas · 1 salida REAL","body":"Función Void. La salida rEscalado se conecta mediante el operador =>. No se asigna un valor de retorno a la FC.","seconds":6},
   {"title":"Un punto medio comprobado","tag":"CASO HISTÓRICO / ESCALA-MITAD","main":"13 824  →  50","body":"Rango crudo 0–27 648; escala de ingeniería 0–100. Resultado registrado: 50.","seconds":7,"chart":"mid"},
   {"title":"Fuera de rango: no satura","tag":"CASO HISTÓRICO / FUERA DE RANGO","main":"30 000  →  108.507","body":"Misma escala 0–100. El resultado registrado supera el máximo. El bloque no limita la salida.","seconds":7,"chart":"over"},
   {"title":"Rango degenerado","tag":"CASO HISTÓRICO / RANGO NULO","main":"RawMin = RawMax = 1000","body":"Con ScaleMin = 7.5 y RawValue = 5000, el resultado registrado fue 7.5. Devuelve el mínimo de escala.","seconds":7},
   {"title":"Alcance de la evidencia","tag":"21/10/2026 · TIA PORTAL V20","main":"33 / 33 pasos · 9 casos","body":"Registro histórico en PLCSIM con arnés dedicado. El XML publicado fue reimportado posteriormente; no equivale a repetir toda la simulación.","seconds":7},
  ]
 else:
  p,e,c=get_evidence(slug,"bloques-de-funcion/fb-alarm-latch","FB_AlarmLatch.scl")
  assert e["checks"]["planExecution"]["passed"]==65
  assert [c[k]["observed"] for k in ("aparece-alarma","redisparo-sin-ack","ack-causa-ida")]==["1,1,1,0,1","0,1,1,1,1","0,0,-,0,0"]
  title="FB_AlarmLatch"
  shots=[
   {"title":"Una alarma no se borra sola","tag":"INTERFAZ SCL","main":"4 entradas · 5 salidas BOOL","body":"El FB usa el DB de instancia AlarmPump en el arnés histórico. Separa la causa presente, la memoria y el reconocimiento.","seconds":6},
   {"title":"Aparece una alarma","tag":"CASO HISTÓRICO / APARECE-ALARMA","main":"Causa presente, sin reconocer","body":"El registro indica condición activa, alarma visible y sirena solicitada.","signals":"1,1,1,0,1","seconds":7},
   {"title":"Desaparece la causa sin ACK","tag":"CASO HISTÓRICO / REDISPARO-SIN-ACK","main":"La alarma sigue memorizada","body":"Aunque Active vuelve a 0, Latched y GoneUnacked permanecen a 1. La sirena sigue solicitada.","signals":"0,1,1,1,1","seconds":8},
   {"title":"Reconocimiento con la causa ida","tag":"CASO HISTÓRICO / ACK-CAUSA-IDA","main":"Se libera la alarma registrada","body":"El registro no releyó Unacked en este caso: se muestra un guion, no un valor inventado.","signals":"0,0,-,0,0","seconds":8},
   {"title":"Alcance de la evidencia","tag":"21/10/2026 · TIA PORTAL V20","main":"65 / 65 pasos · 9 casos","body":"Registro histórico de PLCSIM con arnés dedicado. No es una certificación de la planta ni de funciones de seguridad.","seconds":7},
  ]
 return title,p,e,shots
def frame(title,shot,idx,total,p,e):
 im=Image.new("RGB",(W,H),BG);d=ImageDraw.Draw(im)
 d.rectangle((0,0,W,12),fill=ACCENT)
 text(d,84,58,"AWESOME TIA PORTAL  /  DEMOSTRACIÓN DOCUMENTAL",30,True,ACCENT)
 text(d,84,112,title,62,True)
 text(d,84,208,shot["tag"],28,True,BLUE)
 text(d,84,260,shot["title"],55,True)
 rect(d,(84,355,1836,857))
 text(d,126,391,shot["main"],60,True,ACCENT)
 y=paragraph(d,126,489,shot["body"],1660,42)
 if y>710:raise ValueError("paragraph exceeds layout")
 if "chart" in shot:
  end=13824/27648 if shot["chart"]=="mid" else 30000/27648
  x0,x1=150,1610;y0=742
  d.line((x0,y0,x1,y0),fill=LINE,width=16)
  d.line((x0,y0,x0+(x1-x0)*end,y0),fill=ACCENT,width=16)
  d.ellipse((x0+(x1-x0)*end-15,y0-15,x0+(x1-x0)*end+15,y0+15),fill=ACCENT)
  text(d,138,770,"0",26,color=MUTED);text(d,1510,770,"27 648",26,color=MUTED)
 elif "signals" in shot:
  labels=["Active","Latched","Unacked","GoneUnacked","Horn"]
  vals=shot["signals"].split(",")
  for i,(label,val) in enumerate(zip(labels,vals)):
   x=126+i*338
   rect(d,(x,680,x+316,824),fill=BG,outline=ACCENT if val=="1" else LINE,radius=16)
   text(d,x+16,696,label,31,bold=True,mono=True)
   text(d,x+16,743,val,54,True,ACCENT if val=="1" else MUTED)
 d.line((84,902,1836,902),fill=LINE,width=2)
 text(d,84,931,"EVIDENCIA HISTÓRICA · NO ES UNA NUEVA EJECUCIÓN",26,True,ACCENT)
 text(d,84,976,"Registro: "+p.name+"  |  SHA-256 "+sha(p)[:16]+"…",25,color=MUTED)
 for i in range(total):
  d.rounded_rectangle((1540+i*58,935,1586+i*58,946),radius=5,fill=ACCENT if i<=idx else LINE)
 text(d,1690,976,f"{idx+1:02}/{total:02}",25,color=MUTED,mono=True)
 return im
def make(slug,out):
 title,p,e,shots=evidence(slug)
 d=out/slug;d.mkdir()
 with tempfile.TemporaryDirectory(prefix="documental-",dir=out) as td:
  temp=Path(td);concat=[];vtt=["WEBVTT","","NOTE Documentary silent visual explainer; captions describe each card.",""];trans=[];t=0
  for i,shot in enumerate(shots):
   im=frame(title,shot,i,len(shots),p,e)
   f=temp/f"slide-{i}.png";im.save(f)
   if i==0:im.resize((1280,720),Image.Resampling.LANCZOS).save(d/"poster.webp",quality=84)
   concat += [f"file '{f.name}'",f"duration {shot['seconds']}"]
   end=t+shot["seconds"]
   # All onscreen information is also available in the separate transcript.
   line=shot["title"]+". "+shot["main"]+"."
   vtt += [stamp(t)+" --> "+stamp(end),line,""]
   trans.append(f"{stamp(t)[3:8]} — "+line+" "+shot["body"]+(" Salidas en orden Active, Latched, Unacked, GoneUnacked, Horn: "+shot["signals"]+"." if "signals" in shot else ""))
   t=end
  concat.append(f"file 'slide-{len(shots)-1}.png'")
  (temp/"slides.txt").write_text("\n".join(concat)+"\n",encoding="ascii")
  # The concat demuxer preserves each visual card for its exact duration.
  run(["ffmpeg","-v","error","-nostdin","-n","-threads","1","-f","concat","-safe","1","-i",str(temp/"slides.txt"),"-t",str(t),"-vf","fps=30","-c:v","libx264","-preset","veryfast","-crf","23","-threads","1","-pix_fmt","yuv420p","-an","-map_metadata","-1","-movflags","+faststart",str(d/"video.mp4")])
 (d/"captions.es.vtt").write_text("\n".join(vtt)+"\n",encoding="utf-8",newline="\n")
 (d/"transcript.txt").write_text("\n\n".join(trans)+"\n",encoding="utf-8",newline="\n")
 probe=json.loads(run(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(d/"video.mp4")]))
 v=probe["streams"][0]
 assert len(probe["streams"])==1 and v["codec_name"]=="h264" and (v["width"],v["height"])==(W,H)
 assert v["r_frame_rate"]=="30/1" and abs(float(probe["format"]["duration"])-t)<0.1
 files=[{"file":f.name,"sha256":sha(f),"size":f.stat().st_size} for f in sorted(d.iterdir())]
 return {"slug":slug,"title":title,"kind":"documentary","duration":t,"source":p.relative_to(ROOT).as_posix(),"source_sha256":sha(p),"historical_date":e["date"],"silent":True,"transcript":"\n\n".join(trans),"files":files}
def main():
 parser=argparse.ArgumentParser()
 parser.add_argument("--out",type=Path,required=True)
 a=parser.parse_args();out=a.out.resolve()
 allowed=(ROOT/"_interno").resolve()
 if not out.is_relative_to(allowed) or out==allowed or out.exists():raise ValueError("new internal output only")
 out.mkdir()
 records=[]
 for slug in ("fc-escalado","fb-alarmlatch"):
  records.append(make(slug,out));print("PASS",slug,records[-1]["duration"],flush=True)
 (out/"manifest.json").write_text(json.dumps(records,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
 print("DOCUMENTARIES",len(records),"verified",flush=True)
if __name__=="__main__":main()
