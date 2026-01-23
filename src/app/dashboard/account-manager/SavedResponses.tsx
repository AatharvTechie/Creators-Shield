"use client";
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { 
  Star, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Copy, 
  Tag,
  Calendar,
  Bot,
  User,
  BookOpen
} from "lucide-react";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface SavedResponse {
  _id: string;
  title: string;
  content: string;
  tags: string[];
  category: string;
  createdAt: string;
  lastUsed?: string;
  useCount: number;
}

export default function SavedResponses() {
  const [responses, setResponses] = useState<SavedResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingResponse, setEditingResponse] = useState<SavedResponse | null>(null);
  const [newResponse, setNewResponse] = useState({
    title: "",
    content: "",
    tags: "",
    category: "general"
  });

  const categories = [
    { value: "all", label: "All Categories" },
    { value: "general", label: "General" },
    { value: "technical", label: "Technical Support" },
    { value: "billing", label: "Billing & Plans" },
    { value: "features", label: "Features & Usage" },
    { value: "troubleshooting", label: "Troubleshooting" }
  ];

  useEffect(() => {
    fetchSavedResponses();
  }, []);

  const fetchSavedResponses = async () => {
    try {
      const token = localStorage.getItem("creator_jwt");
      const response = await fetch("/api/account-manager/saved-responses", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setResponses(data.responses);
      }
    } catch (error) {
      console.error("Failed to fetch saved responses:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveResponse = async () => {
    try {
      const token = localStorage.getItem("creator_jwt");
      const method = editingResponse ? "PUT" : "POST";
      const url = editingResponse 
        ? `/api/account-manager/saved-responses/${editingResponse._id}`
        : "/api/account-manager/saved-responses";
      
      const response = await fetch(url, {
        method,
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({
          ...newResponse,
          tags: newResponse.tags.split(",").map(tag => tag.trim()).filter(Boolean)
        })
      });

      if (response.ok) {
        await fetchSavedResponses();
        setIsCreateModalOpen(false);
        setEditingResponse(null);
        setNewResponse({ title: "", content: "", tags: "", category: "general" });
      }
    } catch (error) {
      console.error("Failed to save response:", error);
    }
  };

  const deleteResponse = async (id: string) => {
    try {
      const token = localStorage.getItem("creator_jwt");
      const response = await fetch(`/api/account-manager/saved-responses/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        setResponses(responses.filter(r => r._id !== id));
      }
    } catch (error) {
      console.error("Failed to delete response:", error);
    }
  };

  const copyToClipboard = async (content: string, id: string) => {
    try {
      await navigator.clipboard.writeText(content);
      // Update use count
      const token = localStorage.getItem("creator_jwt");
      await fetch(`/api/account-manager/saved-responses/${id}/use`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      await fetchSavedResponses();
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
    }
  };

  const startEdit = (response: SavedResponse) => {
    setEditingResponse(response);
    setNewResponse({
      title: response.title,
      content: response.content,
      tags: response.tags.join(", "),
      category: response.category
    });
    setIsCreateModalOpen(true);
  };

  const filteredResponses = responses.filter(response => {
    const matchesSearch = response.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         response.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         response.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === "all" || response.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="p-8 space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="animate-pulse">
            <div className="h-32 bg-gray-200 rounded-lg"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Saved Responses</h2>
          <p className="text-gray-600">Quick access to your frequently used responses</p>
        </div>
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600">
              <Plus className="w-4 h-4 mr-2" />
              Add Response
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingResponse ? "Edit Response" : "Create New Response"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={newResponse.title}
                  onChange={(e) => setNewResponse({...newResponse, title: e.target.value})}
                  placeholder="Enter response title..."
                />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  value={newResponse.category}
                  onChange={(e) => setNewResponse({...newResponse, category: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  {categories.slice(1).map(cat => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  value={newResponse.content}
                  onChange={(e) => setNewResponse({...newResponse, content: e.target.value})}
                  placeholder="Enter response content..."
                  rows={6}
                />
              </div>
              <div>
                <Label htmlFor="tags">Tags (comma separated)</Label>
                <Input
                  id="tags"
                  value={newResponse.tags}
                  onChange={(e) => setNewResponse({...newResponse, tags: e.target.value})}
                  placeholder="tag1, tag2, tag3..."
                />
              </div>
              <div className="flex gap-2 pt-4">
                <Button onClick={saveResponse} className="flex-1">
                  {editingResponse ? "Update" : "Create"} Response
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    setEditingResponse(null);
                    setNewResponse({ title: "", content: "", tags: "", category: "general" });
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search responses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md bg-white"
        >
          {categories.map(cat => (
            <option key={cat.value} value={cat.value}>{cat.label}</option>
          ))}
        </select>
      </div>

      {/* Responses Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredResponses.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-600 mb-2">No Saved Responses</h3>
            <p className="text-gray-500 mb-4">Create your first saved response to get started</p>
            <Button onClick={() => setIsCreateModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Response
            </Button>
          </div>
        ) : (
          filteredResponses.map((response) => (
            <Card key={response._id} className="group hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg mb-2">{response.title}</CardTitle>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Badge variant="outline">{response.category}</Badge>
                      <span>•</span>
                      <span>Used {response.useCount} times</span>
                      {response.lastUsed && (
                        <>
                          <span>•</span>
                          <span>Last used {format(new Date(response.lastUsed), 'MMM dd')}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => startEdit(response)}
                      className="h-8 w-8"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteResponse(response._id)}
                      className="h-8 w-8 text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-700 line-clamp-4">{response.content}</p>
                  </div>
                  
                  {response.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {response.tags.map((tag, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          <Tag className="w-3 h-3 mr-1" />
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-gray-500">
                      Created {format(new Date(response.createdAt), 'MMM dd, yyyy')}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(response.content, response._id)}
                      className="hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}