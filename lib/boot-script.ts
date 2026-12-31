/** Chạy trong <head> trước khi vẽ trang để theme không bị nháy. */
export const BOOT_SCRIPT = `try{if((localStorage.getItem("redflag:theme")||localStorage.getItem("redlog:theme"))==="light")document.documentElement.classList.add("light")}catch(e){}`;
