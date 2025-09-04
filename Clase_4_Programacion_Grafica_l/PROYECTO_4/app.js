
const inputLimite = document.getElementById("limite");
const inputParrafo = document.getElementById("parrafo");
const inputPalabra = document.getElementById("palabra");
const botonGenerar = document.getElementById("generar");
const salida = document.getElementById("salida");

// Crear Worker desde función
function crearWorker(fn) {
  const blob = new Blob(["onmessage = " + fn.toString()], { type: "application/javascript" });
  const url = URL.createObjectURL(blob);
  return new Worker(url);
}

// Worker: Generar N primos con criba hasta 10^6
function workerCriba(e) {
  const cantidad = e.data; // cantidad de primos que queremos
  const limite = 1000000;  // criba hasta 10^6
  const esPrimo = new Array(limite + 1).fill(true);
  esPrimo[0] = esPrimo[1] = false;
  const primos = [];

  for (let i = 2; i <= limite && primos.length < cantidad; i++) {
    if (esPrimo[i]) {
      primos.push(i);
      for (let j = i * i; j <= limite; j += i) {
        esPrimo[j] = false;
      }
    }
  }

  postMessage(primos);
}

//  Worker: búsqueda binaria en el párrafo
function workerBusqueda(e) {
  const { parrafo, palabra } = e.data;

  const palabras = parrafo
    .replace(/[.,]/g, '') // quitar puntuación
    .toLowerCase()
    .split(/\s+/)
    .sort();

  let izq = 0;
  let der = palabras.length - 1;
  let encontrada = false;

  while (izq <= der) {
    const mid = Math.floor((izq + der) / 2);
    if (palabras[mid] === palabra.toLowerCase()) {
      encontrada = true;
      break;
    } else if (palabras[mid] < palabra.toLowerCase()) {
      izq = mid + 1;
    } else {
      der = mid - 1;
    }
  }

  postMessage(encontrada
    ? `✅ La palabra "${palabra}" SÍ fue encontrada en el párrafo.`
    : `❌ La palabra "${palabra}" NO se encontró en el párrafo.`);
}

// Lógica principal
botonGenerar.addEventListener("click", () => {
  salida.textContent = "⏳ Calculando...\n";

  const cantidadPrimos = parseInt(inputLimite.value); // cantidad pedida
  const parrafo = inputParrafo.value;
  const palabra = inputPalabra.value;

  const wCriba = crearWorker(workerCriba);
  const wBusqueda = crearWorker(workerBusqueda);

  // Resultado primos
  wCriba.onmessage = (e) => {
    const primos = e.data;
    salida.textContent += `🔢 Se generaron exactamente ${cantidadPrimos} números primos:\n\n`;

    if (cantidadPrimos > 25) {
      salida.textContent += `Primeros numeros primos: ${primos.slice(0, 1000000).join(", ")} ...\n`;
      salida.textContent += `Último primo generado: ${primos[primos.length - 1]}\n\n`;
    } else {
      salida.textContent += primos.join(", ") + "\n\n";
    }
  };

  // Resultado búsqueda
  wBusqueda.onmessage = (e) => {
    salida.textContent += e.data + "\n";
  };

  // Ejecutar ambos workers
  wCriba.postMessage(cantidadPrimos);
  wBusqueda.postMessage({ parrafo, palabra });
});
