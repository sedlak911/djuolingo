# Turns build/*.pcm into MP3s in web/practice-tracks. Needs: pip install lameenc mutagen
import sys; sys.path[:0]=sys.argv[1:2]
import glob,json,os,unicodedata
import lameenc
from mutagen.id3 import ID3,TIT2,TPE1,TCON,TBPM,TKEY
# styles are Czech in the app, file names are English
STYLE={'vokální liquid':'vocal liquid','atmosférický':'atmospheric','halftime hymna':'halftime anthem','temnější':'darker'}
ascii_=lambda s:unicodedata.normalize('NFD',s).encode('ascii','ignore').decode()
for f in glob.glob('web/practice-tracks/*.mp3'): os.remove(f)
for t in json.load(open('build/tracks.json',encoding='utf8')):
    e=lameenc.Encoder(); e.set_bit_rate(128); e.set_in_sample_rate(44100); e.set_channels(2); e.set_quality(2)
    p=f"web/practice-tracks/{ascii_(t['title'])} - {ascii_(STYLE.get(t['style'],t['style']))}.mp3"; open(p,'wb').write(e.encode(open(f"build/{t['id']}.pcm",'rb').read())+e.flush())
    k=ID3(); k.add(TIT2(encoding=3,text=t['title'])); k.add(TPE1(encoding=3,text='DJUOLINGO')); k.add(TCON(encoding=3,text='Drum & Bass')); k.add(TBPM(encoding=3,text='174')); k.add(TKEY(encoding=3,text=t['key'])); k.save(p)
