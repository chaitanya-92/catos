(function(){
 let scene=null,game=null;const reduced=()=>window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function init(){
  if(!window.Phaser||reduced())return;
  const layer=document.createElement('div');layer.id='catos-fx';layer.setAttribute('aria-hidden','true');document.body.appendChild(layer);
  const P=window.Phaser;
  game=new P.Game({type:P.CANVAS,parent:layer,width:window.innerWidth,height:window.innerHeight,transparent:true,banner:false,audio:{noAudio:true},input:{mouse:false,touch:false,keyboard:false},fps:{target:60},scale:{mode:P.Scale.RESIZE},scene:{create(){scene=this;this.sys.sleep();}}});
 }
 function burst(ok,combo=1){
  if(!scene||!game||reduced()||!ok)return;
  scene.sys.wake();const x=game.scale.width/2,y=Math.max(80,game.scale.height*.22);
  const c=ok?0x28815a:0xb84a58;
  for(let i=0;i<(ok?10:3);i++){
   const angle=Math.PI*2*i/(ok?10:3),r=ok?35+Math.random()*55:20;
   const shape=scene.add.rectangle(x,y,5+Math.random()*6,5+Math.random()*6,i%3===0?0x5599ae:c);
   scene.tweens.add({targets:shape,x:x+Math.cos(angle)*r,y:y+Math.sin(angle)*r,rotation:angle+2,alpha:0,duration:240+Math.random()*160,ease:'Cubic.Out',onComplete:()=>shape.destroy()});
  }
  const msg=scene.add.text(x,y,ok?(combo>1?'[PASS] x'+combo+' COMBO':'[PASS]'):'[FAIL] RETRY',{fontFamily:'monospace',fontSize:'17px',fontStyle:'bold',color:ok?'#176b46':'#a12b3b',stroke:'#ffffff',strokeThickness:4}).setOrigin(.5);
  scene.tweens.add({targets:msg,y:y-65,alpha:0,duration:380,ease:'Cubic.Out',onComplete:()=>msg.destroy()});
  scene.time.delayedCall(950,()=>{if(scene.children.list.length===0)scene.sys.sleep()});
 }
 window.CatosFX={burst};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();