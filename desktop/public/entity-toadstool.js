'use strict';
// Toadstool pits share one PrefabInfo class. Their runtime scale (float fields
// at offset 32/36) distinguishes an occupied pit (1,1), an empty pit (0,0) and
// any other state. This is an inference from the client cache, not a live scan
// of the boss object, so callers must keep the caveat visible.
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.MapToadstoolState=api;
})(globalThis,function(){
  const PREFAB='toadstool_cap';
  const LABELS=Object.freeze({present:'毒菌蟾蜍',empty:'蟾蜍空坑',unknown:'蟾蜍坑（状态未知）'});
  const ICONS=Object.freeze({present:'toadstool_cap',empty:'toadstool_hole',unknown:'toadstool_cap'});
  const is=(value)=>(typeof value==='string'?value:value?.prefab)===PREFAB;
  const stateOf=value=>value==='present'||value==='empty'||value==='unknown'?value:'unknown';
  const state=entity=>stateOf(entity?.toadstoolState);
  function stateFromScale(scale){
    if(!Array.isArray(scale)||scale.length<2)return 'unknown';
    const x=Number(scale[0]),y=Number(scale[1]);
    if(!Number.isFinite(x)||!Number.isFinite(y))return 'unknown';
    const near=(value,target)=>Math.abs(value-target)<1e-6;
    if(near(x,0)&&near(y,0))return 'empty';
    if(near(x,1)&&near(y,1))return 'present';
    return 'unknown';
  }
  const labelForState=value=>LABELS[stateOf(value)];
  const labelFor=entity=>labelForState(state(entity));
  const iconNameForState=value=>ICONS[stateOf(value)];
  const iconNameFor=entity=>iconNameForState(state(entity));
  const defaultSelectedFor=entity=>state(entity)==='present';
  function stateNote(entity,formatTime){
    const value=state(entity),at=entity?.toadstoolStateAt;
    const detail=value==='present'?'推断为毒菌蟾蜍已刷新':value==='empty'?'推断为蟾蜍空坑':'蟾蜍坑状态未知';
    const when=at&&formatTime?`（状态采集 ${formatTime(at)}）`:'';
    return `全局缩放状态：${detail}${when}；为推断结果，可能滞后，以游戏内为准。`;
  }
  return {PREFAB,LABELS,ICONS,is,stateOf,state,stateFromScale,labelForState,labelFor,iconNameForState,iconNameFor,defaultSelectedFor,stateNote};
});
