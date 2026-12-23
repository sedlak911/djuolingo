# Puts the website together in build/site: the landing page and mini from site/, the app from web/ in app/ and the ZIP to download
import hashlib, os, re, shutil, subprocess, sys
v = re.search(r"VERSION = '([\d.]+)'", open('web/js/version.js', encoding='utf8').read())[1]
out, zipf = 'build/site', f'DJUOLINGO-v{v}.zip'
shutil.rmtree(out, ignore_errors=True)
shutil.copytree('site', out)
shutil.copytree('web', out + '/app')
subprocess.run([sys.executable, 'tools/zip.py'], check=True)
shutil.copy('google-drive-exports/' + zipf, out)
p = out + '/index.html'
s = open(p, encoding='utf8').read()
s, n = re.subn(r'data-zip href="[^"]*"', f'data-zip href="{zipf}" download', s)
assert n == 1, 'the data-zip link is missing in site/index.html'
for f in set(re.findall(r'(?:src|href)="((?:app|img)/[^"]+)"', s)):
    assert os.path.exists(f'{out}/{f}'), 'missing file ' + f
open(p, 'w', encoding='utf8', newline='\n').write(s)
# mini keeps its files in the phone: a new version is made only when one of them changes
sw = out + '/mini/sw.js'
s = open(sw, encoding='utf8').read()
files = re.findall(r"'([^']+)'", re.search(r'FILES = \[(.*?)\]', s)[1])
lost = set(re.findall(r'(?:src|href)="([^"]+)"', open(out + '/mini/index.html', encoding='utf8').read())) - set(files)
assert not lost, 'missing in FILES in site/mini/sw.js: ' + ', '.join(lost)
h = hashlib.sha256()
for f in files:
    h.update(open(os.path.join(out, 'mini', 'index.html' if f == './' else f), 'rb').read())
s, n = re.subn(r"const V = 'dev'", f"const V = '{h.hexdigest()[:10]}'", s)
assert n == 1, "const V = 'dev' is missing in site/mini/sw.js"
open(sw, 'w', encoding='utf8', newline='\n').write(s)
print(out, 'v' + v)
