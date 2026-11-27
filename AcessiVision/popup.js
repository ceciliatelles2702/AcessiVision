const analisar = document.getElementById("analisar");
const contraste = document.getElementById("contraste");
const fonte = document.getElementById("fonte");
const destaque = document.getElementById("destaque");
const restaurar = document.getElementById("restaurar");

const resultado = document.getElementById("resultado");
const totalImagens = document.getElementById("totalImagens");
const semDescricao = document.getElementById("semDescricao");

const listaImagens = document.getElementById("listaImagens");
const selecionar = document.getElementById("selecionar");
const textoDescricao = document.getElementById("textoDescricao");
const ouvir = document.getElementById("ouvir");
const parar = document.getElementById("parar");
// Controles de orientação por voz
const statusVoz = document.getElementById("statusVoz");
const repetirOrientacao = document.getElementById("repetirOrientacao");
const pararOrientacao = document.getElementById("pararOrientacao");

// Controles de daltonismo
const modoDaltonismo = document.getElementById("modoDaltonismo");
const coresPersonalizadas = document.getElementById("coresPersonalizadas");
const corOriginal = document.getElementById("corOriginal");
const corSubstituta = document.getElementById("corSubstituta");
const aplicarDaltonismoBtn = document.getElementById("aplicarDaltonismo");
const limparDaltonismo = document.getElementById("limparDaltonismo");
const statusDaltonismo = document.getElementById("statusDaltonismo");

// Controles de destaque de região
const selecionarRegiao = document.getElementById("selecionarRegiao");
const removerDestaqueRegiao = document.getElementById("removerDestaqueRegiao");
const statusRegiao = document.getElementById("statusRegiao");

// Controles de ampliação
const modoAmpliacao = document.getElementById("modoAmpliacao");
const nivelAmpliacao = document.getElementById("nivelAmpliacao");
const valorAmpliacao = document.getElementById("valorAmpliacao");
const diminuirAmpliacao = document.getElementById("diminuirAmpliacao");
const aumentarAmpliacao = document.getElementById("aumentarAmpliacao");
const aplicarAmpliacaoBtn = document.getElementById("aplicarAmpliacao");
const limparAmpliacao = document.getElementById("limparAmpliacao");
const statusAmpliacao = document.getElementById("statusAmpliacao");

// Controles de feedback
const feedbackForm = document.getElementById("feedbackForm");
const feedbackCategoria = document.getElementById("feedbackCategoria");
const feedbackMensagem = document.getElementById("feedbackMensagem");
const enviarFeedback = document.getElementById("enviarFeedback");
const statusFeedback = document.getElementById("statusFeedback");

const identificarFeedback = document.getElementById("identificarFeedback");
const campoContatoFeedback = document.getElementById("campoContatoFeedback");
const contatoFeedback = document.getElementById("contatoFeedback");

let imagensEncontradas = [];
let descricaoAtual = "";

async function executarNaPagina(funcao, argumentos = []) {
  const [aba] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });

  if (!aba || !aba.id) {
    throw new Error("Nenhuma aba disponível.");
  }

  const resposta = await chrome.scripting.executeScript({
    target: { tabId: aba.id },
    func: funcao,
    args: argumentos
  });

  return resposta[0].result;
}

function mostrarErro(erro) {
  console.error("Erro no AcessiVision:", erro);
  resultado.textContent =
    "Erro: " + (erro?.message || "Erro desconhecido");
}
// Orientação por voz automática
function falar(texto, substituir = true, velocidade = 1) {
  if (!("speechSynthesis" in window) || !texto) {
    if (statusVoz) {
      statusVoz.textContent = "A narração por voz não está disponível.";
    }
    return;
  }

  if (substituir) {
    speechSynthesis.cancel();
  }

  const fala = new SpeechSynthesisUtterance(texto);
  fala.lang = "pt-BR";
  fala.rate = velocidade;
  fala.pitch = 1;

  speechSynthesis.speak(fala);
}

function falarOrientacaoInicial() {
  const texto =
    "Bem-vinda ao AcessiVision. A orientação por voz está ativada. " +
    "Use a tecla Tab para percorrer os controles. Ao chegar a um controle, " +
    "vou informar sua função e, quando for uma opção ativável, se está " +
    "ativada ou desativada. Pressione Enter para usar o controle. " +
    "Use o botão Parar orientação para interromper a fala.";

  statusVoz.textContent = "Orientação inicial.";
  falar(texto);
}

