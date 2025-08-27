import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { HelpCircle, ChevronDown, ChevronUp, Lightbulb } from "lucide-react";

export function HelpDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900">
          <HelpCircle className="h-4 w-4 mr-1" />
          Help
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:w-[400px]">
        <SheetHeader>
          <SheetTitle>Help & Tips</SheetTitle>
          <SheetDescription>
            Get the most out of TTT with these tips and answers to common questions.
          </SheetDescription>
        </SheetHeader>
        
        <div className="mt-6 space-y-4">
          {/* Tips Section */}
          <Collapsible open={tipsOpen} onOpenChange={setTipsOpen}>
            <CollapsibleTrigger className="flex items-center justify-between w-full p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
              <div className="flex items-center">
                <Lightbulb className="h-5 w-5 text-purple-600 mr-2" />
                <span className="font-medium text-gray-900">Tips for Best Results</span>
              </div>
              {tipsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </CollapsibleTrigger>
            <CollapsibleContent className="px-4 pb-4">
              <div className="space-y-3 text-sm text-gray-600">
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">URL Quality</h4>
                  <p>Use the original TikTok share link for best results. Avoid shortened or modified URLs.</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">Audio Quality</h4>
                  <p>Videos with clear speech and minimal background noise produce more accurate transcriptions.</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">Language Support</h4>
                  <p>Currently optimized for English content. Other languages may have varying accuracy.</p>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* FAQ Section */}
          <Collapsible open={faqOpen} onOpenChange={setFaqOpen}>
            <CollapsibleTrigger className="flex items-center justify-between w-full p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
              <div className="flex items-center">
                <HelpCircle className="h-5 w-5 text-purple-600 mr-2" />
                <span className="font-medium text-gray-900">Frequently Asked Questions</span>
              </div>
              {faqOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </CollapsibleTrigger>
            <CollapsibleContent className="px-4 pb-4">
              <div className="space-y-4 text-sm">
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">What video formats are supported?</h4>
                  <p className="text-gray-600">TTT works with standard TikTok videos. Just paste the share link from the TikTok app.</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">How accurate are the transcriptions?</h4>
                  <p className="text-gray-600">Accuracy depends on audio quality, but typically ranges from 85-95% for clear English speech.</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">Can I edit the transcriptions?</h4>
                  <p className="text-gray-600">You can copy the text and edit it elsewhere. In-app editing is planned for future updates.</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">Is my data private?</h4>
                  <p className="text-gray-600">We process videos temporarily for transcription only. No content is permanently stored on our servers.</p>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </SheetContent>
    </Sheet>
  );
}