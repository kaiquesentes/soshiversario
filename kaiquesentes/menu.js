document.addEventListener("DOMContentLoaded", () => {
    const currentPage = window.location.pathname
        .split("/")
        .pop();
    let activePage = null;
    if (currentPage === "" || currentPage === "index.html") {
        activePage = "inicio";
    }
    if (currentPage === "mais.html") {
        activePage = "mais";
    }
    const hearts = document.querySelectorAll(".heart-link");
    hearts.forEach(heart => {
        if (heart.dataset.page === activePage) {
            heart.classList.add("is-active");
            heart.setAttribute("aria-current", "page");
        }
    });
});
document.addEventListener("click", function(event) {
    const button = event.target.closest(
        ".primary-link, .text-button, .reading-tools button, .button-link"
    );
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const particles = [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
        [0, -1],
        [0, 1]
    ];
    particles.forEach(function(direction, index) {
        setTimeout(function() {
            const sparkle = document.createElement("span");
            sparkle.className = "button-sparkle";
            sparkle.textContent = "✦";
            sparkle.style.left = `${centerX}px`;
            sparkle.style.top = `${centerY}px`;
            sparkle.style.setProperty(
                "--dx",
                `${direction[0] * 48}px`
            );
            sparkle.style.setProperty(
                "--dy",
                `${direction[1] * 48}px`
            );
            document.body.appendChild(sparkle);
            sparkle.addEventListener("animationend", function() {
                sparkle.remove();
            });
        }, index * 35);
    });
}, true);
document.addEventListener("click", function(event) {
    const symbols = ["✦", "✧", "◆", "⋆", "·", "✦", "•"];
    for (let i = 0; i < 22; i++) {
        const glitter = document.createElement("span");
        glitter.className = "click-glitter";
        glitter.textContent = symbols[
            Math.floor(Math.random() * symbols.length)
        ];
        glitter.style.left = `${event.clientX}px`;
        glitter.style.top = `${event.clientY}px`;
        glitter.style.fontSize = `${Math.random() * 9 + 5}px`;
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * 75 + 15;
        glitter.style.setProperty(
            "--glitter-x",
            `${Math.cos(angle) * distance}px`
        );
        glitter.style.setProperty(
            "--glitter-y",
            `${Math.sin(angle) * distance}px`
        );
        glitter.style.setProperty(
            "--glitter-rotation",
            `${Math.random() * 360}deg`
        );
        document.body.appendChild(glitter);
        glitter.addEventListener("animationend", function() {
            glitter.remove();
        });
    }
});
document.addEventListener("DOMContentLoaded", function () {
    const interruptor = document.getElementById("theme-switch");
    const html = document.documentElement;
    if (!interruptor) return;
    const temaSalvo = localStorage.getItem("tema-invertido");
    if (temaSalvo === "ativo") {
        html.classList.add("theme-inverted");
    }
    function atualizarInterruptor() {
        const ativado = html.classList.contains("theme-inverted");
        interruptor.setAttribute("aria-checked", String(ativado));
    }
    atualizarInterruptor();
    interruptor.addEventListener("click", function () {
        html.classList.toggle("theme-inverted");
        const ativado = html.classList.contains("theme-inverted");
        localStorage.setItem(
            "tema-invertido",
            ativado ? "ativo" : "inativo"
        );
        atualizarInterruptor();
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