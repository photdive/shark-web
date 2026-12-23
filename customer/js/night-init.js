/* Applies the saved night-mode choice before first paint (avoids a flash). */
try{var _n=localStorage.getItem("sharkNight"),_c=document.documentElement.classList;if(_n==="1"||(_n===null&&window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches))_c.add("night")}catch(e){}
