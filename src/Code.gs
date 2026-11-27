/** Helsemåler webapp — Google Apps Script backend. Private Google Sheet storage. */
const HM = {
  PROP: 'HELSEMALER_SHEET_ID',
  daily: ['Dato','Kalorier','Protein','Karbohydrater','Fett','Søvn','Søvnkvalitet','Energi','Humør','Koffein','Regelmessige måltider','Notater'],
  body: ['Dato','Vekt','Midje','Hofte','Bryst','Fettprosent','Hvilepuls','Systolisk','Diastolisk','Notater'],
  training: ['ID','Dato','Type','Øvelse','Sett','Reps','Belastning','Varighet','Distanse','RPE','Notater'],
  photo: ['ID','Dato','Vinkel','Notat','Fil-ID','Miniatyr-ID','Opprettet'],
  settings: ['Nøkkel','Verdi']
};

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Helsemåler')
    .addMetaTag('viewport','width=device-width, initial-scale=1, viewport-fit=cover');
}

/** Run ONCE from editor; safe to rerun. Creates one private spreadsheet in your Google Drive. */
function setup() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty(HM.PROP);
  let ss;
  if (id) {
    try { ss = SpreadsheetApp.openById(id); } catch(e) { throw new Error('Lagret regneark mangler tilgang: '+e.message); }
  } else {
    ss = SpreadsheetApp.create('Helsemåler — personlige data');
    props.setProperty(HM.PROP, ss.getId());
  }
  initialise_(ss,'Daglig',HM.daily);
  initialise_(ss,'Kroppsmål',HM.body);
  initialise_(ss,'Trening',HM.training);
  initialise_(ss,'Innstillinger',HM.settings);
  initialise_(ss,'Historikk 2025',HM_HISTORY_HEADER);
  initialise_(ss,'Fremgangsbilder',HM.photo);
  photoFolder_(); // Oppretter privat mappe kun første gang.
  const settings = ss.getSheetByName('Innstillinger');
  if (settings.getLastRow() === 1) settings.getRange(2,1,5,2).setValues([
    ['calorieTarget',''],['proteinTarget',''],['weightGoal',''],['startDate','2026-11-27'],['note','']
  ]);
  const history = ss.getSheetByName('Historikk 2025');
  if (history.getLastRow() === 1 && HM_HISTORY_ROWS.length) {
    history.getRange(2,1,HM_HISTORY_ROWS.length,HM_HISTORY_HEADER.length).setValues(HM_HISTORY_ROWS);
  }
  return 'Ferdig! Datalagring: '+ss.getUrl();
}

