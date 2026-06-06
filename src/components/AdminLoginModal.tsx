import React, { useState } from "react";
import { X, Lock, Mail, ShieldAlert, CheckCircle2, Key, Info, HelpCircle } from "lucide-react";
import { motion } from "motion/react";
import { supabase } from "../lib/supabase";

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: any) => void;
}

export default function AdminLoginModal({ isOpen, onClose, onLoginSuccess }: AdminLoginModalProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      // 1. Direct query from public.admin_users table in Supabase
      const { data: adminRecord, error: dbError } = await supabase
        .from("admin_users")
        .select("*")
        .eq("email", email.trim())
        .maybeSingle();

      if (dbError) {
        if (dbError.message?.includes("does not exist") || dbError.code === "PGRST116") {
          throw new Error(
            `A tabela 'admin_users' não existe no banco de dados do seu Supabase. ` +
            `Verifique a sua configuração de tabelas e permissões.`
          );
        }
        throw new Error(`Erro ao verificar administrador no banco de dados: ${dbError.message}`);
      }

      if (!adminRecord) {
        throw new Error("Acesso Recusado: Este e-mail não está cadastrado como administrador.");
      }

      // 2. Validate password
      if (adminRecord.password !== password) {
        throw new Error("Senha secreta incorreta para este administrador.");
      }

      // Success - authorized administrator logged in
      const userSession = {
        id: adminRecord.id,
        email: adminRecord.email,
        role: "admin",
        user_metadata: { full_name: "Engenheiro WRP" }
      };

      localStorage.setItem("wrp_admin_session", JSON.stringify(userSession));
      setSuccessMsg("Autenticado e autorizado com sucesso!");
      
      setTimeout(() => {
        onLoginSuccess(userSession);
        onClose();
        // Reset form
        setEmail("");
        setPassword("");
        setSuccessMsg(null);
      }, 1200);

    } catch (err: any) {
      console.error("Erro no processo de login administrativo:", err);
      setErrorMsg(err.message || "Falha na autenticação.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="bg-white text-slate-800 rounded-none shadow-2xl max-w-md w-full overflow-hidden border border-slate-300 flex flex-col text-left"
      >
        {/* Modal Header */}
        <div className="bg-slate-900 px-6 py-5 text-white flex justify-between items-center relative border-b border-amber-600/30">
          <div>
            <span className="text-[9px] font-mono uppercase tracking-[0.25em] text-amber-500 font-bold block mb-1">
              Painel de Controle
            </span>
            <h3 className="text-base font-serif tracking-wide uppercase font-bold flex items-center gap-2">
              <Key size={16} className="text-amber-500" />
              Acesso Administrativo
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white hover:bg-slate-800 p-2 transition-all cursor-pointer rounded-none border border-transparent hover:border-slate-700"
            aria-label="Fecar modal"
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Informational banner or alert feedback */}
          {errorMsg && (
            <div className="bg-rose-50 border-l-4 border-rose-600 p-3.5 flex gap-3 text-rose-800 text-xs">
              <ShieldAlert size={18} className="flex-shrink-0 text-rose-600" />
              <div>
                <p className="font-bold">Falha no Login</p>
                <p className="mt-0.5 leading-relaxed">{errorMsg}</p>
              </div>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 border-l-4 border-emerald-600 p-3.5 flex gap-3 text-emerald-800 text-xs animate-pulse">
              <CheckCircle2 size={18} className="flex-shrink-0 text-emerald-600" />
              <div>
                <p className="font-bold">Sucesso!</p>
                <p className="mt-0.5 leading-relaxed">{successMsg}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Input */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                E-mail do Administrador
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                  <Mail size={14} />
                </span>
                <input
                  type="text"
                  required
                  placeholder="exemplo@wrp.com.br"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 pl-9 pr-4 py-2.5 text-sm rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 focus:bg-white transition-all font-sans"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                Senha Secreta
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                  <Lock size={14} />
                </span>
                <input
                  type="password"
                  required
                  placeholder="Sua senha administrativa"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 pl-9 pr-4 py-2.5 text-sm rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 focus:bg-white transition-all font-sans"
                />
              </div>
            </div>

            {/* Action Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold tracking-widest uppercase py-3.5 rounded-none shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-400 disabled:cursor-not-allowed"
            >
              {loading ? "Processando..." : "Conectar com Segurança"}
            </button>

            <div className="border-t border-slate-100 pt-3 mt-4 text-center">
              <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
                Acesso exclusivo para Engenheiros e Diretores da WRP Construtora.
              </p>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