function descreverControle(elemento) {
  if (!(elemento instanceof HTMLElement)) return;

  // Não anuncia os próprios controles de orientação.
  if (
    elemento === repetirOrientacao ||
    elemento === pararOrientacao
  ) {
    return;
  }

  const nome =
    elemento.getAttribute("aria-label") ||
    elemento.labels?.[0]?.textContent?.trim() ||
    elemento.textContent?.trim() ||
    elemento.title;

  if (!nome) return;

  let texto = nome;

  if (elemento instanceof HTMLInputElement) {
    if (elemento.type === "checkbox") {
      texto += elemento.checked ? ". Está ativado." : ". Está desativado.";
    } else if (elemento.type === "range") {
      texto += ". Valor atual: " + elemento.value + ".";
    }
  } else if (elemento instanceof HTMLSelectElement) {
    texto += ". Opção selecionada: " +
      (elemento.options[elemento.selectedIndex]?.text || "nenhuma") +
      ".";
  }

  statusVoz.textContent = "Lendo: " + nome;
  falar(texto);
}

// Lê automaticamente a função e o estado ao navegar com Tab.
document.addEventListener("focusin", (evento) => {
  descreverControle(evento.target);
});

repetirOrientacao.addEventListener("click", falarOrientacaoInicial);

pararOrientacao.addEventListener("click", () => {
  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
  }

  statusVoz.textContent = "Orientação por voz interrompida.";
});

// Anuncia a opção escolhida em todos os campos de seleção.
document.querySelectorAll("select").forEach((campo) => {
  campo.addEventListener("change", () => {
    const nome =
      campo.labels?.[0]?.textContent?.trim() ||
      campo.getAttribute("aria-label") ||
      "Opção";

    const opcaoSelecionada =
      campo.options[campo.selectedIndex]?.text || "nenhuma opção";

    const mensagem = `${nome}: ${opcaoSelecionada}.`;

    statusVoz.textContent = mensagem;
    falar(mensagem);
  });
});

// Inicia a orientação assim que o popup da extensão é aberto.
falarOrientacaoInicial();


// Salva as preferências atuais
async function salvarPreferencias() {
  await chrome.storage.local.set({
    acessivisionPreferencias: {
      contraste: contraste.checked,
      fonte: fonte.checked,
      destaque: destaque.checked,
    },
    acessivisionAmpliacao: {
      modo: modoAmpliacao.value,
      percentual: Number(nivelAmpliacao.value)
    },
    acessivisionDaltonismo: {
      modo: modoDaltonismo.value,
      corOriginal: corOriginal.value,
      corSubstituta: corSubstituta.value
    }
  });
}

// Carrega as preferências salvas nos controles
async function carregarPreferencias() {
  try {
    const dados = await chrome.storage.local.get([
      "acessivisionPreferencias",
      "acessivisionAmpliacao",
      "acessivisionDaltonismo"
    ]);

    const preferencias = dados.acessivisionPreferencias;
    const ampliacao = dados.acessivisionAmpliacao;
    const daltonismo = dados.acessivisionDaltonismo;

    if (preferencias) {
      contraste.checked = Boolean(preferencias.contraste);
      fonte.checked = Boolean(preferencias.fonte);
      destaque.checked = Boolean(preferencias.destaque);
    }

    if (ampliacao) {
      if (ampliacao.modo) {
        modoAmpliacao.value = ampliacao.modo;
      }

      if (Number.isFinite(Number(ampliacao.percentual))) {
        nivelAmpliacao.value = String(ampliacao.percentual);
      }
    }

    if (daltonismo) {
      if (daltonismo.modo) {
        modoDaltonismo.value = daltonismo.modo;
      }

      if (daltonismo.corOriginal) {
        corOriginal.value = daltonismo.corOriginal;
      }

      if (daltonismo.corSubstituta) {
        corSubstituta.value = daltonismo.corSubstituta;
      }
    }

    coresPersonalizadas.hidden =
      modoDaltonismo.value !== "personalizado";

    atualizarValorAmpliacao();

    // Reaplica as configurações salvas à aba ativa.
    if (preferencias) {
      await aplicarEstilos(false);
    }

    if (ampliacao && Number(ampliacao.percentual) > 100) {
      await aplicarAmpliacao(false);
    }

    if (daltonismo && daltonismo.modo !== "nenhum") {
      await aplicarFiltroDaltonismo(false);
    }
  } catch (erro) {
    console.error("Erro ao carregar preferências:", erro);
  }
}

