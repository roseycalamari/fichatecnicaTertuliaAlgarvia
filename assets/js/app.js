const ingredientesBody = document.getElementById("ingredientes-body");
const addRowBtn = document.getElementById("add-row");
const resetFormBtn = document.getElementById("reset-form");
const downloadPdfBtn = document.getElementById("download-pdf");
const passosBody = document.getElementById("passos-body");
const addPassoBtn = document.getElementById("add-passo");
const form = document.getElementById("ficha-form");

function criarLinha(ingrediente = "", quantidade = "") {
  const tr = document.createElement("tr");

  const ingredienteTd = document.createElement("td");
  const ingredienteInput = document.createElement("input");
  ingredienteInput.type = "text";
  ingredienteInput.name = "ingrediente";
  ingredienteInput.placeholder = "Ex.: Tomate";
  ingredienteInput.value = ingrediente;
  ingredienteTd.appendChild(ingredienteInput);

  const quantidadeTd = document.createElement("td");
  const quantidadeInput = document.createElement("input");
  quantidadeInput.type = "text";
  quantidadeInput.name = "quantidade";
  quantidadeInput.placeholder = "Ex.: 250 g / 1,5 L";
  quantidadeInput.value = quantidade;
  quantidadeTd.appendChild(quantidadeInput);

  const actionTd = document.createElement("td");
  actionTd.className = "actions-col";
  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "delete-row";
  deleteBtn.textContent = "Remover";
  deleteBtn.addEventListener("click", () => {
    tr.remove();
    if (ingredientesBody.children.length === 0) {
      criarLinha();
    }
  });
  actionTd.appendChild(deleteBtn);

  tr.appendChild(ingredienteTd);
  tr.appendChild(quantidadeTd);
  tr.appendChild(actionTd);

  ingredientesBody.appendChild(tr);
}

function recolherIngredientes() {
  const linhas = [...ingredientesBody.querySelectorAll("tr")];
  return linhas
    .map((linha) => {
      const ingrediente = linha.querySelector('input[name="ingrediente"]').value.trim();
      const quantidade = linha.querySelector('input[name="quantidade"]').value.trim();
      return [ingrediente, quantidade];
    })
    .filter(([ingrediente, quantidade]) => ingrediente || quantidade);
}

function atualizarNumeracaoPassos() {
  const linhas = [...passosBody.querySelectorAll(".passo-row")];
  linhas.forEach((linha, idx) => {
    const label = linha.querySelector(".passo-num");
    if (label) label.textContent = `Passo ${idx + 1}`;
  });
}

function criarPasso(texto = "") {
  const idxAtual = passosBody.querySelectorAll(".passo-row").length;

  const wrapper = document.createElement("div");
  wrapper.className = "passo-row";

  const numCol = document.createElement("div");
  numCol.className = "passo-num-col";
  const passoNum = document.createElement("div");
  passoNum.className = "passo-num";
  passoNum.textContent = `Passo ${idxAtual + 1}`;
  numCol.appendChild(passoNum);

  const contentCol = document.createElement("div");
  contentCol.className = "passo-content-col";

  const textarea = document.createElement("textarea");
  textarea.name = "passo";
  textarea.rows = 3;
  textarea.placeholder = "Escreva o passo...";
  textarea.value = texto;

  const actionCol = document.createElement("div");
  actionCol.className = "passo-action-col";
  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "delete-row";
  deleteBtn.textContent = "Remover";
  deleteBtn.addEventListener("click", () => {
    wrapper.remove();
    if (passosBody.children.length === 0) {
      criarPasso();
    }
    atualizarNumeracaoPassos();
  });
  actionCol.appendChild(deleteBtn);

  contentCol.appendChild(textarea);
  wrapper.appendChild(numCol);
  wrapper.appendChild(contentCol);
  wrapper.appendChild(actionCol);

  passosBody.appendChild(wrapper);
}

function recolherPassos() {
  const wrappers = [...passosBody.querySelectorAll(".passo-row")];
  return wrappers
    .map((wrapper, idx) => {
      const texto = wrapper.querySelector('textarea[name="passo"]').value.trim();
      return { numero: idx + 1, texto };
    })
    .filter((p) => p.texto);
}

function desenharTextoMultilinha(doc, texto, startX, startY, maxWidthMm, options = {}) {
  const tamanhoFonte = options.fontSize ?? 11;
  const alturaLinha = options.lineHeightMm ?? 5;
  doc.setFontSize(tamanhoFonte);
  const linhas = doc.splitTextToSize(texto, maxWidthMm);
  let y = startY;
  for (const linha of linhas) {
    doc.text(linha, startX, y);
    y += alturaLinha;
  }
  return y;
}

function descarregarPdf() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4" });

  const data = document.getElementById("data").value;
  const nomeReceita = document.getElementById("nomeReceita").value.trim();
  const ingredientes = recolherIngredientes();
  const passos = recolherPassos();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Tertúlia Algarvia", 14, 16);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text("Ficha Técnica", 14, 24);

  doc.setFontSize(11);
  doc.text(`Data: ${data || "-"}`, 14, 33);
  doc.text(`Nome da receita: ${nomeReceita || "-"}`, 14, 40);

  doc.autoTable({
    startY: 47,
    head: [["Ingrediente", "Quantidade (gramas ou litros)"]],
    body: ingredientes.length ? ingredientes : [["-", "-"]],
    styles: {
      font: "helvetica",
      fontSize: 10,
      cellPadding: 2.5
    },
    headStyles: {
      fillColor: [240, 243, 250],
      textColor: [28, 30, 33]
    }
  });

  const yAfterTable = doc.lastAutoTable.finalY + 10;
  doc.setFont("helvetica", "bold");
  doc.text("Preparação", 14, yAfterTable);
  doc.setFont("helvetica", "normal");

  let y = yAfterTable + 7;
  if (!passos.length) {
    doc.setFontSize(11);
    doc.text("-", 14, y);
  } else {
    for (const passo of passos) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text(`Passo ${passo.numero}:`, 14, y);
      doc.setFont("helvetica", "normal");

      const startYTexto = y + 4;
      const maxWidth = 182;
      y = desenharTextoMultilinha(
        doc,
        passo.texto,
        14,
        startYTexto,
        maxWidth,
        { fontSize: 10, lineHeightMm: 4.5 }
      );
      y += 2;
    }
  }

  const nomeLimpo = (nomeReceita || "ficha-tecnica")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  doc.save(`${nomeLimpo}.pdf`);
}

addRowBtn.addEventListener("click", () => criarLinha());
addPassoBtn.addEventListener("click", () => {
  criarPasso();
  atualizarNumeracaoPassos();
});
downloadPdfBtn.addEventListener("click", descarregarPdf);

form.addEventListener("reset", () => {
  setTimeout(() => {
    ingredientesBody.innerHTML = "";
    criarLinha();
    const hoje = new Date().toISOString().split("T")[0];
    document.getElementById("data").value = hoje;

    passosBody.innerHTML = "";
    criarPasso();
    atualizarNumeracaoPassos();
  }, 0);
});

const hoje = new Date().toISOString().split("T")[0];
document.getElementById("data").value = hoje;
criarLinha();
criarPasso();
atualizarNumeracaoPassos();
