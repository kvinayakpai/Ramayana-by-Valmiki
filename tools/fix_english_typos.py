"""Correct printing errors in the book's English (data/en, data/notes, data/cantos): misspelt words,
stray spaces before punctuation and double spaces. Nothing that changes the meaning is touched, and no
punctuation that the translations mirror is added or removed. Run it again after tools/export_data.py."""
import json,re,glob,os,collections
W={'alongwith':'along with','contaning':'containing','prusuit':'pursuit','despached':'despatched','hailling':'hailing',
'monrning':'morning','subbuer':'subduer','issuless':'issueless','ignnored':'ignored','resovle':'resolve','supermely':'supremely',
'tommorrow':'tomorrow','powerfull':'powerful','appinted':'appointed','soverign':'sovereign','rigthteousness':'righteousness',
'accout':'account','distressd':'distressed','benendictions':'benedictions','interrorgated':'interrogated','dwel':'dwell',
'apppear':'appear','ignoming':'ignoring','afficted':'afflicted','restreat':'retreat','unknwon':'unknown','protents':'portents',
'ornments':'ornaments','transgrassion':'transgression','dessolution':'dissolution','concilation':'conciliation','servive':'service',
'truimph':'triumph','emited':'emitted','chocked':'choked','drunkeness':'drunkenness','acomplished':'accomplished','mokeys':'monkeys',
'warriour':'warrior','severly':'severely','rightousness':'righteousness','streching':'stretching','exessive':'excessive',
'companious':'companions','armspits':'armpits','wordly':'worldly','occassion':'occasion','retrogade':'retrograde','fiteen':'fifteen',
'ascenedency':'ascendency','thenceforword':'thenceforward','parapharnalia':'paraphernalia','poclaim':'proclaim','emantated':'emanated',
'oustanding':'outstanding','enchance':'enhance','manoeuvere':'manoeuvre','overruning':'overrunning','embeded':'embedded',
'vomitting':'vomiting','desparate':'desperate','abandantly':'abundantly','etrapped':'entrapped','sopke':'spoke','acordingly':'accordingly',
'futher':'further','steller':'stellar','brith':'birth','thier':'their','atonce':'at once','recesion':'recension','expirity':'expiry',
'diety':'deity','augered':'augured','bodyback':'body back','wied':'vied','hight souled':'high souled',
'lndra':'Indra','llvala':'Ilvala','Deties':'Deities','Greately':'Greatly','Thereatened':'Threatened','Jahaka':'Janaka','Vedeha':'Videha'}
def cap(s): return s[0].upper()+s[1:]
PAT=[]
for a,b in W.items():
  PAT.append((re.compile(r'\b'+a+r'\b'),b))
  if a[0].islower() and a not in('lndra','llvala'): PAT.append((re.compile(r'\b'+cap(a)+r'\b'),cap(b)))
SP=re.compile(r'(?<=[\w’”)\]]) +(?=[!?;:,.](?!\.))')
stats=collections.Counter()
def fix(s):
  t=s
  for p,b in PAT:
    t,n=p.subn(b,t); 
    if n: stats[p.pattern]+=n
  t,n=SP.subn('',t); stats['space-before-punct']+=n
  t,n=re.subn(r'(?<=\S)  +(?=\S)',' ',t); stats['double-space']+=n
  return t
ROOT=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'data')
def dump(p,d): open(p,'w').write(json.dumps(d,ensure_ascii=False,indent=0)+'\n')
for p in sorted(glob.glob(ROOT+'/en/*.json')):
  d=json.load(open(p)); d={k:fix(v) for k,v in d.items()}; dump(p,d)
for p in sorted(glob.glob(ROOT+'/notes/*.json'))+sorted(glob.glob(ROOT+'/cantos/*.json')):
  raw=open(p).read(); old=json.loads(raw); new=fix(raw); json.loads(new); open(p,'w').write(new)
for k,v in sorted(stats.items(),key=lambda x:-x[1]): print(v,k)
