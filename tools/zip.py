# Packs the web/ folder into DJUOLINGO-vX.Y.zip to send on, the version is in web/js/version.js
import os, re, zipfile
v = re.search(r"VERSION = '([\d.]+)'", open('web/js/version.js', encoding='utf8').read())[1]
name = f'DJUOLINGO-v{v}'
out = 'google-drive-exports/'  # all released ZIPs belong here, they are not in git
os.makedirs(out, exist_ok=True)
with zipfile.ZipFile(out + name + '.zip', 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for d, _, fs in os.walk('web'):
        for f in sorted(fs):
            p = os.path.join(d, f)
            z.write(p, name + '/' + os.path.relpath(p, 'web').replace(os.sep, '/'))
print(out + name + '.zip', round(os.path.getsize(out + name + '.zip') / 1e6, 1), 'MB')
