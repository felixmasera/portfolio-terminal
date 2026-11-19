/* 404.html: muestra la ruta que se pidió y usa el idioma y el color que eligió el visitante en la terminal. */
(() => {
  const leer = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const TEMAS = { cian: "#3ff3ff", ambar: "#ffb000", blanco: "#e8e8e8", naranja: "#ff7a2f", azul: "#4fa3ff", violeta: "#bd93f9", magenta: "#ff4fd8" };
  const tema = TEMAS[leer("terminal-tema")];
  if (tema) document.documentElement.style.setProperty("--acc", tema);

  let ruta = location.pathname;
  try { ruta = decodeURIComponent(ruta); } catch (e) {}
  if (ruta.length > 60) ruta = ruta.slice(0, 57) + "…";
  document.getElementById("ruta").textContent = ruta;
  document.getElementById("ruta2").textContent = ruta;

  if (leer("terminal-idioma") === "en") {
    document.documentElement.lang = "en";
    document.querySelectorAll(".ps1").forEach(p => { p.textContent = "visitor@portfolio:~$"; });
    document.querySelector(".titulo").textContent = "visitor@portfolio: ~ — zsh";
    document.getElementById("error").firstChild.textContent = "cd: no such file or directory: ";
    document.getElementById("explica").textContent = "(error 404: this page doesn't exist or has moved)";
    document.getElementById("volver").textContent = "cd ~  → back to the portfolio";
  }
})();
