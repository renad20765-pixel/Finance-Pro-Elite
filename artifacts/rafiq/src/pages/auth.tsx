import { useState } from 'react';
import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowRight, Mail, Lock, User } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Auth() {
  const [, setLocation] = useLocation();
  const [isLogin, setIsLogin] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Purely client-side demo
    setLocation('/dashboard');
  };

  return (
    <div className="min-h-full bg-gradient-to-b from-[#04100b] to-background text-foreground flex flex-col p-6 relative overflow-hidden">
      
      <button 
        onClick={() => setLocation('/')}
        className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center text-white mb-8 border border-white/10 z-10"
      >
        <ArrowRight size={20} />
      </button>

      <div className="z-10 mt-4 mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          {isLogin ? 'مرحباً بعودتك' : 'إنشاء حساب جديد'}
        </h1>
        <p className="text-white/60">
          {isLogin ? 'سجل دخولك لمتابعة رحلتك المالية' : 'انضم إلينا وابدأ في إدارة أموالك بذكاء'}
        </p>
      </div>

      <motion.div 
        layout
        className="bg-card w-full rounded-3xl p-6 shadow-xl border border-border/50 z-10 relative"
      >
        <div className="flex bg-muted p-1 rounded-xl mb-6">
          <button
            onClick={() => setIsLogin(true)}
            className={cn(
              "flex-1 py-2 text-sm font-medium rounded-lg transition-all",
              isLogin ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            )}
          >
            تسجيل الدخول
          </button>
          <button
            onClick={() => setIsLogin(false)}
            className={cn(
              "flex-1 py-2 text-sm font-medium rounded-lg transition-all",
              !isLogin ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            )}
          >
            حساب جديد
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground px-1">الاسم الكامل</label>
              <div className="relative">
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  <User size={18} />
                </div>
                <input 
                  type="text" 
                  placeholder="محمد أحمد"
                  className="w-full h-12 bg-background border border-border rounded-xl pr-10 pl-4 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
                  required
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground px-1">البريد الإلكتروني</label>
            <div className="relative">
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                <Mail size={18} />
              </div>
              <input 
                type="email" 
                placeholder="name@example.com"
                className="w-full h-12 bg-background border border-border rounded-xl pr-10 pl-4 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm text-left"
                dir="ltr"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground px-1">كلمة المرور</label>
            <div className="relative">
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                <Lock size={18} />
              </div>
              <input 
                type="password" 
                placeholder="••••••••"
                className="w-full h-12 bg-background border border-border rounded-xl pr-10 pl-4 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm text-left"
                dir="ltr"
                required
              />
            </div>
          </div>

          {isLogin && (
            <div className="flex justify-start">
              <button type="button" className="text-xs text-primary font-medium">
                نسيت كلمة المرور؟
              </button>
            </div>
          )}

          <button 
            type="submit"
            className="w-full bg-primary hover:bg-primary/90 text-white h-12 rounded-xl font-bold text-sm mt-4 transition-transform active:scale-[0.98] shadow-lg shadow-primary/20"
          >
            {isLogin ? 'دخول' : 'إنشاء حساب'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-center">
          <button 
            onClick={() => setLocation('/dashboard')}
            className="text-sm font-medium text-muted-foreground hover:text-foreground underline underline-offset-4 decoration-muted-foreground/30"
          >
            الدخول كضيف للمعاينة
          </button>
        </div>
      </motion.div>
    </div>
  );
}
