# Slozi web do build/site: uvodni stranka ze site/, appka z web/ v app/ a ZIP ke stazeni
import os, re, shutil, subprocess, sys
v = re.search(r"VERZE = '([\d.]+)'", open('web/js/version.js', encoding='utf8').read())[1]
kam, zipf = 'build/site', f'DJUOLINGO-v{v}.zip'
shutil.rmtree(kam, ignore_errors=True)
shutil.copytree('site', kam)
shutil.copytree('web', kam + '/app')
subprocess.run([sys.executable, 'tools/zip.py'], check=True)
shutil.copy('google-drive-exports/' + zipf, kam)
p = kam + '/index.html'
s = open(p, encoding='utf8').read()
s, n = re.subn(r'data-zip href="[^"]*"', f'data-zip href="{zipf}" download', s)
assert n == 1, 'v site/index.html chybi odkaz data-zip'
for f in set(re.findall(r'(?:src|href)="((?:app|img)/[^"]+)"', s)):
    assert os.path.exists(f'{kam}/{f}'), 'chybi soubor ' + f
open(p, 'w', encoding='utf8', newline='\n').write(s)
print(kam, 'v' + v)
