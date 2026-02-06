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

const mesInput = document.getElementById("mesReporte");
const btnGenerar = document.getElementById("btnGenerar");

const rIngresos = document.getElementById("rIngresos");
const rGastos = document.getElementById("rGastos");
const rBalance = document.getElementById("rBalance");
const lista = document.getElementById("listaReporte");

btnGenerar.onclick = async () => {
  if (!mesInput.value) {
    alert("Selecciona un mes");
    return;
  }

  const mes = mesInput.value; // YYYY-MM

  const snap = await getDocs(collection(db, "movimientos"));

  let ingresos = 0;
  let gastos = 0;
  lista.innerHTML = "";

  snap.forEach(doc => {
    const m = doc.data();
    const fecha = m.fecha.toDate();
    const mesMov = fecha.toISOString().slice(0, 7);

    if (mesMov === mes) {
      if (m.tipo === "ingreso") ingresos += m.monto;
      if (m.tipo === "gasto") gastos += m.monto;

      lista.innerHTML += `
        <div class="mov ${m.tipo}">
          <strong>${m.concepto}</strong><br>
          <small>${m.tipo.toUpperCase()} • $${m.monto}</small>
        </div>
      `;
    }
  });

  rIngresos.textContent = `$${ingresos}`;
  rGastos.textContent = `$${gastos}`;
  rBalance.textContent = `$${ingresos - gastos}`;
};