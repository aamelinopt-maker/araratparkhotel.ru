/* Three-frame, looping photo carousel. Matches the original slide transition (500 ms). */
(()=>{
  'use strict';
  class AraratPhotoSlider{
    constructor(viewport,photos,{index=0,onChange=()=>{}}={}){
      this.viewport=viewport;
      this.photos=photos;
      this.index=index;
      this.onChange=onChange;
      this.motion=matchMedia('(prefers-reduced-motion: reduce)');
      this.pointer=null;
      this.ignoreClickUntil=0;
      const current=viewport.querySelector('img');
      this.imageId=current.id;
      this.venueId=current.getAttribute('data-venue-photo');
      this.track=document.createElement('span');
      this.track.className='r-photo-track';
      current.before(this.track);
      this.track.append(document.createElement('img'),current,document.createElement('img'));
      viewport.classList.add('r-photo-viewport');
      viewport.addEventListener('dragstart',event=>event.preventDefault());
      viewport.addEventListener('pointerdown',event=>this.start(event));
      viewport.addEventListener('pointermove',event=>this.drag(event));
      viewport.addEventListener('pointerup',event=>this.release(event));
      viewport.addEventListener('pointercancel',event=>this.release(event,true));
      viewport.addEventListener('lostpointercapture',event=>this.release(event,true));
      viewport.addEventListener('click',event=>{
        if(event.detail&&performance.now()<this.ignoreClickUntil){
          event.preventDefault();event.stopImmediatePropagation();return;
        }
        this.finish?.();
      },true);
      this.motion.addEventListener('change',()=>this.finish?.());
      new ResizeObserver(()=>{this.abortDrag();this.finish?.();this.render();}).observe(viewport);
      this.render();
    }
    wrap(index){return (index+this.photos.length)%this.photos.length;}
    render(){
      if(!this.photos.length)return;
      [...this.track.children].forEach((image,slot)=>{
        const photo=this.photos[this.wrap(this.index+slot-1)];
        if(image.getAttribute('src')!==photo.src)image.src=photo.src;
        image.draggable=false;
        image.loading='eager';
        image.alt=slot===1?photo.alt:'';
        image.removeAttribute('id');
        image.removeAttribute('data-venue-photo');
        if(slot===1){
          image.removeAttribute('aria-hidden');
          if(this.imageId)image.id=this.imageId;
          if(this.venueId)image.setAttribute('data-venue-photo',this.venueId);
        }else image.setAttribute('aria-hidden','true');
      });
      this.track.style.transform='translate3d(-100%,0,0)';
    }
    setPhotos(photos,index=0){
      this.abortDrag();this.stop();this.photos=photos;this.index=this.wrap(index);this.render();
    }
    setIndex(index){
      this.abortDrag();this.stop();this.index=this.wrap(index);this.render();
    }
    stop(){
      this.finish=null;
      this.animation?.cancel();
      this.animation=null;
      this.viewport.classList.remove('is-animating');
    }
    abortDrag(){
      const pointer=this.pointer;
      this.pointer=null;
      this.viewport.classList.remove('is-dragging');
      if(pointer&&this.viewport.hasPointerCapture(pointer.id))this.viewport.releasePointerCapture(pointer.id);
    }
    move(step){
      this.abortDrag();this.finish?.();this.animate(Math.sign(step));
    }
    animate(step,offset=0){
      const width=this.viewport.getBoundingClientRect().width;
      const target=this.wrap(this.index+step);
      let done=false;
      const settle=()=>{
        if(done)return;done=true;
        this.stop();
        if(step>0)this.track.append(this.track.firstElementChild);
        if(step<0)this.track.prepend(this.track.lastElementChild);
        this.index=target;
        this.render();
        if(step)this.onChange(this.index);
      };
      if(!width||this.motion.matches){settle();return;}
      this.viewport.classList.add('is-animating');
      this.animation=this.track.animate([
        {transform:`translate3d(${-width+offset}px,0,0)`},
        {transform:`translate3d(${-width-step*width}px,0,0)`}
      ],{duration:500,easing:'ease',fill:'forwards'});
      this.finish=settle;
      this.animation.finished.then(settle,()=>{});
    }
    start(event){
      if(!event.isPrimary||(event.pointerType==='mouse'&&event.button!==0))return;
      this.finish?.();
      this.ignoreClickUntil=0;
      this.pointer={id:event.pointerId,x:event.clientX,y:event.clientY,dx:0,time:event.timeStamp,lastX:event.clientX,lastTime:event.timeStamp,velocity:0,locked:false};
    }
    drag(event){
      const pointer=this.pointer;
      if(!pointer||event.pointerId!==pointer.id)return;
      const dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;
      if(!pointer.locked){
        if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;
        if(Math.abs(dy)>Math.abs(dx)){this.abortDrag();return;}
        pointer.locked=true;
        this.viewport.setPointerCapture(event.pointerId);
        this.viewport.classList.add('is-dragging');
      }
      event.preventDefault();
      const elapsed=event.timeStamp-pointer.lastTime;
      if(elapsed>0)pointer.velocity=(event.clientX-pointer.lastX)/elapsed;
      pointer.lastX=event.clientX;pointer.lastTime=event.timeStamp;
      const width=this.viewport.getBoundingClientRect().width;
      pointer.dx=Math.max(-width,Math.min(width,dx));
      this.track.style.transform=`translate3d(calc(-100% + ${pointer.dx}px),0,0)`;
    }
    release(event,cancelled=false){
      const pointer=this.pointer;
      if(!pointer||event.pointerId!==pointer.id)return;
      this.abortDrag();
      if(!pointer.locked)return;
      this.ignoreClickUntil=performance.now()+350;
      const width=this.viewport.getBoundingClientRect().width;
      const threshold=Math.min(80,Math.max(28,width*.15));
      const fast=event.timeStamp-pointer.lastTime<100&&Math.abs(pointer.velocity)>.45&&Math.abs(pointer.dx)>14;
      const advance=!cancelled&&(Math.abs(pointer.dx)>=threshold||fast);
      this.animate(advance?(pointer.dx<0?1:-1):0,pointer.dx);
    }
  }
  window.AraratPhotoSlider=AraratPhotoSlider;
})();
