// === SELECCIÓN DE ELEMENTOS DEL DOM ===
const sliderLongitud = document.getElementById('slider-longitud');
const valorLongitud = document.getElementById('valor-longitud');
const chkMayusculas = document.getElementById('chk-mayusculas');
const chkMinusculas = document.getElementById('chk-minusculas');
const chkNumeros = document.getElementById('chk-numeros');
const chkSimbolos = document.getElementById('chk-simbolos');
const btnGenerar = document.getElementById('btn-generar');
const campoContrasena = document.getElementById('campo-contrasena');
const btnCopiar = document.getElementById('btn-copiar');
const barraFortaleza = document.getElementById('barra-fortaleza');
const textoFortaleza = document.getElementById('texto-fortaleza');
const listaHistorial = document.getElementById('lista-historial');

// === CONSTANTES ===
const MAYUSCULAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const MINUSCULAS = 'abcdefghijklmnopqrstuvwxyz';
const NUMEROS = '0123456789';
const SIMBOLOS = '!@#$%^&*()_+-=[]{}|;:,.<>?';
const MAX_HISTORIAL = 8;

// === ACTUALIZAR LONGITUD EN PANTALLA ===
sliderLongitud.addEventListener('input', () => {
  valorLongitud.textContent = sliderLongitud.value;
});

// === OBTENER CONJUNTO DE CARACTERES SEGÚN OPCIONES ===
function obtenerConjuntoCaracteres() {
  let conjunto = '';
  if (chkMayusculas.checked) conjunto += MAYUSCULAS;
  if (chkMinusculas.checked) conjunto += MINUSCULAS;
  if (chkNumeros.checked) conjunto += NUMEROS;
  if (chkSimbolos.checked) conjunto += SIMBOLOS;
  return conjunto;
}

// === OBTENER AL MENOS UN CARACTER DE CADA TIPO SELECCIONADO ===
function obtenerCaracteresGarantizados() {
  let caracteres = [];
  if (chkMayusculas.checked) caracteres.push(MAYUSCULAS[Math.floor(Math.random() * MAYUSCULAS.length)]);
  if (chkMinusculas.checked) caracteres.push(MINUSCULAS[Math.floor(Math.random() * MINUSCULAS.length)]);
  if (chkNumeros.checked) caracteres.push(NUMEROS[Math.floor(Math.random() * NUMEROS.length)]);
  if (chkSimbolos.checked) caracteres.push(SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)]);
  return caracteres;
}

// === GENERAR CONTRASEÑA ALEATORIA ===
function generarContrasena() {
  const conjunto = obtenerConjuntoCaracteres();
  const longitud = parseInt(sliderLongitud.value);

  // Validar que al menos un tipo esté seleccionado
  if (conjunto.length === 0) {
    alert('Selecciona al menos un tipo de carácter.');
    return '';
  }

  // Garantizar al menos un caracter de cada tipo seleccionado
  const garantizados = obtenerCaracteresGarantizados();
  let contrasena = '';

  // Mezclar caracteres garantizados con aleatorios hasta alcanzar la longitud
  for (let i = 0; i < longitud; i++) {
    if (i < garantizados.length) {
      contrasena += garantizados[i];
    } else {
      const indiceAleatorio = Math.floor(Math.random() * conjunto.length);
      contrasena += conjunto[indiceAleatorio];
    }
  }

  // Mezclar la contraseña para que los caracteres garantizados no estén al inicio
  contrasena = contrasena.split('').sort(() => Math.random() - 0.5).join('');

  return contrasena;
}

// === CALCULAR FORTALEZA DE LA CONTRASEÑA ===
function calcularFortaleza(contrasena) {
  let puntuacion = 0;
  const longitud = contrasena.length;

  // Puntos por longitud
  if (longitud >= 8) puntuacion += 1;
  if (longitud >= 12) puntuacion += 1;
  if (longitud >= 16) puntuacion += 1;
  if (longitud >= 24) puntuacion += 1;

  // Puntos por variedad de tipos
  let tiposUsados = 0;
  if (/[A-Z]/.test(contrasena)) tiposUsados++;
  if (/[a-z]/.test(contrasena)) tiposUsados++;
  if (/[0-9]/.test(contrasena)) tiposUsados++;
  if (/[^A-Za-z0-9]/.test(contrasena)) tiposUsados++;
  puntuacion += tiposUsados;

  if (puntuacion <= 3) return { nivel: 'debil', texto: 'Débil' };
  if (puntuacion <= 5) return { nivel: 'media', texto: 'Media' };
  if (puntuacion <= 7) return { nivel: 'fuerte', texto: 'Fuerte' };
  return { nivel: 'muy-fuerte', texto: 'Muy fuerte' };
}

