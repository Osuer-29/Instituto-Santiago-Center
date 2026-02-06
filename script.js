// ===============================
// 🔐 AUTENTICACIÓN
// ===============================
import { auth } from "./firebase.js";
import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// ===============================
// 📦 CONTENEDOR PRINCIPAL
// ===============================
const contenedor = document.getElementById("contenido");

// ===============================
// 🔒 PROTECCIÓN DEL SISTEMA
// ===============================
onAuthStateChanged(auth, user => {
  if (!user) {
    // ❌ No logueado → login
    window.location.href = "login.html";
    return;
  }

  // ✅ Logueado → cargar sistema
  console.log("Usuario autenticado:", user.email);

  // Carga inicial
  cargarModulo("estudiantes");
});

// ===============================
// 📂 CARGADOR DE MÓDULOS
// ===============================
window.cargarModulo = async (modulo) => {
  try {
    // 🧱 HTML
    const html = await fetch(`${modulo}.html`);
    contenedor.innerHTML = await html.text();

    // 🎨 CSS (reemplaza anterior)
    let css = document.getElementById("css-modulo");
    if (css) css.remove();

    css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = `${modulo}.css`;
    css.id = "css-modulo";
    document.head.appendChild(css);

    // ⚙️ JS (reemplaza anterior)
    let script = document.getElementById("js-modulo");
    if (script) script.remove();

    script = document.createElement("script");
    script.type = "module";
    script.src = `${modulo}.js`;
    script.id = "js-modulo";
    document.body.appendChild(script);

  } catch (error) {
    contenedor.innerHTML = `
      <div style="padding:20px">
        <h3>Error cargando módulo</h3>
        <p>${modulo}</p>
      </div>
    `;
    console.error(error);
  }
};

// ===============================
// 🚪 CERRAR SESIÓN
// ===============================
const btnLogout = document.getElementById("btnLogout");

if (btnLogout) {
  btnLogout.onclick = async () => {
    await signOut(auth);
    window.location.href = "login.html";
  };
}