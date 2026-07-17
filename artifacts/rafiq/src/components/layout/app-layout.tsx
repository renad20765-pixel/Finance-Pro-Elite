import React from 'react';
import { Link, useLocation } from 'wouter';
import { Home, MessageSquare, Target, Award, Plus, Wallet, ArrowRightLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  // Hide nav on splash and auth
  const hideNav = location === '/' || location === '/auth';

  return (
    <div className="min-h-[100dvh] w-full bg-black/5 flex justify-center">
      <div className="w-full max-w-[430px] bg-background min-h-[100dvh] relative shadow-2xl flex flex-col overflow-hidden">
        <main className={cn("flex-1 overflow-y-auto pb-safe", !hideNav && "pb-[80px]")}>
          <AnimatePresence mode="wait">
            <motion.div
              key={location}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
        {!hideNav && <BottomNav currentPath={location} />}
      </div>
    </div>
  );
}

function BottomNav({ currentPath }: { currentPath: string }) {
  const tabs = [
    { name: 'الرئيسية', path: '/dashboard', icon: Home },
    { name: 'المساعد', path: '/assistant', icon: MessageSquare },
    { name: 'الأهداف', path: '/goals', icon: Target },
    { name: 'المكافآت', path: '/rewards', icon: Award },
  ];

  return (
    <div className="absolute bottom-0 left-0 right-0 h-[80px] bg-card border-t border-border/50 px-6 pb-safe pt-2 flex items-center justify-between z-50 rounded-t-[1.5rem] shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
      {tabs.map((tab) => {
        const isActive = currentPath === tab.path;
        const Icon = tab.icon;
        
        return (
          <Link key={tab.path} href={tab.path} className="relative group">
            <div className="flex flex-col items-center justify-center w-16 gap-1 relative z-10">
              <div className={cn(
                "p-2 rounded-full transition-all duration-300",
                isActive ? "bg-primary/10 text-primary" : "text-muted-foreground group-hover:text-foreground"
              )}>
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className={cn(
                "text-[10px] font-medium transition-colors",
                isActive ? "text-primary font-bold" : "text-muted-foreground"
              )}>
                {tab.name}
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
