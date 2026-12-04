type Resultado = "vitoria" | "empate" | "derrota";
type Classificacao = "Campeã" | "Competitiva" | "Em treinamento";

interface Equipe {
    nome: string;
    jogos: number;
    vitorias: number;
    empates: number;
    derrotas: number;
    pontos: number;
}

interface Partida {
    readonly id: number;
    rodada: string;
    pontosEquipe: number;
    pontosAdversario: number;
    adversario?: string;
}

const EQUIPE_PRINCIPAL = "Nordeste Camp";
const TOTAL_PARTIDAS_INICIAIS = 6;

const PONTOS_POR_RESULTADO: Record<Resultado, number> = {
    vitoria: 3,
    empate: 1,
    derrota: 0,
};

const VISUAL_RESULTADO: Record<Resultado, { texto: string; classes: string[] }> = {
    vitoria: { texto: "Vitória: 3 pontos", classes: ["bg-emerald-950/70", "text-emerald-100"] },
    derrota: { texto: "Derrota: 0 pontos", classes: ["bg-rose-950/70", "text-rose-100"] },
    empate: { texto: "Empate: 1 ponto", classes: ["bg-amber-950/70", "text-amber-100"] },
};

const equipes: Equipe[] = [
    { nome: "Nordeste Camp", jogos: 0, vitorias: 0, empates: 0, derrotas: 0, pontos: 0 },
    { nome: "Sertão Fighters", jogos: 0, vitorias: 0, empates: 0, derrotas: 0, pontos: 0 },
    { nome: "Bahia Titans", jogos: 0, vitorias: 0, empates: 0, derrotas: 0, pontos: 0 },
    { nome: "Agreste Force", jogos: 0, vitorias: 0, empates: 0, derrotas: 0, pontos: 0 },
];

const partidas: Partida[] = [];

function buscarEquipe(nomeEquipe: string | undefined): Equipe | null {
    return equipes.find((equipe) => equipe.nome === nomeEquipe) ?? null;
}

function calcularMedia(pontos: number, jogos: number): number {
    if (jogos === 0) {
        return 0;
    }
    return pontos / jogos;
}

function definirClassificacao(vitorias: number): Classificacao {
    if (vitorias >= 4) {
        return "Campeã";
    } else if (vitorias >= 2) {
        return "Competitiva";
    } else {
        return "Em treinamento";
    }
}

function calcularResultado(pontosEquipe: number, pontosAdversario: number): Resultado {
    if (pontosEquipe > pontosAdversario) {
        return "vitoria";
    } else if (pontosEquipe < pontosAdversario) {
        return "derrota";
    } else {
        return "empate";
    }
}

function inverterResultado(resultado: Resultado): Resultado {
    if (resultado === "vitoria") {
        return "derrota";
    }
    if (resultado === "derrota") {
        return "vitoria";
    }
    return "empate";
}

function lerNumero(valor: string | undefined): number | null {
    if (valor === undefined || valor.trim() === "") {
        return null;
    }
    const numero = Number(valor);
    return Number.isFinite(numero) ? numero : null;
}

function definirTexto(id: string, valor: string | number): void {
    const elemento = document.getElementById(id);
    if (elemento !== null) {
        elemento.textContent = String(valor);
    }
}

function lerPartidasDoDOM(): Partida[] {
    const lidas: Partida[] = [];

    for (let id = 1; id <= TOTAL_PARTIDAS_INICIAIS; id += 1) {
        const elemento = document.getElementById(`match-${id}`);
        if (elemento === null) {
            continue;
        }

        const pontosEquipe = lerNumero(elemento.dataset.teamScore);
        const pontosAdversario = lerNumero(elemento.dataset.opponentScore);
        if (pontosEquipe === null || pontosAdversario === null) {
            continue;
        }

        lidas.push({
            id,
            rodada: elemento.dataset.round ?? `Rodada ${id}`,
            pontosEquipe,
            pontosAdversario,
            adversario: elemento.dataset.opponentTeam,
        });
    }

    return lidas;
}

function aplicarResultado(equipe: Equipe, resultado: Resultado): void {
    equipe.jogos += 1;
    equipe.pontos += PONTOS_POR_RESULTADO[resultado];

    if (resultado === "vitoria") {
        equipe.vitorias += 1;
    } else if (resultado === "empate") {
        equipe.empates += 1;
    } else {
        equipe.derrotas += 1;
    }
}

