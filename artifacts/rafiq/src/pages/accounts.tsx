import { motion } from 'framer-motion';
import { Landmark, Plus, Link as LinkIcon, AlertCircle, Trash2, ArrowRight } from 'lucide-react';
import { Link } from 'wouter';
import { cn } from '@/lib/utils';
import {
  useListAccounts,
  useUnlinkAccount
} from '@workspace/api-client-react';

export default function Accounts() {
  const { data: accounts, isLoading, refetch } = useListAccounts();
  const unlinkAccount = useUnlinkAccount();

  const formatCurrency = (val: number, currency: string) => {
    return new Intl.NumberFormat('ar-SA', { style: 'currency', currency: currency || 'SAR', maximumFractionDigits: 0 }).format(val);
  };

  const handleUnlink = (id: number) => {
    if (confirm('هل أنت متأكد من إلغاء ربط هذا الحساب؟')) {
      unlinkAccount.mutate({ id }, {
        onSuccess: () => refetch()
      });
    }
  };

  return (
    <div className="flex flex-col min-h-full pb-8 bg-background">
      <div className="px-6 py-4 bg-card border-b border-border flex items-center gap-4 sticky top-0 z-20 shadow-sm">
        <Link href="/dashboard">
          <button className="w-10 h-10 bg-muted rounded-full flex items-center justify-center text-foreground hover:bg-muted/80 transition-colors">
            <ArrowRight size={20} />
          </button>
        </Link>
        <h1 className="text-xl font-bold text-foreground">الحسابات البنكية</h1>
      </div>

      <div className="px-6 pt-6 space-y-6">
        {isLoading ? (
          <div className="space-y-4 animate-pulse">
            {[1,2].map(i => <div key={i} className="h-32 bg-muted rounded-3xl" />)}
          </div>
        ) : accounts?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4">
              <Landmark size={32} />
            </div>
            <h3 className="font-bold text-foreground mb-2 text-lg">لا توجد حسابات مرتبطة</h3>
            <p className="text-sm text-muted-foreground max-w-[250px] mb-8">
              اربط حساباتك البنكية بأمان لتتبع جميع معاملاتك في مكان واحد.
            </p>
            <button className="bg-primary text-white h-12 px-8 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-primary/20">
              <LinkIcon size={18} />
              <span>ربط حساب بنكي</span>
            </button>
          </div>
        ) : (
          <>
            <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-4 flex gap-3 text-emerald-800 dark:text-emerald-300">
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
              <p className="text-xs leading-relaxed font-medium">
                جميع بياناتك المالية مشفرة ومحمية بأعلى معايير الأمان. رفيق يمتلك صلاحية القراءة فقط ولا يمكنه إجراء أي تحويلات.
              </p>
            </div>

            <div className="space-y-4">
              {accounts?.map((account, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  key={account.id}
                  className="bg-card border border-border rounded-3xl p-5 shadow-sm relative overflow-hidden"
                >
                  {account.isDefault && (
                    <div className="absolute top-0 right-0 bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl">
                      الأساسي
                    </div>
                  )}
                  
                  <div className="flex justify-between items-start mb-6 mt-2">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-muted rounded-xl flex items-center justify-center text-foreground shrink-0 border border-border/50">
                        <Landmark size={24} />
                      </div>
                      <div>
                        <h3 className="font-bold text-foreground">{account.bankNameAr || account.bankName}</h3>
                        <p className="text-xs text-muted-foreground flex items-center gap-2" dir="ltr">
                          <span>•••• {account.maskedNumber}</span>
                          <span>|</span>
                          <span>{account.accountTypeAr || account.accountType}</span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-end border-t border-border pt-4">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">الرصيد المتاح</p>
                      <p className="text-xl font-bold font-sans text-foreground">
                        {formatCurrency(account.balance, account.currency)}
                      </p>
                    </div>
                    <button 
                      onClick={() => handleUnlink(account.id)}
                      className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            <button className="w-full bg-card border-2 border-dashed border-border h-14 rounded-2xl flex items-center justify-center gap-2 text-sm font-bold text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors">
              <Plus size={18} />
              <span>ربط حساب إضافي</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
