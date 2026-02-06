import { db } from "./firebase.js";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy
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

const tipo = document.getElementById("tipo");
const concepto = document.getElementById("concepto");
const monto = document.getElementById("monto");
const btnGuardar = document.getElementById("btnGuardar");

const lista = document.getElementById("listaMovimientos");
const totalIngresos = document.getElementById("totalIngresos");
const totalGastos = document.getElementById("totalGastos");
const balance = document.getElementById("balance");

// Registrar movimiento
btnGuardar.onclick = async () => {
  if (!concepto.value || !monto.value) {
    alert("Completa los campos");
    return;
  }

  await addDoc(collection(db, "movimientos"), {
    tipo: tipo.value,
    concepto: concepto.value,
    monto: Number(monto.value),
    origen: tipo.value === "ingreso" ? "manual" : "gasto",
    fecha: new Date()
  });

  concepto.value = "";
  monto.value = "";
};

// Listar + calcular totales
const q = query(collection(db, "movimientos"), orderBy("fecha", "desc"));

onSnapshot(q, snap => {
  lista.innerHTML = "";

  let ingresos = 0;
  let gastos = 0;

  snap.forEach(d => {
    const m = d.data();

    if (m.tipo === "ingreso") ingresos += m.monto;
    if (m.tipo === "gasto") gastos += m.monto;

    lista.innerHTML += `
      <div class="movimiento ${m.tipo}">
        <strong>${m.concepto}</strong><br>
        <small>${m.tipo.toUpperCase()} • $${m.monto}</small><br>
        ${
          m.origen === "pago"
            ? `<span class="badge-auto">Ingreso automático</span>`
            : ""
        }
      </div>
    `;
  });

  totalIngresos.textContent = `$${ingresos}`;
  totalGastos.textContent = `$${gastos}`;
  balance.textContent = `$${ingresos - gastos}`;
});