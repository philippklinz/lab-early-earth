/* The language menu behaves like the Learning Labs portal; links work without JS. */
(() => {
  'use strict';
  const menu=document.querySelector('.ee-language-menu');
  if (!menu) return;
  const links=[...menu.querySelectorAll('a[hreflang]')];
  function preserveSection() {
    links.forEach(link=>{
      const destination=new URL(link.getAttribute('href'),location.href);
      destination.hash=location.hash;
      link.setAttribute('href',destination.pathname.split('/').pop()+destination.search+destination.hash);
    });
  }
  preserveSection();
  window.addEventListener('hashchange',preserveSection);
  menu.addEventListener('toggle',()=>{ if (menu.open) preserveSection(); });
  menu.addEventListener('keydown',event=>{
    if (event.key==='Escape' && menu.open) {
      menu.open=false;
      menu.querySelector('summary').focus();
    }
  });
  document.addEventListener('click',event=>{
    if (menu.open && !menu.contains(event.target)) menu.open=false;
  });
})();
