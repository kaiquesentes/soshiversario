document.addEventListener("DOMContentLoaded", function () {
    const lista = document.getElementById("chapter-list");
    const quantidade = document.getElementById("chapter-count");
    if (lista && quantidade && window.capitulos) {
        quantidade.textContent =
            window.capitulos.length === 1
                ? "1 capítulo"
                : `${window.capitulos.length} capítulos`;
        lista.replaceChildren();
        window.capitulos.forEach(function (capitulo) {
            const item = document.createElement("li");
            const link = document.createElement("a");
            link.href = `./leitura.html?capitulo=${capitulo.numero}`;
            link.textContent =
                `${String(capitulo.numero).padStart(2, "0")}. ${capitulo.titulo}`;
            item.appendChild(link);
            lista.appendChild(item);
        });
    }
    const continuar = document.getElementById("continue-reading");
    const continuarLink = document.getElementById("continue-link");
    const continuarCapitulo = document.getElementById("continue-chapter");
    const barraProgresso = document.getElementById("home-progress-bar");
    const textoProgresso = document.getElementById("progress-label");
    const ultimaLeitura = localStorage.getItem("ultima-leitura");
    if (
        continuar &&
        continuarLink &&
        continuarCapitulo &&
        barraProgresso &&
        textoProgresso &&
        ultimaLeitura &&
        window.capitulos
    ) {
        const capitulo = window.capitulos.find(
            item => item.numero === Number(ultimaLeitura)
        );
        if (capitulo) {
            const chave = `progresso-leitura-capitulo-${ultimaLeitura}`;
            const porcentagem = Number(
                localStorage.getItem(`${chave}-porcentagem`)
            ) || 0;
            continuar.hidden = false;
            continuarLink.href =
                `leitura.html?capitulo=${capitulo.numero}`;
            continuarCapitulo.textContent =
                `${String(capitulo.numero).padStart(2, "0")}. ${capitulo.titulo}`;
            barraProgresso.style.width =
                `${Math.min(porcentagem, 100)}%`;
            textoProgresso.textContent =
                `${Math.round(porcentagem)}% concluído`;
        }
    }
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