async function descreverComIA(enderecoImagem) {
  const respostaImagem = await fetch(enderecoImagem);
  if (!respostaImagem.ok) {
    throw new Error("Não foi possível carregar a imagem.");
  }

  const arquivoImagem = await respostaImagem.blob();
  const bytes = await arquivoImagem.arrayBuffer();

  let binario = "";
  const dados = new Uint8Array(bytes);

  for (let i = 0; i < dados.length; i++) {
    binario += String.fromCharCode(dados[i]);
  }

  const imagemBase64 = btoa(binario);

  const resposta = await fetch(
    "https://acessivision-api.ceciliatelles-jacome.workers.dev/",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        imageBase64: imagemBase64,
        mimeType: arquivoImagem.type || "image/jpeg"
      })
    }
  );

  if (!resposta.ok) {
  const erroServidor = await resposta.json();

  throw new Error(
    `${erroServidor.erro} Status: ${erroServidor.statusGemini || resposta.status}. ` +
    `${erroServidor.detalhe || ""}`
  );
}

  const resultadoIA = await resposta.json();

  if (!resultadoIA.descricao) {
    throw new Error("A IA não retornou uma descrição.");
  }

  return resultadoIA.descricao;
}
// Análise de imagens
analisar.addEventListener("click", async () => {
  try {
    const dados = await executarNaPagina(() => {
      const imagens = [...document.querySelectorAll("img")];

      return imagens.map((img, indice) => ({
        indice,
        alt: img.getAttribute("alt"),
        possuiAlt: img.hasAttribute("alt"),
        src: img.currentSrc || img.src
      }));
    });

    imagensEncontradas = dados;
    descricaoAtual = "";
    ouvir.disabled = true;
    textoDescricao.textContent = "Selecione uma imagem.";

    totalImagens.textContent = dados.length;

    const semAlt = dados.filter(img => !img.possuiAlt);
    semDescricao.textContent = semAlt.length;

    listaImagens.replaceChildren();

    const inicial = document.createElement("option");
    inicial.value = "";
    inicial.textContent = "Selecione uma imagem";
    listaImagens.appendChild(inicial);

    dados.forEach((img, indice) => {
      const opcao = document.createElement("option");
      opcao.value = String(indice);

      const estado = img.possuiAlt
        ? "com atributo alt"
        : "sem atributo alt";

      opcao.textContent = `Imagem ${indice + 1} - ${estado}`;
      listaImagens.appendChild(opcao);
    });

    resultado.textContent = "Análise concluída!";
  } catch (erro) {
    mostrarErro(erro);
  }
});

// Selecionar imagem
selecionar.addEventListener("click", async () => {
  const indice = listaImagens.value;

  if (indice === "") {
    textoDescricao.textContent = "Selecione uma imagem primeiro.";
    ouvir.disabled = true;
    return;
  }

  try {
    const imagem = imagensEncontradas[Number(indice)];

    const enderecoImagem = imagem.src;

if (!enderecoImagem) {
  textoDescricao.textContent = "Não foi possível obter o endereço da imagem.";
  ouvir.disabled = true;
  return;
}

try {
  const urlImagem = new URL(enderecoImagem);

  if (urlImagem.protocol === "http:" || urlImagem.protocol === "https:") {
    const origem = `${urlImagem.origin}/*`;

    const permitido = await chrome.permissions.request({
      origins: [origem]
    });

    if (!permitido) {
      textoDescricao.textContent =
        "A extensão precisa de permissão para acessar essa imagem.";
      ouvir.disabled = true;
      return;
    }
  }
} catch (erro) {
  textoDescricao.textContent =
    "Não foi possível acessar o endereço dessa imagem.";
  ouvir.disabled = true;
  return;
}

    await executarNaPagina((numero) => {
      const imagens = document.querySelectorAll("img");

      document.querySelectorAll("[data-acessivision-selecionada]")
        .forEach(img => {
          img.removeAttribute("data-acessivision-selecionada");
        });

      let estilo = document.getElementById(
        "acessivision-selecao-estilo"
      );

      if (!estilo) {
        estilo = document.createElement("style");
        estilo.id = "acessivision-selecao-estilo";
        estilo.textContent = `
          img[data-acessivision-selecionada] {
            outline: 5px solid #22C55E !important;
            outline-offset: 4px !important;
          }
        `;
        document.documentElement.appendChild(estilo);
      }

      const selecionada = imagens[numero];

      if (selecionada) {
        selecionada.setAttribute(
          "data-acessivision-selecionada",
          "true"
        );

        selecionada.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });
      }
    }, [Number(indice)]);

    if (imagem.possuiAlt && (imagem.alt || "").trim() !== "") {
      descricaoAtual = imagem.alt;
      textoDescricao.textContent =
        "Texto alternativo existente: " + descricaoAtual;
      ouvir.disabled = false;
    } else {
  descricaoAtual = "";
  ouvir.disabled = true;
  textoDescricao.textContent = "Analisando a imagem com IA...";

  try {
    descricaoAtual = await descreverComIA(imagem.src);
    textoDescricao.textContent = "Descrição da imagem: " + descricaoAtual;
    ouvir.disabled = false;
  } catch (erro) {
    console.error(erro);
    textoDescricao.textContent =
      "Não foi possível gerar a descrição. Tente novamente.";
    ouvir.disabled = true;
  }
}
  } catch (erro) {
    console.error(erro);
    textoDescricao.textContent =
      "Não foi possível localizar a imagem.";
    ouvir.disabled = true;
  }
});

