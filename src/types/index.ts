export interface Guest {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  nationality: string;
  documentType?: 'passport' | 'id_card' | 'driving_license';
  documentNumber?: string;
  avatar?: string;
  lastMessage?: string;
  lastMessageTime?: Date;
  unreadCount?: number;
}

export interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  type: 'apartment' | 'house' | 'villa' | 'bnb';
  rooms: number;
  beds: number;
  maxGuests: number;
  pricePerNight: number;
  images: string[];
  amenities: string[];
  status: 'active' | 'maintenance' | 'inactive';
  platformIds: {
    booking?: string;
    airbnb?: string;
  };
}

export interface Reservation {
  id: string;
  propertyId: string;
  propertyName?: string;
  guestName: string;
  guestEmail: string;
  guestPhone?: string;
  checkIn: Date;
  checkOut: Date;
  guests: number;
  totalPrice: number;
  channel: 'booking' | 'airbnb' | 'direct' | 'expedia';
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed';
  notes?: string;
  color: string;
  guest?: Guest;
}

export interface Message {
  id: string;
  guestId: string;
  content: string;
  sender: 'guest' | 'host';
  timestamp: Date;
  read: boolean;
  attachments?: string[];
}

export interface Chat {
  guestId: string;
  guest: Guest;
  messages: Message[];
  unreadCount: number;
  lastMessageAt: Date;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: Employee;
  propertyId?: string;
  reservationId?: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in_progress' | 'completed';
  dueDate: Date;
  createdAt: Date;
  category: 'cleaning' | 'maintenance' | 'checkin' | 'checkout' | 'communication' | 'other';
}

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: 'manager' | 'cleaner' | 'maintenance' | 'receptionist';
  avatar?: string;
  active: boolean;
}

export type ViewType = 'dashboard' | 'calendar' | 'bookings' | 'guests' | 'properties' | 'tasks' | 'communications' | 'analytics' | 'settings';

export type CalendarViewType = 'day' | 'week' | 'month';

// Database types
export interface DbProperty {
  id: string;
  name: string;
  address: string;
  userId: string;
}

export interface DbReservation {
  id: string;
  propertyId: string;
  guestName: string;
  guestEmail: string;
  checkIn: Date;
  checkOut: Date;
  totalPrice: number;
  channel: string;
  status: string;
}

export interface DbGuest {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  documentType: string;
  documentNumber: string;
}
