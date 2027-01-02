// The workbook contains the same six catalogue rows and four requests as the exercise.
window.downloadLookupBook = async function(rows,keys,answers,set) {
 const zip=new JSZip(), main='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
 const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 const ns='http://schemas.openxmlformats.org/package/2006/relationships';
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const sheets=['Practice','Answers','Exceptions'];
 const map=fn=>sheets.map((name,i)=>fn(name,i+1)).join('');
 zip.file('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+
 ['workbook','styles',...sheets].map((s,i)=>'<Override PartName="/xl/'+(i<2?s:'worksheets/sheet'+(i-1))+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.'+(i===0?'sheet.main':i===1?'styles':'worksheet')+'+xml"/>').join('')+'</Types>');
 zip.file('_rels/.rels','<Relationships xmlns="'+ns+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>');
 zip.file('xl/workbook.xml','<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets>'+map((name,n)=>'<sheet name="'+name+'" sheetId="'+n+'" r:id="rId'+n+'"/>')+'</sheets><calcPr fullCalcOnLoad="1"/></workbook>');
 zip.file('xl/_rels/workbook.xml.rels','<Relationships xmlns="'+ns+'">'+map((name,n)=>'<Relationship Id="rId'+n+'" Type="'+rel+'/worksheet" Target="worksheets/sheet'+n+'.xml"/>')+'<Relationship Id="rId4" Type="'+rel+'/styles" Target="styles.xml"/></Relationships>');
 zip.file('xl/styles.xml','<styleSheet xmlns="'+main+'"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF175649"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFE6B7"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf fontId="1" fillId="2" borderId="0" numFmtId="0" xfId="0" applyFont="1" applyFill="1"/><xf fontId="0" fillId="3" borderId="0" numFmtId="0" xfId="0" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>');
 function sheet(id,widths,data){
   const cols=widths.map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('');
   const body=data.map((row,i)=>'<row r="'+(i+1)+'" ht="22" customHeight="1">'+row.map((value,j)=>{
     const c='<c r="'+String.fromCharCode(j+65)+(i+1)+'" s="'+(!i?1:value===null?2:0)+'"';
     if(value===null)return c+'/>';
     if(typeof value==='object'){
       const t=typeof value.v==='number'?'n':value.v==='#N/A'?'e':'str';
       return c+' t="'+t+'"><f>'+esc(value.f)+'</f><v>'+esc(value.v)+'</v></c>';
     }
     return typeof value==='number'?c+'><v>'+value+'</v></c>':c+' t="inlineStr"><is><t>'+esc(value)+'</t></is></c>';
   }).join('')+'</row>').join('');
   zip.file('xl/worksheets/sheet'+id+'.xml','<worksheet xmlns="'+main+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols>'+cols+'</cols><sheetData>'+body+'</sheetData></worksheet>');
 }
 const tasks=['Return the unit price','Return the depot','Return the item name','Return the first matching price'];
 sheet(1,[14,16,16,14,4,15,20,40],[['Code','Item','Depot','INR','','Request','Your formula','Task'],...rows.map((r,i)=>i<4?[...r,'',keys[i],null,tasks[i]]:r),[],['Enter VLOOKUP formulas in G2:G5. Check Answers and Exceptions before quoting a price.']]);
 sheet(2,[15,22,54,64],[['Request','Expected result','Excel formula','Why'],...answers.map(({col,cell,expected,result},i)=>[
   {f:'Practice!'+cell,v:keys[i]},{f:'VLOOKUP(A'+(i+2)+',Practice!$A$2:$D$7,'+col+',FALSE)',v:result},expected,
   ['Column 4 gives the price. FALSE needs an exact match.','Column 3 is the depot. Keep the source range fixed.','A missing ID returns #N/A. Check the code before quoting.','The first match wins. Check duplicate prices in Practice.'][i]])]);
 sheet(3,[15,15,26,62],[['Request','Matches','Action','Reason'],...keys.map((key,i)=>{
   const count=rows.filter(r=>r[0]===key).length,n=i+2;
   return [{f:'Practice!F'+n,v:key},{f:'COUNTIF(Practice!$A$2:$A$7,A'+n+')',v:count},
    {f:'IF(B'+n+'=0,"Missing",IF(B'+n+'>1,"Review","Unique"))',v:count===0?'Missing':count>1?'Review':'Unique'},
    '0 = missing, 1 = unique, 2 or more = review before use'];
 })]);
 const a=document.createElement('a');
 a.href=URL.createObjectURL(await zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
 a.download='VLOOKUP-Practice-'+set+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
};
