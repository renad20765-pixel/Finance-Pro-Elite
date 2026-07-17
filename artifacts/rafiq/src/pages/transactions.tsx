import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Plus, Filter, ArrowDownToLine, ArrowUpFromLine, Coffee, ShoppingBag, Car, Home as HomeIcon, Zap, Smartphone, CreditCard } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  useListTransactions,
  ListTransactionsType,
  Transaction
} from '@workspace/api-client-react';

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  'food': <Coffee size={18} />,
  'shopping': <ShoppingBag size={18} />,
  'transport': <Car size={18} />,
  'housing': <HomeIcon size={18} />,
  'utilities': <Zap size={18} />,
  'electronics': <Smartphone size={18} />,
  'salary': <ArrowDownToLine size={18} />,
};

export default function Transactions() {
  const [filterType, setFilterType] = useState<ListTransactionsType | undefined>(undefined);
  const [search, setSearch] = useState('');
  
  const { data: transactions, isLoading } = useListTransactions(
    { type: filterType === 'all' ? undefined : filterType },
    { query: { queryKey: ['transactions', filterType] } }
  );

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'SAR', maximumFractionDigits: 0 }).format(val);
  };

  const tabs = [
    { id: undefined, label: 'الكل' },
    { id: 'expense' as ListTransactionsType, label: 'مصاريف' },
    { id: 'income' as ListTransactionsType, label: 'دخل' },
  ];

  const filteredTransactions = transactions?.filter(tx => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      tx.description?.toLowerCase().includes(s) || 
      tx.descriptionAr?.toLowerCase().includes(s) ||
      tx.merchantName?.toLowerCase().includes(s)
    );
  }) || [];

  // Group by date
  const grouped = filteredTransactions.reduce((acc, tx) => {
    const date = new Date(tx.date).toLocaleDateString('ar-SA', { weekday: 'long', day: 'numeric', month: 'long' });
    if (!acc[date]) acc[date] = [];
    acc[date].push(tx);
    return acc;
  }, {} as Record<string, Transaction[]>);

  return (
    <div className="flex flex-col min-h-full pb-8 bg-background">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 bg-card border-b border-border sticky top-0 z-20">
        <h1 className="text-2xl font-bold text-foreground mb-4">المعاملات</h1>
        
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <input 
              type="text" 
              placeholder="ابحث عن معاملة..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 bg-muted border-none rounded-xl pr-10 pl-4 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
            />
          </div>
          <button className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center text-foreground hover:bg-muted/80 transition-colors">
            <Filter size={18} />
          </button>
        </div>

        <div className="flex p-1 bg-muted rounded-xl">
          {tabs.map((tab) => (
            <button
              key={tab.id || 'all'}
              onClick={() => setFilterType(tab.id)}
              className={cn(
                "flex-1 py-1.5 text-sm font-medium rounded-lg transition-all",
                filterType === tab.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-6 pt-4 space-y-6">
        {isLoading ? (
          <div className="space-y-4 animate-pulse">
            {[1,2,3,4,5].map(i => (
              <div key={i} className="h-16 bg-muted rounded-2xl" />
            ))}
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4 text-muted-foreground">
              <Search size={24} />
            </div>
            <h3 className="font-bold text-foreground mb-1">لا توجد معاملات</h3>
            <p className="text-sm text-muted-foreground">لم يتم العثور على أي معاملات تطابق بحثك.</p>
          </div>
        ) : (
          Object.entries(grouped).map(([date, txs], idx) => (
            <div key={date}>
              <h3 className="text-xs font-bold text-muted-foreground mb-3 px-1">{date}</h3>
              <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm">
                {txs.map((tx, i) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 + (idx * 0.1) }}
                    key={tx.id} 
                    className={cn(
                      "flex items-center justify-between p-4",
                      i !== txs.length - 1 && "border-b border-border/50"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center",
                        tx.type === 'income' ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30" : "bg-muted text-muted-foreground"
                      )}>
                        {CATEGORY_ICONS[tx.category.toLowerCase()] || <CreditCard size={18} />}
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
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* FAB */}
      <button className="fixed bottom-24 right-6 w-14 h-14 bg-primary hover:bg-primary/90 text-white rounded-2xl shadow-lg shadow-primary/30 flex items-center justify-center transition-transform active:scale-95 z-30">
        <Plus size={24} />
      </button>
    </div>
  );
}
