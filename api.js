// واجهة الذكاء الاصطناعي: تستقبل مواصفات الوحدة وترجع الخامات
const MODEL=process.env.MODEL||'claude-sonnet-5-6';
const API=process.env.API_URL||'https://api.anthropic.com/v1/messages';
const SYSTEM='أنت مصمم خامات مطابخ. رد بـ JSON فقط بالشكل: {"face":{"color":"#rrggbb","grain":"#rrggbb","pattern":"solid|wood|marble","roughness":0-1,"metalness":0-1},"body":{"color":"#rrggbb","roughness":0-1},"handle":{"color":"#rrggbb","roughness":0-1,"metalness":0-1},"note":"سطر واحد"}. اختر خامات واقعية متناسقة ومناسبة لنوع الوحدة وطلب العميل.';
module.exports=async function material(unit){
 const r=await fetch(API,{method:'POST',headers:{'content-type':'application/json','x-api-key':process.env.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'},
  body:JSON.stringify({model:MODEL,max_tokens:2000,system:SYSTEM,messages:[{role:'user',content:JSON.stringify(unit)}]})});
 if(!r.ok)throw Error(r.status+' '+await r.text());
 const text=(await r.json()).content.filter(b=>b.type==='text').map(b=>b.text).join('');
 return JSON.parse(text.slice(text.indexOf('{'),text.lastIndexOf('}')+1));
};
