
document.addEventListener('DOMContentLoaded',()=>{
 for(const [key,campaignId] of [['excel-sheet','embed_excel_practice'],['typing-test','embed_typing_speed_test'],['data-entry','embed_data_entry_test']]){
 const link=document.querySelector('a[href*="tool='+key+'"]');
 if(!link)continue;
 const params=new URLSearchParams(location.search),yt=params.get('utm_source')==='youtube',medium=params.get('utm_medium'),campaign=yt&&params.get('utm_campaign')===campaignId;
 const channel=campaign&&['video','comment'].includes(medium)?medium:yt||/^https?:\/\/([\w-]+\.)*(youtube\.com|youtu\.be)\//i.test(document.referrer)?'other':'site';
 if(campaign){const url=new URL(link.href);for(const k of ['utm_source','utm_medium','utm_campaign'])url.searchParams.set(k,params.get(k)||'');link.href=url.href}
 window.toolLog?.('et_'+channel+'_visit',key);
 link.addEventListener('click',()=>window.toolLog?.('et_'+channel+'_guide',key),{once:true});
 }
});
