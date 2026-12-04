import 'bootstrap/dist/css/bootstrap.min.css';
import './style.css';

const url = "http://localhost:3000/kerekparok";
let kerekparok = [];

const init = async () => {
  document.getElementById("kerekparFelvetele").addEventListener("click", kerekparFelvetel);
  await loadData();
  tablazatGeneralas();
  statisztika();
}

const loadData = async () => {
  const valasz = await fetch(url);
  kerekparok = await valasz.json();
}

const frissites = async () => {
  await loadData();
  tablazatGeneralas();
  statisztika();
}

let kerekparFelvetel = async (esemeny) => {
  esemeny.preventDefault();
  let tipus = document.getElementById("input_tipus").value.trim();
  let ar = document.getElementById("input_ar").value.trim();
  let kerekmeret = document.getElementById("input_kerekmeret").value.trim().replace(",", ".");
  let elado = document.getElementById("input_elado").checked;
  let elektromos = document.getElementById("input_elektromos").checked;
  let hibak = [];
  if (tipus == "") {
    hibak.push("A típus megadása kötelező!");
  }
  if (ar == "") {
    hibak.push("Az ár megadása kötelező!");
  } else if (isNaN(ar) || Number(ar) <= 0) {
    hibak.push("Az ár csak pozitív szám lehet!");
  }
  if (kerekmeret == "") {
    hibak.push("A kerékméret megadása kötelező!");
  } else if (isNaN(kerekmeret) || Number(kerekmeret) <= 0) {
    hibak.push("A kerékméret csak pozitív szám lehet!");
  }
  document.getElementById("hibak").innerHTML = hibak.join("<br>");
  if (hibak.length > 0) {
    return;
  }

  let ujKerekpar = {
    tipus: tipus,
    ar: Number(ar),
    elado: elado,
    kerekmeret: Number(kerekmeret),
    elektromos: elektromos
  }
  await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(ujKerekpar)
  });
  document.querySelector("form").reset();
  await frissites();
}

let igenNem = (ertek) => {
  return ertek ? "igen" : "nem";
}

let tablazatGeneralas = () => {
  let tablazat = document.getElementById("kerekparAdatok");
  tablazat.replaceChildren();
  kerekparok.forEach(kerekpar => {
    const sor = document.createElement("tr");

    const cellaTipus = document.createElement("td");
    cellaTipus.textContent = kerekpar.tipus;
    const cellaAr = document.createElement("td");
    cellaAr.textContent = kerekpar.ar;
    if (kerekpar.ar < 150000) {
      cellaAr.classList.add("table-success");
    } else if (kerekpar.ar > 500000) {
      cellaAr.classList.add("table-danger");
    }

    const cellaElado = document.createElement("td");
    cellaElado.textContent = igenNem(kerekpar.elado);
    const cellaMeret = document.createElement("td");
    cellaMeret.textContent = kerekpar.kerekmeret;
    if (kerekpar.kerekmeret >= 28) {
      cellaMeret.classList.add("fw-bold");
    } else if (kerekpar.kerekmeret <= 24) {
      cellaMeret.classList.add("text-primary");
    }

    const cellaElektromos = document.createElement("td");
    cellaElektromos.textContent = igenNem(kerekpar.elektromos);

    const cellaMuveletek = document.createElement("td");
    const torlesGomb = document.createElement("button");
    torlesGomb.textContent = "Törlés";
    torlesGomb.classList.add("btn", "btn-danger");
    torlesGomb.addEventListener("click", async () => {
      if (confirm("Biztosan törlöd ezt: " + kerekpar.tipus + "?")) {
        await fetch(url + "/" + kerekpar.id, {
          method: "DELETE"
        });
        await frissites();
      }
    });
    cellaMuveletek.appendChild(torlesGomb);

    sor.appendChild(cellaTipus);
    sor.appendChild(cellaAr);
    sor.appendChild(cellaElado);
    sor.appendChild(cellaMeret);
    sor.appendChild(cellaElektromos);
    sor.appendChild(cellaMuveletek);
    tablazat.appendChild(sor);
  });
}

let statisztika = () => {
  let darab = kerekparok.length;
  let osszeg = 0;
  let elektromosDarab = 0;
  kerekparok.forEach(kerekpar => {
    osszeg += kerekpar.ar;
    if (kerekpar.elektromos) {
      elektromosDarab++;
    }
  });
  let atlag = 0;
  if (darab > 0) {
    atlag = Math.round(osszeg / darab);
  }
  document.getElementById("statDarab").textContent = darab;
  document.getElementById("statOsszeg").textContent = osszeg + " Ft";
  document.getElementById("statAtlag").textContent = atlag + " Ft";
  document.getElementById("statElektromos").textContent = elektromosDarab;
}

document.addEventListener("DOMContentLoaded", init);
