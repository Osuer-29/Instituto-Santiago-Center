import { db } from "./firebase.js";
import {
  collection,
  addDoc,
  getDocs,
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

const estudianteSelect = document.getElementById("estudianteSelect");
const mesPago = document.getElementById("mesPago");
const montoPago = document.getElementById("montoPago");
const btnPagar = document.getElementById("btnPagar");
const lista = document.getElementById("listaPagos");

// 🔽 Cargar estudiantes
async function cargarEstudiantes() {
  const snap = await getDocs(collection(db, "estudiantes"));
  estudianteSelect.innerHTML = `<option value="">Seleccionar estudiante</option>`;

  snap.forEach(d => {
    estudianteSelect.innerHTML += `
      <option value="${d.id}">${d.data().nombre}</option>
    `;
  });
}
cargarEstudiantes();

// 💾 Registrar pago
btnPagar.onclick = async () => {
  if (!estudianteSelect.value || !mesPago.value || !montoPago.value) {
    alert("Completa todos los campos");
    return;
  }

  const estudianteId = estudianteSelect.value;
  const mes = mesPago.value;
  const monto = Number(montoPago.value);

  // ❌ Evitar pago duplicado
  const pagosSnap = await getDocs(collection(db, "pagos"));
  const yaPago = pagosSnap.docs.some(p =>
    p.data().estudianteId === estudianteId &&
    p.data().mes === mes
  );

  if (yaPago) {
    alert("Este estudiante ya pagó ese mes");
    return;
  }

  // 1️⃣ Guardar pago
  await addDoc(collection(db, "pagos"), {
    estudianteId,
    mes,
    monto,
    fecha: new Date()
  });

  // 2️⃣ Crear ingreso automático
  await addDoc(collection(db, "movimientos"), {
    tipo: "ingreso",
    concepto: `Pago mensual ${mes}`,
    monto,
    estudianteId,
    origen: "pago",
    fecha: new Date()
  });

  montoPago.value = "";
  mesPago.value = "";
};

// 📄 Listar pagos
const q = query(collection(db, "pagos"), orderBy("fecha", "desc"));

onSnapshot(q, snap => {
  lista.innerHTML = "";

  snap.forEach(d => {
    const p = d.data();

    lista.innerHTML += `
      <div class="pago">
        <strong>💰 $${p.monto}</strong><br>
        <small>Mes: ${p.mes}</small><br>
        <span class="badge">Pago registrado</span>
      </div>
    `;
  });
});