// === ACTUALIZAR INDICADOR DE FORTALEZA ===
function actualizarFortaleza(contrasena) {
  barraFortaleza.className = 'barra-fortaleza';
  textoFortaleza.className = '';

  if (!contrasena) {
    textoFortaleza.textContent = 'Selecciona opciones y genera';
    return;
  }

  const { nivel, texto } = calcularFortaleza(contrasena);
  barraFortaleza.classList.add(nivel);
  textoFortaleza.textContent = texto;
  textoFortaleza.classList.add(nivel);
}

// === CARGAR HISTORIAL DESDE localStorage ===
function cargarHistorial() {
  const historialGuardado = localStorage.getItem('historialContrasenas');
  return historialGuardado ? JSON.parse(historialGuardado) : [];
}

// === GUARDAR HISTORIAL EN localStorage ===
function guardarHistorial(historial) {
  localStorage.setItem('historialContrasenas', JSON.stringify(historial));
}

// === RENDERIZAR HISTORIAL EN EL DOM ===
function renderizarHistorial() {
  const historial = cargarHistorial();

  if (historial.length === 0) {
    listaHistorial.innerHTML = '<li class="historial-vacio">Aún no has generado ninguna contraseña</li>';
    return;
  }

  let html = '';
  historial.forEach(item => {
    html += `
      <li>
        <span>${item.contrasena}</span>
        <span class="fecha">${item.fecha}</span>
      </li>
    `;
  });
  listaHistorial.innerHTML = html;
}

// === AGREGAR CONTRASEÑA AL HISTORIAL ===
function agregarAlHistorial(contrasena) {
  const historial = cargarHistorial();
  const ahora = new Date();
  const fechaFormateada = ahora.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });

  historial.unshift({
    contrasena: contrasena,
    fecha: fechaFormateada
  });

  // Limitar el tamaño del historial
  if (historial.length > MAX_HISTORIAL) {
    historial.pop();
  }

  guardarHistorial(historial);
  renderizarHistorial();
}

// === GENERAR CONTRASEÑA Y ACTUALIZAR INTERFAZ ===
function manejarGeneracion() {
  const contrasena = generarContrasena();
  if (!contrasena) return;

  campoContrasena.value = contrasena;
  actualizarFortaleza(contrasena);
  agregarAlHistorial(contrasena);
}

// === COPIAR AL PORTAPAPELES ===
async function copiarAlPortapapeles() {
  const contrasena = campoContrasena.value;
  if (!contrasena) {
    alert('Primero genera una contraseña.');
    return;
  }

  try {
    await navigator.clipboard.writeText(contrasena);
    btnCopiar.textContent = '✓';
    btnCopiar.classList.add('copiado');
    setTimeout(() => {
      btnCopiar.textContent = '📋';
      btnCopiar.classList.remove('copiado');
    }, 1500);
  } catch {
    alert('No se pudo copiar. Cópiala manualmente.');
  }
}

// === EVENTOS ===

// Generar contraseña al hacer clic en el botón
btnGenerar.addEventListener('click', manejarGeneracion);

// Generar contraseña al presionar Enter
campoContrasena.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    manejarGeneracion();
  }
});

// Copiar al portapapeles
btnCopiar.addEventListener('click', copiarAlPortapapeles);

// Actualizar fortaleza en tiempo real al cambiar opciones
sliderLongitud.addEventListener('input', () => {
  if (campoContrasena.value) {
    actualizarFortaleza(campoContrasena.value);
  }
});
chkMayusculas.addEventListener('change', () => {
  if (campoContrasena.value) actualizarFortaleza(campoContrasena.value);
});
chkMinusculas.addEventListener('change', () => {
  if (campoContrasena.value) actualizarFortaleza(campoContrasena.value);
});
chkNumeros.addEventListener('change', () => {
  if (campoContrasena.value) actualizarFortaleza(campoContrasena.value);
});
chkSimbolos.addEventListener('change', () => {
  if (campoContrasena.value) actualizarFortaleza(campoContrasena.value);
});

// === INICIALIZAR ===
renderizarHistorial();
