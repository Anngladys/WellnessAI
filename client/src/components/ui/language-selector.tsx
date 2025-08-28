import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Globe } from "lucide-react";

interface LanguageSelectorProps {
  value: string;
  onValueChange: (value: string) => void;
}

export function LanguageSelector({ value, onValueChange }: LanguageSelectorProps) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="w-32" data-testid="language-selector">
        <div className="flex items-center space-x-2">
          <Globe className="h-4 w-4" />
          <SelectValue placeholder="Language" />
        </div>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="en" data-testid="language-option-en">English</SelectItem>
        <SelectItem value="sw" data-testid="language-option-sw">Kiswahili</SelectItem>
        <SelectItem value="fr" data-testid="language-option-fr">Français</SelectItem>
      </SelectContent>
    </Select>
  );
}
