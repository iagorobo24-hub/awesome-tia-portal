import unittest,xml.etree.ElementTree as ET
from pathlib import Path
import generate_interface_diagrams as g
class DiagramTests(unittest.TestCase):
 @classmethod
 def setUpClass(cls):cls.data=g.load(g.ROOT)
 def test_all_seven(self):self.assertEqual(len(self.data),7)
 def test_fc_ports(self):
  d=self.data["fc-escalado"]
  self.assertEqual([(x["name"],x["type"]) for x in d["fields"]],[("iValorCrudo","Int"),("iRawMin","Int"),("iRawMax","Int"),("rEscalaMin","Real"),("rEscalaMax","Real"),("rEscalado","Real")])
  self.assertEqual(d["fields"][-1]["direction"],"VAR_OUTPUT")
  self.assertTrue(all(x["default"] is None for x in d["fields"]))
 def test_fb_ports_and_defaults(self):
  f=self.data["fb-alarmlatch"]["fields"]
  self.assertEqual(len(f),9)
  self.assertEqual({x["name"]:x["default"] for x in f if x["default"]},{"Enable":"TRUE","OnDelay":"T#0S"})
  self.assertEqual([x["name"] for x in f if x["direction"]=="VAR_OUTPUT"],["Active","Latched","Unacked","GoneUnacked","Horn"])
 def test_actual_udt_counts(self):
  for slug,top,total in [("udt-alarm",10,10),("udt-analoginput",6,33),("udt-drive",5,38),("udt-motor",5,25),("udt-valve",5,25)]:
   d=self.data[slug]
   with self.subTest(slug=slug):
    self.assertEqual(len(d["fields"]),top)
    self.assertEqual(sum(1 for _ in g.flatten(d["fields"])),total)
 def test_all_members_svg(self):
  for slug,d in self.data.items():
   svg,w,h=g.udt(d) if d["kind"]=="UDT" else g.block(d)
   r=ET.fromstring(svg);texts=[x.text or "" for x in r.iter() if g.local(x) in ("text","desc","title")]
   self.assertEqual(r.attrib["role"],"img")
   self.assertEqual(r.attrib["aria-labelledby"],"title desc")
   self.assertFalse(any(g.local(x) in ("script","foreignObject") for x in r.iter()))
   self.assertEqual(r.attrib["viewBox"],f"0 0 {w} {h}")
   for name,typ in g.flatten(d["fields"]):
    self.assertTrue(any(name in x and typ in x for x in texts),(slug,name,typ))
   self.assertEqual(svg,(g.udt(d) if d["kind"]=="UDT" else g.block(d))[0])
 def test_unsupported_scl(self):
  with self.assertRaises(ValueError):g.parse_scl(b'FUNCTION "test" : Void\n VAR_INPUT\n a : ARRAY [0..1] OF Int;\n END_VAR')
 def test_duplicate_xml(self):
  with self.assertRaises(ValueError):g.parse_xml(b'<root><Name>Test</Name><Section><Member Name="A" Datatype="Bool"/><Member Name="a" Datatype="Int"/></Section></root>')
 def test_production_assets_current(self):
  self.assertEqual(g.sync(check=True),8)
 def test_payload_deterministic(self):
  self.assertEqual(g.payload(),g.payload())
 def test_stale_output_detection(self):
  import tempfile,shutil
  with tempfile.TemporaryDirectory() as td:
   root=Path(td)
   for rel in g.SOURCES.values():
    dest=root/rel;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(g.ROOT/rel,dest)
   with self.assertRaises(ValueError):g.sync(root,check=True)
   self.assertEqual(g.sync(root),8)
   self.assertEqual(g.sync(root,check=True),8)
   p=root/"prototipo-astro/public/diagramas/fc-escalado.svg";p.write_bytes(b"stale")
   with self.assertRaises(ValueError):g.sync(root,check=True)
if __name__=="__main__":unittest.main(verbosity=2)
