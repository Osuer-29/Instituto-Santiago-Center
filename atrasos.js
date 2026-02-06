import { db } from "./firebase.js";
import {
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import { auth } from "./firebase.js";
import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

onAuthStateChanged(auth, user => {
  if (!user) {
    window.location.href = "login.html";
  }
});

const lista = document.getElementById("listaAtrasos");
const totalOk = document.getElementById("totalOk");
const totalAtraso = document.getElementById("totalAtraso");

async function calcularAtrasos() {
  lista.innerHTML = "";

  const hoy = new Date();
  const mesActual = hoy.toISOString().slice(0, 7);

  const estudiantesSnap = await getDocs(collection(db, "estudiantes"));
  const pagosSnap = await getDocs(collection(db, "pagos"));
  const pagos = pagosSnap.docs.map(d => d.data());

  let ok = 0;
  let atraso = 0;

  estudiantesSnap.forEach(d => {
    const e = d.data();

    const pagoMes = pagos.find(p =>
      p.estudianteId === d.id &&
      p.mes === mesActual
    );

    const limite = new Date(
      hoy.getFullYear(),
      hoy.getMonth(),
      e.diaPago || 1
    );

    let htmlEstado = "";
    let clase = "ok";

    if (!pagoMes && hoy > limite) {
      const dias = Math.floor((hoy - limite) / 86400000);
      clase = "atraso";
      htmlEstado = `<span class="badge-atraso">🔴 ${dias} días de atraso</span>`;
      atraso++;
    } else {
      htmlEstado = `<span class="badge-ok">🟢 Al día</span>`;
      ok++;
    }

    lista.innerHTML += `
      <div class="atraso-card ${clase}">
        <strong>${e.nombre}</strong><br>
        <small>💰 $${e.montoMensual} · Día ${e.diaPago}</small><br>
        ${htmlEstado}
      </div>
    `;
  });

  totalOk.textContent = ok;
  totalAtraso.textContent = atraso;
}

calcularAtrasos();