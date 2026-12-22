# Zabali slozku web/ do DJUOLINGO-vX.Y.zip pro kamarada, verze je ve web/js/version.js
import os, re, zipfile
v = re.search(r"VERZE = '([\d.]+)'", open('web/js/version.js', encoding='utf8').read())[1]
name = f'DJUOLINGO-v{v}'
with zipfile.ZipFile(name + '.zip', 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for d, _, fs in os.walk('web'):
        for f in sorted(fs):
            p = os.path.join(d, f)
            z.write(p, name + '/' + os.path.relpath(p, 'web').replace(os.sep, '/'))
print(name + '.zip', round(os.path.getsize(name + '.zip') / 1e6, 1), 'MB')
