const form = document.getElementById("cep-form");
const cepInput = document.getElementById("cep-input");
const botao = document.getElementById("btn-buscar");
const mensagemErro = document.getElementById("mensagem-erro");
const resultado = document.getElementById("resultado");

const campos = {
  logradouro: document.getElementById("logradouro"),
  bairro: document.getElementById("bairro"),
  cidade: document.getElementById("cidade"),
  uf: document.getElementById("uf"),
};

function apenasDigitos(valor) {
  return valor.replace(/\D/g, "").slice(0, 8);
}

function formatarCep(digitos) {
  if (digitos.length <= 5) return digitos;
  return `${digitos.slice(0, 5)}-${digitos.slice(5)}`;
}

function mostrarErro(texto) {
  mensagemErro.textContent = texto;
  mensagemErro.classList.remove("hidden");
  resultado.classList.add("hidden");
}

function limparErro() {
  mensagemErro.textContent = "";
  mensagemErro.classList.add("hidden");
}

function preencherResultado(dados) {
  campos.logradouro.value = dados.logradouro || "—";
  campos.bairro.value = dados.bairro || "—";
  campos.cidade.value = dados.localidade || "—";
  campos.uf.value = dados.uf || "—";
  resultado.classList.remove("hidden");
}

function setBuscando(ativo) {
  form.setAttribute("aria-busy", String(ativo));
  botao.disabled = ativo;
  cepInput.readOnly = ativo;
  botao.textContent = ativo ? "Buscando…" : "Buscar";
}

cepInput.addEventListener("input", () => {
  const inicio = cepInput.selectionStart;
  const antes = cepInput.value;
  const digitos = apenasDigitos(antes);
  const formatado = formatarCep(digitos);

  cepInput.value = formatado;

  if (inicio === null) return;

  const digitosAntes = apenasDigitos(antes.slice(0, inicio)).length;
  let novaPosicao = digitosAntes;
  if (digitosAntes > 5) novaPosicao += 1;
  cepInput.setSelectionRange(novaPosicao, novaPosicao);
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const cep = apenasDigitos(cepInput.value);

  if (cep.length !== 8) {
    mostrarErro("Informe um CEP com 8 dígitos.");
    cepInput.focus();
    return;
  }

  limparErro();
  setBuscando(true);

  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);

    if (!resposta.ok) {
      mostrarErro("Não foi possível consultar o CEP. Tente novamente.");
      return;
    }

    const dados = await resposta.json();

    if (dados.erro) {
      mostrarErro("CEP não encontrado.");
      return;
    }

    preencherResultado(dados);
  } catch {
    mostrarErro("Falha de conexão. Verifique sua internet e tente de novo.");
  } finally {
    setBuscando(false);
    cepInput.focus();
  }
});
