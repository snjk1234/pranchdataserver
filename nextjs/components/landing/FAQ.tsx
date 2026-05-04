'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from '@/components/ui/accordion';
import { Section } from '@/components/ui/section';

interface FAQProps {
  question: string;
  answer: string;
  value: string;
}

const FAQList: FAQProps[] = [
  {
    question: 'هل هذا القالب مجاني؟',
    answer: 'نعم، إنه قالب ChadcnUI مجاني.',
    value: 'item-1'
  },
  {
    question: 'كيف يمكنني البدء في استخدام المنصة؟',
    answer:
      'يمكنك البدء بإنشاء حساب مجاني والوصول إلى جميع الميزات الأساسية. بعد ذلك، يمكنك ترقية حسابك للوصول إلى الميزات المتقدمة.',
    value: 'item-2'
  },
  {
    question:
      'ما هي طرق الدفع المتاحة؟',
    answer:
      'نحن ندعم جميع بطاقات الائتمان الرئيسية، PayPal، والتحويل البنكي. يمكنك اختيار الطريقة التي تناسبك أثناء عملية الدفع.',
    value: 'item-3'
  },
  {
    question: 'هل يمكنني إلغاء اشتراكي في أي وقت؟',
    answer: 'نعم، يمكنك إلغاء اشتراكك في أي وقت من خلال حسابك. لن يتم تحصيل أي رسوم إضافية بعد الإلغاء.',
    value: 'item-4'
  },
  {
    question:
      'هل تقدمون دعم فني للمستخدمين؟',
    answer:
      'نعم، نقدم دعم فني على مدار الساعة من خلال البريد الإلكتروني والدردشة المباشرة. فريق الدعم جاهز لمساعدتك في أي وقت.',
    value: 'item-5'
  }
];

export const FAQ = () => {
  return (
    <Section id="faq">
      <div className="max-w-container mx-auto flex flex-col items-center gap-8">
        <h2 className="text-center text-3xl font-semibold sm:text-5xl">
          الأسئلة الشائعة
        </h2>

        <Accordion
          type="single"
          collapsible
          className="w-full max-w-[800px] AccordionRoot"
        >
          {FAQList.map(({ question, answer, value }: FAQProps) => (
            <AccordionItem key={value} value={value}>
              <AccordionTrigger className="text-left">
                {question}
              </AccordionTrigger>
              <AccordionContent>{answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <p className="font-medium">
          لا تزال لديك أسئلة؟{' '}
          <a
            rel="noreferrer noopener"
            href="#"
            className="text-primary transition-all border-primary hover:border-b-2"
          >
            اتصل بنا
          </a>
        </p>
      </div>
    </Section>
  );
};
