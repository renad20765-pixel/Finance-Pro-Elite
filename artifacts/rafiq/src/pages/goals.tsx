import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Target, TrendingUp, ShieldCheck, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  useListGoals,
  useGetPortfolio,
  useListInvestments
} from '@workspace/api-client-react';

export default function Goals() {
  const [activeTab, setActiveTab] = useState<'goals' | 'investments'>('goals');
  
  const { data: goals, isLoading: loadingGoals } = useListGoals();
  const { data: portfolio, isLoading: loadingPortfolio } = useGetPortfolio();
  const { data: investments, isLoading: loadingInvestments } = useListInvestments();

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'SAR', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="flex flex-col min-h-full pb-8 bg-background">
      <div className="px-6 pt-6 pb-4 bg-card border-b border-border sticky top-0 z-20">
        <h1 className="text-2xl font-bold text-foreground mb-4">الأهداف والاستثمار</h1>
        
        <div className="flex p-1 bg-muted rounded-xl">
          <button
            onClick={() => setActiveTab('goals')}
            className={cn(
              "flex-1 py-2 text-sm font-bold rounded-lg transition-all",
              activeTab === 'goals' ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            )}
          >
            أهداف الادخار
          </button>
          <button
            onClick={() => setActiveTab('investments')}
            className={cn(
              "flex-1 py-2 text-sm font-bold rounded-lg transition-all",
              activeTab === 'investments' ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            )}
          >
            المحفظة الاستثمارية
          </button>
        </div>
      </div>

      <div className="px-6 pt-6 space-y-6">
        {activeTab === 'goals' && (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            {loadingGoals ? (
              <div className="space-y-4 animate-pulse">
                {[1,2].map(i => <div key={i} className="h-32 bg-muted rounded-3xl" />)}
              </div>
            ) : goals?.map((goal, i) => {
              const progress = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
              const radius = 28;
              const circumference = 2 * Math.PI * radius;
              const strokeDashoffset = circumference - (progress / 100) * circumference;

              return (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  key={goal.id} 
                  className="bg-card border border-border rounded-3xl p-5 shadow-sm relative overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                        <Target size={24} />
                      </div>
                      <div>
                        <h3 className="font-bold text-foreground">{goal.nameAr || goal.name}</h3>
                        <p className="text-xs text-muted-foreground">{new Date(goal.deadline).toLocaleDateString('ar-SA')}</p>
                      </div>
                    </div>
                    
                    {/* Circular Progress */}
                    <div className="relative w-16 h-16 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 64 64">
                        <circle
                          cx="32" cy="32" r="28"
                          fill="transparent"
                          stroke="hsl(var(--muted))"
                          strokeWidth="6"
                        />
                        <circle
                          cx="32" cy="32" r="28"
                          fill="transparent"
                          stroke="hsl(var(--primary))"
                          strokeWidth="6"
                          strokeDasharray={circumference}
                          strokeDashoffset={strokeDashoffset}
                          strokeLinecap="round"
                          className="transition-all duration-1000 ease-out"
                        />
                      </svg>
                      <span className="absolute text-[10px] font-bold text-foreground">{progress}%</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">المبلغ الحالي</p>
                      <p className="font-bold text-primary">{formatCurrency(goal.currentAmount)}</p>
                    </div>
                    <div className="text-left">
                      <p className="text-xs text-muted-foreground mb-1">الهدف</p>
                      <p className="font-bold text-foreground">{formatCurrency(goal.targetAmount)}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
            
            <button className="w-full h-14 border-2 border-dashed border-border rounded-2xl flex items-center justify-center gap-2 text-muted-foreground font-bold hover:bg-muted/50 hover:text-foreground transition-colors mt-4">
              <Plus size={18} />
              <span>إضافة هدف جديد</span>
            </button>
          </motion.div>
        )}

        {activeTab === 'investments' && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Portfolio Card */}
            {loadingPortfolio ? (
              <div className="h-40 bg-muted rounded-3xl animate-pulse" />
            ) : portfolio && (
              <div className="bg-gradient-to-br from-slate-900 to-[#1a1c29] rounded-3xl p-6 text-white shadow-xl relative overflow-hidden border border-white/10">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-2xl -mr-10 -mt-10" />
                <p className="text-white/70 text-sm font-medium mb-1">إجمالي قيمة المحفظة</p>
                <h2 className="text-3xl font-bold font-sans tracking-tight mb-6">{formatCurrency(portfolio.totalValue)}</h2>
                
                <div className="flex gap-4">
                  <div className="flex-1">
                    <p className="text-white/60 text-xs mb-1">العائد الشهري</p>
                    <p className="font-bold text-emerald-400 flex items-center gap-1">
                      <TrendingUp size={14} />
                      {portfolio.monthlyReturn}%
                    </p>
                  </div>
                  <div className="flex-1">
                    <p className="text-white/60 text-xs mb-1">العائد السنوي</p>
                    <p className="font-bold text-emerald-400 flex items-center gap-1">
                      <TrendingUp size={14} />
                      {portfolio.annualReturn}%
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div>
              <h3 className="font-bold text-foreground mb-4 px-1">الفرص الاستثمارية</h3>
              {loadingInvestments ? (
                <div className="space-y-4 animate-pulse">
                  {[1,2,3].map(i => <div key={i} className="h-24 bg-muted rounded-2xl" />)}
                </div>
              ) : investments?.map((fund, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  key={fund.id}
                  className="bg-card border border-border rounded-2xl p-4 mb-4 shadow-sm flex items-center gap-4 hover:border-primary/30 transition-colors cursor-pointer"
                >
                  <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
                    <TrendingUp size={20} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-sm text-foreground">{fund.nameAr || fund.name}</h4>
                      {fund.isSharia && (
                        <span className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400 text-[9px] px-1.5 py-0.5 rounded flex items-center gap-0.5 font-bold">
                          <ShieldCheck size={10} />
                          شريعة
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">العائد المتوقع: <span className="text-emerald-600 dark:text-emerald-400 font-bold" dir="ltr">{fund.returnRate}%</span></p>
                  </div>
                  <ChevronLeft size={20} className="text-muted-foreground" />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