function registrarPartida(partida: Partida): Resultado {
    const resultado = calcularResultado(partida.pontosEquipe, partida.pontosAdversario);
    const principal = buscarEquipe(EQUIPE_PRINCIPAL);
    const adversario = buscarEquipe(partida.adversario);

    if (principal !== null) {
        aplicarResultado(principal, resultado);
    }
    if (adversario !== null) {
        aplicarResultado(adversario, inverterResultado(resultado));
    }

    return resultado;
}

function mostrarResultadoNoCard(id: number, resultado: Resultado): void {
    const texto = document.getElementById(`match-${id}-result`);
    if (texto === null) {
        return;
    }
    const visual = VISUAL_RESULTADO[resultado];
    texto.textContent = visual.texto;
    texto.classList.add(...visual.classes);
}



function atualizarTabela(): void {
    const corpo = document.getElementById("team-standings");
    if (!(corpo instanceof HTMLTableSectionElement)) {
        return;
    }

    equipes.forEach((equipe, indice) => {
        const linha = corpo.rows.item(indice);
        if (linha === null) {
            return;
        }

        const valores = [equipe.jogos, equipe.vitorias, equipe.empates, equipe.derrotas, equipe.pontos];
        valores.forEach((valor, coluna) => {
            const celula = linha.cells.item(coluna + 1);
            if (celula !== null) {
                celula.textContent = String(valor);
            }
        });

        const resumo = linha.cells.item(0)?.querySelector("span");
        if (resumo) {
            resumo.textContent = `${equipe.jogos}J · ${equipe.vitorias}V · ${equipe.empates}E · ${equipe.derrotas}D`;
        }
    });
}

function atualizarIndicadores(placaresInformados: number): void {
    const principal = buscarEquipe(EQUIPE_PRINCIPAL);
    if (principal === null) {
        return;
    }

    const classificacao = definirClassificacao(principal.vitorias);

    definirTexto("reported-fixtures", placaresInformados);
    definirTexto("team-points", principal.pontos);
    definirTexto("team-wins", principal.vitorias);
    definirTexto("team-matches", principal.jogos);
    definirTexto("team-average", calcularMedia(principal.pontos, principal.jogos).toFixed(1));
    definirTexto("team-classification", classificacao);

    const individual = document.getElementById("solo-result");
    if (individual !== null) {
        definirTexto("solo-points", individual.dataset.points ?? "0");
        definirTexto("solo-wins", individual.dataset.wins ?? "0");
        definirTexto("solo-matches", individual.dataset.matches ?? "0");
    }

    console.log("Partidas consideradas:", placaresInformados);
    console.log("Pontos do Nordeste Camp:", principal.pontos);
    console.log("Classificação do Nordeste Camp:", classificacao);
}

function atualizarClassificacao(partidas: readonly Partida[]): void {
    for (const partida of partidas) {
        const resultado = registrarPartida(partida);
        mostrarResultadoNoCard(partida.id, resultado);
    }

    atualizarTabela();
    atualizarIndicadores(partidas.length);
}

function lerValor(id: string): string | null {
    const elemento = document.getElementById(id);
    if (elemento instanceof HTMLInputElement || elemento instanceof HTMLSelectElement) {
        return elemento.value;
    }
    return null;
}

function combinaFiltro(filtro: string, valor: string | undefined): boolean {
    return filtro === "all" || valor === filtro;
}

function filtrarCompeticoes(): void {
    const busca = lerValor("competition-search");
    const modalidade = lerValor("competition-mode");
    const jogo = lerValor("competition-game");
    const situacao = lerValor("competition-status");
    const lista = document.getElementById("competition-list");

    if (busca === null || modalidade === null || jogo === null || situacao === null || lista === null) {
        return;
    }

    const termoBusca = busca.trim().toLowerCase();
    let quantidadeVisivel = 0;

    for (const competicao of Array.from(lista.children)) {
        if (!(competicao instanceof HTMLElement)) {
            continue;
        }

        const mostrar =
            (competicao.dataset.search ?? "").toLowerCase().includes(termoBusca) &&
            combinaFiltro(modalidade, competicao.dataset.mode) &&
            combinaFiltro(jogo, competicao.dataset.game) &&
            combinaFiltro(situacao, competicao.dataset.status);

        competicao.hidden = !mostrar;
        if (mostrar) {
            quantidadeVisivel += 1;
        }
    }

    definirTexto("competition-count", quantidadeVisivel);
    document.getElementById("competition-empty")?.classList.toggle("hidden", quantidadeVisivel !== 0);
    console.log("Competições encontradas:", quantidadeVisivel);
}

type Validacao<T> = { sucesso: true; valor: T } | { sucesso: false; erro: string };
type TipoMensagem = "sucesso" | "erro";

