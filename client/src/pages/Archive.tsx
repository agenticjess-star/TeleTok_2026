import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Search, Calendar, Tag, Trash2, ExternalLink } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Transcription } from "@shared/schema";
import LoadingIndicator from "@/components/LoadingIndicator";

export default function Archive() {
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  // Fetch all transcriptions
  const { data: allTranscriptions, isLoading } = useQuery<{ transcriptions: Transcription[] }>({
    queryKey: ["/api/transcriptions"],
    enabled: isAuthenticated
  });

  const transcriptions: Transcription[] = allTranscriptions?.transcriptions || [];

  // Filter transcriptions based on search query and active tab
  const filteredTranscriptions = transcriptions.filter(transcription => {
    const matchesSearch = searchQuery 
      ? (
          transcription.transcription_text?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          transcription.formatted_text?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          transcription.content_title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          transcription.video_type?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (transcription.content_tags || []).some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
        )
      : true;
    
    // Filter by tab
    if (activeTab === "all") return matchesSearch;
    if (activeTab === "tutorials" && transcription.video_type?.includes("Tutorial")) return matchesSearch;
    if (activeTab === "stories" && transcription.video_type?.includes("Story")) return matchesSearch;
    if (activeTab === "reviews" && transcription.video_type?.includes("Review")) return matchesSearch;
    
    return false;
  });
  
  const formatDate = (dateString: string | Date) => {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleDateString();
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Card>
          <CardHeader>
            <CardTitle>Transcription Archive</CardTitle>
            <CardDescription>Please sign in to view your transcription history</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold">Transcription Archive</h1>
          <p className="text-muted-foreground">Browse and search your transcription history</p>
        </div>
        
        <div className="relative w-full md:w-auto">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search transcriptions..." 
            className="pl-10 min-w-[250px]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <Tabs defaultValue="all" className="mb-6" onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="tutorials">Tutorials</TabsTrigger>
          <TabsTrigger value="stories">Stories</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading ? (
        <LoadingIndicator />
      ) : filteredTranscriptions.length > 0 ? (
        <div className="space-y-4">
          {filteredTranscriptions.map((transcription) => (
            <Card key={transcription.id} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="p-6">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                    <div>
                      <h3 className="font-semibold text-lg">
                        {transcription.content_title || "Untitled Transcription"}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        <span>{transcription.created_at ? formatDate(transcription.created_at) : "No date"}</span>
                        {transcription.video_type && (
                          <>
                            <span>•</span>
                            <span>{transcription.video_type}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <a href={transcription.tiktok_url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4 mr-1" />
                          View Original
                        </a>
                      </Button>
                      <Button variant="destructive" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {transcription.key_takeaway && (
                    <div className="bg-muted p-3 rounded-md mb-4">
                      <p className="font-medium">Key Takeaway:</p>
                      <p>{transcription.key_takeaway}</p>
                    </div>
                  )}

                  <Separator className="my-4" />

                  <div className="line-clamp-3 text-muted-foreground">
                    {transcription.formatted_text || transcription.transcription_text}
                  </div>
                  
                  {transcription.content_tags && transcription.content_tags.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Tag className="h-4 w-4 mr-1 text-muted-foreground" />
                      {transcription.content_tags.map((tag, index) => (
                        <Badge key={index} variant="outline">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardHeader className="text-center">
            <CardTitle>No transcriptions found</CardTitle>
            <CardDescription>
              {searchQuery 
                ? "Try different search terms or clear your search"
                : "You haven't created any transcriptions yet"}
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </div>
  );
}