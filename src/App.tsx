/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { 
  motion, 
  AnimatePresence 
} from 'motion/react';
import { 
  Calendar, 
  MapPin, 
  Users, 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  Phone, 
  Mail, 
  User, 
  Sparkles, 
  Info, 
  Database,
  ArrowRight,
  ShieldCheck,
  Award,
  Video,
  Ticket,
  ExternalLink,
  Copy,
  Check
} from 'lucide-react';

// =========================================================================
// 1. CREDENCIAIS DO SUPABASE (Configuração Requerida)
// Substitua as strings abaixo pelas credenciais do seu projeto Supabase.
// Os dados serão gravados em uma tabela chamada 'inscricoes'.
// =========================================================================
const SUPABASE_URL = (import.meta as any).env?.VITE_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || "";

// Inicialização segura do cliente Supabase para o ambiente de demonstração
let supabase: any = null;
try {
  if (
    SUPABASE_URL && 
    SUPABASE_URL !== "SUA_SUPABASE_URL_AQUI" && 
    SUPABASE_ANON_KEY && 
    SUPABASE_ANON_KEY !== "SUA_SUPABASE_ANON_KEY_AQUI"
  ) {
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
} catch (error) {
  console.error("Supabase Initialization Error:", error);
}

interface RegistrationFormData {
  nome: string;
  email: string;
  whatsapp: string;
  tipo: 'Presencial' | 'Online';
}

interface SavedRegistration {
  id: string;
  nome_completo: string;
  email: string;
  whatsapp: string;
  tipo_participacao: 'Presencial' | 'Online';
  created_at: string;
}

export default function App() {
  // Estados do Formulário
  const [formData, setFormData] = useState<RegistrationFormData>({
    nome: '',
    email: '',
    whatsapp: '',
    tipo: 'Online',
  });

  // Estados de Validação e Envio
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [submissionType, setSubmissionType] = useState<'real_supabase' | 'local_sandbox'>('local_sandbox');
  const [registeredData, setRegisteredData] = useState<SavedRegistration | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [showLookup, setShowLookup] = useState(false);
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupResult, setLookupResult] = useState<SavedRegistration | null>(null);
  const [lookupError, setLookupError] = useState('');

  // Contador Regressivo para o Evento: 15 de Outubro de 2026 às 09:00:00 UTC-3
  const [timeLeft, setTimeLeft] = useState({
    dias: '00',
    horas: '00',
    minutos: '00',
    segundos: '00'
  });

  useEffect(() => {
    const targetDate = new Date('2026-10-15T09:00:00-03:00').getTime();

    const updateCountdown = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference <= 0) {
        setTimeLeft({ dias: '00', horas: '00', minutos: '00', segundos: '00' });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({
        dias: days.toString().padStart(2, '0'),
        horas: hours.toString().padStart(2, '0'),
        minutos: minutes.toString().padStart(2, '0'),
        segundos: seconds.toString().padStart(2, '0')
      });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Máscara inteligente para o campo de WhatsApp brasileiro (e.g. (11) 99999-9999 ou (11) 9999-9999)
  const formatPhoneNumber = (value: string) => {
    if (!value) return value;
    // Remove tudo que não for dígito
    const numbers = value.replace(/\D/g, '');
    const size = numbers.length;

    if (size === 0) return '';
    if (size <= 2) return `(${numbers}`;
    if (size <= 6) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    if (size <= 10) return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 6)}-${numbers.slice(6)}`;
    // Celulares com 9 dígitos
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    // Limita o tamanho máximo do telefone formatado
    if (formatted.length <= 15) {
      setFormData(prev => ({ ...prev, whatsapp: formatted }));
      if (errors.whatsapp) {
        setErrors(prev => ({ ...prev, whatsapp: '' }));
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Validação simples dos dados do formulário
  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    // Validação de Nome completo (mínimo de 3 caracteres e pelo menos duas palavras)
    const nomeLimpo = formData.nome.trim();
    if (!nomeLimpo) {
      newErrors.nome = 'Por favor, insira seu nome completo.';
    } else {
      const parts = nomeLimpo.split(/\s+/);
      if (parts.length < 2) {
        newErrors.nome = 'Por favor, insira nome e sobrenome.';
      } else if (nomeLimpo.length < 4) {
        newErrors.nome = 'O nome está muito curto.';
      }
    }

    // Validação de E-mail
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = 'E-mail é obrigatório.';
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Insira um formato de e-mail válido.';
    }

    // Validação de WhatsApp (Mínimo de 10 dígitos numéricos para DDD + telefone)
    const numbersOnly = formData.whatsapp.replace(/\D/g, '');
    if (!formData.whatsapp) {
      newErrors.whatsapp = 'O número de WhatsApp é obrigatório.';
    } else if (numbersOnly.length < 10) {
      newErrors.whatsapp = 'Insira um número válido com DDD (mínimo 10 dígitos).';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Manipulador principal de envio
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setStatus('submitting');
    setErrorMessage('');

    const submissionPayload = {
      nome: formData.nome.trim(),
      email: formData.email.trim().toLowerCase(),
      whatsapp: formData.whatsapp,
      tipo: formData.tipo
    };

    // =========================================================================
    // COMO OS DADOS DO FORMULÁRIO SÃO INTEGRADOS AO SUPABASE:
    // O script tenta utilizar o SDK do Supabase inicializado através de credenciais.
    // Se as credenciais válidas não estiverem presentes, o sistema salva os dados
    // em um sandbox visual (LocalStorage) permitindo testes imediatos no preview.
    // =========================================================================
    try {
      if (supabase) {
        // Envio real para o Supabase (Tabela 'inscricoes')
        const { data, error } = await supabase
          .from('inscricoes')
          .insert([
            {
              nome_completo: submissionPayload.nome,
              email: submissionPayload.email,
              whatsapp: submissionPayload.whatsapp,
              tipo_participacao: submissionPayload.tipo,
              created_at: new Date().toISOString()
            }
          ])
          .select();

        if (error) {
          throw error;
        }

        // Recupera o ID gerado pelo Supabase
        const mockId = data && data[0]?.id ? String(data[0].id) : `SUP-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
        
        setRegisteredData({
          id: mockId,
          nome_completo: submissionPayload.nome,
          email: submissionPayload.email,
          whatsapp: submissionPayload.whatsapp,
          tipo_participacao: submissionPayload.tipo,
          created_at: new Date().toISOString()
        });

        setSubmissionType('real_supabase');
      } else {
        // Simulador de salvamento local (Caso não configuradas as chaves)
        // Isso garante que o usuário consiga testar o formulário diretamente no navegador
        await new Promise(resolve => setTimeout(resolve, 1200)); // Simula latência de rede

        const sampleId = `NEX-${Math.floor(100000 + Math.random() * 900000)}`;
        const localInscricoes = JSON.parse(localStorage.getItem('event_enrollments') || '[]');
        
        // Verifica se o e-mail já foi registrado no local storage
        const emailDuplicado = localInscricoes.some((item: SavedRegistration) => item.email === submissionPayload.email);
        if (emailDuplicado) {
          throw new Error('Este e-mail já possui uma inscrição ativa no nosso sistema.');
        }

        const novaInscricao: SavedRegistration = {
          id: sampleId,
          nome_completo: submissionPayload.nome,
          email: submissionPayload.email,
          whatsapp: submissionPayload.whatsapp,
          tipo_participacao: submissionPayload.tipo,
          created_at: new Date().toISOString()
        };

        localInscricoes.push(novaInscricao);
        localStorage.setItem('event_enrollments', JSON.stringify(localInscricoes));

        setRegisteredData(novaInscricao);
        setSubmissionType('local_sandbox');
      }

      setStatus('success');
      // Limpa dados de formulário após sucesso
      setFormData({
        nome: '',
        email: '',
        whatsapp: '',
        tipo: 'Online',
      });
    } catch (err: any) {
      console.error('Submission error:', err);
      setStatus('error');
      setErrorMessage(err.message || 'Código de rede inválido ou falha ao se comunicar com o banco de dados. Verifique a estrutura da sua tabela ou conexão.');
    }
  };

  // Copiar o código/ID de inscrição para a área de transferência
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  // Buscar uma inscrição salva (Consulta de Ingresso)
  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setLookupResult(null);

    const emailToSearch = lookupEmail.trim().toLowerCase();
    if (!emailToSearch) {
      setLookupError('Insira um e-mail cadastrado.');
      return;
    }

    // Busca no Sandbox Local Storage primeiro
    const localEnrollments = JSON.parse(localStorage.getItem('event_enrollments') || '[]');
    const match = localEnrollments.find((item: SavedRegistration) => item.email === emailToSearch);

    if (match) {
      setLookupResult(match);
    } else {
      setLookupError('Nenhuma inscrição encontrada para o e-mail fornecido neste sandbox local.');
    }
  };

  return (
    <div className="min-h-screen frosted-mesh-bg text-slate-100 flex flex-col justify-between overflow-x-hidden relative selection:bg-blue-500 selection:text-slate-950 font-sans">
      
      {/* Mesh glows are already embedded beautifully in our frosted-mesh-bg, 
          but we are keeping extra subtle accents for spectacular layout depth */}
      <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[100px] pointer-events-none -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-teal-600/10 rounded-full blur-[130px] pointer-events-none -z-10" />

      {/* Header / Barra de Identificação */}
      <header className="border-b border-white/10 bg-black/40 backdrop-blur-md sticky top-0 z-40 px-4 py-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-linear-to-tr from-blue-600 to-teal-400 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Sparkles className="h-5 w-5 text-slate-950" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight bg-linear-to-r from-blue-400 to-teal-300 bg-clip-text text-transparent">
                NEXUS DEV SUMMIT
              </h1>
              <p className="text-[10px] font-mono text-slate-300/80 uppercase tracking-widest leading-none">
                October 15 - 17, 2026
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Status Indicador do Banco Secundário */}
            <div 
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono border ${
                supabase 
                  ? 'border-blue-500/20 bg-blue-500/10 text-blue-400' 
                  : 'border-amber-500/20 bg-amber-500/10 text-amber-400'
              }`}
              title={supabase ? "Conectado ao seu Supabase remoto" : "Modo demonstração com armazenamento local"}
            >
              <Database className="h-3.5 w-3.5 animate-pulse" />
              <span>
                {supabase ? 'Supabase Ativo' : 'Sandbox Ativo'}
              </span>
            </div>

            <button
              id="btn-toggle-lookup"
              onClick={() => setShowLookup(!showLookup)}
              className="text-xs font-medium text-slate-200 hover:text-blue-400 transition-colors py-1 px-3 rounded-lg border border-white/15 hover:border-blue-500/30 bg-white/5"
            >
              {showLookup ? 'Formulário de Inscrição' : 'Consultar Ingresso'}
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 flex-1 w-full flex items-center">
        
        <AnimatePresence mode="wait">
          {showLookup ? (
            /* ================= CONSULTA DE INGRESSO ================= */
            <motion.div
              key="lookup-panel"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-xl mx-auto"
            >
              <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-4 right-4 text-[10px] font-mono text-slate-500">
                  SANDBOX LOOKUP v1.0
                </div>

                <div className="text-center mb-6">
                  <div className="h-12 w-12 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-3 border border-white/10">
                    <Ticket className="h-6 w-6 text-blue-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-100">Consultar Inscrição</h3>
                  <p className="text-sm text-slate-400 mt-1">Insira seu e-mail cadastrado para visualizar seu ingresso</p>
                </div>

                <form onSubmit={handleLookup} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                      Endereço de E-mail
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                        <Mail className="h-5 w-5" />
                      </span>
                      <input
                        id="lookup-email-input"
                        type="email"
                        value={lookupEmail}
                        onChange={(e) => setLookupEmail(e.target.value)}
                        placeholder="seuemail@exemplo.com"
                        className="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-slate-100 placeholder:text-slate-600 text-sm"
                      />
                    </div>
                  </div>

                  {lookupError && (
                    <div className="flex items-start gap-3 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                      <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                      <span>{lookupError}</span>
                    </div>
                  )}

                  <button
                    id="btn-submit-lookup"
                    type="submit"
                    className="w-full bg-linear-to-r from-blue-500 to-teal-500 hover:from-blue-600 hover:to-teal-600 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-lg hover:shadow-blue-500/10 cursor-pointer flex items-center justify-center gap-2 text-sm"
                  >
                    Buscar Cadastro
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>

                {/* Resultado da busca */}
                {lookupResult && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-6 border-t border-white/10 pt-6 space-y-4"
                  >
                    <div className="bg-black/50 rounded-2xl border border-white/10 p-5 relative overflow-hidden">
                      <div className="absolute right-0 top-0 bottom-0 w-2.5 bg-blue-500" />
                      <div className="flex justify-between items-start mb-3">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                          lookupResult.tipo_participacao === 'Presencial' 
                            ? 'bg-blue-500/15 text-blue-400' 
                            : 'bg-indigo-500/15 text-indigo-400'
                        }`}>
                          {lookupResult.tipo_participacao === 'Presencial' ? 'Ingresso Presencial' : 'Acesso Online'}
                        </span>
                        <span className="text-xs font-mono text-slate-400">ID: {lookupResult.id}</span>
                      </div>

                      <h4 className="text-lg font-bold text-slate-100">{lookupResult.nome_completo}</h4>
                      <div className="grid grid-cols-2 gap-3 mt-4 text-xs font-medium text-slate-400">
                        <div>
                          <p className="text-[10px] uppercase text-slate-500 leading-none">E-MAIL</p>
                          <p className="text-slate-300 mt-1 truncate">{lookupResult.email}</p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase text-slate-500 leading-none">WHATSAPP</p>
                          <p className="text-slate-300 mt-1">{lookupResult.whatsapp}</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          ) : status === 'success' && registeredData ? (
            /* ================= TICKET DE SUCESSO ================= */
            <motion.div
              key="success-ticket"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4, type: "spring", damping: 20 }}
              className="w-full max-w-2xl mx-auto"
            >
              <div className="text-center mb-8">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 mb-4 animate-bounce">
                  <CheckCircle className="h-8 w-8" />
                </div>
                <h2 className="text-3xl font-extrabold text-slate-100 tracking-tight">
                  Inscrição Confirmada!
                </h2>
                <p className="text-sm text-slate-300 mt-2 max-w-md mx-auto">
                  Parabéns! Sua participação no <span className="text-blue-400 font-semibold">Nexus Dev Summit 2026</span> foi registrada com sucesso.
                </p>

                {submissionType === 'local_sandbox' && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs rounded-lg mt-3 font-mono">
                    <Info className="h-3.5 w-3.5" />
                    <span>Salvo no Sandbox do Navegador local.</span>
                  </div>
                )}
              </div>

              {/* Ingresso Físico Virtual com Visual Glass */}
              <div className="glass-card rounded-3xl overflow-hidden relative shadow-2xl flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-white/10">
                
                {/* Linha Tracejada Decorativa de Recorte de Ingresso */}
                <div className="absolute right-1/4 top-0 bottom-0 w-[2px] border-l-2 border-dashed border-white/15 hidden md:block" />
                
                {/* Corpo do Ingresso */}
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
                  <div>
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h4 className="text-[10px] font-mono text-blue-400 uppercase tracking-widest font-bold">
                          CONVITE EXCLUSIVO
                        </h4>
                        <h3 className="text-2xl font-black text-slate-100 tracking-tight mt-1">
                          NEXUS DEV SUMMIT &apos;26
                        </h3>
                      </div>
                      <Award className="h-7 w-7 text-blue-400 shrink-0" />
                    </div>

                    <div className="mt-8 space-y-1">
                      <p className="text-xs text-slate-500 uppercase tracking-wider">PARTICIPANTE</p>
                      <p className="text-xl font-bold text-slate-100 uppercase tracking-wide">
                        {registeredData.nome_completo}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-4 text-xs">
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider">TIPO DE ACESSO</p>
                      <p className={`font-bold mt-1 uppercase ${
                        registeredData.tipo_participacao === 'Presencial' 
                          ? 'text-blue-400' 
                          : 'text-indigo-400'
                      }`}>
                        {registeredData.tipo_participacao === 'Presencial' ? '★ PRESENCIAL VIP' : '✦ ONLINE STREAM'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider">LOCALIZAÇÃO</p>
                      <p className="text-slate-300 font-semibold mt-1">
                        {registeredData.tipo_participacao === 'Presencial' ? 'CID, São Paulo - SP' : 'Canal Virtual Nexus'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Lateral do Ingresso / Canhoto */}
                <div className="p-6 md:w-56 bg-white/2 flex flex-col justify-between items-center sm:items-stretch gap-6 text-center md:text-left relative">
                  
                  {/* Círculos semicirculares para simular rasgo de ingresso ticket */}
                  <div className="absolute top-1/2 -left-3 h-6 w-6 rounded-full bg-slate-950 border border-white/10 hidden md:block" />
                  
                  <div className="w-full space-y-4">
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider leading-none">DATA DO EVENTO</p>
                      <p className="text-sm font-bold text-slate-200">15-17 Out, 2026</p>
                      <p className="text-[10px] text-slate-500">Início: 09h00 (BRT)</p>
                    </div>

                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider leading-none">CÓDIGO DIGITAL</p>
                      <div className="flex items-center gap-1.5 justify-center md:justify-start">
                        <span className="text-xs font-mono text-slate-300 font-bold">{registeredData.id}</span>
                        <button
                          id="btn-copy-ticket-id"
                          onClick={() => copyToClipboard(registeredData.id)}
                          className="p-1 rounded-sm hover:bg-white/10 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                          title="Copiar código de inscrição"
                        >
                          {copiedId ? <Check className="h-3 w-3 text-blue-400" /> : <Copy className="h-3 w-3" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Código de barras de simulação tecnológica */}
                  <div className="w-full">
                    <div className="bg-slate-950/80 p-2 rounded-lg border border-white/10 flex flex-col items-center gap-1.5 opacity-90">
                      {/* Simulação de barras com barras com divs */}
                      <div className="h-10 w-full flex items-center justify-between pointer-events-none px-1">
                        {[4, 2, 8, 1, 6, 2, 4, 3, 7, 2, 8, 1, 4, 6, 2, 5, 2, 8, 4, 1, 6, 2, 3].map((val, idx) => (
                          <div 
                            key={idx} 
                            style={{ width: `${val * 1.5}px` }} 
                            className={`h-full ${idx % 3 === 0 ? 'bg-slate-400' : 'bg-slate-700'}`} 
                          />
                        ))}
                      </div>
                      <span className="text-[9px] font-mono text-slate-500">2026-NEXUS-SUMMIT-{registeredData.id}</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Ações pós-inscrição */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
                <button
                  id="btn-success-register-new"
                  onClick={() => setStatus('idle')}
                  className="w-full sm:w-auto px-6 py-3 bg-white/10 border border-white/10 hover:border-white/20 hover:bg-white/15 rounded-xl font-semibold text-slate-200 transition-all text-sm cursor-pointer"
                >
                  Registrar Nova Inscrição
                </button>
                <a
                  href="https://supabase.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full sm:w-auto px-6 py-3 bg-linear-to-r from-teal-500/10 to-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl font-semibold text-sm hover:bg-blue-500/10 transition-all text-center flex items-center justify-center gap-2"
                >
                  Saiba mais sobre o Supabase
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </motion.div>
          ) : (
            /* ================= PAINEL DE INSCRIÇÃO PRINCIPAL (2 COLUNAS) ================= */
            <motion.div
              key="registration-panel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 w-full items-start"
            >
              
              {/* Coluna Esquerda: Informações de Contexto do Evento */}
              <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
                
                {/* Badges do Evento */}
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 text-white font-mono text-xs rounded-full font-semibold uppercase tracking-wider">
                  <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                  <span>Inscrições Abertas</span>
                </div>

                <div className="space-y-3">
                  <span className="text-xs font-mono text-slate-400 tracking-wider">CONEXÃO DIGITAL 2026</span>
                  <h2 className="text-4xl sm:text-5xl font-black text-slate-100 tracking-tight leading-none">
                    DevCon Nexus <br/>
                    <span className="bg-linear-to-r from-blue-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent">
                      Summit 2026
                    </span>
                  </h2>
                  <p className="text-sm sm:text-base text-slate-300 max-w-lg font-medium leading-relaxed">
                    Participe do maior encontro de tecnologia e inovação do ano. Palestras exclusivas com líderes do mercado global, insights de big-techs e workshops de nível mundial.
                  </p>
                </div>

                {/* Bloco de Data, Localização e Informações de Grade */}
                <div className="glass-card rounded-3xl p-5 space-y-4">
                  <div className="flex items-start gap-3.5">
                    <Calendar className="h-5.5 w-5.5 text-blue-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-semibold uppercase text-slate-400 leading-none">DATA</h4>
                      <p className="text-slate-100 text-sm font-semibold mt-1">15 Out, 2026</p>
                      <p className="text-xs text-slate-400 leading-none mt-1">Quinta, Sexta e Sábado • Das 09h00 às 18h00</p>
                    </div>
                  </div>

                  <div className="h-[1px] bg-white/10" />

                  <div className="flex items-start gap-3.5">
                    <MapPin className="h-5.5 w-5.5 text-blue-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-semibold uppercase text-slate-400 leading-none">LOCAL</h4>
                      <p className="text-slate-100 text-sm font-semibold mt-1">São Paulo, SP</p>
                      <p className="text-xs text-slate-400">Av. Paulista • Evento Híbrido com Transmissão Online</p>
                    </div>
                  </div>

                  <div className="h-[1px] bg-white/10" />

                  <div className="flex items-center gap-4 bg-white/3 p-3 rounded-2xl border border-white/5">
                    <div className="flex -space-x-2 overflow-hidden shrink-0">
                      {/* Avatares representativos do evento */}
                      {[
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100&q=80',
                        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&h=100&q=80',
                        'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=100&h=100&q=80',
                      ].map((src, i) => (
                        <img 
                          key={i} 
                          className="inline-block h-7 w-7 rounded-full ring-2 ring-slate-950 object-cover" 
                          src={src} 
                          alt="Speaker"
                          referrerPolicy="no-referrer"
                        />
                      ))}
                    </div>
                    <p className="text-xs font-medium text-slate-300 leading-tight">
                      +450 inscritos hoje • Vagas presenciais extremamente exclusivas.
                    </p>
                  </div>
                </div>

                {/* Contador Regressivo Estiloso */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    CONTAGEM REGRESSIVA PARA O EVENTO
                  </h4>
                  <div className="grid grid-cols-4 gap-2 font-mono max-w-sm">
                    {[
                      { label: 'DIAS', value: timeLeft.dias },
                      { label: 'HORAS', value: timeLeft.horas },
                      { label: 'MINUTOS', value: timeLeft.minutos },
                      { label: 'SEGUNDOS', value: timeLeft.segundos },
                    ].map((item, index) => (
                      <div key={index} className="glass-pill rounded-2xl p-2.5 text-center flex flex-col justify-center">
                        <span className="text-xl sm:text-2xl font-black text-slate-100 leading-tight">{item.value}</span>
                        <span className="text-[8px] font-bold text-slate-400 tracking-wider uppercase mt-1 leading-none">{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Coluna Direita: O Formulário de Cadastro */}
              <div className="lg:col-span-7">
                <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-2xl relative">
                  
                  {/* Decorative Border Glow */}
                  <div className="absolute top-0 inset-x-0 h-1 bg-linear-to-r from-blue-500/40 via-sky-500/40 to-teal-500/40 rounded-t-3xl" />

                  {/* Cabeçalho do Formulário */}
                  <div className="mb-6">
                    <h3 className="text-xl sm:text-2xl font-bold text-slate-100 flex items-center gap-2">
                      <Award className="h-6 w-6 text-blue-400" />
                      Inscrição no Evento
                    </h3>
                    <p className="text-sm text-slate-300 mt-1">Preencha seus dados para garantir seu ingresso oficial.</p>
                  </div>

                  {/* Estado de Erro de Envio Geral */}
                  {status === 'error' && (
                    <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 text-red-300 text-sm rounded-2xl mb-6">
                      <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <h4 className="font-bold leading-none">Erro ao enviar inscrição</h4>
                        <p className="text-xs text-red-300/80 leading-relaxed">{errorMessage}</p>
                      </div>
                    </div>
                  )}

                  {/* Formulário Principal */}
                  <form onSubmit={handleSubmit} className="space-y-5">
                    
                    {/* Campo: Nome Completo */}
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label htmlFor="nome-input" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Nome Completo
                        </label>
                        {errors.nome && (
                          <span className="text-[10px] text-red-400 font-medium">{errors.nome}</span>
                        )}
                      </div>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                          <User className="h-4.5 w-4.5" />
                        </span>
                        <input
                          id="nome-input"
                          type="text"
                          name="nome"
                          value={formData.nome}
                          onChange={handleInputChange}
                          placeholder="Ex: João da Silva Santos"
                          className={`w-full glass-input ${
                            errors.nome ? 'border-red-500/50 focus:border-red-500' : ''
                          } rounded-xl py-3 pl-11 pr-4 text-sm`}
                        />
                      </div>
                    </div>

                    {/* Campo: E-mail */}
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label htmlFor="email-input" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Endereço de E-mail
                        </label>
                        {errors.email && (
                          <span className="text-[10px] text-red-400 font-medium">{errors.email}</span>
                        )}
                      </div>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                          <Mail className="h-4.5 w-4.5" />
                        </span>
                        <input
                          id="email-input"
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="exemplo@canal.com"
                          className={`w-full glass-input ${
                            errors.email ? 'border-red-500/50 focus:border-red-500' : ''
                          } rounded-xl py-3 pl-11 pr-4 text-sm`}
                        />
                      </div>
                    </div>

                    {/* Campo: WhatsApp */}
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label htmlFor="whatsapp-input" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          WhatsApp
                        </label>
                        {errors.whatsapp && (
                          <span className="text-[10px] text-red-400 font-medium">{errors.whatsapp}</span>
                        )}
                      </div>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                          <Phone className="h-4.5 w-4.5" />
                        </span>
                        <input
                          id="whatsapp-input"
                          type="tel"
                          name="whatsapp"
                          value={formData.whatsapp}
                          onChange={handlePhoneChange}
                          placeholder="(11) 99999-9999"
                          className={`w-full glass-input ${
                            errors.whatsapp ? 'border-red-500/50 focus:border-red-500' : ''
                          } rounded-xl py-3 pl-11 pr-4 text-sm`}
                        />
                      </div>
                    </div>

                    {/* Campo: Tipo de Participação (Card Selector Interativo) */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                        Tipo de Participação
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        
                        {/* Opção Online */}
                        <div
                          id="option-online-card"
                          onClick={() => setFormData(prev => ({ ...prev, tipo: 'Online' }))}
                          className={`border rounded-xl p-3.5 cursor-pointer flex flex-col justify-between transition-all relative overflow-hidden ${
                            formData.tipo === 'Online'
                              ? 'border-blue-500 bg-blue-500/10 text-blue-400 shadow-md shadow-blue-500/5'
                              : 'border-white/10 hover:border-white/20 hover:bg-white/5 bg-white/3 text-slate-400'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-sm">Online</span>
                            <Video className={`h-4.5 w-4.5 ${formData.tipo === 'Online' ? 'text-blue-400' : 'text-slate-500'}`} />
                          </div>
                          <p className="text-[10px] text-slate-400 mt-2 leading-tight">Transmissão em Full HD + Perguntas ao vivo</p>
                          <span className="text-[9px] font-bold text-slate-500 mt-1 uppercase">Vagas Ilimitadas</span>
                        </div>

                        {/* Opção Presencial */}
                        <div
                          id="option-presencial-card"
                          onClick={() => setFormData(prev => ({ ...prev, tipo: 'Presencial' }))}
                          className={`border rounded-xl p-3.5 cursor-pointer flex flex-col justify-between transition-all relative overflow-hidden ${
                            formData.tipo === 'Presencial'
                              ? 'border-blue-500 bg-blue-500/10 text-blue-400 shadow-md shadow-blue-500/5'
                              : 'border-white/10 hover:border-white/20 hover:bg-white/5 bg-white/3 text-slate-400'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-sm">Presencial</span>
                            <Users className={`h-4.5 w-4.5 ${formData.tipo === 'Presencial' ? 'text-blue-400' : 'text-slate-500'}`} />
                          </div>
                          <p className="text-[10px] text-slate-400 mt-2 leading-tight">Centro de Eventos CID Paulista, São Paulo</p>
                          <span className="text-[9px] font-bold text-blue-400 mt-1 uppercase tracking-wide">Vagas Limitadas</span>
                        </div>

                      </div>
                    </div>

                    {/* Disclaimer de Privacidade e Confiança do Supabase */}
                    <div className="flex items-start gap-2.5 bg-white/3 border border-white/5 rounded-xl p-3 text-[11px] text-slate-400 leading-relaxed justify-center">
                      <ShieldCheck className="h-4.5 w-4.5 text-blue-400 mt-0.5 shrink-0" />
                      <p>
                        Seus dados estão protegidos. Ao clicar em enviar, os dados serão gravados com criptografia na tabela securitizada do Supabase.
                      </p>
                    </div>

                    {/* Botão de Envio */}
                    <button
                      id="btn-submit-registration"
                      type="submit"
                      disabled={status === 'submitting'}
                      className="w-full bg-linear-to-r from-blue-500 to-teal-500 hover:from-blue-600 hover:to-teal-600 disabled:from-blue-800 disabled:to-teal-800 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-lg hover:shadow-blue-500/10 cursor-pointer flex items-center justify-center gap-2 text-sm disabled:cursor-not-allowed uppercase tracking-wider"
                    >
                      {status === 'submitting' ? (
                        <>
                          <Loader2 className="h-4.5 w-4.5 animate-spin" />
                          <span>Enviando dados...</span>
                        </>
                      ) : (
                        <>
                          <span>Garantit Minha Vaga</span>
                          <ArrowRight className="h-4.5 w-4.5" />
                        </>
                      )}
                    </button>

                  </form>
                </div>
              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* Rodapé Informativo */}
      <footer className="border-t border-white/10 bg-black/60 text-slate-400 text-center py-6 px-4 text-xs font-medium space-y-2">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© 2026 DevCon Nexus. Todos os direitos reservados.</p>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Desenvolvido com React, Tailwind &amp; Supabase</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
