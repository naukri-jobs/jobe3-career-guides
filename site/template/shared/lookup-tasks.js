// One source of truth for prompts, the grader, worked examples and both XLSX files.
window.lookupSets = function(seed){
 const id=100+seed%710, p=n=>'P'+(id+n), v=seed%27;
 const groups=[];
 function set(label,name,headers,rows,context){
   const active={label,name,headers,rows,context,items:[]};groups.push(active);
   return function ask(prompt,key,col,reason,mode='',other=''){
     const r=active.items.length+2,ref='F'+r;
     const prefix=name==='Rates'?'Rates!':'';
     const range=prefix+'$A$2:$D$7',keys=prefix+'$A$2:$A$7';
     const composite=!!other, target=composite?key+'-'+other:key;
     const find=composite?ref+'&"-"&H'+r:ref;
     const hits=rows.filter(x=>x[0]===target),pos=rows.findIndex(x=>x[0]===target);
     const fn='VLOOKUP('+find+','+range+','+col+',FALSE)';
     const check='COUNTIF('+keys+','+find+')';
     let expr=fn, result=hits.length?hits[0][col-1]:'#N/A',tip='Use '+ref+' in the first argument. Count from A as 1. Use FALSE for exact matching.';
     if(mode==='iferror'||mode==='ifna'){
       expr=mode.toUpperCase()+'('+fn+',"Missing")';
       if(!hits.length)result='Missing';
       tip='Wrap the lookup in '+mode.toUpperCase()+' and use "Missing" as the fallback.';
     }else if(mode==='count'){
       expr=check;result=hits.length;tip='Count the key in A2:A7 with COUNTIF. The second argument is the requested key.';
     }else if(mode==='guard'){
       expr='IF('+check+'=1,'+fn+',"Review")';if(hits.length!==1)result='Review';
       tip='Use IF(COUNTIF($A$2:$A$7,'+ref+')=1,VLOOKUP(…),"Review").';
     }else if(mode==='total'){
       expr=fn+'*H'+r;result*=Number(other||3);tip='Multiply the returned price by the quantity in H'+r+'.';
     }
     if(composite)tip='Join '+ref+' and H'+r+' with &"-"& to match the helper key in A.';
     if(prefix)tip='Use Rates!$A$2:$D$7 as the lookup range from the Requests sheet.';
     const evidence=hits.length===0?target+' is absent from column A.':
      mode==='count'||mode==='guard'?target+' occurs '+hits.length+' time(s) in column A.':
      'The first '+target+' is in A'+(pos+2)+'. Column '+col+' returns '+headers[col-1]+' from '+String.fromCharCode(64+col)+(pos+2)+'.';
     active.items.push({prompt,key,col,reason,mode,other:mode==='total'?3:other,r,ref,range,expr:'='+expr,result,tip,evidence,composite});
   };
 }
 const stock=[[p(0),'Pen','Pune',110+v],[p(1),'Book','Delhi',210+v],[p(2),'File','Pune',310+v],[p(3),'Clip','Delhi',410+v],[p(1),'Book','Pune',510+v],[p(4),'Tape','Delhi',610+v]];
 let q=set('01 · Exact matches','Products',['Code','Item','Depot','INR'],stock,'Enter an exact VLOOKUP using A2:D7. The number in the first column is the Excel row.');
 q('Find the unit price for the requested code.',p(2),4,'INR is the fourth column. Lock the catalogue when you fill down.');
 q('Return the depot for the tape order.',p(4),3,'The item text is one column too far left. Return the depot in C.');
 q('Look up the item name for the unlisted product. Keep the Excel error.',p(9),2,'An exact match should return #N/A here. A missing item is not a free item.');
 q('Return the first listed price for the duplicated code.',p(1),4,'D3 and D6 disagree. The first match wins. Ask which price is current.');
 q('Return the product name on this packing slip.',p(3),2,'The label needs the item in B, not the depot or price.');
 const ids=['E01','E02','E03','E04','E05','E06'];
 q=set('02 · Employee records','Staff',['ID','Name','Team','Days'],ids.map((k,i)=>[k,['Ravi','Neha','Dev','Anu','Raj','Mira'][i],['Ops','QA','Ops','IT','Sales','QA'][i],(i*3+v)%9+12]),'These are fictional staff IDs. Preserve leading zeros and use the complete staff table.');
 q('Find the name for a new badge.',ids[2],2,'Read the name from column B. Text IDs keep their leading zero.');
 q('Return the team responsible for an open ticket.',ids[5],3,'The team is the third field. Use the ID because employees can share a name.');
 q('Retrieve the marked day count for this attendance review.',ids[1],4,'Return the number from D. This is a count, not a percentage.');
 q('Identify the employee for the first row of a rota.',ids[4],2,'A key can appear anywhere in A. The request row does not determine the matching source row.');
 q('Find the department for this replacement shift.',ids[0],3,'The source starts on row 2. Excluding the first data row would lose this ID.');
 q=set('03 · Across worksheets','Rates',['Zone','City','Days','Fee'],['Pune','Delhi','Surat','Goa','Kochi','Agra'].map((a,i)=>['Z'+(i+1),a,[1,3,2,2,4,3][i],v+65+i*15]),'You are entering formulas in Requests. The table below lives on the Rates sheet.');
 q('Find the shipping fee for this zone.','Z4',4,'The sheet prefix belongs on the catalogue, while F2 stays on Requests.');
 q('Return the destination city for a shipment.','Z6',2,'Keep the exclamation mark between Rates and the source range.');
 q('Look up the expected transit time in days.','Z2',3,'Days is a duration. Do not return the neighbouring fee.');
 q('Find the fee for a local delivery.','Z1',4,'The catalogue starts at A2 even though the request is on row 5.');
 q('Show which city owns this service code.','Z3',2,'If a worksheet name includes spaces, surround it with single quotes.');
 q=set('04 · Errors and duplicates','Vendors',['Vendor','City','Item','INR'],[['V1','Pune','Paper',130+v],['V2','Goa','Ink',230+v],['V3','Delhi','Clips',89],['V2','Goa','Ink',260+v],['V4','Delhi','Labels',0],['V5','Pune','Tape',50]],'Use the requested function and the exact fallback text. Treat missing records, duplicate offers and zero prices separately.');
 q('Return price with IFNA. Show "Missing" for no match.','V9',4,'IFNA catches a missing key while leaving other spreadsheet errors visible.','ifna');
 q('Return the price with IFERROR and "Missing" as fallback.','V4',4,'The supplier quoted zero. IFERROR preserves a valid zero and only replaces an error.','iferror');
 q('Count matching vendor rows with COUNTIF.','V2',1,'Two offers need investigation before quoting a price. COUNTIF checks the key column only.','count');
 q('Return the city with IFERROR or "Missing".','V8',2,'IFERROR catches more than #N/A, so check the formula range before trusting this fallback.','iferror');
 q('Use IF and COUNTIF to return the price only for a unique key. Otherwise show "Review".','V2',4,'A first-match price hides the second offer. Require exactly one record before returning the price.','guard');
 q=set('05 · Two criteria','Variants',['Key','Item','Colour','INR'],[['Pen-Red','Pen','Red',12+v],['Pen-Blue','Pen','Blue',15+v],['File-Red','File','Red',32+v],['File-Blue','File','Blue',36+v],['Tape-Red','Tape','Red',28+v],['Tape-Blue','Tape','Blue',31+v]],'Column A combines item and colour. Join F and H with a hyphen in your formula. Use the prebuilt key in A.');
 q('Find the price of a red pen using both criteria.','Pen',4,'The hyphen makes your lookup text identical to the helper key.','','Red');
 q('Quote the blue file using both input cells.','File',4,'An item-only match cannot tell a blue file from a red one.','','Blue');
 q('Find the blue tape price.','Tape',4,'The last catalogue row belongs in the source range.','','Blue');
 q('Look up the missing green file and keep the Excel error.','File',4,'The item exists, but this combination does not. Preserve #N/A for review.','','Green');
 q('Return the red tape price without typing a literal code.','Tape',4,'Cell references let the formula respond to either input changing.','','Red');
 q=set('06 · Interview case','Dispatch',['SKU','Part','Hub','INR'],[['K11','Bolt','Pune',31+v],['K12','Nut','Delhi',17],['K13','Clip','Goa',12],['K12','Nut','Pune',19],['K14','Ring','Bhopal',56+v],['K15','Pin','Delhi',8]],'Complete the dispatch desk handover. Use exact matches and keep each lookup tied to the request cell.');
 q('Look up the hub for the urgent ring order.','K14',3,'Use the hub in C to route the order.');
 q('Find the bolt price and multiply by the quantity in H3.','K11',4,'Multiply the unit price from D by the order quantity.','total');
 q('Return the part with IFNA or "Missing".','K16',2,'The ID is absent. Check the incoming file rather than inventing a replacement.','ifna');
 q('Use COUNTIF to flag how many rows share the nut SKU.','K12',1,'Both hubs stock the same SKU. A lookup alone cannot detect this conflict.','count');
 q('Use IF and COUNTIF to return the price only for one match. Otherwise return "Review".','K15',4,'Only one row matches, so release the price. The same rule would stop a duplicate.','guard');
 return groups;
};
