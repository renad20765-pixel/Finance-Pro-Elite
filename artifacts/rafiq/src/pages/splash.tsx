import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { Wallet, Sparkles, Target, ArrowLeft } from 'lucide-react';

export default function Splash() {
  return (
    <div className="min-h-full bg-gradient-to-b from-[#0a2318] to-[#04100b] text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-20%] w-[300px] h-[300px] bg-primary/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[-20%] w-[300px] h-[300px] bg-accent/20 rounded-full blur-[100px]" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center w-full z-10 relative mt-12">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-24 h-24 bg-gradient-to-br from-primary to-emerald-700 rounded-3xl flex items-center justify-center shadow-2xl mb-8 border border-white/10"
        >
          <span className="text-4xl font-bold font-sans text-white">ر</span>
        </motion.div>
        
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl font-bold mb-3 tracking-tight"
        >
          رفيق
        </motion.h1>
        
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-white/70 text-lg mb-12"
        >
          مساعدك المالي الذكي
        </motion.p>

        <div className="w-full space-y-4 mb-12">
          <FeatureCard 
            icon={<Wallet size={20} className="text-primary" />}
            title="إدارة الميزانية بذكاء"
            delay={0.3}
          />
          <FeatureCard 
            icon={<Sparkles size={20} className="text-accent" />}
            title="مساعد ذكاء اصطناعي خاص بك"
            delay={0.4}
          />
          <FeatureCard 
            icon={<Target size={20} className="text-blue-400" />}
            title="أهداف واستثمارات متوافقة مع الشريعة"
            delay={0.5}
          />
        </div>
      </div>

      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="w-full space-y-4 z-10 pb-8"
      >
        <Link href="/auth" className="w-full block">
          <button className="w-full bg-primary hover:bg-primary/90 text-white h-14 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-transform active:scale-[0.98] shadow-lg shadow-primary/30">
            <span>ابدأ الآن</span>
            <ArrowLeft size={20} />
          </button>
        </Link>
        <Link href="/auth" className="w-full block text-center">
          <button className="text-white/60 hover:text-white font-medium text-sm transition-colors py-2">
            لديك حساب بالفعل؟ تسجيل الدخول
          </button>
        </Link>
      </motion.div>
    </div>
  );
}

function FeatureCard({ icon, title, delay }: { icon: React.ReactNode, title: string, delay: number }) {
  return (
    <motion.div 
      initial={{ x: 20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay }}
      className="flex items-center gap-4 bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-sm"
    >
      <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <p className="font-medium text-white/90 text-sm">{title}</p>
    </motion.div>
  );
}
