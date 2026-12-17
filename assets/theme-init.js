(function(){
"use strict";
const choice=new URLSearchParams(location.search).get("design");
document.documentElement.dataset.theme=choice==="original"?"original":"warm";
})();
