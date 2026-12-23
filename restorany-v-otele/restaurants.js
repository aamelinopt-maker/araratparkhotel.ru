/* Restaurant interactions. Local validation never claims a sent request or confirmed booking. */
(()=>{
'use strict';
const venues=JSON.parse(document.getElementById('restaurant-data').textContent);
const byId=id=>venues.find(v=>v.id===id);
const indices=Object.fromEntries(venues.map(v=>[v.id,0]));
const $=(s,r=document)=>r.querySelector(s);
const dialogs=[...document.querySelectorAll('dialog')];
let returnFocus=null,activeVenue='conservatory',galleryVenue=null;
const localDate=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today=localDate(new Date());
const tomorrow=value=>{let d=new Date(value+'T12:00:00');d.setDate(d.getDate()+1);return localDate(d)};
const venuePanels=[...document.querySelectorAll('.r-venue-copy')];
const venueFrames=[...document.querySelectorAll('.r-venue-grid .r-photo-link')];
const restaurantPage=$('.restaurants-page');
let frameLayoutRequest=0;
function fitVenueFrames(){
 if(!matchMedia('(min-width:1100px)').matches){restaurantPage.style.removeProperty('--r-venue-frame-height');return;}
 const previous=venuePanels.map(panel=>panel.style.alignSelf);
 for(const panel of venuePanels)panel.style.alignSelf='start';
 const needed=Math.max(...venuePanels.map(panel=>panel.getBoundingClientRect().height),...venueFrames.map(frame=>frame.getBoundingClientRect().width));
 venuePanels.forEach((panel,index)=>{panel.style.alignSelf=previous[index];});
 const height=4*Math.ceil(needed/4)+'px';
 if(restaurantPage.style.getPropertyValue('--r-venue-frame-height')!==height)restaurantPage.style.setProperty('--r-venue-frame-height',height);
}
function queueFrameLayout(){cancelAnimationFrame(frameLayoutRequest);frameLayoutRequest=requestAnimationFrame(fitVenueFrames);}
fitVenueFrames();
document.fonts.ready.then(queueFrameLayout);
document.fonts.addEventListener('loadingdone',queueFrameLayout);
new ResizeObserver(queueFrameLayout).observe(restaurantPage);
function openDialog(dialog){returnFocus=document.activeElement;dialog.showModal();document.body.style.overflow='hidden';dialog.scrollTop=0;}
for(const dialog of dialogs){
 $('[data-close]',dialog)?.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();});
 dialog.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.body.style.overflow='';returnFocus?.focus();});
}
const inlineSliders={};
let modalSlider=null;
function ensureInlineSlider(id){
 if(!inlineSliders[id]){
  const v=byId(id),viewport=$(`[data-open-gallery="${id}"]`);
  inlineSliders[id]=new AraratPhotoSlider(viewport,v.photos,{index:indices[id],onChange:index=>updatePhoto(id,index,inlineSliders[id])});
  galleryObserver?.unobserve(viewport);
 }
 return inlineSliders[id];
}
function updatePhoto(id,index,source){
 const v=byId(id);indices[id]=index;
 const inline=inlineSliders[id];
 if(inline&&inline!==source)inline.setIndex(index);
 $(`[data-open-gallery="${id}"]`).href=v.photos[index].src;
 $(`[data-photo-count="${id}"]`).textContent=`${index+1} / ${v.photos.length}`;
 if(galleryVenue===id&&$('#restaurant-gallery-dialog').open){
  if(modalSlider!==source)modalSlider.setIndex(index);
  updateGalleryCaption();
 }
}
const galleryObserver='IntersectionObserver' in window?new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting)ensureInlineSlider(entry.target.dataset.openGallery);
},{rootMargin:'480px 0px'}):null;
for(const v of venues){
 const viewport=$(`[data-open-gallery="${v.id}"]`);
 if(galleryObserver)galleryObserver.observe(viewport);
 else ensureInlineSlider(v.id);
}
function showPhoto(id,step=0){
 const slider=galleryVenue===id&&$('#restaurant-gallery-dialog').open?modalSlider:ensureInlineSlider(id);
 if(step)slider.move(step);
}
function updateGalleryCaption(){const v=byId(galleryVenue),photo=v.photos[indices[v.id]];$('#r-gallery-title').textContent=v.name;$('[data-dialog-photo-count]').textContent=`${indices[v.id]+1} / ${v.photos.length}`;$('#restaurant-gallery-dialog figcaption').textContent=photo.alt;}
function renderGallery(){
 const v=byId(galleryVenue);
 if(!modalSlider)modalSlider=new AraratPhotoSlider($('[data-photo-viewport]'),v.photos,{index:indices[v.id],onChange:index=>{if(galleryVenue)updatePhoto(galleryVenue,index,modalSlider);}});
 else modalSlider.setPhotos(v.photos,indices[v.id]);
 updateGalleryCaption();
}
$('#restaurant-gallery-dialog').addEventListener('close',()=>{modalSlider?.abortDrag();modalSlider?.finish?.();});
const booking=$('#restaurant-booking-form'),bookingDialog=$('#restaurant-booking-dialog'),eventForm=$('#restaurant-event-form');
function clearMessages(form){for(const error of form.querySelectorAll('.r-field-error')){error.hidden=true;error.textContent='';}for(const field of form.querySelectorAll('[aria-invalid]'))field.removeAttribute('aria-invalid');const result=$('.r-form-result',form);result.hidden=true;result.textContent='';const recovery=$('.r-table-recovery',form);if(recovery)recovery.hidden=true;}
function syncTablePlaceholders(form=booking){for(const field of form.querySelectorAll('[data-empty]'))field.dataset.empty=String(!field.value);}
function openBooking(id){const v=byId(id);if(!v?.popup)return;activeVenue=id;booking.elements.restaurant.value=id;$('#rb-context').textContent=`Бронирование столика в ресторане «${v.name}»`;booking.setAttribute('aria-label',`Бронирование столика: ${v.name}`);booking.elements.name.required=id==='cafe-ararat';booking.elements.guests.required=id==='conservatory';const link=$('[data-restaurant-phone]',booking);link.href='tel:'+v.tel;link.textContent=v.phone;$('[data-restaurant-online]',booking).href=v.page;booking.elements.date.min=today;booking.elements.time.min=v.timeMin;booking.elements.time.max=v.timeMax;syncTablePlaceholders();clearMessages(booking);openDialog(bookingDialog);}
document.addEventListener('click',event=>{
 const step=event.target.closest('[data-photo-step]');if(step){showPhoto(step.dataset.venue,Number(step.dataset.photoStep));return;}
 const photo=event.target.closest('[data-open-gallery]');if(photo){event.preventDefault();galleryVenue=photo.dataset.openGallery;ensureInlineSlider(galleryVenue);renderGallery();openDialog($('#restaurant-gallery-dialog'));return;}
 const dg=event.target.closest('[data-dialog-photo-step]');if(dg){showPhoto(galleryVenue,Number(dg.dataset.dialogPhotoStep));return;}
 const book=event.target.closest('[data-book-restaurant]');if(book){openBooking(book.dataset.bookRestaurant);return;}
 const eventButton=event.target.closest('[data-open-event]');if(eventButton){clearMessages(eventForm);eventForm.elements.date.min=today;syncTablePlaceholders(eventForm);openDialog($('#restaurant-event-dialog'));}
});
$('#restaurant-gallery-dialog').addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();showPhoto(galleryVenue,event.key==='ArrowLeft'?-1:1);}});
function fieldError(field,form){
 const value=field.value.trim();
 if(field.type==='checkbox'&&!field.checked)return 'Подтвердите согласие на обработку персональных данных';
 if(field.required&&!value)return ({name:'Укажите имя',phone:'Укажите телефон',date:'Выберите дату',time:'Укажите время',guests:'Укажите количество гостей'})[field.name]||'Заполните поле';
 if(field.name==='phone'&&value.replace(/\D/g,'').length<7)return 'Проверьте номер телефона';
 if(field.name==='date'&&value<today)return 'Выберите сегодняшнюю или будущую дату';
 if(field.name==='time'&&value){if(form===booking){const v=byId(activeVenue);if(value<v.timeMin||value>v.timeMax)return `Ресторан работает ${v.hours}. Выберите время в этом интервале`;}const now=new Date();const currentTime=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit',hour12:false}).format(now);if(form.elements.date.value===today&&value<currentTime)return 'Это время уже прошло. Выберите более позднее время или другую дату';}
 if(field.name==='guests'&&value&&(!Number.isInteger(Number(value))||Number(value)<1))return 'Укажите целое число гостей, не меньше одного';
 if(!field.validity.valid)return 'Проверьте значение поля';return '';
}
for(const form of [booking,eventForm]){
 form.addEventListener('submit',event=>{event.preventDefault();clearMessages(form);let first=null;for(const field of form.querySelectorAll('input:not([type=hidden]),select,textarea')){const message=fieldError(field,form);if(!message)continue;const target=document.getElementById(field.id+'-error');if(target){target.textContent=message;target.hidden=false;}field.setAttribute('aria-invalid','true');first??=field;}
 if(first){first.focus();return;}
 const v=form===booking?byId(activeVenue):null;const result=$('.r-form-result',form);result.hidden=false;result.textContent=`${form===booking?'Заявка не отправлена. Для бронирования':'Запрос не отправлен. Для обсуждения мероприятия'} позвоните ${v?v.phone:'+7 (495) 783-12-34'}.`;const recovery=$('.r-table-recovery',form);if(recovery)recovery.hidden=false;result.scrollIntoView({block:'nearest'});
 });
 form.addEventListener('input',event=>{const field=event.target;if(field.matches('input,select,textarea')){field.removeAttribute('aria-invalid');const error=document.getElementById(field.id+'-error');if(error){error.hidden=true;error.textContent='';}}$('.r-form-result',form).hidden=true;const recovery=$('.r-table-recovery',form);if(recovery)recovery.hidden=true;syncTablePlaceholders(form);});
}
// Reuse the hotel's approved room search component. The fallback never pretends to check availability.
const search=$('#city-search'),roomDialog=$('#city-booking-dialog'),roomForm=$('form',roomDialog);
search.elements.arrival.value=today;search.elements.arrival.min=today;search.elements.departure.value=tomorrow(today);search.elements.departure.min=tomorrow(today);
function syncDates(form){const start=form.elements.arrival,end=form.elements.departure;end.setCustomValidity('');if(start.value){end.min=tomorrow(start.value);if(end.value<=start.value)end.value=tomorrow(start.value);}}
for(const form of [search,roomForm]){form.elements.arrival.addEventListener('change',()=>syncDates(form));form.addEventListener('input',()=>form.elements.departure.setCustomValidity(''));}
search.addEventListener('submit',event=>{event.preventDefault();if(!search.reportValidity())return;for(const k of ['arrival','departure','adults'])roomForm.elements[k].value=search.elements[k].value;roomForm.elements.arrival.min=today;roomForm.elements.departure.min=tomorrow(roomForm.elements.arrival.value);$('[role=status]',roomForm).textContent='';openDialog(roomDialog);});
roomForm.addEventListener('submit',event=>{event.preventDefault();if(roomForm.elements.departure.value<=roomForm.elements.arrival.value)roomForm.elements.departure.setCustomValidity('Выезд должен быть позже заезда');if(!roomForm.reportValidity())return;$('[role=status]',roomForm).textContent='Бронирование не создано. Проверьте наличие номеров и стоимость на сайте отеля.';});
// Support original popup hashes from saved links without duplicate, inaccessible hidden forms.
function originalPopupHash(){if(!location.hash.includes('elementor-action'))return;try{const decoded=decodeURIComponent(location.hash);const match=decoded.match(/settings=([^&]+)/);const id=JSON.parse(atob(decodeURIComponent(match[1]))).id;const v=venues.find(v=>v.popup===id);if(v)openBooking(v.id);}catch{}}
window.addEventListener('hashchange',originalPopupHash);originalPopupHash();
})();
