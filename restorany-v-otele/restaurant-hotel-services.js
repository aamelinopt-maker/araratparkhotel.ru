(()=>{
  'use strict';
  const group=document.querySelector('[data-hotel-services]');
  if(!group)return;
  const cards=[...group.querySelectorAll('.r-hotel-service')];
  const buttons=cards.map(card=>card.querySelector('.r-hotel-service-trigger'));
  let active=-1;
  let keyboardInteraction=false;

  function activate(index){
    active=index;
    cards.forEach((card,i)=>{
      const open=i===index;
      const content=card.querySelector('.r-hotel-service-content');
      card.classList.toggle('is-active',open);
      buttons[i].setAttribute('aria-expanded',String(open));
      content.inert=!open;
      content.setAttribute('aria-hidden',String(!open));
    });
  }

  function fitMobileCards(){
    if(!matchMedia('(max-width:767px)').matches)return;
    for(const card of cards){
      const content=card.querySelector('.r-hotel-service-content');
      const inner=card.querySelector('.r-hotel-service-inner');
      const css=getComputedStyle(content);
      const height=Math.ceil(Math.max(320,inner.getBoundingClientRect().height+parseFloat(css.paddingTop)+parseFloat(css.paddingBottom)));
      card.style.setProperty('--r-hotel-service-open-height',height+'px');
    }
  }

  cards.forEach((card,index)=>{
    const button=buttons[index];
    button.hidden=false;
    card.addEventListener('pointerenter',event=>{
      if(event.pointerType==='mouse')activate(index);
    });
    button.addEventListener('click',event=>{
      activate(event.pointerType==='mouse'?index:active===index?-1:index);
    });
  });

  group.addEventListener('pointerdown',()=>{keyboardInteraction=false;});
  group.addEventListener('pointerleave',event=>{
    if(event.pointerType==='mouse'&&!(keyboardInteraction&&group.contains(document.activeElement)))activate(-1);
  });
  group.addEventListener('focusout',event=>{
    if(!group.contains(event.relatedTarget)&&!group.matches(':hover'))activate(-1);
  });
  group.addEventListener('keydown',event=>{
    keyboardInteraction=true;
    const index=cards.findIndex(card=>card.contains(event.target));
    if(index<0)return;
    if(event.key==='Escape'){
      event.preventDefault();
      buttons[index].focus({preventScroll:true});
      activate(-1);
      return;
    }
    if(event.target!==buttons[index])return;
    let next;
    if(event.key==='ArrowRight'||event.key==='ArrowDown')next=(index+1)%cards.length;
    if(event.key==='ArrowLeft'||event.key==='ArrowUp')next=(index+cards.length-1)%cards.length;
    if(event.key==='Home')next=0;
    if(event.key==='End')next=cards.length-1;
    if(next===undefined)return;
    event.preventDefault();
    buttons[next].focus({preventScroll:true});
    activate(next);
  });

  activate(-1);
  group.classList.add('is-ready');
  fitMobileCards();
  document.fonts.ready.then(fitMobileCards);
  document.fonts.addEventListener('loadingdone',fitMobileCards);
  const observer=new ResizeObserver(fitMobileCards);
  cards.forEach(card=>observer.observe(card.querySelector('.r-hotel-service-inner')));
})();
