'use client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Section } from '@/components/ui/section';
import { User } from '@supabase/supabase-js';
import { Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { SubscriptionWithPriceAndProduct } from '@/utils/types';

enum PopularPlanType {
  NO = 0,
  YES = 1
}

interface PricingTier {
  title: string;
  popular: PopularPlanType;
  fallbackPrice: number;
  description: string;
  buttonText: string;
  benefitList: string[];
  redirectURL?: string;
}

// Static tier configuration - prices are fetched from database
const pricingTiers: PricingTier[] = [
  {
    title: 'مجاني',
    popular: 0,
    fallbackPrice: 0,
    description:
      'خطة مثالية للمبتدئين والتجربة.',
    buttonText: 'ابدأ الآن',
    benefitList: [
      'عضو واحد في الفريق',
      '2 GB مساحة تخزين',
      'حتى 4 صفحات',
      'دعم المجتمع',
      'وصول محدود للميزات'
    ],
    redirectURL: '/account'
  },
  {
    title: 'هواة',
    popular: 1,
    fallbackPrice: 10,
    description:
      'خطة مثالية للمطورين الهواة والمشاريع الصغيرة.',
    buttonText: 'اشترك الآن',
    benefitList: [
      '4 أعضاء في الفريق',
      '4 GB مساحة تخزين',
      'حتى 6 صفحات',
      'دعم أولوية',
      'وصول للميزات الأساسية'
    ]
  },
  {
    title: 'مستقل',
    popular: 0,
    fallbackPrice: 20,
    description:
      'خطة مثالية للمستقلين والمشاريع المتوسطة.',
    buttonText: 'اشترك الآن',
    benefitList: [
      '10 أعضاء في الفريق',
      '8 GB مساحة تخزين',
      'حتى 10 صفحات',
      'دعم أولوية',
      'وصول للميزات المتقدمة'
    ]
  }
];

interface ProductWithPrices {
  id: string;
  name: string | null;
  prices: {
    id: string;
    unit_amount: number | null;
    currency: string | null;
    active: boolean | null;
  }[];
}

export const Pricing = ({
  user,
  subscription
}: {
  user: User | null;
  subscription: SubscriptionWithPriceAndProduct | null;
}) => {
  const hasActiveSubscription =
    subscription?.status === 'active' || subscription?.status === 'trialing';
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(false);

  const getStripePrice = (tier: PricingTier): number => tier.fallbackPrice;

  const handleClick = async (tier: PricingTier) => {
    if (tier.redirectURL) {
      return router.push(tier.redirectURL);
    }
    return router.push('/auth/signup');
  };

  return (
    <Section
      id="pricing"
      className="relative overflow-hidden"
    >
      <div className="max-w-container mx-auto">
        <h2 className="text-center text-3xl leading-tight font-semibold sm:text-5xl sm:leading-tight">
          وصول غير محدود
        </h2>
        <p className="text-xl text-center text-muted-foreground pt-4 pb-8">
          اختر الخطة التي تناسبك.
        </p>
        {hasActiveSubscription ? (
          <div className="flex justify-center items-center gap-4 pb-8">
            <span className="text-sm font-medium text-muted-foreground">
              لديك اشتراك نشط
            </span>
          </div>
        ) : null}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {pricingTiers.map((tier: PricingTier) => (
            <Card
              key={tier.title}
              className={`glass-4 ${tier.popular === PopularPlanType.YES
                  ? 'drop-shadow-xl shadow-black/10 dark:shadow-white/10'
                  : ''
                }`}
            >
              <CardHeader>
                <CardTitle className="flex item-center justify-between">
                  {tier.title}
                  {tier.popular === PopularPlanType.YES ? (
                    <Badge
                      variant="secondary"
                      className="text-sm text-primary"
                    >
                      الأكثر شعبية
                    </Badge>
                  ) : null}
                </CardTitle>
                <div>
                  <>
                    <span className="text-3xl font-bold">
                      ${getStripePrice(tier)}
                    </span>
                    <span className="text-muted-foreground"> /شهرياً</span>
                  </>
                </div>

                <CardDescription>{tier.description}</CardDescription>
              </CardHeader>

              <CardContent>
                <Button
                  className="w-full"
                  onClick={() => handleClick(tier)}
                  disabled={loading}
                >
                  {tier.buttonText}
                </Button>
              </CardContent>

              <hr className="w-4/5 m-auto mb-4" />

              <CardFooter className="flex">
                <div className="space-y-4">
                  {tier.benefitList.map((benefit: string) => (
                    <span key={benefit} className="flex">
                      <Check className="text-green-500" />{' '}
                      <h3 className="ml-2">{benefit}</h3>
                    </span>
                  ))}
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </Section>
  );
};
