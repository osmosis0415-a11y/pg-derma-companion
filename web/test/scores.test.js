const {SCORES,pctImprovement,changeText,wtOk,drugDose,isoCalc,lignoCalc,biCalc}=require('../src/scores.js');
const a=(n,e,g)=>{const ok=Math.abs(e-g)<1e-6;console.log((ok?'OK ':'FAIL ')+n,e,g);if(!ok)process.exitCode=1};
const full={e:4,i:4,s:4,a:6};a('PASI max',72,SCORES.PASI.calc({head:full,ul:full,trunk:full,ll:full}));
a('PASI ex',0.1*6*2+0.3*9*3,SCORES.PASI.calc({head:{e:2,i:2,s:2,a:2},trunk:{e:3,i:3,s:3,a:3}}));
const ef={e:3,p:3,x:3,l:3,a:6};a('EASI max',72,SCORES.EASI.calc({head:ef,ul:ef,trunk:ef,ll:ef}));a('EASI child max',72,SCORES.EASI.calc({child:true,head:ef,ul:ef,trunk:ef,ll:ef}));
const reg={hn:100,ula:100,ulb:100,tf:100,tb:100,lla:100,llb:100,gen:100};const int={er:3,ed:3,oo:3,ex:3,li:3,dr:3};
a('SCORAD max',103,SCORES.SCORAD.calc({reg,int,itch:10,sleep:10}));a('oSCORAD max',83,SCORES.SCORAD.objective({reg,int}));
a('SALT',40*0.5+24,SCORES.SALT.calc({top:50,back:100}));
const m={a:6,d:4,h:4};a('MASI max',48,SCORES.MASI.calc({f:m,rm:m,lm:m,c:m}));a('mMASI max',24,SCORES.mMASI.calc({f:m,rm:m,lm:m,c:m}));
a('VASI',2*0.75+1,SCORES.VASI.calc({hands:{hu:2,dp:75},trunk:{hu:1,dp:100}}));
a('GAGS max',44,SCORES.GAGS.calc({fh:4,rc:4,lc:4,no:4,ch:4,cb:4}));
const q={};for(let i=0;i<10;i++)q['q'+i]='3';q.q9='0n';a('DLQI',27,SCORES.DLQI.calc(q));
a('pct',75,pctImprovement(20,5));console.log(isoCalc(60,30,3600,120),lignoCalc(60),biCalc(['2','4','','3']));
/* SALT subclass (Olsen 2004) + severity (King 2022) */
const sb=t=>SCORES.SALT.band(t),eq=(n,e,g)=>{const ok=e===g;console.log((ok?'OK ':'FAIL ')+n,e,'|',g);if(!ok)process.exitCode=1};
eq('SALT 0',"S0 · no hair loss",sb(0));eq('SALT 20',"S1 · limited",sb(20));eq('SALT 22',"S1 · moderate",sb(22));eq('SALT 25',"S2 · moderate",sb(25));
eq('SALT 49.5',"S2 · moderate",sb(49.5));eq('SALT 50',"S3 · severe",sb(50));eq('SALT 95',"S4a · severe",sb(95));eq('SALT 97',"S4b · severe",sb(97));eq('SALT 100',"S5 · severe",sb(100));
a('SALT clamps negative',0,SCORES.SALT.calc({top:-50}));
a('SCORAD BSA override clamps <0',0,SCORES.SCORAD.bsa({bsaOverride:'-20'}));a('SCORAD region clamps <0',0,SCORES.SCORAD.bsa({reg:{tf:-50}}));
a('SCORAD BSA override clamps >100',100,SCORES.SCORAD.bsa({bsaOverride:'150'}));
/* Objective SCORAD bands (Kunz 1997) */
eq('oSCORAD 14.9',"mild",SCORES.SCORAD.oband(14.9));eq('oSCORAD 15',"moderate",SCORES.SCORAD.oband(15));eq('oSCORAD 40',"moderate",SCORES.SCORAD.oband(40));eq('oSCORAD 40.1',"severe",SCORES.SCORAD.oband(40.1));
/* Change from baseline wording + PASI/EASI milestones */
eq('PASI 75',"Change from baseline: 75% improvement · PASI 75 reached",changeText('PASI',20,5));
eq('PASI 74',"Change from baseline: 74% improvement · PASI 50 reached",changeText('PASI',50,13));
eq('PASI 100',"Change from baseline: 100% improvement · PASI 100 reached",changeText('PASI',12,0));
eq('PASI 40',"Change from baseline: 40% improvement",changeText('PASI',10,6));
eq('EASI 90',"Change from baseline: 90% improvement · EASI 90 reached",changeText('EASI',30,3));
eq('worse',"Change from baseline: 50% worse",changeText('SCORAD',20,30));
eq('worse PASI no milestone',"Change from baseline: 50% worse",changeText('PASI',10,15));
eq('no change',"Change from baseline: no change",changeText('VASI',2,2));
eq('base 0',"Change from baseline: —",changeText('GAGS',0,4));
/* Formulary weight-based dose: interval shown, max cap flagged */
const mtx={kg:[0.2,0.7],per:'mg/kg/WEEK',max:25};
eq('MTX 30 kg',"6–21 mg/WEEK",drugDose(mtx,30).text);eq('MTX 30 kg not capped',false,drugDose(mtx,30).capped);
eq('MTX 60 kg capped',"12–25 mg/WEEK",drugDose(mtx,60).text);eq('MTX 60 kg capped flag',true,drugDose(mtx,60).capped);
eq('MTX 130 kg collapses',"25 mg/WEEK",drugDose(mtx,130).text);
eq('HCQ 60',"300 mg/day",drugDose({kg:[5,5],per:'mg/kg/day (actual body weight, MAX)',max:400},60).text);
eq('Ivermectin 50',"10 mg single dose",drugDose({kg:[0.2,0.2],per:'mg/kg single dose',max:null},50).text);
eq('Acyclovir 20',"400 mg/dose QID",drugDose({kg:[20,20],per:'mg/kg/dose QID',max:800},20).text);
eq('BZP 20 kg',"1 MU",drugDose({kg:[0.05,0.05],per:'MU/kg (child)',max:2.4},20).text);
eq('BZP 60 kg capped',"2.4 MU",drugDose({kg:[0.05,0.05],per:'MU/kg (child)',max:2.4},60).text);
eq('custom drug no per',"20–40 mg",drugDose({kg:[1,2],max:null},20).text);
eq('no weight',null,drugDose(mtx,0));eq('no kg',null,drugDose({kg:null},60));
/* VASI: a negative hand-unit entry can't pull the score below 0; total capped at 100 */
a('VASI negative hu ignored',1,SCORES.VASI.calc({hands:{hu:-5,dp:100},trunk:{hu:1,dp:100}}));
a('VASI capped 100',100,SCORES.VASI.calc({trunk:{hu:80,dp:100},le:{hu:40,dp:100}}));
/* Slit-skin smear BI: each site held to Ridley 0–6; blanks/non-numbers ignored (2026-12-13) */
a('BI mean',3,biCalc(['2','4','','3']));a('BI clamps >6',4,biCalc(['10','2']));a('BI clamps <0',1,biCalc(['-2','2']));
eq('BI all blank',null,biCalc(['','',null]));a('BI ignores text',2,biCalc(['2','abc']));
/* Isotretinoin: target-reached flag */
eq('iso reached',true,isoCalc(60,40,7200,120).reached);eq('iso not reached',false,isoCalc(60,40,3600,120).reached);eq('iso no weight',false,isoCalc(0,40,0,120).reached);

/* Weight guard (2026-12-27): a typo weight gives no dose rather than a negative or huge one */
const mtx2={kg:[0.2,0.7],per:'mg/kg/WEEK',max:25};
eq('dose negative wt',null,drugDose(mtx2,-5));eq('dose zero wt',null,drugDose(mtx2,0));eq('dose 650 kg typo',null,drugDose(mtx2,650));eq('dose NaN',null,drugDose(mtx2,NaN));
eq('wtOk 250',true,wtOk(250));eq('wtOk 251',false,wtOk(251));eq('wtOk 0.8 kg infant',true,wtOk(0.8));
/* Isotretinoin: progress in mg/kg, negative entries count as 0 */
{const r=isoCalc(60,30,3600,120);eq('iso taken mg/kg',60,r.takenPerKg);eq('iso pct',50,r.pct);}
{const r=isoCalc(60,30,-500,120);eq('iso negative taken = 0',7200,r.remaining);eq('iso negative pct',0,r.pct);}
eq('iso negative daily: no days',null,isoCalc(60,-20,0,120).days);eq('iso pct capped 100',100,isoCalc(60,30,9000,120).pct);
eq('iso bad weight: no target',0,isoCalc(-60,30,0,120).target);
