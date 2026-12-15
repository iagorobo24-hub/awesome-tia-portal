"""Check the exact reviewed documentary assets, without encoding or native TIA."""
import hashlib,json,re,unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
PROTO=ROOT/"prototipo-astro"
def digest(data):return hashlib.sha256(data).hexdigest()
class MediaTests(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.clips=json.loads((PROTO/"src/assets/documentary-media.json").read_text(encoding="utf-8"))
 def test_scope_and_sources(self):
  self.assertEqual({c["slug"] for c in self.clips},{"fc-escalado","fb-alarmlatch"})
  self.assertEqual(len(self.clips),2)
  for c in self.clips:
   self.assertEqual(c["kind"],"documentary")
   self.assertTrue(c["silent"])
   self.assertEqual(c["historical_date"],"2026-10-21")
   p=ROOT/c["source"]
   self.assertTrue(p.resolve().is_relative_to(ROOT))
   self.assertEqual(digest(p.read_bytes()),c["source_sha256"])
 def test_published_bytes(self):
  base=PROTO/"public/media/documentales"
  expected=set()
  for c in self.clips:
   for item in c["files"]:
    if item["file"]=="transcript.txt":
     data=(c["transcript"]+"\n").encode("utf-8")
    else:
     self.assertIn(item["file"],{"video.mp4","poster.webp","captions.es.vtt"})
     p=base/c["slug"]/item["file"]
     self.assertFalse(p.is_symlink())
     data=p.read_bytes()
     expected.add(p.relative_to(base).as_posix())
    self.assertEqual(len(data),item["size"])
    self.assertEqual(digest(data),item["sha256"])
  self.assertEqual({p.relative_to(base).as_posix() for p in base.rglob("*") if p.is_file()},expected)
 def test_vtt_timing(self):
  for c in self.clips:
   s=(PROTO/"public/media/documentales"/c["slug"]/"captions.es.vtt").read_text(encoding="utf-8")
   self.assertTrue(s.startswith("WEBVTT\n"))
   cues=re.findall(r"(?m)^(\d\d):(\d\d):(\d\d)\.000 --> (\d\d):(\d\d):(\d\d)\.000$",s)
   self.assertEqual(len(cues),5)
   last=0
   for h,m,t,h2,m2,t2 in cues:
    start=int(h)*3600+int(m)*60+int(t);end=int(h2)*3600+int(m2)*60+int(t2)
    self.assertEqual(start,last);self.assertGreater(end,start);last=end
   self.assertEqual(last,c["duration"])
if __name__=="__main__":unittest.main(verbosity=2)
