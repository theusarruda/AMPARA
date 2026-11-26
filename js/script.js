(function () {
  const d = document.documentElement,
    $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const get = (k) => {
      try {
        return localStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    set = (k, v) => {
      try {
        localStorage.setItem(k, v);
      } catch (e) {}
    };
  // Tema, fonte, contraste (RF12, RF13)
  d.dataset.theme =
    get("tema") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  if (get("contraste") === "high") d.dataset.contrast = "high";
  let fs = parseFloat(get("fonte")) || 1;
  d.style.setProperty("--fs", fs);
  const tbtn = $("#btn-tema");
  function iconeTema() {
    if (tbtn) {
      const dk = d.dataset.theme === "dark";
      tbtn.innerHTML = `<i class="bi bi-${dk ? "sun" : "moon"}" aria-hidden="true"></i>`;
      tbtn.setAttribute("aria-label", dk ? "Ativar tema claro" : "Ativar tema escuro");
    }
  }
  iconeTema();
  tbtn &&
    tbtn.addEventListener("click", () => {
      d.dataset.theme = d.dataset.theme === "dark" ? "light" : "dark";
      set("tema", d.dataset.theme);
      iconeTema();
    });
  function fonte(v) {
    fs = Math.min(1.4, Math.max(0.85, fs + v));
    d.style.setProperty("--fs", fs);
    set("fonte", fs);
  }
  $("#fonte-mais") && $("#fonte-mais").addEventListener("click", () => fonte(0.1));
  $("#fonte-menos") && $("#fonte-menos").addEventListener("click", () => fonte(-0.1));
  $("#btn-contraste") &&
    $("#btn-contraste").addEventListener("click", () => {
      const on = d.dataset.contrast === "high";
      if (on) delete d.dataset.contrast;
      else d.dataset.contrast = "high";
      set("contraste", on ? "" : "high");
    });
  // Saída rápida (RF07): clique ou Esc duas vezes
  const sair = () => location.replace("https://www.google.com.br");
  $("#saida") && $("#saida").addEventListener("click", sair);
  let ult = 0;
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const n = Date.now();
      if (n - ult < 600) sair();
      ult = n;
    }
  });
  // Voltar ao topo (RF11)
  const topo = $("#topo");
  addEventListener("scroll", () => topo && topo.classList.toggle("on", scrollY > 400));
  topo && topo.addEventListener("click", () => scrollTo({ top: 0 }));
  // Filtro de serviços (RF05)
  const ft = $("#f-tipo"),
    fp = $("#f-publico");
  if (ft && fp) {
    const itens = $$(".servico");
    function filtrar() {
      let n = 0;
      itens.forEach((i) => {
        const ok =
          (ft.value === "todos" || i.dataset.tipo === ft.value) &&
          (fp.value === "todos" || i.dataset.publico.split(" ").includes(fp.value));
        i.hidden = !ok;
        if (ok) n++;
      });
      $("#f-status").textContent = n
        ? `${n} serviço(s) encontrado(s).`
        : 'Nenhum serviço com esses filtros. Tente "Todos".';
    }
    ft.addEventListener("change", filtrar);
    fp.addEventListener("change", filtrar);
    filtrar();
  }
  // Quiz (RF08)
  const qz = $("#quiz");
  if (qz) {
    const Q = [
      [
        "Toda criança e adolescente tem direito a estudar?",
        [
          "Sim, a educação é um direito garantido pelo ECA",
          "Só quem tem boas notas",
          "Só quem pode pagar",
        ],
        0,
        "A escola é um direito de todas as crianças e adolescentes.",
      ],
      [
        "Quem pode ligar para o Disque 100?",
        [
          "Só adultos",
          "Qualquer pessoa, inclusive crianças e adolescentes",
          "Só quem tem certeza do caso",
        ],
        1,
        "A ligação é gratuita e qualquer pessoa pode fazer, mesmo com dúvida.",
      ],
      [
        "Se alguém te machuca ou te faz mal, a culpa é sua?",
        ["Sim, se eu errei", "Depende do dia", "Não. A responsabilidade é de quem agride"],
        2,
        "Nunca é culpa da criança ou do adolescente.",
      ],
      [
        "Em perigo agora, qual número chamar?",
        ["190", "Qualquer um", "Nenhum, esperar passar"],
        0,
        "O 190 é o número da Polícia Militar para emergências.",
      ],
      [
        "Crianças têm direito de brincar e descansar?",
        ["Não, é perda de tempo", "Sim, lazer e brincadeira são direitos", "Só nas férias"],
        1,
        "Brincar e descansar fazem parte do desenvolvimento.",
      ],
      [
        "Você pode contar para um adulto de confiança o que te preocupa?",
        [
          "Sim, e pode procurar ajuda mais de uma vez",
          "Não, é melhor ficar quieto",
          "Só depois de adulto",
        ],
        0,
        "Falar é o primeiro passo. Se um adulto não ajudar, procure outro.",
      ],
    ];
    let i = 0,
      pt = 0;
    function mostra() {
      const q = Q[i];
      qz.innerHTML = `<p class="mb-1 fw-bold">Pergunta ${i + 1} de ${Q.length}</p><h2 class="h4" id="qp" tabindex="-1">${q[0]}</h2><div>${q[1].map((o, k) => `<button class="opcao" data-k="${k}">${o}</button>`).join("")}</div><div id="fb" class="mt-3" role="status" aria-live="polite"></div>`;
      $("#qp").focus();
      $$(".opcao").forEach((b) =>
        b.addEventListener("click", () => {
          const k = +b.dataset.k,
            ok = k === q[2];
          $$(".opcao").forEach((x) => (x.disabled = true));
          $$(".opcao")[q[2]].classList.add("certa");
          if (!ok) b.classList.add("errada");
          if (ok) pt++;
          $("#fb").innerHTML =
            `<strong>${ok ? "Certo!" : "Quase lá."}</strong> ${q[3]}<br><button class="btn btn-ampara mt-3" id="prox">${i < Q.length - 1 ? "Próxima pergunta" : "Ver resultado"}</button>`;
          $("#prox").focus();
          $("#prox").addEventListener("click", () => {
            i++;
            i < Q.length ? mostra() : fim();
          });
        }),
      );
    }
    function fim() {
      qz.innerHTML = `<h2 class="h3" tabindex="-1" id="qp">Você acertou ${pt} de ${Q.length}</h2><p>${pt >= 5 ? "Muito bem! Você conhece seus direitos." : "Boa tentativa! Leia a página Seus direitos e tente de novo."}</p><a class="btn btn-ampara" href="direitos.html">Ler meus direitos</a> <button class="btn btn-outline-secondary" id="reinicia">Jogar de novo</button>`;
      $("#qp").focus();
      $("#reinicia").addEventListener("click", () => {
        i = 0;
        pt = 0;
        mostra();
      });
    }
    mostra();
  }
  // Formulário (RF10): máscara de telefone + validação Bootstrap
  const f = $("#form-contato");
  if (f) {
    const tel = $("#telefone");
    tel.addEventListener("input", () => {
      let v = tel.value.replace(/\D/g, "").slice(0, 11);
      tel.value =
        v.length > 10
          ? v.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3")
          : v.length > 6
            ? v.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3")
            : v.length > 2
              ? v.replace(/(\d{2})(\d{0,5})/, "($1) $2")
              : v;
    });
    const camp = [...f.elements].filter((e) => e.tagName !== "BUTTON");
    const val = (e) => {
      e.classList.remove("is-valid", "is-invalid");
      if (e.value === "" && !e.required) return;
      e.classList.add(e.checkValidity() ? "is-valid" : "is-invalid");
    };
    camp.forEach((e) => {
      e.addEventListener("blur", () => val(e));
      e.addEventListener("input", () => e.classList.contains("is-invalid") && val(e));
    });
    f.addEventListener("submit", (ev) => {
      ev.preventDefault();
      camp.forEach(val);
      if (f.checkValidity()) {
        f.hidden = true;
        $("#sucesso").hidden = false;
        $("#sucesso").focus();
      } else f.querySelector(".is-invalid").focus();
    });
  }
})();
