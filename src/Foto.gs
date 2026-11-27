/** Fremgangsbilder: kun private Google Drive-filer, ingen offentlige lenker. */
const HM_PHOTO_FOLDER_PROP = 'HELSEMALER_PHOTO_FOLDER_ID';
const HM_PHOTO_LIMIT_BYTES = 2 * 1024 * 1024;

function photoFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty(HM_PHOTO_FOLDER_PROP);
  if (id) {
    try { return DriveApp.getFolderById(id); } catch (e) {
      throw new Error('Bildemappen er ikke tilgjengelig. Kontroller tilgang i Google Drive før du fortsetter.');
    }
  }
  const folder = DriveApp.createFolder('Helsemåler – private fremgangsbilder');
  props.setProperty(HM_PHOTO_FOLDER_PROP, folder.getId());
  return folder;
}
function photoFileBytes_(raw) {
  const match = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(raw || ''));
  if (!match || match[1].length > Math.ceil(HM_PHOTO_LIMIT_BYTES * 4 / 3) + 8)
    throw new Error('Bildet må være en JPEG på maksimalt 2 MB etter komprimering.');
  const bytes = Utilities.base64Decode(match[1]);
  if (bytes.length < 100 || bytes.length > HM_PHOTO_LIMIT_BYTES ||
      (bytes[0] & 255) !== 255 || (bytes[1] & 255) !== 216 || (bytes[2] & 255) !== 255)
    throw new Error('Ugyldig bildeformat eller filstørrelse.');
  return bytes;
}
function photoEntry_(id) {
  if (!/^[a-f0-9-]{36}$/i.test(String(id))) throw new Error('Ugyldig bilde-ID.');
  const sheet = db_().getSheetByName('Fremgangsbilder');
  if (!sheet) throw new Error('Kjør setup() på nytt for å aktivere fremgangsbilder.');
  const last = sheet.getLastRow();
  if (last < 2) throw new Error('Bildet finnes ikke.');
  const ids = sheet.getRange(2,1,last-1,1).getValues().flat();
  const offset = ids.indexOf(id);
  if (offset === -1) throw new Error('Bildet finnes ikke.');
  const values = sheet.getRange(offset+2,1,1,HM.photo.length).getValues()[0];
  return {sheet:sheet,row:offset+2,values:values};
}
/** Bruk nettleserens komprimerte JPEG og miniatyr, uten EXIF/geolokasjon. */
function savePhoto(input) {
  const date=cleanDate_(input.Dato);
  const angle=text_(input.Vinkel,30);
  if (!['Forfra','Fra siden','Bakfra','Annet'].includes(angle))
    throw new Error('Velg en gyldig bildevinkel.');
  const note=text_(input.Notat,400);
  // Validation outside lock; no files are created for malformed requests.
  const image=photoFileBytes_(input.imageData);
  const thumbnail=photoFileBytes_(input.thumbnailData);
  return ensureLock_(()=>{
    const sheet=db_().getSheetByName('Fremgangsbilder');
    if (!sheet) throw new Error('Kjør setup() på nytt før du lagrer bilder.');
    const folder=photoFolder_();
    const id=Utilities.getUuid();
    const basename='Helsemaler_'+date+'_'+id.slice(0,8);
    let fullFile=null,smallFile=null;
    try {
      fullFile=folder.createFile(Utilities.newBlob(image,'image/jpeg',basename+'.jpg'));
      smallFile=folder.createFile(Utilities.newBlob(thumbnail,'image/jpeg',basename+'_mini.jpg'));
      const now=Utilities.formatDate(new Date(),'Europe/Oslo','yyyy-MM-dd HH:mm:ss');
      sheet.appendRow([id,date,angle,note,fullFile.getId(),smallFile.getId(),now]);
    } catch (e) {
      if (fullFile) { try { fullFile.setTrashed(true); } catch (_) {} }
      if (smallFile) { try { smallFile.setTrashed(true); } catch (_) {} }
      throw e;
    }
    return 'Bilde lagret privat i Google Drive';
  });
}
/** Hentes bare via den innloggede, private webappen. Returnerer ingen offentlig URL. */
function getPhotoImage(id,kind) {
  const entry=photoEntry_(id);
  const col=kind==='thumb'?5:4; // 0-basert: 4 = fullfil, 5 = miniatyr
  const fileId=String(entry.values[col] || '');
  const blob=DriveApp.getFileById(fileId).getBlob();
  const bytes=blob.getBytes();
  if (bytes.length > HM_PHOTO_LIMIT_BYTES) throw new Error('Bildet er for stort.');
  return 'data:image/jpeg;base64,'+Utilities.base64Encode(bytes);
}
function deletePhoto(id) {
  return ensureLock_(()=>{
    const entry=photoEntry_(id);
    // Flyttes til papirkurven, ikke permanent sletting.
    for (const col of [4,5]) {
      try { DriveApp.getFileById(String(entry.values[col])).setTrashed(true); }
      catch (e) { throw new Error('Kunne ikke flytte bildefilen til papirkurven: '+e.message); }
    }
    entry.sheet.deleteRow(entry.row);
    return 'Bilde flyttet til Google Drive-papirkurven';
  });
}
