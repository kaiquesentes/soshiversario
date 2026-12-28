document.addEventListener("DOMContentLoaded", function () {
    const parametros = new URLSearchParams(window.location.search);
    const numero = Number(parametros.get("capitulo"));
    const titulo = document.getElementById("chapter-title");
    const numeroCapitulo = document.getElementById("chapter-number");
    const aviso = document.getElementById("content-warning");
    const avisoTexto = document.getElementById("warning-text");
    const conteudo = document.getElementById("chapter-content");
    const notas = document.getElementById("author-notes");
    const notasConteudo = document.getElementById("notes-content");
    const proximo = document.getElementById("next-chapter");
    if (!window.capitulos || !Array.isArray(window.capitulos)) {
        titulo.textContent = "Capítulos indisponíveis.";
        return;
    }
    const capitulo = window.capitulos.find(function (item) {
        return item.numero === numero;
    });
    if (!capitulo) {
        titulo.textContent = "Capítulo não encontrado.";
        return;
    }
    if (capitulo.aviso && capitulo.aviso.trim() !== "") {
        aviso.hidden = false;
        avisoTexto.textContent = capitulo.aviso;
    } else {
        aviso.hidden = true;
    }
    document.title = capitulo.titulo;
    numeroCapitulo.textContent =
        String(capitulo.numero).padStart(2, "0");
    titulo.textContent = capitulo.titulo;
    conteudo.replaceChildren();
        capitulo.paragrafos.forEach(function (paragrafo) {
        const p = document.createElement("p");
        p.textContent = paragrafo;
        if (paragrafo.trim() === "***") {
            p.style.textAlign = "center";
            p.style.margin = "32px 0";
            p.style.letterSpacing = "8px";
            p.style.textIndent = "0";
        }
        conteudo.appendChild(p);
    });
    if (capitulo.notas && capitulo.notas.trim() !== "") {
        notas.hidden = false;
        notasConteudo.textContent = capitulo.notas;
    } else {
        notas.hidden = true;
    }
    const proximoCapitulo = window.capitulos.find(function (item) {
        return item.numero === numero + 1;
    });
    if (proximoCapitulo) {
        proximo.hidden = false;
        proximo.href = `leitura.html?capitulo=${proximoCapitulo.numero}`;
    } else {
        proximo.hidden = true;
    }
    const abrirIndice = document.getElementById("show-index");
    const fecharIndice = document.getElementById("close-index");
    const indice = document.getElementById("chapter-dialog");
    const listaCapitulos = document.getElementById("reader-chapter-list");
    if (abrirIndice && fecharIndice && indice && listaCapitulos) {
        listaCapitulos.replaceChildren();
        window.capitulos.forEach(function (item) {
            const li = document.createElement("li");
            const link = document.createElement("a");
            link.href = `leitura.html?capitulo=${item.numero}`;
            link.textContent =
                `${String(item.numero).padStart(2, "0")} — ${item.titulo}`;
            li.appendChild(link);
            listaCapitulos.appendChild(li);
        });
        abrirIndice.addEventListener("click", function () {
            indice.showModal();
        });
        fecharIndice.addEventListener("click", function () {
            indice.close();
        });
        indice.addEventListener("click", function (evento) {
            if (evento.target === indice) {
                indice.close();
            }
        });
    }
    const botaoMarcar = document.getElementById("mark-selection");
    const dialogo = document.getElementById("highlight-dialog");
    const previa = document.getElementById("highlight-preview");
    const confirmar = document.getElementById("confirm-highlight");
    const cancelar = document.getElementById("cancel-highlight");
    if (!botaoMarcar || !dialogo || !previa || !confirmar || !cancelar) {
        return;
    }
    const chave = `marcacoes-capitulo-${numero}`;
    let marcacoes = [];
    try {
        marcacoes = JSON.parse(localStorage.getItem(chave)) || [];
    } catch (erro) {
        marcacoes = [];
    }
    let selecaoPendente = null;
    let removerMarcacao = false;
    function obterNosDeTexto() {
        const walker = document.createTreeWalker(
            conteudo,
            NodeFilter.SHOW_TEXT
        );
        const nos = [];
        let no;
        let posicao = 0;
        while ((no = walker.nextNode())) {
            nos.push({
                no: no,
                inicio: posicao,
                fim: posicao + no.length
            });
            posicao += no.length;
       }
        return nos;
    }
    function obterPosicao(container, offset, nos) {
        for (const item of nos) {
            if (item.no === container) {
                return item.inicio + offset;
            }
        }
        return null;
    }
    function unirMarcacoes(lista) {
        const ordenadas = lista
            .filter(item => item.fim > item.inicio)
            .sort((a, b) => a.inicio - b.inicio)
        const resultado = [];
        ordenadas.forEach(function (item) {
            const ultima = resultado[resultado.length - 1];
            if (ultima && item.inicio <= ultima.fim) {
                ultima.fim = Math.max(ultima.fim, item.fim);
            } else {
                resultado.push({
                    inicio: item.inicio,
                    fim: item.fim
                });
            }
        });
        return resultado;
    }
    function estaTotalmenteMarcado(inicio, fim) {
        let cobertura = inicio;
        const ordenadas = unirMarcacoes(marcacoes);
        for (const item of ordenadas) {
            if (item.fim <= cobertura) continue;
            if (item.inicio > cobertura) return false;
            cobertura = Math.max(cobertura, item.fim);
            if (cobertura >= fim) return true;
        }
        return false;
    }
    function limparMarcas() {
        conteudo.querySelectorAll("mark").forEach(function (marca) {
            marca.replaceWith(...marca.childNodes);
        });
        conteudo.normalize();
    }
    function desenharMarcacoes(animar) {
        limparMarcas();
        const nos = obterNosDeTexto();
        const intervalos = unirMarcacoes(marcacoes).reverse();
        intervalos.forEach(function (intervalo) {
            [...nos].reverse().forEach(function (item) {
                const inicio = Math.max(intervalo.inicio, item.inicio);
                const fim = Math.min(intervalo.fim, item.fim);
                if (fim <= inicio) return;
                const inicioLocal = inicio - item.inicio;
                const fimLocal = fim - item.inicio;
                let selecionado = item.no;
                if (fimLocal < selecionado.length) {
                    selecionado.splitText(fimLocal);
                }
                if (inicioLocal > 0) {
                    selecionado = selecionado.splitText(inicioLocal);
                }
                const marca = document.createElement("mark");
                if (animar) {
                    marca.classList.add("mark-animate");
                }
                selecionado.parentNode.replaceChild(marca, selecionado);
                marca.appendChild(selecionado);
            });
        });
    }
    function salvarMarcacoes() {
        localStorage.setItem(chave, JSON.stringify(marcacoes));
    }
    desenharMarcacoes(false);
    botaoMarcar.addEventListener("click", function () {
        const selecao = window.getSelection();
        if (!selecao || selecao.isCollapsed || !selecao.toString().trim()) {
            alert("Selecione primeiro um trecho do capítulo.");
            return;
        }
        const intervalo = selecao.getRangeAt(0);
        if (!conteudo.contains(intervalo.commonAncestorContainer)) {
            alert("Selecione um trecho dentro do capítulo.");
            return;
        }
        const nos = obterNosDeTexto();
        if (
            intervalo.startContainer.nodeType !== Node.TEXT_NODE ||
            intervalo.endContainer.nodeType !== Node.TEXT_NODE
        ) {
            alert("Selecione o texto diretamente dentro do capítulo.");
            return;
        }
        const inicio = obterPosicao(
            intervalo.startContainer,
            intervalo.startOffset,
            nos
        );
        const fim = obterPosicao(
            intervalo.endContainer,
            intervalo.endOffset,
            nos
        );
        if (inicio === null || fim === null || fim <= inicio) return;
        selecaoPendente = { inicio, fim };
        removerMarcacao = estaTotalmenteMarcado(inicio, fim);
        previa.textContent = selecao.toString();
        dialogo.querySelector("h2").textContent =
            removerMarcacao ? "Remover marcação" : "Destacar trecho";
        dialogo.querySelector("p").textContent =
            removerMarcacao
                ? "Deseja retirar o marca-texto deste trecho?"
                : "Deseja aplicar o marca-texto neste trecho?";
        confirmar.textContent =
            removerMarcacao ? "Remover" : "Confirmar";
        dialogo.showModal();
    });
    confirmar.addEventListener("click", function () {
        if (!selecaoPendente) return;
        const inicio = selecaoPendente.inicio;
        const fim = selecaoPendente.fim;
        if (removerMarcacao) {
            const novasMarcacoes = [];
            marcacoes.forEach(function (item) {
                if (item.fim <= inicio || item.inicio >= fim) {
                    novasMarcacoes.push(item);
                    return;
                }
                if (item.inicio < inicio) {
                    novasMarcacoes.push({
                        inicio: item.inicio,
                        fim: inicio
                    });
                }
                if (item.fim > fim) {
                    novasMarcacoes.push({
                        inicio: fim,
                        fim: item.fim
                    });
                }
            });
            marcacoes = novasMarcacoes;
        } else {
            marcacoes.push({ inicio, fim });
            marcacoes = unirMarcacoes(marcacoes);
        }
        salvarMarcacoes();
        desenharMarcacoes(true);
        fecharDialogo();
    });
    cancelar.addEventListener("click", fecharDialogo);
    function fecharDialogo() {
        dialogo.close();
        previa.textContent = "";
        selecaoPendente = null;
        window.getSelection().removeAllRanges();
    }
});
document.addEventListener("DOMContentLoaded", function () {
    const parametros = new URLSearchParams(window.location.search);
    const numero = parametros.get("capitulo");
    if (!numero) return;
    const barra = document.getElementById("reading-progress-bar");
    const chave = `progresso-leitura-capitulo-${numero}`;
    localStorage.setItem("ultima-leitura", numero);
    let restaurando = true;
    function atualizarProgresso() {
        const alturaTotal =
            document.documentElement.scrollHeight - window.innerHeight;
        const progresso = alturaTotal > 0
            ? (window.scrollY / alturaTotal) * 100
            : 0;
        if (barra) {
            barra.style.width = `${Math.min(progresso, 100)}%`;
        }
        localStorage.setItem(
            `${chave}-porcentagem`,
            progresso
        );
        if (!restaurando) {
            localStorage.setItem(chave, window.scrollY);
        }
    }
    const posicaoSalva = Number(localStorage.getItem(chave)) || 0;
    requestAnimationFrame(function () {
        window.scrollTo(0, posicaoSalva);
        atualizarProgresso();
        restaurando = false;
    });
    window.addEventListener("scroll", atualizarProgresso);
    window.addEventListener("pagehide", function () {
        localStorage.setItem(chave, window.scrollY);
    });
});
document.addEventListener("DOMContentLoaded", () => {
    const termos = /\b(Soshi|Sofia|Sofiversario|Sofiversário)\b/gi;
    function destacar(elemento) {
        if (elemento.nodeType === Node.TEXT_NODE) {
            const texto = elemento.textContent;
            termos.lastIndex = 0;
            if (!termos.test(texto)) return;
            termos.lastIndex = 0;
            const fragmento = document.createDocumentFragment();
            let ultimoIndice = 0;
            texto.replace(termos, (match, termo, indice) => {
                fragmento.appendChild(
                    document.createTextNode(texto.slice(ultimoIndice, indice))
                );
                const marca = document.createElement("mark");
                marca.className = "soshi-highlight";
                marca.textContent = match;
                fragmento.appendChild(marca);
                ultimoIndice = indice + match.length;
            });
            fragmento.appendChild(
                document.createTextNode(texto.slice(ultimoIndice))
            );
            elemento.replaceWith(fragmento);
        } else if (
            elemento.nodeType === Node.ELEMENT_NODE &&
            !["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "MARK"].includes(elemento.tagName)
        ) {
            [...elemento.childNodes].forEach(destacar);
        }
    }
    destacar(document.querySelector("main") || document.body);
});