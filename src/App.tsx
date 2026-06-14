import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Terminal as TerminalIcon,
  LayoutGrid,
  User,
  Calendar,
  ArrowRight,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  Info,
  ChevronRight,
  Play,
  FileCode,
  Copy,
  Check,
  CodeXml,
  HelpCircle
} from 'lucide-react';

// Definitions for Terminal History entries
interface TerminalLine {
  id: string;
  text: string;
  type: 'input' | 'prompt' | 'output' | 'error' | 'success' | 'headline';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'modern' | 'terminal' | 'code'>('modern');

  // --- MODERN FORM STATES ---
  const [modernName, setModernName] = useState('');
  const [modernYear, setModernYear] = useState('');
  const [modernError, setModernError] = useState<string | null>(null);
  const [modernSubmitted, setModernSubmitted] = useState(false);
  const [calculatedResult, setCalculatedResult] = useState<{
    name: string;
    birthYear: number;
    ageIn2026: number;
  } | null>(null);

  // --- TERMINAL SIMULATOR STATES ---
  const [terminalHistory, setTerminalHistory] = useState<TerminalLine[]>([
    {
      id: 'init-1',
      text: 'Python 3.10.8 (main, AI Studio Workspace Environment)',
      type: 'headline',
    },
    {
      id: 'init-2',
      text: 'A iniciar projeto "calcular_idade_projeto"...\n',
      type: 'headline',
    },
    {
      id: 'prompt-1',
      text: 'Digite o seu nome completo: ',
      type: 'prompt',
    },
  ]);
  const [terminalStep, setTerminalStep] = useState<'NAME' | 'YEAR' | 'FINISHED'>('NAME');
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalName, setTerminalName] = useState('');
  const terminalBottomRef = useRef<HTMLDivElement>(null);
  const terminalInputRef = useRef<HTMLInputElement>(null);

  // Focus terminal input
  const focusTerminal = () => {
    if (terminalInputRef.current) {
      terminalInputRef.current.focus();
    }
  };

  // Keep terminal scrolled to bottom
  useEffect(() => {
    if (terminalBottomRef.current) {
      terminalBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [terminalHistory]);

  useEffect(() => {
    if (activeTab === 'terminal') {
      focusTerminal();
    }
  }, [activeTab]);

  // --- MODERN FORM VALIDATION & SUBMISSION ---
  const handleModernCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    if (!modernName.trim()) {
      setModernError('Por favor, introduza o seu nome completo.');
      return;
    }

    const yearNum = parseInt(modernYear, 10);
    if (isNaN(yearNum) || !/^\d+$/.test(modernYear)) {
      setModernError('Erro: Valor inválido. Por favor, introduza um número inteiro.');
      return;
    }

    if (yearNum < 1922 || yearNum > 2021) {
      setModernError('Erro: O ano deve estar obrigatoriamente entre 1922 e 2021.');
      return;
    }

    // Success calculation
    setModernError(null);
    const age2026 = 2026 - yearNum;

    setCalculatedResult({
      name: modernName.trim(),
      birthYear: yearNum,
      ageIn2026: age2026,
    });
    setModernSubmitted(true);
  };

  const handleModernReset = () => {
    setModernName('');
    setModernYear('');
    setModernError(null);
    setModernSubmitted(false);
    setCalculatedResult(null);
  };

  // --- TERMINAL SIMULATOR SUBMISSION ---
  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const command = terminalInput.trim();
    const rawInput = terminalInput; // preserve whitespaces for representation
    setTerminalInput('');

    if (terminalStep === 'FINISHED') {
      // If finished, any input acts as "clear/restart" command
      resetTerminal();
      return;
    }

    // Add user typed input to history
    const entryId = Math.random().toString(36).substring(4);
    setTerminalHistory((prev) => [
      ...prev,
      { id: `user-${entryId}`, text: rawInput, type: 'input' },
    ]);

    if (terminalStep === 'NAME') {
      if (!rawInput.trim()) {
        // Python's input() allows empty string but let's prompt again with a line
        setTerminalHistory((prev) => [
          ...prev,
          {
            id: `err-${entryId}`,
            text: 'Aviso: Nome vazio introduzido.',
            type: 'error',
          },
          {
            id: `prompt-${entryId}`,
            text: 'Digite o seu nome completo: ',
            type: 'prompt',
          },
        ]);
        return;
      }
      setTerminalName(rawInput);
      setTerminalStep('YEAR');
      setTerminalHistory((prev) => [
        ...prev,
        {
          id: `prompt-yr-${entryId}`,
          text: 'Digite o seu ano de nascimento (entre 1922 e 2021): ',
          type: 'prompt',
        },
      ]);
    } else if (terminalStep === 'YEAR') {
      const parsedYear = parseInt(command, 10);
      const isInteger = /^-?\d+$/.test(command);

      if (!isInteger) {
        setTerminalHistory((prev) => [
          ...prev,
          {
            id: `err-val-${entryId}`,
            text: 'Erro: Valor inválido. Por favor, introduza um número inteiro.',
            type: 'error',
          },
          {
            id: `prompt-yr-retry-${entryId}`,
            text: 'Digite o seu ano de nascimento (entre 1922 e 2021): ',
            type: 'prompt',
          },
        ]);
        return;
      }

      if (parsedYear < 1922 || parsedYear > 2021) {
        setTerminalHistory((prev) => [
          ...prev,
          {
            id: `err-range-${entryId}`,
            text: 'Erro: O ano deve estar obrigatoriamente entre 1922 e 2021.',
            type: 'error',
          },
          {
            id: `prompt-yr-retry-${entryId}`,
            text: 'Digite o seu ano de nascimento (entre 1922 e 2021): ',
            type: 'prompt',
          },
        ]);
        return;
      }

      // Valid birth year!
      const age2026 = 2026 - parsedYear;
      setTerminalStep('FINISHED');
      setTerminalHistory((prev) => [
        ...prev,
        {
          id: `blank-${entryId}`,
          text: '',
          type: 'output',
        },
        {
          id: `info-head-${entryId}`,
          text: '--- Informações do Utilizador ---',
          type: 'output',
        },
        {
          id: `info-name-${entryId}`,
          text: `Nome completo: ${terminalName}`,
          type: 'output',
        },
        {
          id: `info-age-${entryId}`,
          text: `Idade completada (ou a complementar) em 2026: ${age2026} anos`,
          type: 'success',
        },
        {
          id: `blank-end-${entryId}`,
          text: '\n[Programa terminado. Prima Enter ou digite qualquer tecla para reiniciar]',
          type: 'headline',
        },
      ]);
    }
  };

  const resetTerminal = () => {
    setTerminalHistory([
      {
        id: 'init-1',
        text: 'Python 3.10.8 (main, AI Studio Workspace Environment)',
        type: 'headline',
      },
      {
        id: 'init-2',
        text: 'A reiniciar "calcular_idade_projeto"...\n',
        type: 'headline',
      },
      {
        id: 'prompt-1',
        text: 'Digite o seu nome completo: ',
        type: 'prompt',
      },
    ]);
    setTerminalStep('NAME');
    setTerminalName('');
    setTerminalInput('');
    setTimeout(focusTerminal, 50);
  };

  // --- PYTHON CODE SNIPPET ---
  const pythonCode = `def calcular_idade_projeto():
    # 1. Receber o nome completo do utilizador
    nome_completo = input("Digite o seu nome completo: ")
    
    # 2. Laço de repetição para garantir que o ano de nascimento seja válido
    while True:
      ano_str = input("Digite o seu ano de nascimento (entre 1922 e 2021): ")
      
      try:
        # Tenta converter a entrada para um número inteiro
        ano_nascimento = int(ano_str)
        
        # Valida se o ano está dentro do intervalo estipulado
        if 1922 <= ano_nascimento <= 2021:
          break  # Ano válido! Sai do laço.
        else:
          print("Erro: O ano deve estar obrigatoriamente entre 1922 e 2021.")
          
      except ValueError:
        # Caso o utilizador não digite um número válido (letras, símbolos ou vazio)
        print("Erro: Valor inválido. Por favor, introduza um número inteiro.")

    # 3. Calcular a idade tomando 2026 como o ano de referência (conforme o enunciado)
    ano_atual = 2026
    idade = ano_atual - ano_nascimento

    # 4. Mostrar o resultado final no ecrã
    print("\\n--- Informações do Utilizador ---")
    print(f"Nome completo: {nome_completo}")
    print(f"Idade completada (ou a complementar) em {ano_atual}: {idade} anos")

# Executar o programa
if __name__ == "__main__":
    calcular_idade_projeto()`;

  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(pythonCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-800 flex flex-col justify-between font-sans selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* HEADER SECTION */}
      <header className="border-b border-slate-200 bg-white shadow-xs py-4 px-6 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <Calendar className="w-6 h-6" id="header-icon" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 font-display" id="app-title">
                Calculadora de Idade
              </h1>
              <p className="text-xs text-slate-500 font-mono">
                Projeto escolar • Ano de referência: 2026
              </p>
            </div>
          </div>

          {/* TABS SELECTOR */}
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/60 shadow-inner">
            <button
              id="tab-modern"
              onClick={() => setActiveTab('modern')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${
                activeTab === 'modern'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-white/50'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Interface Gráfica
            </button>
            <button
              id="tab-terminal"
              onClick={() => setActiveTab('terminal')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${
                activeTab === 'terminal'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-white/50'
              }`}
            >
              <TerminalIcon className="w-3.5 h-3.5" />
              Consola Interativa
            </button>
            <button
              id="tab-code"
              onClick={() => setActiveTab('code')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${
                activeTab === 'code'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-white/50'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              Código Fonte
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {activeTab === 'modern' && (
            <motion.div
              key="tab-modern-content"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="w-full flex justify-center"
            >
              {!modernSubmitted ? (
                /* FORM VIEW */
                <form
                  onSubmit={handleModernCalculate}
                  className="w-full max-w-xl bg-white border border-slate-200 shadow-xl rounded-2xl p-6 sm:p-8"
                  id="calculation-form"
                >
                  <div className="space-y-6">
                    <div className="text-center pb-2 border-b border-slate-100">
                      <h2 className="text-2xl font-bold tracking-tight text-slate-900 font-display">
                        Dados de Idade
                      </h2>
                      <p className="text-sm text-slate-500 mt-1">
                        Preencha o formulário para processar o cálculo seguro de idade.
                      </p>
                    </div>

                    {/* NAME FIELD */}
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 flex items-center gap-1.5" htmlFor="full-name">
                        <User className="w-4 h-4 text-slate-400" />
                        Nome Completo
                      </label>
                      <div className="relative">
                        <input
                          id="full-name"
                          type="text"
                          required
                          value={modernName}
                          onChange={(e) => {
                            setModernName(e.target.value);
                            if (modernError?.includes('nome')) setModernError(null);
                          }}
                          placeholder="Ex: João Manuel dos Santos"
                          className="w-full pl-3.5 pr-3.5 py-2.5 bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl transition-all duration-200 outline-none font-medium placeholder:text-slate-400 text-slate-800 text-base shadow-sm"
                        />
                      </div>
                    </div>

                    {/* YEAR OF BIRTH FIELD */}
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 flex items-center gap-1.5" htmlFor="birth-year">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        Ano de Nascimento
                      </label>
                      <div className="relative">
                        <input
                          id="birth-year"
                          type="text"
                          required
                          value={modernYear}
                          onChange={(e) => {
                            setModernYear(e.target.value);
                            if (modernError?.includes('ano') || modernError?.includes('Valor')) setModernError(null);
                          }}
                          placeholder="Digite um ano entre 1922 e 2021"
                          className="w-full pl-3.5 pr-3.5 py-2.5 bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl transition-all duration-200 outline-none font-medium placeholder:text-slate-400 text-slate-800 text-base shadow-sm"
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-500 px-1 pt-0.5">
                        <span className="flex items-center gap-1">
                          <Info className="w-3.5 h-3.5 text-indigo-500" />
                          Intervalo válido: 1922 a 2021
                        </span>
                        <span className="font-semibold text-indigo-600">Ref: 2026</span>
                      </div>
                    </div>

                    {/* ERROR ANIMATION CONTAINER */}
                    <AnimatePresence mode="wait">
                      {modernError && (
                        <motion.div
                          id="form-error-alert"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="bg-red-50 border-l-4 border-red-500 text-red-800 p-4 rounded-r-xl"
                        >
                          <div className="flex gap-2">
                            <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
                            <div>
                              <p className="text-sm font-medium">{modernError}</p>
                              <p className="text-xs text-red-600/90 mt-0.5">
                                A validação impede valores incorretos no programa.
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* SUBMIT BUTTON */}
                    <button
                      id="submit-calculation-btn"
                      type="submit"
                      className="w-full py-3 px-5 text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 font-bold rounded-xl shadow-md transition-all duration-150 flex items-center justify-center gap-2 mt-4 cursor-pointer"
                    >
                      <span>Validar e Calcular Idade</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                </form>
              ) : (
                /* RESULT VISUALIZATION */
                <motion.div
                  key="result"
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="w-full max-w-xl bg-white border border-slate-200 shadow-xl rounded-2xl p-6 sm:p-8 space-y-6"
                  id="results-view"
                >
                  <div className="text-center pb-4 border-b border-slate-100 flex flex-col items-center">
                    <div className="p-3 bg-emerald-50 rounded-full text-emerald-600 mb-2">
                      <CheckCircle2 className="w-8 h-8 animate-bounce" id="success-icon" />
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900 font-display">
                      Cálculo Concluído!
                    </h2>
                    <p className="text-sm text-slate-500">
                      O ano de nascimento foi validado com êxito pelo sistema.
                    </p>
                  </div>

                  {/* RESULT DETAIL DECK */}
                  <div className="space-y-4">
                    <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-100 space-y-3.5">
                      <div className="flex items-center justify-between border-b border-slate-200/50 pb-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">
                          Nome do Utilizador
                        </span>
                        <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full font-mono">
                          REGISTADO
                        </span>
                      </div>
                      <p className="text-lg font-bold text-slate-900 leading-tight">
                        {calculatedResult?.name}
                      </p>
                    </div>

                    {/* STATS BENTO GRID */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-100 flex flex-col justify-center">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono mb-1">
                          Ano Nascimento
                        </span>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-2xl font-bold text-slate-900 font-mono">
                            {calculatedResult?.birthYear}
                          </span>
                          <span className="text-xs text-slate-500">A.D.</span>
                        </div>
                      </div>

                      <div className="bg-indigo-50/30 p-4 rounded-xl border border-indigo-100/60 flex flex-col justify-center">
                        <span className="text-xs font-semibold uppercase tracking-wider text-indigo-500 font-mono mb-1">
                          Idade Completada
                        </span>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-3xl font-extrabold text-indigo-600 font-mono">
                            {calculatedResult?.ageIn2026}
                          </span>
                          <span className="text-xs text-indigo-700 font-medium">Anos (em 2026)</span>
                        </div>
                      </div>
                    </div>

                    {/* EXPLANATORY AND ADDITIONAL DETAILS */}
                    <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 space-y-2 text-xs">
                      <h4 className="font-bold text-slate-700 flex items-center gap-1.5 font-mono">
                        <CodeXml className="w-3.5 h-3.5 text-indigo-500" />
                        PROCESSO DA FÓRMULA PYTHON
                      </h4>
                      <p className="text-slate-600 leading-relaxed font-mono">
                        <span className="text-indigo-600 font-bold">idade</span> ={' '}
                        <span className="text-amber-600">2026 (ano_referencia)</span> - {calculatedResult?.birthYear}
                        <br />
                        <span className="text-indigo-600 font-bold">idade</span> = {calculatedResult?.ageIn2026} anos
                      </p>
                      <div className="pt-2 border-t border-slate-200/50 text-slate-500 mt-2">
                        <p>
                          Cálculo executado de forma segura de acordo com a lógica estrutural da função <code className="bg-slate-100 text-slate-800 px-1 py-0.5 rounded text-[11px] font-semibold">calcular_idade_projeto</code>.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* ACTION BUTTON TO RESTART */}
                  <button
                    id="restart-calculation-btn"
                    onClick={handleModernReset}
                    className="w-full py-3 px-5 text-slate-700 bg-slate-100 hover:bg-slate-150 active:bg-slate-200 border border-slate-200 font-semibold rounded-xl transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4 text-slate-500" />
                    <span>Efetuar Outro Cálculo</span>
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}

          {activeTab === 'terminal' && (
            <motion.div
              key="tab-terminal-content"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="w-full flex justify-center"
            >
              <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 shadow-2xl rounded-2xl overflow-hidden flex flex-col h-[520px]">
                {/* TERMINAL HEADER */}
                <div className="bg-slate-950 px-4 py-3 border-b border-indigo-950 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-red-500/85"></span>
                    <span className="w-3 h-3 rounded-full bg-amber-500/85"></span>
                    <span className="w-3 h-3 rounded-full bg-emerald-500/85"></span>
                    <span className="text-slate-400 font-mono text-xs ml-2 font-medium">terminal_calc.py</span>
                  </div>
                  <button
                    id="terminal-reset-btn"
                    onClick={resetTerminal}
                    className="flex items-center gap-1.5 px-2.5 py-1 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 rounded-lg text-[10px] font-mono tracking-tight transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    REINICIAR
                  </button>
                </div>

                {/* TERMINAL BODY / SCROLL VIEW */}
                <div
                  className="flex-1 p-5 overflow-y-auto font-mono text-[13px] md:text-sm leading-relaxed text-slate-300 space-y-1 select-text scrollbar"
                  onClick={focusTerminal}
                >
                  <div className="text-slate-500 text-xs pb-3 border-b border-slate-800 mb-3 select-none">
                    Clique em qualquer parte do terminal para focar a introdução de dados. Pode simular o laço de tentativas erradas!
                  </div>

                  {terminalHistory.map((line, idx) => {
                    if (line.type === 'headline') {
                      return (
                        <div key={line.id} className="text-indigo-400 font-bold whitespace-pre-line pb-1">
                          {line.text}
                        </div>
                      );
                    }
                    if (line.type === 'prompt') {
                      return (
                        <div key={line.id} className="inline block">
                          <span className="text-emerald-400 font-semibold">❯ </span>
                          <span className="text-slate-200">{line.text}</span>
                        </div>
                      );
                    }
                    if (line.type === 'input') {
                      return (
                        <div key={line.id} className="text-white font-bold pl-1 pb-1">
                          {line.text || ' '}
                        </div>
                      );
                    }
                    if (line.type === 'error') {
                      return (
                        <div key={line.id} className="text-red-400 font-semibold bg-red-950/35 border border-red-900/40 rounded-lg px-2.5 py-1 my-1">
                          {line.text}
                        </div>
                      );
                    }
                    if (line.type === 'success') {
                      return (
                        <div key={line.id} className="text-emerald-400 font-bold font-mono pl-1 text-[14px]">
                          {line.text}
                        </div>
                      );
                    }
                    // Standard raw output
                    return (
                      <div key={line.id} className="text-indigo-200/90 pl-1">
                        {line.text}
                      </div>
                    );
                  })}

                  {/* ACTIVE LINE WITH INPUT BLOCK */}
                  {terminalStep !== 'FINISHED' && (
                    <form onSubmit={handleTerminalSubmit} className="flex items-center w-full pt-1">
                      <span className="text-emerald-400 font-bold shrink-0">❯&nbsp;</span>
                      <input
                        ref={terminalInputRef}
                        id="terminal-cli-input"
                        type="text"
                        value={terminalInput}
                        onChange={(e) => setTerminalInput(e.target.value)}
                        className="flex-1 bg-transparent border-none outline-none focus:ring-0 focus:outline-none text-white font-bold p-0 font-mono h-5 selection:bg-slate-700"
                        placeholder="Escreva aqui..."
                        autoFocus
                        autoComplete="off"
                      />
                    </form>
                  )}

                  <div ref={terminalBottomRef} />
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'code' && (
            <motion.div
              key="tab-code-content"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="w-full flex justify-center"
            >
              <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 shadow-2xl rounded-2xl overflow-hidden flex flex-col h-[520px]">
                {/* TOOLBAR */}
                <div className="bg-slate-950 px-4 py-3 border-b border-slate-800/80 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-yellow-500/10 text-yellow-500 rounded-lg">
                      <FileCode className="w-4 h-4" />
                    </div>
                    <span className="text-slate-300 font-mono text-xs font-semibold">projeto.py</span>
                  </div>
                  <button
                    id="copy-code-btn"
                    onClick={copyToClipboard}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 rounded-lg text-xs font-mono tracking-tight transition-all duration-150"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>COPIADO</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>COPIAR</span>
                      </>
                    )}
                  </button>
                </div>

                {/* SCROLLABLE CODE BOX */}
                <div className="flex-1 p-5 overflow-y-auto font-mono text-[13px] leading-relaxed select-text bg-[#0d1117] text-slate-300 scrollbar">
                  <pre className="text-slate-200">
                    <code>{pythonCode}</code>
                  </pre>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* FOOTER FOOTPRINT */}
      <footer className="bg-white border-t border-slate-200 py-6 px-6 shrink-0 mt-8">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>Validação de segurança em conformidade com o enunciado.</span>
          </div>
          <div className="text-center sm:text-right font-mono">
            <span>Desenvolvido de acordo com a lógica do utilizador.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