// Reprodução da descrição
ouvir.addEventListener("click", () => {
  if (!descricaoAtual || !("speechSynthesis" in window)) {
    textoDescricao.textContent =
      "Não foi possível reproduzir o áudio.";
    return;
  }

  falar(descricaoAtual, true, 0.9);
});

parar.addEventListener("click", () => {
  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
  }

  statusVoz.textContent = "Narração interrompida.";
});

// Ampliação
function atualizarValorAmpliacao() {
  valorAmpliacao.textContent = `${nivelAmpliacao.value}%`;
}

async function aplicarAmpliacao(salvar = true) {
  const configuracao = {
    modo: modoAmpliacao.value,
    percentual: Number(nivelAmpliacao.value)
  };

  try {
    await executarNaPagina((config) => {
      const html = document.documentElement;
      const percentual = Math.min(250, Math.max(100, config.percentual));
      const fator = percentual / 100;

      if (html.dataset.avZoomOriginal === undefined) {
        html.dataset.avZoomOriginal = html.style.zoom || "";
      }

      if (config.modo === "pagina") {
        document.querySelectorAll("[data-av-font-original]")
          .forEach(elemento => {
            const original = JSON.parse(elemento.dataset.avFontOriginal);

            if (original.value) {
              elemento.style.setProperty(
                "font-size",
                original.value,
                original.priority
              );
            } else {
              elemento.style.removeProperty("font-size");
            }

            delete elemento.dataset.avFontOriginal;
          });

        html.style.zoom = `${fator}`;
        html.dataset.avZoomMode = "pagina";
      } else {
        html.style.zoom = html.dataset.avZoomOriginal || "";
        html.dataset.avZoomMode = "texto";

        const seletores = [
          "h1", "h2", "h3", "h4", "h5", "h6",
          "p", "span", "a", "li", "td", "th",
          "label", "button", "input", "textarea",
          "select", "option", "blockquote", "figcaption",
          "small", "strong", "em", "summary"
        ].join(",");

        const elementosTextuais = [
          ...document.querySelectorAll(seletores)
        ];

        elementosTextuais.forEach(elemento => {
          if (!elemento.dataset.avFontOriginal) {
            const valorOriginal =
              elemento.style.getPropertyValue("font-size");
            const prioridadeOriginal =
              elemento.style.getPropertyPriority("font-size");

            elemento.dataset.avFontOriginal = JSON.stringify({
              value: valorOriginal,
              priority: prioridadeOriginal
            });

            elemento.dataset.avFontBase =
              getComputedStyle(elemento).fontSize;
          }
        });

        elementosTextuais.forEach(elemento => {
          const tamanhoBase = parseFloat(elemento.dataset.avFontBase);

          if (Number.isFinite(tamanhoBase)) {
            elemento.style.setProperty(
              "font-size",
              `${tamanhoBase * fator}px`,
              "important"
            );
          }
        });
      }

      html.dataset.avZoomPercent = String(percentual);
    }, [configuracao]);

    if (salvar) {
      await salvarPreferencias();
    }

    statusAmpliacao.textContent =
      configuracao.modo === "pagina"
        ? `Página ampliada para ${configuracao.percentual}%.`
        : `Textos ampliados para ${configuracao.percentual}%.`;

    resultado.textContent = "Ampliação aplicada à página.";
  } catch (erro) {
    statusAmpliacao.textContent =
      "Não foi possível aplicar a ampliação nesta página.";
    mostrarErro(erro);
  }
}

