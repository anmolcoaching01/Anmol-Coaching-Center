document.querySelectorAll('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());const menu=document.querySelector('.menu-btn');const links=document.querySelector('.nav-links');if(menu&&links){menu.addEventListener('click',()=>{links.classList.toggle('open');menu.setAttribute('aria-expanded',links.classList.contains('open')?'true':'false')});links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>links.classList.remove('open')))};

const introSlider=document.getElementById('introSlider');
if(introSlider){
 const dots=[...document.querySelectorAll('.intro-dots button')];
 const updateIntro=()=>{const index=Math.round(introSlider.scrollLeft/Math.max(1,introSlider.clientWidth));dots.forEach((d,i)=>d.classList.toggle('active',i===index));};
 document.getElementById('introPrev')?.addEventListener('click',()=>introSlider.scrollBy({left:-introSlider.clientWidth,behavior:'smooth'}));
 document.getElementById('introNext')?.addEventListener('click',()=>introSlider.scrollBy({left:introSlider.clientWidth,behavior:'smooth'}));
 dots.forEach((d,i)=>d.addEventListener('click',()=>introSlider.scrollTo({left:i*introSlider.clientWidth,behavior:'smooth'})));
 introSlider.addEventListener('scroll',()=>{window.requestAnimationFrame(updateIntro)},{passive:true});
 window.addEventListener('resize',updateIntro);
 updateIntro();
}
