import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Tags, ChevronRight, VideoIcon } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useAuth } from "@/contexts/AuthContext";
import { Transcription } from "@shared/schema";
import LoadingIndicator from "@/components/LoadingIndicator";
import { Link } from "wouter";

export default function Groups() {
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch all transcriptions
  const { data: allTranscriptions, isLoading } = useQuery<{ transcriptions: Transcription[] }>({
    queryKey: ["/api/transcriptions"],
    enabled: isAuthenticated
  });

  const transcriptions: Transcription[] = allTranscriptions?.transcriptions || [];

  // Create tag groups
  const tagGroups = useMemo(() => {
    const groups: Record<string, Transcription[]> = {};
    const allTags: string[] = [];
    
    // Collect all tags
    transcriptions.forEach(transcription => {
      if (transcription.content_tags && transcription.content_tags.length > 0) {
        transcription.content_tags.forEach(tag => {
          if (!allTags.includes(tag)) {
            allTags.push(tag);
          }
        });
      }
    });
    
    // Group transcriptions by tag
    allTags.forEach(tag => {
      groups[tag] = transcriptions.filter(
        t => t.content_tags && t.content_tags.includes(tag)
      );
    });
    
    return groups;
  }, [transcriptions]);

  // Filter tag groups based on search
  const filteredTagGroups = useMemo(() => {
    if (!searchQuery) return tagGroups;
    
    const result: Record<string, Transcription[]> = {};
    
    Object.keys(tagGroups).forEach(tag => {
      if (tag.toLowerCase().includes(searchQuery.toLowerCase())) {
        result[tag] = tagGroups[tag];
      }
    });
    
    return result;
  }, [tagGroups, searchQuery]);

  // Group by video types
  const videoTypeGroups = useMemo(() => {
    const groups: Record<string, Transcription[]> = {};
    
    transcriptions.forEach(transcription => {
      const videoType = transcription.video_type || "Uncategorized";
      if (!groups[videoType]) {
        groups[videoType] = [];
      }
      groups[videoType].push(transcription);
    });
    
    return groups;
  }, [transcriptions]);

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Card>
          <CardHeader>
            <CardTitle>Content Groups</CardTitle>
            <CardDescription>Please sign in to view your content groups</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const formatDate = (dateString: string | Date) => {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleDateString();
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold">Content Groups</h1>
          <p className="text-muted-foreground">Organize your transcriptions by tags and categories</p>
        </div>
        
        <div className="relative w-full md:w-auto">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search tags..." 
            className="pl-10 min-w-[250px]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <LoadingIndicator />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Tag Groups Section */}
          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center">
                  <Tags className="mr-2 h-5 w-5" />
                  <CardTitle>Tag Groups</CardTitle>
                </div>
                <CardDescription>Group content by common tags</CardDescription>
              </CardHeader>
              <CardContent>
                {Object.keys(filteredTagGroups).length > 0 ? (
                  <Accordion type="multiple" className="w-full">
                    {Object.keys(filteredTagGroups).map((tag) => (
                      <AccordionItem key={tag} value={tag}>
                        <AccordionTrigger className="hover:bg-muted px-4 rounded-md -mx-4">
                          <div className="flex items-center">
                            <Badge variant="outline" className="mr-2">
                              {filteredTagGroups[tag].length}
                            </Badge>
                            {tag}
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2 mt-2">
                            {filteredTagGroups[tag].map((transcription) => (
                              <div 
                                key={transcription.id} 
                                className="p-3 rounded-md hover:bg-muted flex items-center justify-between"
                              >
                                <div>
                                  <p className="font-medium">{transcription.content_title || "Untitled"}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {transcription.created_at ? formatDate(transcription.created_at) : "No date"}
                                  </p>
                                </div>
                                <Button variant="ghost" size="sm" asChild>
                                  <Link to={`/archive?id=${transcription.id}`}>
                                    <ChevronRight className="h-4 w-4" />
                                  </Link>
                                </Button>
                              </div>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-muted-foreground">No tags found</p>
                    {searchQuery && (
                      <p className="text-sm mt-2">Try a different search term</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Video Type Categories */}
          <div>
            <Card>
              <CardHeader>
                <div className="flex items-center">
                  <VideoIcon className="mr-2 h-5 w-5" />
                  <CardTitle>Video Types</CardTitle>
                </div>
                <CardDescription>Browse by content category</CardDescription>
              </CardHeader>
              <CardContent>
                {Object.keys(videoTypeGroups).length > 0 ? (
                  <div className="space-y-4">
                    {Object.keys(videoTypeGroups).map((videoType) => (
                      <div key={videoType} className="group">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium">{videoType}</h3>
                          <Badge variant="outline">{videoTypeGroups[videoType].length}</Badge>
                        </div>
                        <div className="p-3 bg-muted/50 rounded-md group-hover:bg-muted">
                          <div className="space-y-1 text-sm">
                            {videoTypeGroups[videoType].slice(0, 3).map((transcription) => (
                              <div key={transcription.id} className="truncate">
                                {transcription.content_title || "Untitled"}
                              </div>
                            ))}
                          </div>
                          {videoTypeGroups[videoType].length > 3 && (
                            <Button variant="ghost" size="sm" className="mt-2 w-full" asChild>
                              <Link to={`/archive?type=${encodeURIComponent(videoType)}`}>
                                View all {videoTypeGroups[videoType].length}
                              </Link>
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-muted-foreground">No video categories found</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Summary</CardTitle>
                <CardDescription>Quick overview of your content</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Total Transcriptions:</span>
                    <span className="font-bold">{transcriptions.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Unique Tags:</span>
                    <span className="font-bold">{Object.keys(tagGroups).length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Content Types:</span>
                    <span className="font-bold">{Object.keys(videoTypeGroups).length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}