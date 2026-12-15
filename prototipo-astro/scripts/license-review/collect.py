"""One-off provenance review of prebundled Pagefind 1.6.0 dependencies.
No package is installed or executed. Only pinned archive license files are read.
"""
import base64, hashlib, io, json, pathlib, re, tarfile, urllib.request, tomllib
ROOT=pathlib.Path(__file__).parent
manifest=json.loads((ROOT/"pagefind-notice-inputs.json").read_text())
out=["PAGEFIND 1.6.0 - THIRD PARTY SOURCE LICENSE REVIEW", manifest["upstream"],
     "Conservative inventory: includes source-lock build dependencies, not an exact binary SBOM.",
     "The Pagefind web runtime includes prebundled JS and WASM; these are source archive notices.",
     (ROOT/"pagefind-license.txt").read_text()]
missing=[]
report=[]
for ecosystem, entries in [("npm",manifest["npm"]),("crates",manifest["crates"])]:
    for item in entries:
        name,version=item["name"],item["version"]
        url=item["url"]
        if not url.startswith(("https://registry.npmjs.org/","https://static.crates.io/")):
            raise ValueError("Unexpected registry")
        with urllib.request.urlopen(url,timeout=40) as response:
            data=response.read(30*1024*1024+1)
        if len(data)>30*1024*1024: raise ValueError("Archive too large")
        if ecosystem=="npm":
            alg,encoded=item["integrity"].split("-",1)
            assert hashlib.new(alg,data).digest()==base64.b64decode(encoded), name
        else: assert hashlib.sha256(data).hexdigest()==item["checksum"], name
        found=[]
        declared=item.get("license","unknown")
        with tarfile.open(fileobj=io.BytesIO(data),mode="r:gz") as archive:
            for member in sorted(archive.getmembers(),key=lambda m:m.name):
                parts=pathlib.PurePosixPath(member.name).parts
                if len(parts)==2 and parts[-1]=="Cargo.toml" and member.isfile():
                    declared=tomllib.loads(archive.extractfile(member).read().decode())["package"].get("license","license-file")
                if not member.isfile() or not (2<=len(parts)<=3) or member.size>500000: continue
                if len(parts)==3 and parts[1].lower() not in ("license","licenses","legal"): continue
                if not re.match(r"^(licen[cs]e|copying|copyright|notice|unlicense)(?:$|[._-])",parts[-1],re.I): continue
                found.append((member.name,archive.extractfile(member).read().decode("utf-8",errors="replace")))
            if not found:
                # A few packages place the complete notice in their README.
                for member in archive.getmembers():
                    parts=pathlib.PurePosixPath(member.name).parts
                    if member.isfile() and len(parts)==2 and parts[-1].lower() in ("readme.md","readme","readme.txt") and member.size<500000:
                        body=archive.extractfile(member).read().decode("utf-8",errors="replace")
                        match=re.search(r"(?im)^#{1,4}\s+licen[cs]e\s*$",body)
                        if match:
                            section=body[match.start():]
                            if re.search(r"(?i)permission is hereby granted|redistribution and use|apache license|copyright",section):
                                found.append((member.name+" (license section)",section))
        out.append("\n"+"="*72+"\n"+ecosystem+" "+name+" "+version+" | "+str(declared)+"\n"+url)
        if not found:
            missing.append(f"{ecosystem} {name} {version} ({declared})")
            out.append("No standalone license text located; review upstream source.")
        else:
            for file,body in found: out.append(file+"\n"+body)
        report.append({"ecosystem":ecosystem,"name":name,"version":version,"license":declared,"files":[file for file,_ in found]})
        print(ecosystem,name,version,declared,len(found),flush=True)
(ROOT/"pagefind-notices.txt").write_text("\n".join(out)+"\n",encoding="utf-8")
(ROOT/"pagefind-notice-report.json").write_text(json.dumps({"packages":report,"missing":missing},indent=2)+"\n",encoding="utf-8")
print("MISSING",json.dumps(missing))
for name in ("pagefind-notices.txt","pagefind-notice-report.json"):
    data=(ROOT/name).read_bytes()
    print("NOTICE_BEGIN "+name+" "+hashlib.sha256(data).hexdigest())
    # Small chunks keep GitHub log lines below the output limit.
    encoded=base64.b64encode(data).decode()
    for i in range(0,len(encoded),8000): print("NOTICE_CHUNK "+encoded[i:i+8000])
    print("NOTICE_END "+name)
