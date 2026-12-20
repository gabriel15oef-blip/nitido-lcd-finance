import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDownLeft, ArrowUpRight, Bell, CalendarDays, ChevronDown, CircleHelp, CreditCard, Download, Home, Menu, Plus, Search, Settings2, Target, TrendingUp, Wallet, X } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "../components/Button";
import { ThemeModeSwitch } from "../components/ThemeModeSwitch";
import { useAuth } from "../helpers/useAuth";
import { getTransactions } from "../endpoints/transactions_GET.schema";
import { postTransaction } from "../endpoints/transactions_POST.schema";
import styles from "./_index.module.css";

const trend = [{ day: "01 dic", income: 90, expense: 48 }, { day: "04 dic", income: 112, expense: 65 }, { day: "07 dic", income: 102, expense: 53 }, { day: "10 dic", income: 145, expense: 76 }, { day: "13 dic", income: 130, expense: 68 }, { day: "16 dic", income: 168, expense: 82 }, { day: "18 dic", income: 184, expense: 72 }];
const money = (n: number) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n);

export default function HomePage() {
  const { authState, logout } = useAuth();
  const queryClient = useQueryClient();
  const transactionsQuery = useQuery({ queryKey: ["transactions"], queryFn: getTransactions });
  const transactions = transactionsQuery.data && "transactions" in transactionsQuery.data ? transactionsQuery.data.transactions : [];
  const createTransaction = useMutation({ mutationFn: postTransaction, onSuccess: () => queryClient.invalidateQueries({ queryKey: ["transactions"] }) });
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [kind, setKind] = useState<"expense" | "income">("expense");
  const [active, setActive] = useState("Resumen");
  const [period, setPeriod] = useState("Este mes");
  const [mobileNav, setMobileNav] = useState(false);
  const balance = useMemo(() => transactions.reduce((sum, item) => sum + (item.kind === "income" ? item.amount : -item.amount), 0), [transactions]);
  const monthTransactions = transactions.filter(item => { const date = new Date(item.occurredAt); const now = new Date(); return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear(); });
  const monthIncome = monthTransactions.filter(item => item.kind === "income").reduce((sum, item) => sum + item.amount, 0);
  const monthExpense = monthTransactions.filter(item => item.kind === "expense").reduce((sum, item) => sum + item.amount, 0);
  const nav = [{ label: "Resumen", icon: Home }, { label: "Movimientos", icon: ArrowUpRight }, { label: "Presupuestos", icon: Wallet }, { label: "Metas de ahorro", icon: Target }];
  const addTransaction = () => {
    const parsed = Number(amount.replace(/[^0-9,.-]/g, "").replace(",", "."));
    if (!name.trim() || !parsed || parsed <= 0) return;
    createTransaction.mutate({ description: name.trim(), category: kind === "income" ? "Ingresos" : "Otros gastos", kind, amount: parsed, currency: "ARS" }, { onSuccess: () => { setName(""); setAmount(""); setShowForm(false); } });
  };

  return <div className={styles.appShell}>
    <title>Nítido — LCD Finance</title>
    <meta name="theme-color" content="#111a15" />
    <link rel="manifest" href="/manifest.json" />
    <link rel="apple-touch-icon" href="/_cdn/static/bfe56f3e-c412-45dc-824a-7fa3cb712cf2.png" />
    <aside className={`${styles.sidebar} ${mobileNav ? styles.sidebarOpen : ""}`}>
      <div className={styles.brand}><div className={styles.brandMark}>LCD</div><div><strong>Nítido</strong><span>LCD FINANCE</span></div><button className={styles.closeNav} onClick={() => setMobileNav(false)} aria-label="Cerrar menú"><X size={18}/></button></div>
      <div className={styles.workspaceLabel}>ESPACIO PERSONAL</div>
      <nav className={styles.navList}>{nav.map(({label, icon: Icon}) => <button key={label} onClick={() => {setActive(label); setMobileNav(false);}} className={`${styles.navItem} ${active === label ? styles.navActive : ""}`}><Icon size={18}/><span>{label}</span>{label === "Movimientos" && <small>4</small>}</button>)}</nav>
      <div className={styles.sidebarBottom}><div className={styles.helpCard}><div className={styles.helpIcon}><CircleHelp size={17}/></div><strong>Un paso a la vez.</strong><p>Pequeños hábitos, grandes resultados.</p></div><button className={styles.navItem}><Settings2 size={18}/><span>Configuración</span></button><div className={styles.profile}><div className={styles.avatar}>{authState.type === "authenticated" ? (authState.user.displayName || authState.user.email).slice(0,2).toUpperCase() : "LC"}</div><div><strong>{authState.type === "authenticated" ? authState.user.displayName : "Mi espacio"}</strong><span>{authState.type === "authenticated" ? authState.user.email : "Cuenta personal"}</span></div><ChevronDown size={15}/></div></div>
    </aside>
    {mobileNav && <button className={styles.scrim} onClick={() => setMobileNav(false)} aria-label="Cerrar menú"/>}
    <main className={styles.main}>
      <header className={styles.topbar}><div className={styles.topLeft}><button className={styles.mobileMenu} onClick={() => setMobileNav(true)} aria-label="Abrir menú"><Menu size={21}/></button><div className={styles.breadcrumb}>Tu espacio <span>/</span> <b>{active}</b></div></div><div className={styles.topActions}><div className={styles.dateLabel}><CalendarDays size={15}/> {new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long", year: "numeric" }).format(new Date())}</div><ThemeModeSwitch/><button className={styles.iconButton} aria-label="Notificaciones"><Bell size={18}/><i/></button><button className={styles.accountButton} onClick={() => logout()} title="Cerrar sesión">{authState.type === "authenticated" ? (authState.user.displayName || authState.user.email).slice(0,2).toUpperCase() : "LC"}</button></div></header>
      <div className={styles.content}>
        <section className={styles.welcome}><div><div className={styles.eyebrow}>JUEVES, 18 DE DICIEMBRE</div><h1>Tu dinero, <em>más claro.</em></h1><p>Un vistazo simple para tomar mejores decisiones.</p></div><Button onClick={() => setShowForm(true)} className={styles.addButton}><Plus size={17}/> Nuevo movimiento</Button></section>
        <section className={styles.metrics}>
          <article className={`${styles.metricCard} ${styles.balanceCard}`}><div className={styles.metricHead}><span>Balance total</span><span className={styles.metricIcon}><Wallet size={17}/></span></div><div className={styles.balanceValue}>{money(balance)}</div><div className={styles.metricFoot}><span className={styles.positive}><TrendingUp size={14}/> 8,4%</span><span>vs. mes anterior</span></div><div className={styles.balanceLine}><span>Disponible en tus cuentas</span><span>Actualizado ahora</span></div></article>
          <article className={styles.metricCard}><div className={styles.metricHead}><span>Ingresos del mes</span><span className={`${styles.metricIcon} ${styles.greenIcon}`}><ArrowDownLeft size={17}/></span></div><div className={styles.metricValue}>{money(monthIncome)}</div><div className={styles.metricFoot}><span className={styles.positive}>{monthTransactions.length} movimientos</span></div><div className={styles.miniTrack}><i style={{width:"72%"}}/></div><div className={styles.cardHint}>Ingresos registrados este mes</div></article>
          <article className={styles.metricCard}><div className={styles.metricHead}><span>Gastos del mes</span><span className={`${styles.metricIcon} ${styles.orangeIcon}`}><ArrowUpRight size={17}/></span></div><div className={styles.metricValue}>{money(monthExpense)}</div><div className={styles.metricFoot}><span className={styles.positive}>Datos registrados</span></div><div className={styles.miniTrack}><i className={styles.expenseTrack} style={{width:"38%"}}/></div><div className={styles.cardHint}>Gastos registrados este mes</div></article>
        </section>
        <section className={styles.dashboardGrid}>
          <article className={styles.panel}><div className={styles.panelHeader}><div><h2>Flujo de dinero</h2><p>Ingresos y gastos a lo largo del mes</p></div><button className={styles.periodButton} onClick={() => setPeriod(period === "Este mes" ? "Últimos 7 días" : "Este mes")}>{period}<ChevronDown size={15}/></button></div><div className={styles.chartLegend}><span><i className={styles.legendIncome}/>Ingresos</span><span><i className={styles.legendExpense}/>Gastos</span></div><div className={styles.chartWrap}><ResponsiveContainer width="100%" height="100%"><AreaChart data={trend} margin={{top:8,right:8,left:-22,bottom:0}}><defs><linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#23885b" stopOpacity={.2}/><stop offset="100%" stopColor="#23885b" stopOpacity={0}/></linearGradient><linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#9ba99f" stopOpacity={.18}/><stop offset="100%" stopColor="#9ba99f" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="var(--border)" strokeDasharray="3 5" vertical={false}/><XAxis dataKey="day" tick={{fill:"var(--muted-foreground)",fontSize:11}} axisLine={false} tickLine={false}/><YAxis tick={{fill:"var(--muted-foreground)",fontSize:11}} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}k`}/><Tooltip contentStyle={{background:"var(--popup)",border:"1px solid var(--border)",borderRadius:12,color:"var(--foreground)"}} formatter={(value) => [`$${Number(value)} mil`, ""]}/><Area type="monotone" dataKey="income" stroke="#23885b" strokeWidth={2.5} fill="url(#incomeFill)"/><Area type="monotone" dataKey="expense" stroke="#98a69b" strokeWidth={2} fill="url(#expenseFill)"/></AreaChart></ResponsiveContainer></div></article>
          <article className={styles.panel}><div className={styles.panelHeader}><div><h2>Meta de ahorro</h2><p>Tu próximo objetivo</p></div><button className={styles.moreButton}>•••</button></div><div className={styles.goalTop}><div className={styles.goalIcon}><Target size={20}/></div><div><strong>Fondo de emergencia</strong><span>Objetivo: $ 1.000.000</span></div></div><div className={styles.goalAmount}>{money(640000)}<span> / $ 1.000.000</span></div><div className={styles.goalProgress}><i/></div><div className={styles.goalMeta}><b>64% completado</b><span>Te faltan $ 360.000</span></div><div className={styles.goalNote}><TrendingUp size={16}/><span>Vas por buen camino. Si mantenés este ritmo, alcanzás tu meta en <b>3 meses.</b></span></div><Button variant="outline" className={styles.goalButton} onClick={() => setActive("Metas de ahorro")}>Ver mi progreso <ArrowUpRight size={15}/></Button></article>
        </section>
        <section className={styles.panel + " " + styles.transactionsPanel}><div className={styles.panelHeader}><div><h2>Movimientos recientes</h2><p>Información privada de tu cuenta</p></div><button className={styles.viewAll} onClick={() => setActive("Movimientos")}>Ver todos <ArrowUpRight size={15}/></button></div><div className={styles.transactionList}>{transactionsQuery.isLoading ? <p className={styles.cardHint}>Cargando tus movimientos…</p> : transactionsQuery.isError ? <p className={styles.cardHint}>No pudimos cargar tus movimientos. Actualizá la página para reintentar.</p> : transactions.length === 0 ? <p className={styles.cardHint}>Todavía no tenés movimientos. Registrá tu primer ingreso o gasto.</p> : transactions.slice(0,5).map((tx) => <div className={styles.transaction} key={tx.id}><div className={`${styles.transactionMark} ${tx.kind === "income" ? styles.green : styles.blue}`}>{tx.description.slice(0,1).toUpperCase()}</div><div className={styles.transactionInfo}><strong>{tx.description}</strong><span>{tx.category} · {new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" }).format(new Date(tx.occurredAt))}</span></div><b className={tx.kind === "income" ? styles.amountPositive : styles.amountNegative}>{tx.kind === "income" ? "+ " : "− "}{money(tx.amount)}</b></div>)}</div></section>
        <footer className={styles.footer}><span>© 2026 Nítido · LCD Finance</span><span>Tu tranquilidad también es parte del balance.</span></footer>
      </div>
    </main>
    {showForm && <div className={styles.modalBackdrop} onMouseDown={(e) => {if (e.target === e.currentTarget) setShowForm(false);}}><section className={styles.modal}><div className={styles.modalHead}><div><span className={styles.eyebrow}>REGISTRO RÁPIDO</span><h2>Nuevo movimiento</h2></div><button className={styles.iconButton} onClick={() => setShowForm(false)} aria-label="Cerrar"><X size={18}/></button></div><div className={styles.kindSwitch}><button className={kind === "expense" ? styles.kindActive : ""} onClick={() => setKind("expense")}>Gasto</button><button className={kind === "income" ? styles.kindActive : ""} onClick={() => setKind("income")}>Ingreso</button></div><label className={styles.formLabel}>Descripción<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Compra del supermercado" autoFocus/></label><label className={styles.formLabel}>Importe (ARS)<input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" inputMode="decimal"/></label>{createTransaction.isError && <p className={styles.cardHint}>No se pudo guardar. Revisá los datos e intentá nuevamente.</p>}<div className={styles.modalActions}><Button variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button><Button onClick={addTransaction} disabled={createTransaction.isPending}>{createTransaction.isPending ? "Guardando…" : "Guardar movimiento"}</Button></div></section></div>}
  </div>;
}