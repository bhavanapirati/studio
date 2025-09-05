'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Separator } from './ui/separator';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Terminal } from 'lucide-react';

const findBookingSchema = z.object({
  confirmationNumber: z.string().min(1, 'Confirmation number is required.'),
});

type FindBookingFormValues = z.infer<typeof findBookingSchema>;
type BookingDetails = {
  confirmationNumber: string;
  roomType: string;
  checkInDate: string;
  checkOutDate: string;
  guests: string;
  name: string;
  email: string;
  price: string;
};

export function FindBookingForm() {
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<FindBookingFormValues>({
    resolver: zodResolver(findBookingSchema),
    defaultValues: {
      confirmationNumber: '',
    },
  });

  const onSubmit = (data: FindBookingFormValues) => {
    try {
      const storedBookings = JSON.parse(localStorage.getItem('stayzen_bookings') || '[]');
      const foundBooking = storedBookings.find(
        (b: BookingDetails) => b.confirmationNumber.toUpperCase() === data.confirmationNumber.toUpperCase()
      );

      if (foundBooking) {
        setBooking(foundBooking);
        setError(null);
      } else {
        setBooking(null);
        setError('Booking not found. Please check your confirmation number and try again.');
      }
    } catch (e) {
      setBooking(null);
      setError('Could not retrieve bookings. Please try again later.');
    }
  };

  return (
    <div>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="confirmationNumber">Confirmation Number</Label>
          <Input
            id="confirmationNumber"
            placeholder="SZN-XXXXXXXXX"
            {...form.register('confirmationNumber')}
          />
          {form.formState.errors.confirmationNumber && (
            <p className="text-sm text-destructive">
              {form.formState.errors.confirmationNumber.message}
            </p>
          )}
        </div>
        <Button type="submit" className="w-full">Find My Booking</Button>
      </form>

      {error && (
        <Alert variant="destructive" className="mt-4">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {booking && (
        <Card className="mt-6 animate-in fade-in-50 duration-500">
          <CardHeader>
            <CardTitle className="font-headline">Your Booking Details</CardTitle>
            <CardDescription>Confirmation #{booking.confirmationNumber}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <p className="font-semibold">{booking.name}</p>
              <p className="text-muted-foreground">{booking.email}</p>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <p className="text-muted-foreground">Room</p>
                    <p className="font-semibold">{booking.roomType}</p>
                </div>
                 <div>
                    <p className="text-muted-foreground">Guests</p>
                    <p className="font-semibold">{booking.guests}</p>
                </div>
                <div>
                    <p className="text-muted-foreground">Check-in</p>
                    <p className="font-semibold">{format(new Date(booking.checkInDate), 'EEE, LLL d, yyyy')}</p>
                </div>
                <div>
                    <p className="text-muted-foreground">Check-out</p>
                    <p className="font-semibold">{format(new Date(booking.checkOutDate), 'EEE, LLL d, yyyy')}</p>
                </div>
            </div>
          </CardContent>
          <CardFooter className="bg-secondary/50 p-4 flex justify-between items-center">
             <p className="text-muted-foreground font-semibold">Total Price</p>
             <p className="text-lg font-bold font-headline">${parseFloat(booking.price).toLocaleString()}</p>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
