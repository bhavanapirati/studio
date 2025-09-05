import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Header } from '@/components/header';
import { BookingForm } from '@/components/booking-form';
import { FindBookingForm } from '@/components/find-booking-form';
import Image from 'next/image';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-12">
        <div className="grid gap-12 md:grid-cols-2 items-start">
          <div className="relative aspect-[4/3] rounded-lg overflow-hidden shadow-lg group">
             <Image
              src="https://picsum.photos/800/600"
              alt="Comfortable hotel room with a large bed and city view"
              data-ai-hint="hotel room"
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-0 left-0 p-6 md:p-8">
              <h1 className="text-4xl md:text-5xl font-headline font-bold text-white leading-tight drop-shadow-md">
                Your Tranquil Escape Awaits
              </h1>
              <p className="mt-2 text-lg text-white/90 drop-shadow-sm">
                Discover serenity and comfort at StayZen.
              </p>
            </div>
          </div>

          <Tabs defaultValue="book" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="book">Book a Stay</TabsTrigger>
              <TabsTrigger value="find">My Bookings</TabsTrigger>
            </TabsList>
            <TabsContent value="book">
              <Card>
                <CardHeader>
                  <CardTitle className="font-headline">Find Your Perfect Room</CardTitle>
                  <CardDescription>
                    Select your dates and preferences to find an available room.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <BookingForm />
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="find">
              <Card>
                <CardHeader>
                  <CardTitle className="font-headline">Manage Your Reservation</CardTitle>
                  <CardDescription>
                    Enter your confirmation number to view or manage your booking.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <FindBookingForm />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
