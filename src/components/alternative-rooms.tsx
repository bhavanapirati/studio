import Image from 'next/image';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Check, Sparkles, XCircle } from 'lucide-react';
import type { suggestAlternativeRooms } from '@/ai/flows/suggest-alternative-rooms';

type SuggestAlternativeRoomsOutput = Awaited<ReturnType<typeof suggestAlternativeRooms>>;

interface AlternativeRoomsProps {
  alternatives: SuggestAlternativeRoomsOutput['alternativeRooms'];
  onSelectAlternative: (roomType: string, price: number) => void;
}

const roomImages: { [key: string]: string } = {
  'Standard Room': 'https://picsum.photos/400/300?random=1',
  'Deluxe Room': 'https://picsum.photos/400/300?random=2',
  'Suite': 'https://picsum.photos/400/300?random=3',
  'Family Room': 'https://picsum.photos/400/300?random=4',
};

export function AlternativeRooms({ alternatives, onSelectAlternative }: AlternativeRoomsProps) {
  if (!alternatives || alternatives.length === 0) {
    return (
      <Card className="mt-6 border-dashed text-center">
        <CardHeader>
          <div className="mx-auto bg-secondary rounded-full p-3 w-fit">
            <XCircle className="w-8 h-8 text-muted-foreground" />
          </div>
          <CardTitle className="pt-2 font-headline">No Alternatives Found</CardTitle>
          <CardDescription>
            Unfortunately, we couldn&apos;t find any suitable alternative rooms for your selected dates. Please try a different date range.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="mt-6 space-y-4 animate-in fade-in-50 duration-500">
      <div className="flex items-center gap-2">
        <Sparkles className="w-6 h-6 text-primary" />
        <h3 className="text-xl font-semibold font-headline">AI-Powered Suggestions</h3>
      </div>
      <p className="text-muted-foreground">Your preferred room is unavailable, but you might like these options!</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {alternatives.map((room, index) => (
          <Card key={index} className="flex flex-col overflow-hidden group">
            <div className="relative aspect-video">
                <Image src={roomImages[room.roomType] || 'https://picsum.photos/400/300'} alt={room.roomType} data-ai-hint="hotel room" fill className="object-cover transition-transform duration-300 group-hover:scale-105"/>
            </div>
            <CardHeader>
              <CardTitle className="font-headline">{room.roomType}</CardTitle>
              <CardDescription>Suitability: {Math.round(room.suitabilityScore * 100)}%</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow space-y-2">
              <Progress value={room.suitabilityScore * 100} className="h-2" />
              <p className="text-sm text-muted-foreground pt-2">{room.description}</p>
            </CardContent>
            <CardFooter className="flex justify-between items-center bg-secondary/50 p-4">
              <p className="text-lg font-bold font-headline">${room.price.toLocaleString()}</p>
              <Button onClick={() => onSelectAlternative(room.roomType, room.price)}>
                <Check className="mr-2 h-4 w-4" /> Select
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