function validarPlacar(texto: string, rotulo: string): Validacao<number> {
    if (texto.trim() === "") {
        return { sucesso: false, erro: `Informe os pontos ${rotulo}.` };
    }
    const numero = Number(texto);
    if (!Number.isSafeInteger(numero)) {
        return { sucesso: false, erro: `Os pontos ${rotulo} devem ser um número inteiro.` };
    }
    if (numero < 0) {
        return { sucesso: false, erro: `Os pontos ${rotulo} não podem ser negativos.` };
    }
    return { sucesso: true, valor: numero };
}

function mostrarMensagem(texto: string, tipo: TipoMensagem): void {
    const mensagem = document.getElementById("match-form-message");
    if (mensagem === null) {
        return;
    }
    mensagem.textContent = texto;
    mensagem.className = tipo === "sucesso" ? "mt-4 text-sm text-emerald-300" : "mt-4 text-sm text-rose-300";
}

function adicionarPartida(pontosEquipe: number, pontosAdversario: number): Resultado {
    const proximoId = partidas.reduce((maior, partida) => Math.max(maior, partida.id), 0) + 1;
    const partida: Partida = { id: proximoId, rodada: `Rodada ${proximoId}`, pontosEquipe, pontosAdversario };
    partidas.push(partida);
    return registrarPartida(partida);
}

function criarItemHistorico(partida: Partida): HTMLLIElement {
    const visual = VISUAL_RESULTADO[calcularResultado(partida.pontosEquipe, partida.pontosAdversario)];
    const item = document.createElement("li");
    item.className = `rounded-lg px-4 py-3 text-sm ${visual.classes.join(" ")}`;
    item.textContent = `${partida.rodada}: Nordeste Camp ${partida.pontosEquipe} x ${partida.pontosAdversario} adversário. ${visual.texto}`;
    return item;
}

function renderizarHistorico(): void {
    const lista = document.getElementById("match-history");
    if (lista === null) {
        return;
    }
    const registradas = partidas.filter((partida) => partida.id > TOTAL_PARTIDAS_INICIAIS);
    lista.replaceChildren(...registradas.map(criarItemHistorico));
    document.getElementById("match-history-empty")?.classList.toggle("hidden", registradas.length > 0);
}

function atualizarPainel(): void {
    atualizarTabela();
    atualizarIndicadores(partidas.length);
    renderizarHistorico();
}

function configurarFormularioPartida(): void {
    const formulario = document.getElementById("match-form");
    const campoEquipe = document.getElementById("match-team-score");
    const campoAdversario = document.getElementById("match-opponent-score");

    if (
        !(formulario instanceof HTMLFormElement) ||
        !(campoEquipe instanceof HTMLInputElement) ||
        !(campoAdversario instanceof HTMLInputElement)
    ) {
        return;
    }

    function rejeitar(campo: HTMLInputElement, erro: string): void {
        campo.setAttribute("aria-invalid", "true");
        mostrarMensagem(erro, "erro");
        campo.focus();
    }

    formulario.addEventListener("submit", (evento: Event) => {
        evento.preventDefault();
        campoEquipe.removeAttribute("aria-invalid");
        campoAdversario.removeAttribute("aria-invalid");

        const placarEquipe = validarPlacar(campoEquipe.value, "do Nordeste Camp");
        if (!placarEquipe.sucesso) {
            rejeitar(campoEquipe, placarEquipe.erro);
            return;
        }
        const placarAdversario = validarPlacar(campoAdversario.value, "do adversário");
        if (!placarAdversario.sucesso) {
            rejeitar(campoAdversario, placarAdversario.erro);
            return;
        }

        const resultado = adicionarPartida(placarEquipe.valor, placarAdversario.valor);
        atualizarPainel();
        formulario.reset();
        campoEquipe.focus();
        mostrarMensagem(`Partida registrada. ${VISUAL_RESULTADO[resultado].texto}.`, "sucesso");
    });
}

if (document.getElementById("team-standings") !== null) {
    partidas.push(...lerPartidasDoDOM());
    atualizarClassificacao(partidas);
    renderizarHistorico();
    configurarFormularioPartida();
}

const formularioFiltros = document.getElementById("competition-filters");
if (formularioFiltros !== null) {
    formularioFiltros.addEventListener("submit", (evento: Event) => {
        evento.preventDefault();
    });
    formularioFiltros.addEventListener("input", filtrarCompeticoes);
    formularioFiltros.addEventListener("change", filtrarCompeticoes);
    filtrarCompeticoes();
}

export { };