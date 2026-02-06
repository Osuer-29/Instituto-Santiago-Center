import { db } from "./firebase.js";
import {
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
  getDoc,
  query,
  where
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import { auth } from "./firebase.js";
import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

let usuario = null;

onAuthStateChanged(auth, user => {
  if (!user) {
    window.location.href = "login.html";
  } else {
    usuario = user;
    iniciar();
  }
});

const lista = document.getElementById("listaEstudiantes");
const form = document.getElementById("formEstudiante");
const btnNuevo = document.getElementById("btnNuevo");
const btnGuardar = document.getElementById("btnGuardar");

const nombre = document.getElementById("nombre");
const telefono = document.getElementById("telefono");
const curso = document.getElementById("curso");
const monto = document.getElementById("monto");
const diaPago = document.getElementById("diaPago");

let editId = null;
let pagos = [];

function iniciar() {
  escucharPagos();
  escucharEstudiantes();
}

// Mostrar formulario
btnNuevo.onclick = () => {
  form.classList.toggle("oculto");
};

// Guardar estudiante
btnGuardar.onclick = async () => {
  if (!nombre.value || !monto.value || !diaPago.value) {
    alert("Completa los campos obligatorios");
    return;
  }

  const data = {
    uid: usuario.uid,
    nombre: nombre.value,
    telefono: telefono.value,
    curso: curso.value,
    montoMensual: Number(monto.value),
    diaPago: Number(diaPago.value),
    createdAt: new Date()
  };

  if (editId) {
    await updateDoc(doc(db, "estudiantes", editId), data);
    editId = null;
  } else {
    await addDoc(collection(db, "estudiantes"), data);
  }

  limpiar();
  form.classList.add("oculto");
};

// Escuchar pagos
function escucharPagos() {
  const q = query(
    collection(db, "pagos"),
    where("uid", "==", usuario.uid)
  );

  onSnapshot(q, snap => {
    pagos = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  });
}

// Escuchar estudiantes
function escucharEstudiantes() {
  const q = query(
    collection(db, "estudiantes"),
    where("uid", "==", usuario.uid)
  );

  onSnapshot(q, snap => {
    lista.innerHTML = "";

    const hoy = new Date();
    const mesActual = hoy.toISOString().slice(0, 7);

    snap.forEach(d => {
      const e = d.data();

      const pagoMes = pagos.find(p =>
        p.estudianteId === d.id && p.mes === mesActual
      );

      const limite = new Date(
        hoy.getFullYear(),
        hoy.getMonth(),
        e.diaPago || 1
      );

      let estadoHTML = `<span class="estado ok">🟢 Al día</span>`;

      if (!pagoMes && hoy > limite) {
        const dias = Math.floor((hoy - limite) / 86400000);
        estadoHTML = `<span class="estado atraso">🔴 ${dias} días atraso</span>`;
      }

      lista.innerHTML += `
        <div class="estudiante">
          <strong>${e.nombre}</strong><br>
          <small>${e.curso || ""}</small><br>
          <small>💰 $${e.montoMensual} · Día ${e.diaPago}</small><br>
          ${estadoHTML}

          <div class="actions">
            <button class="edit" onclick="editar('${d.id}')">Editar</button>
            <button class="delete" onclick="eliminar('${d.id}')">Eliminar</button>
          </div>
        </div>
      `;
    });
  });
}

window.editar = async id => {
  const snap = await getDoc(doc(db, "estudiantes", id));
  const e = snap.data();

  nombre.value = e.nombre;
  telefono.value = e.telefono;
  curso.value = e.curso;
  monto.value = e.montoMensual;
  diaPago.value = e.diaPago;

  editId = id;
  form.classList.remove("oculto");
};

window.eliminar = async id => {
  if (confirm("¿Eliminar estudiante?")) {
    await deleteDoc(doc(db, "estudiantes", id));
  }
};

function limpiar() {
  nombre.value = "";
  telefono.value = "";
  curso.value = "";
  monto.value = "";
  diaPago.value = "";
}