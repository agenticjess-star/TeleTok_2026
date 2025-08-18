import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, HelpCircle } from "lucide-react";
import { useState } from "react";

export default function FAQSection() {
  const [isOpen, setIsOpen] = useState(false);

  const faqItems = [
    {
      question: "How accurate is the transcription?",
      answer: "Our service uses AssemblyAI for transcription, which offers high accuracy. However, results may vary based on audio quality, accents, and background noise."
    },
    {
      question: "Is there a limit to how many videos I can transcribe?",
      answer: "Currently, there is no limit to the number of transcriptions. However, very long videos may take more time to process."
    },
    {
      question: "What languages are supported?",
      answer: "The service currently supports English transcription. We plan to add more languages in future updates."
    },
    {
      question: "How does the AI formatting work?",
      answer: "Our AI analyzes the transcribed text and formats it based on content type, extracting key takeaways, organizing information, and adding relevant tags for better searchability."
    }
  ];

  return (
    <Card className="bg-card border border-border/20 rounded-2xl shadow-sm overflow-hidden">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <HelpCircle className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-foreground">Frequently Asked Questions</h3>
                  <p className="text-sm text-muted-foreground">Common questions about transcription</p>
                </div>
              </div>
              <ChevronDown 
                className={`h-5 w-5 text-muted-foreground transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`} 
              />
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <CardContent className="px-6 pb-6 pt-0">
            <div className="space-y-6">
              {faqItems.map((item, index) => (
                <div key={index} className="space-y-2">
                  <h4 className="font-medium text-foreground text-base">{item.question}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed pl-4 border-l-2 border-primary/20">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
