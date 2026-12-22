(function(){
  'use strict';
  if(!window.globalThis)window.globalThis=window;
  if(!Object.hasOwn)Object.hasOwn=function(o,k){return Object.prototype.hasOwnProperty.call(o,k);};
  if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(){while(this.firstChild)this.removeChild(this.firstChild);for(var i=0;i<arguments.length;i++)this.append(arguments[i]);};
  if(!Element.prototype.remove)Element.prototype.remove=function(){if(this.parentNode)this.parentNode.removeChild(this);};
  var dlg=document.getElementById('dlg');
  if(!dlg.showModal){
    dlg.classList.add('compat-dialog');
    Object.defineProperty(dlg,'open',{get:function(){return dlg.hasAttribute('open');}});
    dlg.showModal=function(){dlg.setAttribute('open','');};
    dlg.close=function(){dlg.removeAttribute('open');dlg.dispatchEvent(new Event('close'));};
  }
  if(window.MutationObserver)new MutationObserver(function(){dlg.classList.toggle('chart-open',!!dlg.querySelector('.chart'));}).observe(dlg,{childList:true,subtree:true});
  var key='cloudmas.winter.8', api=window.xhs&&window.xhs.miniTool;
  var store=window.cloudmasStore={available:false,initial:null};
  function timeout(p){return Promise.race([Promise.resolve(p),new Promise(function(resolve){setTimeout(function(){resolve(null);},1000);})]);}
  store.init=async function(){
    try{
      if(!api||!api.getStorage||!api.setStorage)return;
      var launch=window.xhs.launchOptions;
      if(!(launch&&launch.miniToolEnv&&launch.miniToolEnv.buildVersion)&&api.getLaunchOptions)launch=await timeout(api.getLaunchOptions());
      if(!(launch&&launch.miniToolEnv&&Math.floor(Number(launch.miniToolEnv.buildVersion)/1000)>=9460))return;
      store.available=true;
      var data=await timeout(api.getStorage({key:key}));
      if(data&&data.data!=null)store.initial=JSON.parse(data.data);
    }catch(e){store.initial=null;}
  };
  store.save=async function(data){
    if(!store.available)return false;
    try{var result=await timeout(api.setStorage({key:key,data:JSON.stringify(data)}));return !!(result&&result.errMsg==='setStorage:ok');}catch(e){return false;}
  };
  window.cloudmasError=function(){
    var loader=document.getElementById('loading');
    if(!loader){loader=document.createElement('div');loader.id='loading';document.body.appendChild(loader);}
    loader.innerHTML='<strong>Cloudmas · 云上圣诞镇</strong><span>雪夜入口暂未打开，请重试。</span>';
    var b=document.createElement('button');b.textContent='重新进入（兼容模式）';b.addEventListener('click',window.cloudmasFallback);loader.appendChild(b);
  };
  window.cloudmasFallback=function(){
    if(new URLSearchParams(location.search).get('mode')==='soft'){window.cloudmasError();return;}
    var url=new URL(location.href);url.searchParams.set('mode','soft');location.replace(url.href);
  };
  setTimeout(function(){if(document.getElementById('loading'))window.cloudmasError();},25000);
})();
