"use client";

import * as React from "react";
import { Bot, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

type CustomRule = { keywords: string[]; response: string };

export function ConciergeSettingsForm() {
  const { toast } = useToast();
  const [geminiPrompt, setGeminiPrompt] = React.useState("");
  const [customRulesJson, setCustomRulesJson] = React.useState("[]");
  const [geminiEnabled, setGeminiEnabled] = React.useState(true);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(true);

  React.useEffect(() => {
    fetch("/api/admin/concierge")
      .then((r) => r.json())
      .then((data) => {
        setGeminiPrompt(typeof data.gemini_prompt === "string" ? data.gemini_prompt : "");
        setGeminiEnabled(data.gemini_enabled !== false);
        setCustomRulesJson(JSON.stringify(data.custom_rules || [], null, 2));
      })
      .catch(() => toast({ title: "Error", description: "Failed to load settings", variant: "destructive" }))
      .finally(() => setIsFetching(false));
  }, [toast]);

  const handleSave = async () => {
    let customRules: CustomRule[] = [];
    try {
      customRules = JSON.parse(customRulesJson);
      if (!Array.isArray(customRules)) throw new Error("Must be an array");
    } catch {
      toast({ title: "Invalid JSON", description: "Custom rules must be a JSON array", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/concierge", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gemini_prompt: geminiPrompt,
          custom_rules: customRules,
          gemini_enabled: geminiEnabled,
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      toast({ title: "Saved", description: "Concierge settings updated." });
    } catch (e: unknown) {
      toast({ title: "Error", description: e instanceof Error ? e.message : "Save failed", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return <Card><CardContent className="py-8 text-muted-foreground">Loading...</CardContent></Card>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Bot className="h-5 w-5" /> AI Concierge Settings</CardTitle>
        <CardDescription>
          Configure Gemini prompt and fallback rules. Leave prompt empty to use the built-in default.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="gemini-enabled">Enable Gemini AI</Label>
            <p className="text-xs text-muted-foreground">When disabled, only fallback rules are used</p>
          </div>
          <Switch id="gemini-enabled" checked={geminiEnabled} onCheckedChange={setGeminiEnabled} />
        </div>

        <div>
          <Label htmlFor="gemini-prompt">Gemini System Prompt Override</Label>
          <Textarea
            id="gemini-prompt"
            className="mt-2 font-mono text-sm min-h-[200px]"
            value={geminiPrompt}
            onChange={(e) => setGeminiPrompt(e.target.value)}
            placeholder="Leave empty to use built-in prompt. Use {{question}}, {{locale}}, {{citiesContext}}, {{venueContext}} placeholders if custom."
          />
        </div>

        <div>
          <Label htmlFor="custom-rules">Fallback Rules (JSON)</Label>
          <p className="text-xs text-muted-foreground mb-2">
            Array of {"{ \"keywords\": [\"book\"], \"response\": \"...markdown...\" }"} — matched when Gemini is unavailable
          </p>
          <Textarea
            id="custom-rules"
            className="font-mono text-sm min-h-[240px]"
            value={customRulesJson}
            onChange={(e) => setCustomRulesJson(e.target.value)}
          />
        </div>

        <Button onClick={handleSave} disabled={isLoading}>
          <Save className="h-4 w-4 mr-2" />
          {isLoading ? "Saving..." : "Save Settings"}
        </Button>
      </CardContent>
    </Card>
  );
}
