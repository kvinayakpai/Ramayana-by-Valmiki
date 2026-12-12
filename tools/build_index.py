"""Write data/index.json: the kandas whose data files exist, with their cantos' titles."""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAMES = {1: ('bala', 'Bālakāṇḍa', 'बालकाण्ड'), 2: ('ayodhya', 'Ayodhyākāṇḍa', 'अयोध्याकाण्ड'),
         3: ('aranya', 'Araṇyakāṇḍa', 'अरण्यकाण्ड'), 4: ('kishkindha', 'Kiṣkindhākāṇḍa', 'किष्किन्धाकाण्ड'),
         5: ('sundara', 'Sundarakāṇḍa', 'सुन्दरकाण्ड'), 6: ('yuddha', 'Yuddhakāṇḍa', 'युद्धकाण्ड'),
         7: ('uttara', 'Uttarakāṇḍa', 'उत्तरकाण्ड')}
out = []
for n, (slug, en, sa) in NAMES.items():
    f = os.path.join(ROOT, 'data', 'cantos', f'{n}-{slug}.json')
    if not os.path.exists(f): continue
    cantos = json.load(open(f))
    out.append(dict(kanda=n, slug=slug, name_en=en, name_sa=sa, verses=sum(c['verses'] for c in cantos),
                    cantos=[dict(canto=c['canto'], title_en=' '.join(c['title_en'] or []), verses=c['verses'],
                                 heading_sa=c['heading_sa'], heading_en=c['heading_en']) for c in cantos]))
json.dump(out, open(os.path.join(ROOT, 'data', 'index.json'), 'w'), ensure_ascii=False, indent=0)
print(len(out), 'kandas')