async function restaurarAmpliacaoNaPagina() {
  await executarNaPagina(() => {
    const html = document.documentElement;

    if (html.dataset.avZoomOriginal !== undefined) {
      html.style.zoom = html.dataset.avZoomOriginal;
      delete html.dataset.avZoomOriginal;
    }

    delete html.dataset.avZoomMode;
    delete html.dataset.avZoomPercent;

    document.querySelectorAll("[data-av-font-original]")
      .forEach(elemento => {
        const original = JSON.parse(elemento.dataset.avFontOriginal);

        if (original.value) {
          elemento.style.setProperty(
            "font-size",
            original.value,
            original.priority
          );
        } else {
          elemento.style.removeProperty("font-size");
        }

        delete elemento.dataset.avFontOriginal;
        delete elemento.dataset.avFontBase;
      });
  });
}

// Contraste, fonte e destaque
async function aplicarEstilos(salvar = true) {
  try {
    const opcoes = {
      contraste: contraste.checked,
      fonte: fonte.checked,
      destaque: destaque.checked
    };

    await executarNaPagina((config) => {
      const id = "acessivision-estilos";
      let estilo = document.getElementById(id);

      if (!estilo) {
        estilo = document.createElement("style");
        estilo.id = id;
        document.documentElement.appendChild(estilo);
      }

      let css = "";

      if (config.contraste) {
        css += `
          html {
            filter: contrast(1.5) !important;
          }
        `;
      }

      if (config.fonte) {
        css += `
          body {
            font-size: 125% !important;
          }

          p, li, a, button, label {
            font-size: 1.2em !important;
          }
        `;
      }

      document.querySelectorAll(".acessivision-etiqueta")
        .forEach(etiqueta => etiqueta.remove());

      document.querySelectorAll("[data-acessivision-sem-alt]")
        .forEach(img => {
          img.removeAttribute("data-acessivision-sem-alt");
        });

      if (config.destaque) {
        const imagens = document.querySelectorAll("img");

        imagens.forEach((img, indice) => {
          if (!img.hasAttribute("alt")) {
            img.setAttribute("data-acessivision-sem-alt", "true");
          }

          const etiqueta = document.createElement("span");
          etiqueta.className = "acessivision-etiqueta";
          etiqueta.textContent = `Imagem ${indice + 1}`;

          etiqueta.style.cssText = `
            display: block;
            width: fit-content;
            padding: 5px 10px;
            background: #DC2626;
            color: white;
            font-size: 14px;
            font-weight: bold;
            border-radius: 5px;
            margin: 5px 0;
            position: relative;
            z-index: 9999;
          `;

          img.parentNode.insertBefore(etiqueta, img);
        });

        css += `
          img[data-acessivision-sem-alt="true"] {
            outline: 4px solid red !important;
            outline-offset: 3px !important;
          }
        `;
      }

      estilo.textContent = css;
    }, [opcoes]);

    if (salvar) {
      await salvarPreferencias();
    }

    resultado.textContent = "Configurações aplicadas à página.";
  } catch (erro) {
    mostrarErro(erro);
  }
}

function anunciarEstado(controle, nome) {
  const estado = controle.checked ? "ativado" : "desativado";

  statusVoz.textContent = `${nome} ${estado}.`;
  falar(`${nome} ${estado}.`);
}

contraste.addEventListener("change", () => {
  aplicarEstilos();
  anunciarEstado(contraste, "Alto contraste");
});

fonte.addEventListener("change", () => {
  aplicarEstilos();
  anunciarEstado(fonte, "Aumentar texto");
});

