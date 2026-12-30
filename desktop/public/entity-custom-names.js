'use strict';
// User-chosen display names for prefabs, stored only in this browser/app.
// Keys stay native prefab ids so names survive rescans and archive imports;
// game files and exported archive JSON are never modified.
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.MapCustomNames=api;
})(globalThis,function(){
  const STORAGE_KEY='fullmapvision.customNames.v1';
  const MAX_NAME_LENGTH=32;
  const MAX_ENTRIES=4096;
  const own=(object,key)=>Object.prototype.hasOwnProperty.call(object||{},key);
  function cleanKey(value){
    const key=String(value??'').trim();
    return key.length<=256&&key!=='__proto__'&&!/[\u0000-\u001f\u007f-\u009f]/.test(key)?key:'';
  }
  function normalizeName(value){
    return String(value??'').replace(/[\u0000-\u001f\u007f-\u009f]/g,' ').replace(/\s+/g,' ').trim();
  }
  function cleanName(value){
    return Array.from(normalizeName(value)).slice(0,MAX_NAME_LENGTH).join('');
  }
  function validateName(value){
    const name=normalizeName(value);
    if(!name)return '';
    if(Array.from(name).length>MAX_NAME_LENGTH)return `名称不能超过 ${MAX_NAME_LENGTH} 个字符。`;
    if(name==='未识别物件')return '请输入一个能辨认该物件的名称。';
    return '';
  }
  function sanitize(value){
    const out=Object.create(null);
    if(!value||typeof value!=='object'||Array.isArray(value))return out;
    let count=0;
    for(const [rawKey,rawName] of Object.entries(value)){
      if(count>=MAX_ENTRIES)break;
      if(typeof rawName!=='string')continue;
      const key=cleanKey(rawKey),name=cleanName(rawName);
      if(!key||!name)continue;
      out[key]=name;count++;
    }
    return out;
  }
  function parse(text){
    if(typeof text!=='string'||!text.trim())return Object.create(null);
    try{return sanitize(JSON.parse(text));}catch{return Object.create(null);}
  }
  function load(storage){
    try{
      if(!storage||typeof storage.getItem!=='function')return Object.create(null);
      return parse(storage.getItem(STORAGE_KEY)||'');
    }catch{return Object.create(null);}
  }
  function save(storage,names){
    try{
      if(!storage||typeof storage.setItem!=='function')return false;
      storage.setItem(STORAGE_KEY,JSON.stringify(sanitize(names)));
      return true;
    }catch{return false;}
  }
  function labelFor(names,prefab){
    const key=cleanKey(prefab);
    return key&&own(names,key)?cleanName(names[key]):'';
  }
  function set(names,prefab,name){
    const key=cleanKey(prefab),out=sanitize(names);
    if(!key)return out;
    if(cleanName(name))out[key]=cleanName(name);else delete out[key];
    return out;
  }
  function remove(names,prefab){
    const out=sanitize(names),key=cleanKey(prefab);
    if(key)delete out[key];
    return out;
  }
  return {STORAGE_KEY,MAX_NAME_LENGTH,MAX_ENTRIES,normalizeName,cleanName,validateName,sanitize,parse,load,save,labelFor,set,remove};
});
