import React from "react";
import { Navigate } from "react-router";
import { ShieldCheck, Sparkles } from "lucide-react";
import { useAuth } from "../helpers/useAuth";
import { FlootLoginButton } from "../components/FlootLoginButton";
import styles from "./login.module.css";

export default function LoginPage() {
  const { authState } = useAuth();
  if (authState.type === "loading") return <div className={styles.loading}>Preparando tu espacio seguro…</div>;
  if (authState.type === "authenticated") return <Navigate to="/" replace />;
  return <main className={styles.page}>
    <section className={styles.visual}><div className={styles.brand}><div className={styles.mark}>LCD</div><div><b>Nítido</b><span>LCD FINANCE</span></div></div><div className={styles.visualCopy}><span className={styles.kicker}>CLARIDAD PARA TUS FINANZAS</span><h1>Tu dinero.<br/><em>En orden.</em></h1><p>Un espacio privado para entender tus movimientos, cuidar tu presente y construir tus próximas metas.</p><div className={styles.trust}><ShieldCheck size={17}/> Tus datos financieros, solo tuyos.</div></div><div className={styles.visualFoot}>Una mirada más clara. Decisiones más tranquilas.</div></section>
    <section className={styles.formSide}><div className={styles.formBox}><div className={styles.mobileBrand}><div className={styles.mark}>LCD</div><b>Nítido</b></div><span className={styles.kicker}>BIENVENIDO A TU ESPACIO</span><h2>Empezá con claridad.</h2><p className={styles.subtitle}>Iniciá sesión para acceder a tus finanzas personales.</p><FlootLoginButton className={styles.googleButton}/><div className={styles.privacy}><ShieldCheck size={16}/><span>Acceso seguro con Google. Cada cuenta mantiene sus movimientos privados y separados.</span></div><div className={styles.divider}><span>PRIVACIDAD POR DISEÑO</span></div><div className={styles.features}><div><Sparkles size={16}/><span>Tu información siempre asociada a tu cuenta.</span></div><div><ShieldCheck size={16}/><span>Solo vos podés ver y administrar tus registros.</span></div></div><small className={styles.legal}>Al continuar, utilizás Nítido para gestionar tus finanzas personales.</small></div></section>
  </main>;
}