destaque.addEventListener("change", () => {
  aplicarEstilos();
  anunciarEstado(destaque, "Destacar imagens");
});
// Restaurar aparência
restaurar.addEventListener("click", async () => {
  try {
    await executarNaPagina(() => {
      document.getElementById("acessivision-estilos")?.remove();

      document.querySelectorAll(".acessivision-etiqueta")
        .forEach(etiqueta => etiqueta.remove());

      document.querySelectorAll("[data-acessivision-sem-alt]")
        .forEach(img => {
          img.removeAttribute("data-acessivision-sem-alt");
        });

      document.getElementById("acessivision-selecao-estilo")?.remove();

      const html = document.documentElement;

      if (html.dataset.avZoomOriginal !== undefined) {
        html.style.zoom = html.dataset.avZoomOriginal;
        delete html.dataset.avZoomOriginal;
      }

      delete html.dataset.avZoomMode;
      delete html.dataset.avZoomPercent;

      document.querySelectorAll("[data-av-font-original]")
        .forEach(elemento => {
          const original = JSON.parse(elemento.dataset.avFontOriginal);

          if (original.value) {
            elemento.style.setProperty(
              "font-size",
              original.value,
              original.priority
            );
          } else {
            elemento.style.removeProperty("font-size");
          }

          delete elemento.dataset.avFontOriginal;
          delete elemento.dataset.avFontBase;
        });

      document.getElementById("acessivision-filtro-cores")?.remove();
      document.getElementById("acessivision-filtro-estilo")?.remove();
    });

    contraste.checked = false;
    fonte.checked = false;
    destaque.checked = false;

    nivelAmpliacao.value = "100";
    modoDaltonismo.value = "nenhum";
    coresPersonalizadas.hidden = true;

    atualizarValorAmpliacao();

    statusAmpliacao.textContent = "Ampliação restaurada para 100%.";
    statusDaltonismo.textContent = "Filtro removido.";

    await chrome.storage.local.remove([
      "acessivisionPreferencias",
      "acessivisionAmpliacao",
      "acessivisionDaltonismo"
    ]);

    resultado.textContent = "Aparência original restaurada.";
  } catch (erro) {
    mostrarErro(erro);
  }
});

// Controles da ampliação
nivelAmpliacao.addEventListener("input", atualizarValorAmpliacao);

diminuirAmpliacao.addEventListener("click", () => {
  nivelAmpliacao.value = String(
    Math.max(100, Number(nivelAmpliacao.value) - 10)
  );
  atualizarValorAmpliacao();
});

aumentarAmpliacao.addEventListener("click", () => {
  nivelAmpliacao.value = String(
    Math.min(250, Number(nivelAmpliacao.value) + 10)
  );
  atualizarValorAmpliacao();
});

aplicarAmpliacaoBtn.addEventListener("click", () => aplicarAmpliacao());

limparAmpliacao.addEventListener("click", async () => {
  try {
    await restaurarAmpliacaoNaPagina();

    nivelAmpliacao.value = "100";
    atualizarValorAmpliacao();

    await salvarPreferencias();

    statusAmpliacao.textContent = "Ampliação restaurada para 100%.";
  } catch (erro) {
    mostrarErro(erro);
  }
});

// Filtros de daltonismo
function gerarMatrizCores(origem, destino) {
  function converter(hex) {
    return [
      parseInt(hex.slice(1, 3), 16) / 255,
      parseInt(hex.slice(3, 5), 16) / 255,
      parseInt(hex.slice(5, 7), 16) / 255
    ];
  }

  const a = converter(origem);
  const b = converter(destino);

  const divisor = a.reduce((s, v) => s + v * v, 0) || 1;
  const matriz = [];

  for (let linha = 0; linha < 3; linha++) {
    for (let coluna = 0; coluna < 3; coluna++) {
      const valor =
        (linha === coluna ? 1 : 0) +
        ((b[linha] - a[linha]) * a[coluna]) / divisor;

      matriz.push(valor, 0);
    }
  }

  matriz.push(0, 0, 0, 1, 0);

  return matriz.join(" ");
}

const filtrosDaltonismo = {
  protanopia:
    "0.567 0.433 0 0 0 0.558 0.442 0 0 0 0 0.242 0.758 0 0 0 0 0 1 0",

  deuteranopia:
    "0.625 0.375 0 0 0 0.7 0.3 0 0 0 0 0.3 0.7 0 0 0 0 0 1 0",

  tritanopia:
    "0.95 0.05 0 0 0 0 0.433 0.567 0 0 0 0.475 0.525 0 0 0 0 0 1 0"
};

modoDaltonismo.addEventListener("change", () => {
  coresPersonalizadas.hidden =
    modoDaltonismo.value !== "personalizado";
});

