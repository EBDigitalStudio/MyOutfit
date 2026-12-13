import { routes } from './config.js';
import { setActiveNavigation } from './components/navigation.js';
export function startRouter(onRoute) {
 function navigate() {
  document.querySelector('dialog')?.close();
  const [path,query='']=location.hash.slice(1).split('?');
  const route=routes.some(([key])=>key===path)?path:'inicio';
  if(path!==route) { history.replaceState(null,'',`#${route}`); }
  setActiveNavigation(route);
  document.title=`MyOutfit · ${routes.find(([key])=>key===route)[1]}`;
  onRoute(route,new URLSearchParams(query));
  window.scrollTo({top:0,behavior:'instant'});
  document.querySelector('#contenido').focus({preventScroll:true});
 }
 window.addEventListener('hashchange',navigate);navigate();
}
