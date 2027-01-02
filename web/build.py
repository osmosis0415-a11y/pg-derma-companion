import pathlib, re, datetime, subprocess
BUILD = datetime.datetime.now(datetime.timezone.utc).strftime('%Y.%m.%d-%H%M')
try: BUILD += '-' + subprocess.check_output(['git','rev-parse','--short','HEAD'],cwd=pathlib.Path(__file__).parent).decode().strip()
except Exception: pass
S = pathlib.Path(__file__).parent/'src'
OUT = pathlib.Path(__file__).parent.parent/'dist'; OUT.mkdir(exist_ok=True)
js = '\n'.join((S/f).read_text() for f in ['firebase-config.js','data.js','scores.js','thesis-studio.js','thesis-stats.js','thesis-docx.js','maps.js','depts/registry.js','depts/derma-icd10.js','depts/derma.js','depts/compliance.js','depts/medicine-data.js','depts/medicine-calc.js','depts/medicine-nmc.js','depts/medicine.js','depts/surgery-data.js','depts/surgery-calc.js','depts/surgery-nmc.js','depts/surgery-who.js','depts/surgery.js','depts/obg-data.js','depts/obg-calc.js','depts/obg-nmc.js','depts/obg-flow.js','depts/obg.js','depts/paeds-data.js','depts/paeds-calc.js','depts/paeds-nmc.js','depts/paeds-flow.js','depts/paeds.js','nmc-core.js','med-core.js','surg-core.js','obg-core.js','paeds-core.js','icons.js','studybank.js','studybank-md.js','theorybank.js','studymeta.js','core.js','errlog.js','views1.js','views2.js','nmc.js','med.js','surg.js','obg.js','paeds.js','batch.js','calls.js','groupcall.js','study.js','qbank.js','theory.js','mentor.js','journal.js','community.js','social.js','sync.js','usage.js','gate.js','studio.js','app.js'])
js = re.sub(r"^if \(typeof module !== 'undefined'\) module\.exports = .*$", '', js, flags=re.M)  # node-test exports are stripped from the bundle
html = (S/'shell.html').read_text().replace('/*CSS*/', (S/'style.css').read_text()).replace('/*JS*/', js).replace('__BUILD__', BUILD)
pathlib.Path(OUT/'index.html').write_text(html)
(OUT/'bundle-check.js').write_text(js)
import shutil
(OUT/'admin.html').write_text((S/'admin.html').read_text().replace('/*CONFIG*/', (S/'firebase-config.js').read_text()))
(OUT/'site').mkdir(exist_ok=True)
for f in (S/'site').iterdir(): shutil.copy(f, OUT/'site'/f.name)
for f in ['manifest.webmanifest','icon.svg','icon-192.png','icon-512.png']: shutil.copy(S/f,OUT/f)
(OUT/'sw.js').write_text((S/'sw.js').read_text().replace('__BUILD__', BUILD))
print(len(html)//1024, 'KB', 'build', BUILD)
