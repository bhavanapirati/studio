'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { useEffect, useState, useRef } from 'react';
import type { DateRange } from 'react-day-picker';
import { addDays, format, differenceInDays } from 'date-fns';
import { CalendarIcon, User, Bed, Wallet, Sparkles, PartyPopper, Mail, UserCircle } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { checkAvailabilityAndPrice, createBooking } from '@/app/actions';
import type { CheckAvailabilityResult, BookRoomResult } from '@/app/actions';
import { roomTypes, serviceLevels } from '@/lib/data';
import { DatePickerWithRange } from './date-range-picker';
import { AlternativeRooms } from './alternative-rooms';


type View = 'search' | 'confirm' | 'alternatives' | 'booked';

function SubmitButton({ text, loadingText }: { text: string, loadingText: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Sparkles className="mr-2 h-4 w-4 animate-spin" />
          {loadingText}
        </>
      ) : text}
    </Button>
  );
}

export function BookingForm() {
  const { toast } = useToast();
  const [view, setView] = useState<View>('search');
  
  const [date, setDate] = useState<DateRange | undefined>({ from: new Date(), to: addDays(new Date(), 3) });
  const [guests, setGuests] = useState('1');
  const [room, setRoom] = useState(roomTypes[0].id);
  const [service, setService] = useState(serviceLevels[0].id);

  const [checkAvailState, checkAvailAction] = useFormState(checkAvailabilityAndPrice, null);
  const [createBookingState, createBookingAction] = useFormState(createBooking, null);

  const formRef = useRef<HTMLFormElement>(null);
  
  useEffect(() => {
    if (!checkAvailState) return;
    if (checkAvailState.error) {
      toast({ variant: 'destructive', title: 'Error', description: checkAvailState.error });
    } else if (checkAvailState.isAvailable) {
      setView('confirm');
    } else if (checkAvailState.alternatives) {
      setView('alternatives');
    }
  }, [checkAvailState, toast]);

  useEffect(() => {
    if (!createBookingState) return;
    if (createBookingState.error) {
      toast({ variant: 'destructive', title: 'Booking Failed', description: createBookingState.error });
    } else if (createBookingState.success && createBookingState.bookingDetails) {
      setView('booked');
      try {
        const existingBookings = JSON.parse(localStorage.getItem('stayzen_bookings') || '[]');
        localStorage.setItem('stayzen_bookings', JSON.stringify([...existingBookings, createBookingState.bookingDetails]));
      } catch (e) {
        console.error("Failed to save booking to local storage", e);
      }
    }
  }, [createBookingState, toast]);

  const handleSelectAlternative = (roomType: string, price: number) => {
    const newRoom = roomTypes.find(rt => rt.name === roomType);
    if (newRoom) {
      setRoom(newRoom.id);
      setView('confirm');
      // A bit of a hack to update the price in the state without another server roundtrip
      checkAvailState!.isAvailable = true;
      checkAvailState!.price = price;
      checkAvailState!.bookingDetails!.roomType = newRoom.id;
    }
  };

  const nights = date?.from && date?.to ? differenceInDays(date.to, date.from) : 0;
  
  if (view === 'booked') {
    return (
      <div className="text-center p-4 animate-in fade-in-50 duration-500">
        <PartyPopper className="mx-auto h-12 w-12 text-primary" />
        <h3 className="mt-4 text-2xl font-semibold font-headline">Booking Confirmed!</h3>
        <p className="text-muted-foreground mt-2">Confirmation #: <strong className="text-foreground">{createBookingState?.confirmationNumber}</strong></p>
        <p className="mt-1 text-sm text-muted-foreground">A confirmation email has been sent to you.</p>
        <Button onClick={() => setView('search')} className="mt-6 w-full">Book Another Stay</Button>
      </div>
    )
  }

  if (view === 'confirm' && checkAvailState?.bookingDetails && checkAvailState?.price) {
    const selectedRoom = roomTypes.find(r => r.id === checkAvailState.bookingDetails!.roomType)!;
    return (
      <div className="animate-in fade-in-50 duration-500">
        <Card className="bg-secondary/50">
            <CardHeader>
                <CardTitle className="font-headline text-lg">Your Selection</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm">
                <div className="flex justify-between"><span>Room:</span> <span className="font-medium">{selectedRoom.name}</span></div>
                <div className="flex justify-between"><span>Check-in:</span> <span className="font-medium">{format(date!.from!, "LLL dd, y")}</span></div>
                <div className="flex justify-between"><span>Check-out:</span> <span className="font-medium">{format(date!.to!, "LLL dd, y")}</span></div>
                <div className="flex justify-between"><span>Guests:</span> <span className="font-medium">{guests}</span></div>
            </CardContent>
            <CardFooter className="flex justify-between items-baseline">
                <span className="text-muted-foreground">Total ({nights} {nights === 1 ? 'night' : 'nights'})</span>
                <span className="text-2xl font-bold font-headline">${checkAvailState.price.toLocaleString()}</span>
            </CardFooter>
        </Card>
        
        <Separator className="my-6"/>

        <form action={createBookingAction} className="space-y-4">
            <h3 className="text-lg font-semibold font-headline">Confirm Your Details</h3>
            <input type="hidden" name="roomType" value={checkAvailState.bookingDetails.roomType} />
            <input type="hidden" name="checkInDate" value={date?.from?.toISOString()} />
            <input type="hidden" name="checkOutDate" value={date?.to?.toISOString()} />
            <input type="hidden" name="guests" value={guests} />
            <input type="hidden" name="price" value={checkAvailState.price} />

            <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <div className="relative">
                    <UserCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="name" name="name" placeholder="John Doe" required className="pl-9" />
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                 <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="email" name="email" type="email" placeholder="you@example.com" required className="pl-9" />
                </div>
            </div>
            <div className="flex gap-2 pt-2">
                <Button variant="outline" onClick={() => setView('search')} className="w-1/3">Back</Button>
                <SubmitButton text="Confirm Booking" loadingText="Booking..." />
            </div>
        </form>
      </div>
    );
  }

  return (
    <div>
        <form ref={formRef} action={checkAvailAction} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
            <Label htmlFor="date">Check-in / Check-out</Label>
            <DatePickerWithRange date={date} setDate={setDate} disabled={view === 'alternatives'}/>
            <input type="hidden" name="checkInDate" value={date?.from?.toISOString()} />
            <input type="hidden" name="checkOutDate" value={date?.to?.toISOString()} />
            </div>
            <div className="space-y-2">
            <Label htmlFor="guests">Guests</Label>
            <Select name="guests" value={guests} onValueChange={setGuests} disabled={view === 'alternatives'}>
                <SelectTrigger id="guests">
                <User className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Number of guests" />
                </SelectTrigger>
                <SelectContent>
                {[1, 2, 3, 4].map((g) => (
                    <SelectItem key={g} value={String(g)}>
                    {g} {g > 1 ? 'guests' : 'guest'}
                    </SelectItem>
                ))}
                </SelectContent>
            </Select>
            </div>
        </div>
        <div className="space-y-2">
            <Label htmlFor="room-type">Room Type</Label>
            <Select name="roomType" value={room} onValueChange={setRoom} disabled={view === 'alternatives'}>
            <SelectTrigger id="room-type">
                <Bed className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Select a room type" />
            </SelectTrigger>
            <SelectContent>
                {roomTypes.map((rt) => (
                <SelectItem key={rt.id} value={rt.id}>
                    {rt.name}
                </SelectItem>
                ))}
            </SelectContent>
            </Select>
        </div>
        <div className="space-y-2">
            <Label htmlFor="service-level">Service Level</Label>
            <Select name="serviceLevel" value={service} onValueChange={setService} disabled={view === 'alternatives'}>
            <SelectTrigger id="service-level">
                <Wallet className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Select service level" />
            </SelectTrigger>
            <SelectContent>
                {serviceLevels.map((sl) => (
                <SelectItem key={sl.id} value={sl.name}>
                    {sl.name}
                </SelectItem>
                ))}
            </SelectContent>
            </Select>
        </div>
        
        {view === 'search' && <SubmitButton text="Check Availability" loadingText="Checking..." />}
        </form>

        {view === 'alternatives' && checkAvailState?.alternatives && (
            <>
                <AlternativeRooms alternatives={checkAvailState.alternatives.alternativeRooms} onSelectAlternative={handleSelectAlternative} />
                <Button variant="outline" onClick={() => setView('search')} className="mt-4 w-full">Change Search</Button>
            </>
        )}
    </div>
  );
}
