#!/usr/bin/env python3
# Source release preparation for the Astra 6.2 review. No network or installation.
"""Build a reviewed source ZIP and checksum from an exact committed revision."""
import argparse
import hashlib
import io
import json
import re
import stat
import struct
import subprocess
import zipfile
from pathlib import Path, PurePosixPath

ROOT=Path(__file__).resolve().parents[1]
ROOT_NAMES={"AGENTS.md","CHANGELOG.md","FREECHAIN.md","LICENSE","MANIFEST.sha256",
            "README.md","VERIFICATION.md","package.json","wrangler.jsonc","wrangler.violetrelay.jsonc",".gitignore"}
SECTIONS={"cli_anything","docs","examples","integration","prompts","public","rust","schemas","scripts","skills","tests"}
TEXT={".css",".html",".js",".json",".jsonc",".lock",".md",".mjs",".py",".rs",".sha256",".svg",".toml",".txt",".yml"}
TEXT_SPECIAL={"LICENSE",".gitignore","public/_headers"}
SECRET=re.compile(r'(?:\b(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{24,}|AKIA[0-9A-Z]{16})\b|-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----|\b\d{3}-\d{2}-\d{4}\b)')
MACHINE_PATH=re.compile(r'(?i)(?:[a-z]:[\\/]users[\\/]|/(?:home|workspace|users)/)[A-Za-z][A-Za-z0-9_.-]+(?:[\\/]|[\s\x60])')
EMAIL=re.compile(r'[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})')
FICTIONAL_HOSTS={"example.com","example.org","example.net","example.test","example.invalid","users.noreply.github.com","noreply.github.com"}
PNG_CHUNKS={b'IHDR',b'IDAT',b'IEND',b'pHYs',b'sRGB',b'gAMA',b'cHRM',b'sBIT',b'PLTE',b'tRNS'}

def git(*args):
    return subprocess.check_output(['git','-C',str(ROOT),*args],timeout=30)

def digest(data):
    return hashlib.sha256(data).hexdigest()

def check_name(name):
    path=PurePosixPath(name)
    names=path.parts
    if not names or path.is_absolute() or any(n in {'.','..'} for n in name.split('/')):
        raise ValueError('Unsafe member path')
    if not re.fullmatch(r'[A-Za-z0-9_./-]+',name) or any(n.startswith('.') for n in names) and name!='.gitignore':
        raise ValueError('Unexpected archive member name')
    if len(names)==1:
        if name not in ROOT_NAMES: raise ValueError('Unexpected root source file')
    elif names[0] not in SECTIONS:
        raise ValueError('Unexpected source section')
    return path

def check_bytes(name,data):
    path=check_name(name)
    if name=='docs/assets/workflow-loop-diagram.png':
        if not data.startswith(b'\x89PNG\r\n\x1a\n'): raise ValueError('Invalid diagram')
        pos=8
        seen=set()
        while pos<len(data):
            if len(data)-pos<12: raise ValueError('Truncated diagram chunk')
            count,kind=struct.unpack_from('>I4s',data,pos)
            if kind not in PNG_CHUNKS: raise ValueError('Diagram has metadata or an unexpected chunk')
            pos+=count+12
            seen.add(kind)
            if kind==b'IEND' and (count or pos!=len(data)): raise ValueError('Invalid diagram ending')
        if pos!=len(data) or not {b'IHDR',b'IDAT',b'IEND'}.issubset(seen):
            raise ValueError('Truncated or incomplete diagram')
        return
    if path.suffix not in TEXT and name not in TEXT_SPECIAL: raise ValueError('Unexpected file type')
    value=data.decode('utf-8')
    if '\x00' in value: raise ValueError('Unexpected binary source')
    if name not in {'scripts/security-pii-audit.mjs','scripts/build-source-release.py'}:
        if SECRET.search(value) or MACHINE_PATH.search(value) or any(m.group(1).lower() not in FICTIONAL_HOSTS for m in EMAIL.finditer(value)):
            raise ValueError(f'Secret or personal identifier pattern in {name}')

