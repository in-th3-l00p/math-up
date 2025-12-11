"use client";

import { useState } from "react";
import { Plus, Trash2, Edit2, BookOpen } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Topic = {
  _id: Id<"topics">;
  name: string;
  description: string;
};

type Concept = {
  _id: Id<"concepts">;
  name: string;
  description: string;
  topicId: Id<"topics">;
};

export function TopicEditor() {
  const topics = useQuery(api.topics.queries.getAllTopics);
  const createTopic = useMutation(api.topics.mutations.createTopic);
  const updateTopic = useMutation(api.topics.mutations.updateTopic);
  const deleteTopic = useMutation(api.topics.mutations.deleteTopic);

  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [topicName, setTopicName] = useState("");
  const [topicDescription, setTopicDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleCreateTopic = async () => {
    try {
      setError(null);
      const id = await createTopic({
        name: "New Topic",
        description: "Add a description...",
      });
      const newTopic = { _id: id, name: "New Topic", description: "Add a description..." };
      setSelectedTopic(newTopic);
      setTopicName(newTopic.name);
      setTopicDescription(newTopic.description);
      setIsDialogOpen(true);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleOpenTopic = (topic: Topic) => {
    setSelectedTopic(topic);
    setTopicName(topic.name);
    setTopicDescription(topic.description);
    setError(null);
    setIsDialogOpen(true);
  };

  const handleSaveTopic = async () => {
    if (!selectedTopic) return;
    
    try {
      setError(null);
      await updateTopic({
        id: selectedTopic._id,
        name: topicName,
        description: topicDescription,
      });
      setIsDialogOpen(false);
      setSelectedTopic(null);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteTopic = async () => {
    if (!selectedTopic) return;
    
    try {
      setError(null);
      await deleteTopic({ id: selectedTopic._id });
      setIsDialogOpen(false);
      setSelectedTopic(null);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedTopic(null);
    setError(null);
  };

  if (!topics) {
    return (
      <div className="text-center py-4 text-muted-foreground">
        Loading topics...
      </div>
    );
  }

  return (
    <>
      <div className="w-full">
        <div className="flex items-center gap-3 overflow-x-auto pb-4 snap-x snap-mandatory">
          {topics.map((topic) => (
            <Card
              key={topic._id}
              className="min-w-[280px] flex-shrink-0 cursor-pointer hover:border-primary transition-colors snap-start"
              onClick={() => handleOpenTopic(topic)}
            >
              <CardHeader className="pb-3 h-[140px]">
                <div className="flex items-start justify-between">
                  <BookOpen className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-lg line-clamp-1">{topic.name}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {topic.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}

          <Card
            className="min-w-[280px] flex-shrink-0 cursor-pointer border-dashed hover:border-primary hover:bg-muted/50 transition-colors snap-start"
            onClick={handleCreateTopic}
          >
            <CardContent className="flex items-center justify-center h-[140px]">
              <div className="text-center">
                <Plus className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Add Topic</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Topic</DialogTitle>
            <DialogDescription>
              Update topic details and manage associated concepts.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {error && (
              <div className="bg-destructive/10 text-destructive px-4 py-2 rounded-md text-sm">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">Topic Name</Label>
              <Input
                id="name"
                value={topicName}
                onChange={(e) => setTopicName(e.target.value)}
                placeholder="Enter topic name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={topicDescription}
                onChange={(e) => setTopicDescription(e.target.value)}
                placeholder="Enter topic description"
                rows={3}
              />
            </div>

            {selectedTopic && (
              <ConceptManager topicId={selectedTopic._id} />
            )}
          </div>

          <DialogFooter className="flex justify-between">
            <Button
              variant="destructive"
              onClick={handleDeleteTopic}
              disabled={!selectedTopic}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Topic
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button onClick={handleSaveTopic}>Save Changes</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ConceptManager({ topicId }: { topicId: Id<"topics"> }) {
  const concepts = useQuery(api.concepts.queries.getConceptsByTopic, { topicId });
  const createConcept = useMutation(api.concepts.mutations.createConcept);
  const updateConcept = useMutation(api.concepts.mutations.updateConcept);
  const deleteConcept = useMutation(api.concepts.mutations.deleteConcept);

  const [editingConcept, setEditingConcept] = useState<Concept | null>(null);
  const [conceptName, setConceptName] = useState("");
  const [conceptDescription, setConceptDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleCreateConcept = async () => {
    try {
      setError(null);
      await createConcept({
        name: "New Concept",
        description: "Add a description...",
        topicId,
      });
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleEditConcept = (concept: Concept) => {
    setEditingConcept(concept);
    setConceptName(concept.name);
    setConceptDescription(concept.description);
    setError(null);
  };

  const handleSaveConcept = async () => {
    if (!editingConcept) return;
    
    try {
      setError(null);
      await updateConcept({
        id: editingConcept._id,
        name: conceptName,
        description: conceptDescription,
      });
      setEditingConcept(null);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteConcept = async (conceptId: Id<"concepts">) => {
    try {
      setError(null);
      await deleteConcept({ id: conceptId });
      if (editingConcept?._id === conceptId) {
        setEditingConcept(null);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleCancelEdit = () => {
    setEditingConcept(null);
    setError(null);
  };

  if (!concepts) {
    return <div className="text-sm text-muted-foreground">Loading concepts...</div>;
  }

  return (
    <div className="space-y-4 border-t pt-4">
      <div className="flex items-center justify-between">
        <Label className="text-base">Concepts</Label>
        <Button size="sm" variant="outline" onClick={handleCreateConcept}>
          <Plus className="h-4 w-4 mr-1" />
          Add Concept
        </Button>
      </div>

      {error && (
        <div className="bg-destructive/10 text-destructive px-3 py-2 rounded-md text-sm">
          {error}
        </div>
      )}

      <div className="space-y-3 max-h-[300px] overflow-y-auto">
        {concepts.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No concepts yet. Add one to get started.
          </p>
        ) : (
          concepts.map((concept) => (
            <Card key={concept._id} className="bg-muted/30">
              {editingConcept?._id === concept._id ? (
                <CardContent className="space-y-3">
                  <Input
                    value={conceptName}
                    onChange={(e) => setConceptName(e.target.value)}
                    placeholder="Concept name"
                  />
                  <Textarea
                    value={conceptDescription}
                    onChange={(e) => setConceptDescription(e.target.value)}
                    placeholder="Concept description"
                    rows={2}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleSaveConcept}>
                      Save
                    </Button>
                    <Button size="sm" variant="outline" onClick={handleCancelEdit}>
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteConcept(concept._id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              ) : (
                <CardContent>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-sm mb-1">{concept.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {concept.description}
                      </p>
                    </div>
                    <div className="flex gap-1 ml-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditConcept(concept)}
                      >
                        <Edit2 className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteConcept(concept._id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