async function aplicarFiltroDaltonismo(salvar = true) {
  try {
    const modo = modoDaltonismo.value;

    let matriz = filtrosDaltonismo[modo];

    if (modo === "personalizado") {
      matriz = gerarMatrizCores(
        corOriginal.value,
        corSubstituta.value
      );
    }

    await executarNaPagina((dados) => {
      document.getElementById("acessivision-filtro-cores")?.remove();
      document.getElementById("acessivision-filtro-estilo")?.remove();

      if (dados.modo === "nenhum") return;

      const svg = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "svg"
      );

      svg.id = "acessivision-filtro-cores";
      svg.style.cssText =
        "position:absolute;width:0;height:0;overflow:hidden";

      const filtro = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "filter"
      );

      filtro.id = "acessivision-filtro-svg";

      const matrizSVG = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "feColorMatrix"
      );

      matrizSVG.setAttribute("type", "matrix");
      matrizSVG.setAttribute("values", dados.matriz);

      filtro.appendChild(matrizSVG);
      svg.appendChild(filtro);
      document.documentElement.appendChild(svg);

      const estilo = document.createElement("style");
      estilo.id = "acessivision-filtro-estilo";
      estilo.textContent = `
        body {
          filter: url(#acessivision-filtro-svg) !important;
        }
      `;

      document.documentElement.appendChild(estilo);
    }, [{ modo, matriz }]);

    if (salvar) {
      await salvarPreferencias();
    }

    statusDaltonismo.textContent = "Ajuste de cores aplicado.";
  } catch (erro) {
    console.error(erro);
    statusDaltonismo.textContent =
      "Não foi possível aplicar o ajuste.";
  }
}

aplicarDaltonismoBtn.addEventListener("click", () => {
  aplicarFiltroDaltonismo();
});

limparDaltonismo.addEventListener("click", async () => {
  try {
    await executarNaPagina(() => {
      document.getElementById("acessivision-filtro-cores")?.remove();
      document.getElementById("acessivision-filtro-estilo")?.remove();
    });

    modoDaltonismo.value = "nenhum";
    coresPersonalizadas.hidden = true;

    await salvarPreferencias();

    statusDaltonismo.textContent = "Filtro removido.";
  } catch (erro) {
    console.error(erro);
  }
});

// Destaque de regiões da tela
selecionarRegiao.addEventListener("click", async () => {
  try {
    await executarNaPagina(() => {
      if (window.acessivisionCancelarSelecao) {
        window.acessivisionCancelarSelecao();
      }

      document.getElementById("acessivision-destaque")?.remove();

      const estilo = document.createElement("style");
      estilo.id = "acessivision-estilo-selecao";
      estilo.textContent = `
        .acessivision-hover {
          outline: 3px dashed #22C55E !important;
          outline-offset: 3px !important;
          cursor: crosshair !important;
        }

        #acessivision-destaque {
          position: fixed;
          z-index: 2147483646;
          pointer-events: none;
          border: 4px solid #22C55E;
          border-radius: 8px;
          box-shadow: 0 0 0 9999px rgba(2, 6, 23, 0.75);
        }
      `;

      document.head.appendChild(estilo);
      

      let elementoAtual = null;
      let ultimaDescricao = "";
let ultimoAnuncio = 0;

function descreverElemento(elemento) {
  const nomeAcessivel =
    elemento.getAttribute("aria-label") ||
    elemento.getAttribute("alt") ||
    elemento.getAttribute("title");

  if (nomeAcessivel) {
    return nomeAcessivel.trim();
  }

  const texto = elemento.innerText?.trim().replace(/\s+/g, " ");
  const nomeTag = {
    IMG: "Imagem",
    BUTTON: "Botão",
    A: "Link",
    INPUT: "Campo de entrada",
    SELECT: "Lista de opções",
    TEXTAREA: "Campo de texto",
    H1: "Título principal",
    H2: "Título",
    H3: "Subtítulo",
    P: "Parágrafo"
  };

  return nomeTag[elemento.tagName] || texto?.slice(0, 80) || elemento.tagName.toLowerCase();
}
      
      function mover(evento) {
        const elemento = evento.target;
        const descricaoSelecionada = descreverElemento(elemento);
window.speechSynthesis.cancel();
window.speechSynthesis.speak(
  new SpeechSynthesisUtterance(
    `Região selecionada: ${descricaoSelecionada}.`
  )
);

        if (!(elemento instanceof Element)) return;

        if (elementoAtual) {
          elementoAtual.classList.remove("acessivision-hover");
        }

        elementoAtual = elemento;
elementoAtual.classList.add("acessivision-hover");

const descricao = descreverElemento(elemento);
const agora = Date.now();

if (descricao !== ultimaDescricao && agora - ultimoAnuncio > 700) {
  ultimaDescricao = descricao;
  ultimoAnuncio = agora;

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(
    new SpeechSynthesisUtterance(descricao)
  );
}
      }

      function cancelar() {
        document.removeEventListener("mousemove", mover, true);
        document.removeEventListener("click", clicar, true);
        document.removeEventListener("keydown", teclado, true);

        document.querySelectorAll(".acessivision-hover")
          .forEach(el => el.classList.remove("acessivision-hover"));

        estilo.remove();
        delete window.acessivisionCancelarSelecao;
      }

      function teclado(evento) {
        if (evento.key === "Escape") {
          cancelar();
        }
      }

      function clicar(evento) {
        const elemento = evento.target;

        if (!(elemento instanceof Element)) return;

        evento.preventDefault();
        evento.stopPropagation();
        evento.stopImmediatePropagation();

        const retangulo = elemento.getBoundingClientRect();
        const destaqueElemento = document.createElement("div");

        destaqueElemento.id = "acessivision-destaque";
        destaqueElemento.style.left = retangulo.left + "px";
        destaqueElemento.style.top = retangulo.top + "px";
        destaqueElemento.style.width = retangulo.width + "px";
        destaqueElemento.style.height = retangulo.height + "px";

        document.documentElement.appendChild(destaqueElemento);

        document.removeEventListener("mousemove", mover, true);
        document.removeEventListener("click", clicar, true);
        document.removeEventListener("keydown", teclado, true);

        elemento.classList.remove("acessivision-hover");

        function atualizar() {
          if (!elemento.isConnected) return;

          const r = elemento.getBoundingClientRect();

          destaqueElemento.style.left = r.left + "px";
          destaqueElemento.style.top = r.top + "px";
          destaqueElemento.style.width = r.width + "px";
          destaqueElemento.style.height = r.height + "px";
        }

        window.addEventListener("scroll", atualizar, true);
        window.addEventListener("resize", atualizar);

        window.acessivisionRemoverDestaque = () => {
          destaqueElemento.remove();
          window.removeEventListener("scroll", atualizar, true);
          window.removeEventListener("resize", atualizar);
          delete window.acessivisionRemoverDestaque;
        };

        delete window.acessivisionCancelarSelecao;
      }

      window.acessivisionCancelarSelecao = cancelar;

      document.addEventListener("mousemove", mover, true);
      document.addEventListener("click", clicar, true);
      document.addEventListener("keydown", teclado, true);
    });

    const instrucao =
  "Passe o mouse sobre uma região e clique nela. Pressione ESC para cancelar.";

statusRegiao.textContent = instrucao;
falar(instrucao);
  } catch (erro) {
    console.error(erro);
    statusRegiao.textContent =
      "Não foi possível ativar a seleção.";
  }
});

