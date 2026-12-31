// Values are always literal text unless the generator supplies a formula object.
(() => {
'use strict';
function column(n){let value='';while(n>0){n--;value=String.fromCharCode(65+n%26)+value;n=Math.floor(n/26)}return value}
async function save(specs,name){
 const zip=new JSZip(), main='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
 const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 const ns='http://schemas.openxmlformats.org/package/2006/relationships';
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const sheets=specs.map(s=>s.name);
 const map=fn=>sheets.map((name,i)=>fn(name,i+1)).join('');
 zip.file('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+
 ['workbook','styles',...sheets].map((s,i)=>'<Override PartName="/xl/'+(i<2?s:'worksheets/sheet'+(i-1))+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.'+(i===0?'sheet.main':i===1?'styles':'worksheet')+'+xml"/>').join('')+'</Types>');
 zip.file('_rels/.rels','<Relationships xmlns="'+ns+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>');
 zip.file('xl/workbook.xml','<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets>'+map((name,n)=>'<sheet name="'+name+'" sheetId="'+n+'" r:id="rId'+n+'"/>')+'</sheets><calcPr fullCalcOnLoad="1"/></workbook>');
 zip.file('xl/_rels/workbook.xml.rels','<Relationships xmlns="'+ns+'">'+map((name,n)=>'<Relationship Id="rId'+n+'" Type="'+rel+'/worksheet" Target="worksheets/sheet'+n+'.xml"/>')+'<Relationship Id="rIdStyles" Type="'+rel+'/styles" Target="styles.xml"/></Relationships>');
 zip.file('xl/styles.xml','<styleSheet xmlns="'+main+'"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF175649"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFE6B7"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEBEEEF"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf fontId="1" fillId="2" borderId="0" numFmtId="0" xfId="0" applyFont="1" applyFill="1"/><xf fontId="0" fillId="3" borderId="0" numFmtId="0" xfId="0" applyFill="1"/><xf numFmtId="10" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="0" fillId="4" borderId="0" xfId="0" applyFill="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>');
 function sheet({widths,data,header=1,freeze=0,validation="",percent=[],disabled=[],wrap=[]},index){
   const id=index+1;
   const cols=widths.map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('');
   const body=data.map((row,i)=>'<row r="'+(i+1)+'" ht="'+(wrap.length?44:23)+'" customHeight="1" >'+row.map((value,j)=>{
     const c='<c r="'+column(j+1)+(i+1)+'" s="'+(i<header?1:disabled.includes(j)?4:value===null?2:percent.includes(j)?3:wrap.includes(j)?5:0)+'"';
     if(value===null)return c+'/>';
     if(typeof value==='object'){
       const t=typeof value.v==='number'?'n':value.error?'e':'str';
       return c+' t="'+t+'"><f>'+esc(value.f.replace(/\bIFNA\(/g,'_xlfn.IFNA('))+'</f><v>'+esc(value.v)+'</v></c>';
     }
     return typeof value==='number'?c+'><v>'+value+'</v></c>':c+' t="inlineStr"><is><t>'+esc(value)+'</t></is></c>';
   }).join('')+'</row>').join('');
   zip.file('xl/worksheets/sheet'+id+'.xml','<worksheet xmlns="'+main+'"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"><pane ySplit="'+header+'" '+(freeze?'xSplit="1" activePane="bottomRight"':'activePane="bottomLeft"')+' topLeftCell="'+(freeze?'B':'A')+(header+1)+'"  state="frozen"/></sheetView></sheetViews><cols>'+cols+'</cols><sheetData>'+body+'</sheetData>'+validation+'<pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>');
 }

 specs.forEach(sheet);
 const a=document.createElement('a');
 a.href=URL.createObjectURL(await zip.generateAsync({type:'blob',compression:'DEFLATE',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
 a.download=name+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
window.practiceBook={column,save};
})();
