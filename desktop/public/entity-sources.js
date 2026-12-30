'use strict';
// Explain where an entity record came from. Loaded-scene objects cover only the
// area around the player; the global prefab cache can include distant objects,
// spawn points and preplaced locations that are not currently present or alive.
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.MapEntitySources=api;
})(globalThis,function(){
  const LABELS=Object.freeze({all:'全部来源','current-scan':'已加载场景（角色附近）','cached-layout':'全局缓存位置'});
  const SHORT=Object.freeze({all:'全部来源','current-scan':'已加载场景','cached-layout':'全局缓存'});
  const normalize=source=>source==='current-scan'||source==='cached-layout'?source:'all';
  function observation(entity){
    const type=entity?.observationType;
    if(type==='current-scan'||type==='cached-layout')return type;
    return entity?.source==='loaded-scene-object'?'current-scan':'cached-layout';
  }
  function counts(entities){
    const result={all:0,'current-scan':0,'cached-layout':0};
    for(const entity of Array.isArray(entities)?entities:[])result[observation(entity)]++;
    result.all=result['current-scan']+result['cached-layout'];
    return result;
  }
  const label=source=>LABELS[normalize(source)];
  const shortLabel=source=>SHORT[normalize(source)];
  return {LABELS,SHORT,normalize,observation,counts,label,shortLabel};
});
