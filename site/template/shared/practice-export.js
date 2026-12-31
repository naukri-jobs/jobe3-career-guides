(()=>{
const xml=s=>String(s).replace(/[\x00-\x08\x0b-\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
window.saveOffice=async(name,rows,doc=false)=>{
 const zip=new JSZip(),main=doc?'word/document.xml':'xl/workbook.xml',base='http://schemas.openxmlformats.org/',ns=base+'officeDocument/2006/relationships',ss=base+'spreadsheetml/2006/main';
 const rel=(kind,target)=>'<Relationships xmlns="'+base+'package/2006/relationships"><Relationship Id="rId1" Type="'+ns+'/'+kind+'" Target="'+target+'"/></Relationships>';
 const mime='application/vnd.openxmlformats-officedocument.'+(doc?'wordprocessingml.document':'spreadsheetml.sheet');
 zip.file('[Content_Types].xml','<Types xmlns="'+base+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/'+main+'" ContentType="'+mime+'.main+xml"/>'+(doc?'':Array.from({length:Array.isArray(rows)?1:Object.keys(rows).length},(_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join(''))+'</Types>');
 zip.file('_rels/.rels',rel('officeDocument',main));
 if(doc)zip.file(main,'<w:document xmlns:w="'+base+'wordprocessingml/2006/main"><w:body>'+rows.map((s,i)=>'<w:p><w:r><w:rPr>'+(!i||/^[A-Z &]+$/.test(s)?'<w:b/>':'')+'<w:sz w:val="'+(i?22:36)+'"/></w:rPr><w:t xml:space="preserve">'+xml(s)+'</w:t></w:r></w:p>').join('')+'</w:body></w:document>');
 else{
  const pages=Array.isArray(rows)?{Practice:rows}:rows;
  const entries=Object.entries(pages);
  zip.file(main,'<workbook xmlns="'+ss+'" xmlns:r="'+ns+'"><sheets>'+entries.map(([title],i)=>'<sheet name="'+xml(title)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>');
  zip.file('xl/_rels/workbook.xml.rels','<Relationships xmlns="'+base+'package/2006/relationships">'+entries.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+ns+'/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'</Relationships>');
  for(const [idx,[title,table]] of entries.entries()){
   zip.file('xl/worksheets/sheet'+(idx+1)+'.xml','<worksheet xmlns="'+ss+'"><cols><col min="1" max="12" width="22" customWidth="1"/></cols><sheetData>'+table.map((r,i)=>'<row r="'+(i+1)+'">'+r.map(v=>typeof v==='number'&&Number.isFinite(v)?'<c><v>'+v+'</v></c>':'<c t="inlineStr"><is><t xml:space="preserve">'+xml(v)+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>')
  }
 }
 const a=document.createElement('a');a.download=name+(doc?'.docx':'.xlsx');a.href=URL.createObjectURL(await zip.generateAsync({type:'blob',mimeType:mime}));a.click();window.toolLog?.('download');if(doc)window.finishTool?.();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
})();