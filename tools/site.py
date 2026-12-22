# Puts the website together in build/site: the landing page from site/, the app from web/ in app/ and the ZIP to download
import os, re, shutil, subprocess, sys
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
print(out, 'v' + v)
