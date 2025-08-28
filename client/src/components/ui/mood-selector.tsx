import { cn } from "@/lib/utils";

interface MoodSelectorProps {
  value?: string;
  onValueChange: (value: string) => void;
  className?: string;
}

const moods = [
  { value: 'very_sad', emoji: '😢', label: 'Very sad' },
  { value: 'sad', emoji: '😔', label: 'Sad' },
  { value: 'neutral', emoji: '😐', label: 'Neutral' },
  { value: 'happy', emoji: '😊', label: 'Happy' },
  { value: 'very_happy', emoji: '😄', label: 'Very happy' },
];

export function MoodSelector({ value, onValueChange, className }: MoodSelectorProps) {
  return (
    <div className={cn("flex space-x-2", className)}>
      {moods.map((mood) => (
        <button
          key={mood.value}
          type="button"
          onClick={() => onValueChange(mood.value)}
          className={cn(
            "p-3 rounded-lg border transition-colors text-2xl",
            "hover:bg-muted",
            value === mood.value 
              ? "bg-primary/10 border-primary" 
              : "border-border"
          )}
          title={mood.label}
          data-testid={`mood-option-${mood.value}`}
        >
          {mood.emoji}
        </button>
      ))}
    </div>
  );
}
