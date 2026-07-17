import { motion } from 'framer-motion';
import { Award, Crown, Gift, Clock, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  useGetRewards,
} from '@workspace/api-client-react';

export default function Rewards() {
  const { data: rewards, isLoading } = useGetRewards();

  if (isLoading) {
    return (
      <div className="p-6 space-y-6 animate-pulse">
        <div className="h-48 bg-muted rounded-3xl" />
        <div className="grid grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-40 bg-muted rounded-2xl" />)}
        </div>
      </div>
    );
  }

  const getTierColor = (tier: string) => {
    switch (tier.toLowerCase()) {
      case 'gold': return 'from-yellow-400 to-amber-600';
      case 'silver': return 'from-slate-300 to-slate-500';
      case 'bronze': return 'from-amber-700 to-orange-900';
      default: return 'from-primary to-emerald-700';
    }
  };

  const progress = rewards?.nextTierPoints 
    ? Math.min(100, Math.round((rewards.points / rewards.nextTierPoints) * 100))
    : 100;

  return (
    <div className="flex flex-col min-h-full pb-8 bg-background">
      <div className="px-6 pt-6 pb-4 sticky top-0 z-20 bg-background/80 backdrop-blur-md">
        <h1 className="text-2xl font-bold text-foreground">المكافآت</h1>
      </div>

      <div className="px-6 space-y-8">
        {/* Tier Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            "rounded-3xl p-6 text-white shadow-xl relative overflow-hidden",
            "bg-gradient-to-br", getTierColor(rewards?.tier || 'gold')
          )}
        >
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/20 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
          
          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm border border-white/30 mb-4 shadow-inner">
              <Crown size={32} className="text-white" />
            </div>
            
            <h2 className="text-sm font-medium text-white/90 mb-1">نقاط رفيق</h2>
            <div className="flex items-baseline gap-1 mb-2">
              <span className="text-4xl font-bold font-sans tracking-tight">{rewards?.points || 0}</span>
              <span className="text-sm font-medium text-white/80">نقطة</span>
            </div>
            
            <div className="bg-white/20 px-4 py-1.5 rounded-full backdrop-blur-sm border border-white/20 text-sm font-bold shadow-sm mb-6">
              المستوى: {rewards?.tierAr || 'ذهبي'}
            </div>

            {rewards?.nextTierPoints && (
              <div className="w-full mt-2">
                <div className="flex justify-between text-xs font-medium text-white/90 mb-2 px-1">
                  <span>المستوى الحالي</span>
                  <span>الهدف: {rewards.nextTierPoints}</span>
                </div>
                <div className="h-2 w-full bg-black/20 rounded-full overflow-hidden shadow-inner">
                  <div 
                    className="h-full bg-white rounded-full transition-all duration-1000"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Offers */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-foreground">العروض المتاحة</h3>
            <button className="text-xs font-bold text-primary">سجل النقاط</button>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            {rewards?.offers.map((offer, i) => (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                key={offer.id}
                className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm flex flex-col group cursor-pointer hover:border-primary/30 transition-colors"
              >
                <div className="h-24 bg-muted relative flex items-center justify-center overflow-hidden">
                  {offer.logoUrl ? (
                    <img src={offer.logoUrl} alt={offer.titleAr} className="w-12 h-12 object-contain" />
                  ) : (
                    <Gift size={24} className="text-muted-foreground" />
                  )}
                  {offer.discount && (
                    <div className="absolute top-2 right-2 bg-destructive text-destructive-foreground text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm">
                      {offer.discount}
                    </div>
                  )}
                </div>
                <div className="p-3 flex flex-col flex-1">
                  <h4 className="font-bold text-sm text-foreground mb-1 line-clamp-1">{offer.titleAr || offer.title}</h4>
                  <p className="text-[10px] text-muted-foreground mb-3 line-clamp-2 leading-relaxed flex-1">
                    {offer.descriptionAr || offer.description}
                  </p>
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-1 text-accent font-bold">
                      <Award size={14} />
                      <span className="text-xs">{offer.pointsCost}</span>
                    </div>
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                      <ChevronLeft size={12} />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