function initialise_(ss,name,headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (!sheet.getLastRow()) sheet.getRange(1,1,1,headers.length).setValues([headers]);
  sheet.setFrozenRows(1);
  sheet.getRange(1,1,1,headers.length).setBackground('#123047').setFontColor('#ffffff').setFontWeight('bold');
  // Keep ISO dates and UUIDs as text so Google Sheets doesn't silently reformat them.
  sheet.getRange('A:A').setNumberFormat('@');
  if(name==='Trening')sheet.getRange('B:B').setNumberFormat('@');
}
function db_() {
  const id = PropertiesService.getScriptProperties().getProperty(HM.PROP);
  if (!id) throw new Error('Kjør setup() én gang fra Apps Script-editoren før du åpner appen.');
  return SpreadsheetApp.openById(id);
}
function read_(sheet,headers) {
  const n=sheet.getLastRow();
  if(n<2)return [];
  return sheet.getRange(2,1,n-1,headers.length).getValues().map(row => {
    const obj={}; headers.forEach((k,i)=>{obj[k]=row[i] instanceof Date?Utilities.formatDate(row[i],'Europe/Oslo','yyyy-MM-dd'):row[i]});
    return obj;
  }).filter(x=>x[headers[0]]!=='' && x[headers[0]]!==null);
}
function getData() {
  const ss=db_();
  return {
    daily:read_(ss.getSheetByName('Daglig'),HM.daily),
    body:read_(ss.getSheetByName('Kroppsmål'),HM.body),
    training:read_(ss.getSheetByName('Trening'),HM.training),
    photos:read_(ss.getSheetByName('Fremgangsbilder'),HM.photo).map(p=>({ID:p.ID,Dato:p.Dato,Vinkel:p.Vinkel,Notat:p.Notat})),
    settings:Object.fromEntries(read_(ss.getSheetByName('Innstillinger'),HM.settings).map(o=>[o['Nøkkel'],o['Verdi']])),
    historyCount:Math.max(0,ss.getSheetByName('Historikk 2025').getLastRow()-1),
    spreadsheetUrl:ss.getUrl()
  };
}
function cleanDate_(s) {
  if(typeof s!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(s))throw new Error('Ugyldig dato');
  const d=new Date(s+'T12:00:00Z');
  if(isNaN(d.getTime()) || d.toISOString().slice(0,10)!==s)throw new Error('Ugyldig dato');
  return s;
}
function numberOrBlank_(value,min,max) {
  if(value===''||value===null||value===undefined)return '';
  const n=Number(value);
  if(!Number.isFinite(n)||n<min||n>max)throw new Error('Tall utenfor gyldig område');
  return n;
}
function text_(v,len){return String(v===undefined||v===null?'':v).slice(0,len);}
function ensureLock_(fn){
  const lock=LockService.getScriptLock();lock.waitLock(25000);
  try{return fn();}finally{lock.releaseLock();}
}
function upsert_(name,headers,entry) {
  return ensureLock_(()=>{
    const sheet=db_().getSheetByName(name);
    const date=cleanDate_(entry.Dato);
    const row=headers.map((h,i)=>i===0?date:entry[h]);
    const nr=sheet.getLastRow();
    if(nr>=2){
      const dates=sheet.getRange(2,1,nr-1,1).getValues().flat().map(v=>
        v instanceof Date ? Utilities.formatDate(v,'Europe/Oslo','yyyy-MM-dd') : String(v));
      const ix=dates.findIndex(x=>x===date);
      if(ix>=0){sheet.getRange(ix+2,1,1,row.length).setValues([row]);return 'Oppdatert '+date;}
    }
    sheet.appendRow(row);
    return 'Lagret '+date;
  });
}
function saveDaily(input) {
  const x={Dato:cleanDate_(input.Dato)};
  const numeric={'Kalorier':[0,15000],'Protein':[0,1200],'Karbohydrater':[0,1500],'Fett':[0,1000],
  'Søvn':[0,24],'Søvnkvalitet':[1,5],'Energi':[1,5],'Humør':[1,5],'Koffein':[0,3000]};
  Object.keys(numeric).forEach(k=>x[k]=numberOrBlank_(input[k],...numeric[k]));
  const meals=text_(input['Regelmessige måltider'],10);
  if(!['','Ja','Nei'].includes(meals))throw new Error('Ugyldig måltidsstatus');
  x['Regelmessige måltider']=meals;x.Notater=text_(input.Notater,1000);
  return upsert_('Daglig',HM.daily,x);
}
function saveBody(input) {
  const x={Dato:cleanDate_(input.Dato)};
  const numeric={'Vekt':[1,400],'Midje':[1,300],'Hofte':[1,300],'Bryst':[1,300],
  'Fettprosent':[0,100],'Hvilepuls':[20,240],'Systolisk':[40,300],'Diastolisk':[25,200]};
  Object.keys(numeric).forEach(k=>x[k]=numberOrBlank_(input[k],...numeric[k]));
  x.Notater=text_(input.Notater,1000);
  return upsert_('Kroppsmål',HM.body,x);
}
function saveTraining(input) {
  return ensureLock_(()=>{
    const x={ID:Utilities.getUuid(),Dato:cleanDate_(input.Dato),Type:text_(input.Type,100),
      'Øvelse':text_(input['Øvelse'],150),'Notater':text_(input.Notater,1000)};
    const numeric={'Sett':[0,100],'Reps':[0,1000],'Belastning':[0,1500],
      'Varighet':[0,1440],'Distanse':[0,1000],'RPE':[1,10]};
    Object.keys(numeric).forEach(k=>x[k]=numberOrBlank_(input[k],...numeric[k]));
    db_().getSheetByName('Trening').appendRow(HM.training.map(k=>x[k]));
    return 'Treningsøkt lagret';
  });
}
function deleteTraining(id) {
  if(!/^[a-f0-9-]{36}$/i.test(String(id)))throw new Error('Ugyldig ID');
  return ensureLock_(()=>{
    const s=db_().getSheetByName('Trening');const n=s.getLastRow();
    if(n<2)return 'Ikke funnet';
    const ids=s.getRange(2,1,n-1,1).getValues().flat();
    const idx=ids.indexOf(id);if(idx===-1)return 'Ikke funnet';
    s.deleteRow(idx+2);return 'Økt slettet';
  });
}
function saveSettings(input){
  const values={
    calorieTarget:numberOrBlank_(input.calorieTarget,0,15000),
    proteinTarget:numberOrBlank_(input.proteinTarget,0,1200),
    weightGoal:numberOrBlank_(input.weightGoal,1,400),
    startDate:input.startDate?cleanDate_(input.startDate):'',
    note:text_(input.note,500)
  };
  return ensureLock_(()=>{
    const sheet=db_().getSheetByName('Innstillinger');
    sheet.getRange(2,1,5,2).setValues(Object.entries(values));
    return 'Innstillinger lagret';
  });
}
