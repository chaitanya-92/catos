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
  const c=ok?0xb6e8a8:0xf8a5b3;
  for(let i=0;i<(ok?22:5);i++){
   const angle=Math.PI*2*i/(ok?22:5),r=ok?80+Math.random()*130:35;
   const shape=scene.add.rectangle(x,y,5+Math.random()*6,5+Math.random()*6,i%3===0?0xb6a7ff:c);
   scene.tweens.add({targets:shape,x:x+Math.cos(angle)*r,y:y+Math.sin(angle)*r,rotation:angle+2,alpha:0,duration:420+Math.random()*280,ease:'Cubic.Out',onComplete:()=>shape.destroy()});
  }
  const msg=scene.add.text(x,y,ok?(combo>1?'×'+combo+' COMBO':'NICE!'):'TRY AGAIN',{fontFamily:'sans-serif',fontSize:'23px',fontStyle:'bold',color:ok?'#d9ffc3':'#ffd3db',stroke:'#1b1c2a',strokeThickness:5}).setOrigin(.5);
  scene.tweens.add({targets:msg,y:y-65,alpha:0,duration:850,ease:'Cubic.Out',onComplete:()=>msg.destroy()});
  scene.time.delayedCall(950,()=>{if(scene.children.list.length===0)scene.sys.sleep()});
 }
 window.CatosFX={burst};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();