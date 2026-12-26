/**
 * Runs inline in <head> before first paint:
 * - html.js: JavaScript runs (panels then open as modal dialogs, not through :target);
 * - html.reel: the page was opened with ?reel=1 (exactly "1"), a hint that only
 *   hides the top bar, dock, dot rail and announcement bar for clean recordings;
 * - html.show-splash on the first visit of a session unless the visitor prefers
 *   reduced motion. The splash itself is pure CSS and removes itself after about 1.5s even without JS.
 */
export const splashScript = `(function(){var d=document.documentElement;d.classList.add("js");try{var r=new URLSearchParams(location.search).getAll("reel");if(r.length===1&&r[0]==="1")d.classList.add("reel")}catch(e){}try{if(!sessionStorage.getItem("splash-seen")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("show-splash");sessionStorage.setItem("splash-seen","1")}}catch(e){}})();`;
