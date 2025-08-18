import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { CheckCircle, AlertCircle, ChevronDown, Lightbulb } from "lucide-react";
import { useState } from "react";

export default function TipsCard() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Card className="bg-card border border-border/20 rounded-2xl shadow-sm overflow-hidden">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Lightbulb className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-foreground">Tips for Best Results</h3>
                  <p className="text-sm text-muted-foreground">Optimize your transcription quality</p>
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
            <div className="space-y-4">
              {[
                {
                  icon: <CheckCircle className="h-5 w-5 text-green-600" />,
                  text: (
                    <>
                      Use direct TikTok video links starting with{' '}
                      <code className="bg-muted px-2 py-1 rounded text-sm font-mono">
                        https://vm.tiktok.com/
                      </code>{' '}
                      or{' '}
                      <code className="bg-muted px-2 py-1 rounded text-sm font-mono">
                        https://www.tiktok.com/
                      </code>
                    </>
                  )
                },
                {
                  icon: <CheckCircle className="h-5 w-5 text-green-600" />,
                  text: "Videos with clear audio and minimal background noise produce better results"
                },
                {
                  icon: <CheckCircle className="h-5 w-5 text-green-600" />,
                  text: "Processing typically takes 30-60 seconds depending on video length"
                },
                {
                  icon: <AlertCircle className="h-5 w-5 text-amber-600" />,
                  text: "Private or restricted videos cannot be transcribed"
                }
              ].map((tip, index) => (
                <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted/20">
                  <div className="mt-0.5">{tip.icon}</div>
                  <p className="text-sm text-foreground leading-relaxed">{tip.text}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
