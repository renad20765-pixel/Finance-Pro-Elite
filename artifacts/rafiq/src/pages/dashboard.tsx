import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Plus, ArrowDownToLine, ArrowUpFromLine, Landmark, Building2, CreditCard, ArrowRightLeft, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  useGetDashboardSummary,
  useGetMonthlyTrend,
  useGetSpendingByCategory,
  useListTransactions
} from '@workspace/api-client-react';

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: monthlyTrend, isLoading: loadingTrend } = useGetMonthlyTrend();
  const { data: spending, isLoading: loadingSpending } = useGetSpendingByCategory();
  const { data: recentTransactions, isLoading: loadingTx } = useListTransactions({ limit: 5 });

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'SAR', maximumFractionDigits: 0 }).format(val);
  };

  if (loadingSummary || loadingTrend || loadingSpending || loadingTx) {
    return (
      <div className="flex-1 p-6 space-y-6 animate-pulse">
        <div className="h-40 bg-muted rounded-3xl" />
        <div className="flex gap-4">
          <div className="h-24 flex-1 bg-muted rounded-2xl" />
          <div className="h-24 flex-1 bg-muted rounded-2xl" />
        </div>
        <div className="h-64 bg-muted rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full pb-8">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 flex justify-between items-center bg-background/80 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
            م
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">مرحباً بك،</p>
            <h2 className="text-sm font-bold text-foreground">محمد أحمد</h2>
          </div>
        </div>
        <Link href="/accounts">
          <button className="w-10 h-10 bg-card border border-border rounded-full flex items-center justify-center text-foreground hover:bg-muted transition-colors shadow-sm">
            <Building2 size={18} />
          </button>
        </Link>
      </div>

      <div className="px-6 space-y-6">
        {/* Main Balance Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative bg-gradient-to-br from-primary to-[#0f4c3a] rounded-3xl p-6 text-white shadow-xl shadow-primary/20 overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/20 rounded-full blur-2xl -ml-10 -mb-10 pointer-events-none" />
          
          <div className="relative z-10">
            <p className="text-white/80 text-sm font-medium mb-1">إجمالي الرصيد</p>
            <h1 className="text-4xl font-bold font-sans tracking-tight mb-6">
              {summary ? formatCurrency(summary.totalBalance) : '٠ ر.س'}
            </h1>
            
            <div className="flex gap-4">
              <div className="flex-1 bg-white/10 rounded-2xl p-3 backdrop-blur-sm border border-white/10">
                <div className="flex items-center gap-2 text-white/80 mb-1">
                  <ArrowDownToLine size={14} className="text-emerald-400" />
                  <span className="text-xs">الدخل</span>
                </div>
                <p className="font-bold text-sm">{summary ? formatCurrency(summary.monthlyIncome) : '٠ ر.س'}</p>
              </div>
              <div className="flex-1 bg-white/10 rounded-2xl p-3 backdrop-blur-sm border border-white/10">
                <div className="flex items-center gap-2 text-white/80 mb-1">
                  <ArrowUpFromLine size={14} className="text-red-400" />
                  <span className="text-xs">المصاريف</span>
                </div>
                <p className="font-bold text-sm">{summary ? formatCurrency(summary.monthlyExpenses) : '٠ ر.س'}</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <div className="flex gap-4">
          <Link href="/transactions" className="flex-1">
            <button className="w-full bg-card hover:bg-muted border border-border h-14 rounded-2xl flex items-center justify-center gap-2 text-sm font-bold text-foreground transition-colors shadow-sm">
              <Plus size={18} />
              <span>إضافة معاملة</span>
            </button>
          </Link>
          <Link href="/accounts" className="flex-1">
            <button className="w-full bg-card hover:bg-muted border border-border h-14 rounded-2xl flex items-center justify-center gap-2 text-sm font-bold text-foreground transition-colors shadow-sm">
              <Landmark size={18} />
              <span>ربط حساب</span>
            </button>
          </Link>
        </div>

        {/* Trend Chart */}
        {monthlyTrend && monthlyTrend.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card border border-border rounded-3xl p-5 shadow-sm"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-foreground">التدفق النقدي</h3>
              <select className="bg-muted text-xs font-medium px-2 py-1 rounded-lg border-none outline-none">
                <option>آخر ٦ أشهر</option>
              </select>
            </div>
            <div className="h-48 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyTrend} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(152 52% 30%)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(152 52% 30%)" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(0 84% 60%)" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="hsl(0 84% 60%)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', direction: 'rtl' }}
                    itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                    labelStyle={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))', marginBottom: '4px' }}
                    formatter={(value: number) => [`${value} ر.س`, '']}
                    labelFormatter={(label) => label}
                  />
                  <Area type="monotone" dataKey="income" stroke="hsl(152 52% 30%)" strokeWidth={2} fillOpacity={1} fill="url(#colorIncome)" />
                  <Area type="monotone" dataKey="expenses" stroke="hsl(0 84% 60%)" strokeWidth={2} fillOpacity={1} fill="url(#colorExpense)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

        {/* Spending by Category */}
        {spending && spending.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card border border-border rounded-3xl p-5 shadow-sm"
          >
            <h3 className="font-bold text-foreground mb-4">الإنفاق حسب الفئة</h3>
            <div className="space-y-4">
              {spending.map((item, idx) => (
                <div key={idx}>
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color || 'hsl(var(--primary))' }} />
                      <span className="text-sm font-medium">{item.categoryAr || item.category}</span>
                    </div>
                    <span className="text-sm font-bold">{formatCurrency(item.amount)}</span>
                  </div>
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-1000" 
                      style={{ width: `${item.percentage}%`, backgroundColor: item.color || 'hsl(var(--primary))' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Recent Transactions */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card border border-border rounded-3xl p-5 shadow-sm"
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-foreground">أحدث المعاملات</h3>
            <Link href="/transactions" className="text-xs font-bold text-primary">عرض الكل</Link>
          </div>
          
          <div className="space-y-4">
            {recentTransactions?.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center",
                    tx.type === 'income' ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30" : "bg-muted text-muted-foreground"
                  )}>
                    {tx.type === 'income' ? <ArrowDownToLine size={18} /> : <CreditCard size={18} />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">{tx.merchantName || tx.descriptionAr || tx.description}</p>
                    <p className="text-xs text-muted-foreground">{tx.categoryAr || tx.category}</p>
                  </div>
                </div>
                <div className="text-left">
                  <p className={cn(
                    "text-sm font-bold",
                    tx.type === 'income' ? "text-emerald-600 dark:text-emerald-400" : "text-foreground"
                  )}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{new Date(tx.date).toLocaleDateString('ar-SA', { day: 'numeric', month: 'short' })}</p>
                </div>
              </div>
            ))}
            
            {(!recentTransactions || recentTransactions.length === 0) && (
              <div className="py-6 text-center text-muted-foreground text-sm">
                لا توجد معاملات حديثة
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
