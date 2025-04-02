import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function FAQSection() {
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
    }
  ];

  return (
    <Card>
      <CardHeader className="bg-gray-700 py-3 px-6">
        <h2 className="text-white text-lg font-medium">Frequently Asked Questions</h2>
      </CardHeader>
      <div>
        {faqItems.map((item, index) => (
          <div key={index}>
            {index > 0 && <Separator />}
            <CardContent className="p-6">
              <h3 className="text-lg font-medium text-gray-800 mb-2">{item.question}</h3>
              <p className="text-gray-600">{item.answer}</p>
            </CardContent>
          </div>
        ))}
      </div>
    </Card>
  );
}
