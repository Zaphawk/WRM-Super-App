import React, { useState } from 'react';
import { Calendar as CalendarIcon, Users, Gamepad2, Clock, ChevronRight, ChevronLeft, MapPin, X, Mail, AlignLeft, CheckCircle2, User } from 'lucide-react';

type SlotStatus = 'AVAILABLE' | 'BOOKED' | 'MAINTENANCE';

interface TimeSlot {
  id: string;
  time: string;
  status: SlotStatus;
}

const BookingSystem: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'MEETING' | 'GAMING'>('MEETING');
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [bookingStep, setBookingStep] = useState<'FORM' | 'SUCCESS'>('FORM');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
      title: '',
      email: '',
      notes: ''
  });

  // Generate mock slots for the day (9 AM to 7 PM)
  const generateSlots = (type: 'MEETING' | 'GAMING'): TimeSlot[] => {
    const slots: TimeSlot[] = [];
    const startHour = 9;
    const endHour = 19;

    for (let i = startHour; i < endHour; i++) {
      const timeStr = `${i}:00 - ${i + 1}:00`;
      let status: SlotStatus = 'AVAILABLE';

      // Mock random availability
      if (type === 'MEETING') {
        if (i === 11 || i === 14) status = 'BOOKED';
        if (i === 13) status = 'MAINTENANCE'; // Lunch hour maintenance?
      } else {
        // Gaming room busy during lunch and late evening
        if (i === 13 || i === 17 || i === 18) status = 'BOOKED';
      }

      slots.push({ id: `${type}-${i}`, time: timeStr, status });
    }
    return slots;
  };

  const [slots, setSlots] = useState<TimeSlot[]>(generateSlots('MEETING'));

  const handleTabChange = (tab: 'MEETING' | 'GAMING') => {
    setActiveTab(tab);
    setSlots(generateSlots(tab));
  };

  const initiateBooking = (slot: TimeSlot) => {
      setSelectedSlot(slot);
      setFormData({ title: '', email: '', notes: '' });
      setBookingStep('FORM');
      setIsModalOpen(true);
  };

  const confirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;
    
    setIsSubmitting(true);

    // Simulate API call and Email sending
    setTimeout(() => {
        setSlots(prev => prev.map(slot => 
            slot.id === selectedSlot.id ? { ...slot, status: 'BOOKED' as SlotStatus } : slot
        ));
        setIsSubmitting(false);
        setBookingStep('SUCCESS');
    }, 1500);
  };

  const closeModal = () => {
      setIsModalOpen(false);
      setSelectedSlot(null);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-full flex flex-col overflow-hidden relative">
      {/* Header Section */}
      <div className="p-5 border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-slate-800 flex items-center gap-2">
            {activeTab === 'MEETING' ? (
                <>
                    <div className="p-1.5 bg-blue-100 text-blue-600 rounded-lg"><Users size={18} /></div>
                    <span>Meeting Rooms</span>
                </>
            ) : (
                <>
                    <div className="p-1.5 bg-purple-100 text-purple-600 rounded-lg"><Gamepad2 size={18} /></div>
                    <span>Gaming Zone</span>
                </>
            )}
          </h2>
          <span className="text-xs font-medium text-slate-500 bg-white border border-slate-200 px-2 py-1 rounded-full flex items-center gap-1">
             <MapPin size={12} /> {activeTab === 'MEETING' ? 'Conf. Room A' : 'Level 2 Lounge'}
          </span>
        </div>

        {/* Custom Tab Switcher */}
        <div className="flex p-1 bg-slate-200/60 rounded-xl mb-4">
          <button
            onClick={() => handleTabChange('MEETING')}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wide rounded-lg transition-all flex items-center justify-center gap-2 ${
              activeTab === 'MEETING' 
                ? 'bg-white text-blue-600 shadow-sm ring-1 ring-black/5' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Work
          </button>
          <button
            onClick={() => handleTabChange('GAMING')}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wide rounded-lg transition-all flex items-center justify-center gap-2 ${
              activeTab === 'GAMING' 
                ? 'bg-white text-purple-600 shadow-sm ring-1 ring-black/5' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Play
          </button>
        </div>

        {/* Date Selector */}
        <div className="flex items-center justify-between bg-white border border-slate-100 rounded-lg p-2 shadow-sm">
            <button className="p-1 hover:bg-slate-100 rounded-full text-slate-400"><ChevronLeft size={16}/></button>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <CalendarIcon size={14} className="text-slate-400" />
                {formatDate(selectedDate)}
            </div>
            <button className="p-1 hover:bg-slate-100 rounded-full text-slate-400"><ChevronRight size={16}/></button>
        </div>
      </div>

      {/* Slots Grid */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            Available Slots
        </h3>
        
        <div className="grid grid-cols-2 gap-3">
            {slots.map((slot) => (
                <div 
                    key={slot.id}
                    className={`relative p-3 rounded-xl border transition-all duration-200 group ${
                        slot.status === 'AVAILABLE' 
                            ? 'bg-white border-slate-200 hover:border-blue-400 hover:shadow-md cursor-pointer' 
                            : slot.status === 'BOOKED'
                            ? 'bg-slate-50 border-slate-100 opacity-60 cursor-not-allowed'
                            : 'bg-yellow-50 border-yellow-100 opacity-80 cursor-not-allowed'
                    }`}
                >
                    <div className="flex justify-between items-start mb-2">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                            slot.status === 'AVAILABLE' ? 'bg-green-100 text-green-700' :
                            slot.status === 'BOOKED' ? 'bg-slate-200 text-slate-600' :
                            'bg-yellow-100 text-yellow-700'
                        }`}>
                            {slot.status === 'AVAILABLE' ? 'Open' : slot.status === 'MAINTENANCE' ? 'Maint.' : 'Booked'}
                        </span>
                        {slot.status === 'AVAILABLE' && (
                            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
                        )}
                    </div>
                    
                    <div className="flex items-center gap-1.5 text-slate-700 font-semibold text-sm mb-3">
                        <Clock size={14} className="text-slate-400" />
                        {slot.time}
                    </div>

                    {slot.status === 'AVAILABLE' ? (
                        <button 
                            onClick={() => initiateBooking(slot)}
                            className="w-full py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0"
                        >
                            Book Now
                        </button>
                    ) : (
                        <div className="text-xs text-slate-400 font-medium pt-1.5 text-center">
                            {slot.status === 'BOOKED' ? 'Reserved' : 'Cleaning'}
                        </div>
                    )}
                </div>
            ))}
        </div>
      </div>
      
      {/* Footer Notice */}
      <div className={`p-3 text-xs border-t ${
          activeTab === 'MEETING' ? 'bg-blue-50 border-blue-100 text-blue-700' : 'bg-purple-50 border-purple-100 text-purple-700'
      }`}>
        <span className="font-bold mr-1">Note:</span>
        {activeTab === 'MEETING' 
            ? 'Please clear the whiteboard after use.' 
            : 'Please return controllers to the charging station.'}
      </div>

      {/* Booking Modal */}
      {isModalOpen && selectedSlot && (
        <div className="absolute inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-sm rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                
                {bookingStep === 'FORM' ? (
                    <form onSubmit={confirmBooking}>
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-slate-800">
                                {activeTab === 'MEETING' ? 'Book Conference Room' : 'Book Gaming Session'}
                            </h3>
                            <button type="button" onClick={closeModal} className="text-slate-400 hover:text-slate-600">
                                <X size={18} />
                            </button>
                        </div>
                        
                        <div className="p-5 space-y-4">
                            <div className="bg-blue-50 text-blue-800 px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                                <Clock size={16} />
                                {selectedSlot.time}, Today
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                                    {activeTab === 'MEETING' ? 'Meeting Title' : 'Game Title'}
                                </label>
                                <div className="relative">
                                    <AlignLeft className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
                                    <input 
                                        type="text"
                                        required
                                        value={formData.title}
                                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                                        className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        placeholder={activeTab === 'MEETING' ? "e.g. Q3 Review" : "e.g. FIFA Tournament"}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Host Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
                                    <input 
                                        type="email"
                                        required
                                        value={formData.email}
                                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                                        className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        placeholder="you@wrm.com"
                                    />
                                </div>
                                <p className="text-[10px] text-slate-400 mt-1">We'll send a calendar invite here.</p>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Attendees / Notes</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
                                    <input 
                                        type="text"
                                        value={formData.notes}
                                        onChange={(e) => setFormData({...formData, notes: e.target.value})}
                                        className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        placeholder="Optional: emails or names"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="p-4 border-t border-slate-100 flex gap-3">
                            <button 
                                type="button" 
                                onClick={closeModal}
                                className="flex-1 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit"
                                disabled={isSubmitting}
                                className="flex-1 py-2 text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg disabled:opacity-70 flex items-center justify-center gap-2"
                            >
                                {isSubmitting ? (
                                    <>Processing...</>
                                ) : (
                                    <>Confirm Booking</>
                                )}
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className="p-8 text-center">
                        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-in zoom-in duration-300">
                            <CheckCircle2 size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">Booking Confirmed!</h3>
                        <p className="text-sm text-slate-500 mb-6">
                            A calendar invitation has been sent to <span className="font-semibold text-slate-700">{formData.email}</span>.
                        </p>
                        <button 
                            onClick={closeModal}
                            className="w-full py-2.5 text-sm font-bold text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
                        >
                            Done
                        </button>
                    </div>
                )}
            </div>
        </div>
      )}
    </div>
  );
};

export default BookingSystem;