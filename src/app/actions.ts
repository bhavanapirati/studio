'use server';

import { z } from 'zod';
import { suggestAlternativeRooms } from '@/ai/flows/suggest-alternative-rooms';
import { roomTypes } from '@/lib/data';
import { differenceInDays } from 'date-fns';

const checkAvailabilitySchema = z.object({
  roomType: z.string(),
  checkInDate: z.date(),
  checkOutDate: z.date(),
  guests: z.number().min(1),
  serviceLevel: z.string(),
});

export type CheckAvailabilityResult = {
  isAvailable: boolean;
  price?: number;
  alternatives?: Awaited<ReturnType<typeof suggestAlternativeRooms>>;
  error?: string;
  bookingDetails?: z.infer<typeof checkAvailabilitySchema>;
};

export async function checkAvailabilityAndPrice(
  prevState: CheckAvailabilityResult | null,
  formData: FormData
): Promise<CheckAvailabilityResult | null> {
  try {
    const rawData = {
      roomType: formData.get('roomType'),
      checkInDate: new Date(formData.get('checkInDate') as string),
      checkOutDate: new Date(formData.get('checkOutDate') as string),
      guests: Number(formData.get('guests')),
      serviceLevel: formData.get('serviceLevel'),
    };

    const validatedData = checkAvailabilitySchema.safeParse(rawData);

    if (!validatedData.success) {
      return { isAvailable: false, error: 'Invalid input data.' };
    }

    const { roomType, checkInDate, checkOutDate, guests, serviceLevel } = validatedData.data;

    if (checkInDate >= checkOutDate) {
        return { isAvailable: false, error: 'Check-out date must be after check-in date.' };
    }

    const selectedRoom = roomTypes.find((r) => r.id === roomType);
    if (!selectedRoom) {
      return { isAvailable: false, error: 'Invalid room type.' };
    }
    
    // Simulate availability check
    const isAvailable = Math.random() > 0.3; // 70% chance of being available

    const bookingDetails = {
      roomType,
      checkInDate,
      checkOutDate,
      guests,
      serviceLevel
    };
    
    if (isAvailable) {
      const nights = differenceInDays(checkOutDate, checkInDate);
      const price = nights > 0 ? nights * selectedRoom.pricePerNight : selectedRoom.pricePerNight;
      return { isAvailable: true, price, bookingDetails };
    } else {
      // Room not available, call AI for suggestions
      const alternatives = await suggestAlternativeRooms({
        preferredRoomType: selectedRoom.name,
        checkInDate: checkInDate.toISOString().split('T')[0],
        checkOutDate: checkOutDate.toISOString().split('T')[0],
        budget: (selectedRoom.pricePerNight * differenceInDays(checkOutDate, checkInDate)) * 1.5,
        levelOfService: serviceLevel,
      });

      return { isAvailable: false, alternatives, bookingDetails };
    }
  } catch (error) {
    console.error(error);
    return { isAvailable: false, error: 'An unexpected error occurred.' };
  }
}

const bookRoomSchema = z.object({
  roomType: z.string(),
  checkInDate: z.string(),
  checkOutDate: z.string(),
  guests: z.string(),
  price: z.string(),
  name: z.string().min(2, "Name is required."),
  email: z.string().email("Invalid email address."),
});

export type BookRoomResult = {
  success: boolean;
  confirmationNumber?: string;
  error?: string;
  bookingDetails?: any;
}

export async function createBooking(
  prevState: BookRoomResult | null,
  formData: FormData
): Promise<BookRoomResult | null> {
  const rawData = Object.fromEntries(formData.entries());
  const validatedData = bookRoomSchema.safeParse(rawData);

  if (!validatedData.success) {
    return { success: false, error: "Invalid booking details." };
  }

  const bookingData = validatedData.data;
  const room = roomTypes.find(r => r.id === bookingData.roomType);
  if (!room) {
    return { success: false, error: "Invalid room type for booking."};
  }
  
  const confirmationNumber = `SZN-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

  const bookingDetails = {
    ...bookingData,
    roomType: room.name,
    confirmationNumber
  };
  
  return { success: true, confirmationNumber, bookingDetails };
}
