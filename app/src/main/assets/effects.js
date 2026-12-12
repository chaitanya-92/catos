(function(){
 let scene=null,game=null;const reduced=()=>window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function init(){
  if(!window.Phaser||reduced())return;
  const layer=document.createElement('div');layer.id='catos-fx';layer.setAttribute('aria-hidden','true');document.body.appendChild(layer);
  const P=window.Phaser;
  game=new P.Game({type:P.CANVAS,parent:layer,width:window.innerWidth,height:window.innerHeight,transparent:true,banner:false,audio:{noAudio:true},input:{mouse:false,touch:false,keyboard:false},fps:{target:60},scale:{mode:P.Scale.RESIZE},scene:{create(){scene=this;this.sys.sleep();}}});
 }
 function burst(ok,combo=1){
  if(!scene||!game||reduced())return;
  scene.sys.wake();const x=game.scale.width/2,y=game.scale.height*.4;
  const c=ok?0x80f5ad:0xff949e;
  for(let i=0;i<(ok?22:5);i++){
   const angle=Math.PI*2*i/(ok?22:5),r=ok?80+Math.random()*130:35;
   const shape=scene.add.rectangle(x,y,5+Math.random()*6,5+Math.random()*6,i%3===0?0x72d9f0:c);
   scene.tweens.add({targets:shape,x:x+Math.cos(angle)*r,y:y+Math.sin(angle)*r,rotation:angle+2,alpha:0,duration:420+Math.random()*280,ease:'Cubic.Out',onComplete:()=>shape.destroy()});
  }
  const msg=scene.add.text(x,y,ok?(combo>1?'[PASS] x'+combo+' COMBO':'[PASS]'):'[FAIL] RETRY',{fontFamily:'monospace',fontSize:'23px',fontStyle:'bold',color:ok?'#80f5ad':'#ff949e',stroke:'#090e12',strokeThickness:5}).setOrigin(.5);
  scene.tweens.add({targets:msg,y:y-65,alpha:0,duration:850,ease:'Cubic.Out',onComplete:()=>msg.destroy()});
  scene.time.delayedCall(950,()=>{if(scene.children.list.length===0)scene.sys.sleep()});
 }
 window.CatosFX={burst};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();