def verify(archive, members, prefix):
    with zipfile.ZipFile(io.BytesIO(archive)) as z:
        if z.testzip() is not None: raise ValueError('ZIP CRC verification failed')
        files={}
        for info in z.infolist():
            if not info.filename.startswith(prefix): raise ValueError('Unexpected ZIP prefix')
            name=info.filename[len(prefix):]
            if info.is_dir():
                if name and not (name.endswith('/') and any(member.startswith(name) for member in members)):
                    raise ValueError('Unexpected ZIP directory')
                continue
            dos_regular=info.create_system==0 and info.external_attr==0
            unix_regular=info.create_system==3 and stat.S_ISREG(info.external_attr >> 16)
            if not (dos_regular or unix_regular): raise ValueError('Unexpected ZIP member kind')
            if name in files: raise ValueError('Duplicate ZIP member')
            if name not in members: raise ValueError('Untracked ZIP member')
            data=z.read(info)
            check_bytes(name,data)
            files[name]=digest(data)
        if set(files)!=members: raise ValueError('ZIP inventory differs from Git tree')
        listed={}
        for line in z.read(prefix+'MANIFEST.sha256').decode('utf-8').splitlines():
            sha,name=line.split('  ',1)
            if not re.fullmatch(r'[0-9a-f]{64}',sha) or name in listed: raise ValueError('Invalid manifest')
            listed[name]=sha
        if {k:v for k,v in files.items() if k!='MANIFEST.sha256'}!=listed:
            raise ValueError('ZIP manifest mismatch')
        return len(files)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('revision',help='exact reviewed Git commit SHA, not a branch name')
    p.add_argument('output',type=Path,help='empty or new directory for ZIP and SHA256 metadata')
    args=p.parse_args()
    rev=args.revision
    if not re.fullmatch(r'[0-9a-f]{40}',rev) or git('rev-parse',f'{rev}^{{commit}}').decode().strip()!=rev:
        p.error('Use an exact, existing reviewed commit SHA')
    if git('status','--porcelain'): p.error('Use a clean source checkout')
    if git('rev-parse','HEAD').decode().strip()!=rev: p.error('Check out the exact candidate before building')
    meta=json.loads(git('show',f'{rev}:package.json'))
    version=meta['version']
    if not re.fullmatch(r'\d+\.\d+\.\d+',version) or meta.get('license')!='MIT':
        p.error('Unexpected package version or license')
    if any(meta.get(k) for k in ('dependencies','optionalDependencies','peerDependencies','bundledDependencies','bundleDependencies','devDependencies')):
        p.error('Dependencies changed; this packaging policy does not cover them')
    members=set()
    casefold_names=set()
    for rec in git('ls-tree','-rz',rev).split(b'\0'):
        if not rec: continue
        properties, raw_name=rec.split(b'\t',1)
        mode,obj_type,_=properties.split()
        name=raw_name.decode('utf-8')
        check_name(name)
        if mode not in {b'100644',b'100755'} or obj_type!=b'blob' or name.casefold() in casefold_names:
            p.error('Tree contains a nonfile entry or a Windows path collision')
        members.add(name); casefold_names.add(name.casefold())
    if not {'LICENSE','MANIFEST.sha256','package.json','scripts/serve.mjs','public/index.html'}<=members:
        p.error('Source distribution entries missing')
    name=f'Resume_Lab_{version}_Source.zip'
    prefix=f'Resume_Lab_{version}/'
    archive=git('archive','--format=zip',f'--prefix={prefix}',rev)
    count=verify(archive,members,prefix)
    if archive!=git('archive','--format=zip',f'--prefix={prefix}',rev):
        p.error('Two consecutive source builds disagreed')
    out=args.output.resolve()
    if out.is_relative_to(ROOT): p.error('Do not put release files in the source checkout')
    out.mkdir(parents=True,exist_ok=True)
    if any(out.iterdir()): p.error('Use a new or empty output directory')
    sha=digest(archive)
    receipt={'schema':1,'revision':rev,'tree':git('rev-parse',f'{rev}^{{tree}}').decode().strip(),
             'version':version,'license':'MIT','artifact':name,'format':'source_zip','file_count':count,
             'byte_count':len(archive),'sha256':sha,'runtime':'Node.js 22+ with current security updates',
             'runtime_dependencies':[],'native_binaries':False,'signature_status':'unsigned'}
    (out/name).write_bytes(archive)
    (out/'SHA256SUMS.txt').write_text(f'{sha}  {name}\n',encoding='ascii')
    (out/'PROVENANCE.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(receipt))

if __name__=='__main__':
    main()
