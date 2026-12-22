# Zabali slozku web/ do DJUOLINGO.zip pro kamarada
import os, zipfile
with zipfile.ZipFile('DJUOLINGO.zip', 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for d, _, fs in os.walk('web'):
        for f in sorted(fs):
            p = os.path.join(d, f)
            z.write(p, 'DJUOLINGO/' + os.path.relpath(p, 'web').replace(os.sep, '/'))
print('DJUOLINGO.zip', round(os.path.getsize('DJUOLINGO.zip') / 1e6, 1), 'MB')