removerDestaqueRegiao.addEventListener("click", async () => {
  try {
    await executarNaPagina(() => {
      if (window.acessivisionCancelarSelecao) {
        window.acessivisionCancelarSelecao();
      }

      if (window.acessivisionRemoverDestaque) {
        window.acessivisionRemoverDestaque();
      }

      document.getElementById("acessivision-destaque")?.remove();
      document.getElementById("acessivision-estilo-selecao")?.remove();
    });

    statusRegiao.textContent = "Destaque removido.";
  } catch (erro) {
    console.error(erro);
  }
});

atualizarValorAmpliacao();

//identificar feedback
identificarFeedback.addEventListener("change", () => {
  campoContatoFeedback.hidden = !identificarFeedback.checked;
  contatoFeedback.required = identificarFeedback.checked;

  if (!identificarFeedback.checked) {
    contatoFeedback.value = "";
  }
});

// Enviar feedback para o banco D1 pelo Worker
feedbackForm.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const categoria = feedbackCategoria.value;
  const mensagem = feedbackMensagem.value.trim();

  const contato = identificarFeedback.checked
  ? contatoFeedback.value.trim()
  : "";

  if (!categoria || !mensagem) {
    statusFeedback.textContent =
      "Selecione o tipo de feedback e escreva uma mensagem.";
    return;
  }

  enviarFeedback.disabled = true;
  statusFeedback.textContent = "Enviando feedback...";

  try {
    const resposta = await fetch(
      "https://acessivision-api.ceciliatelles-jacome.workers.dev/",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
           tipo: "feedback",
           categoria,
           mensagem,
           contato
          })
      }
    );

    const resultado = await resposta.json();

    if (!resposta.ok || !resultado.sucesso) {
      throw new Error(
        resultado.erro || "Não foi possível salvar o feedback."
      );
    }

    statusFeedback.textContent = "Feedback enviado e salvo com sucesso.";
    feedbackForm.reset();
  } catch (erro) {
    console.error("Erro ao enviar feedback:", erro);
    statusFeedback.textContent =
      erro.message || "Não foi possível enviar o feedback. Tente novamente.";
  } finally {
    enviarFeedback.disabled = false;
  }
});

// Carrega as configurações ao abrir o popup
carregarPreferencias();