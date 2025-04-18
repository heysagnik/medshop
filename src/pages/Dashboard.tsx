import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Pill, ArrowRight, Check, X, ChevronLeft, ChevronRight, Clock, Calendar, Info } from 'lucide-react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';

interface Medicine {
  id: number;
  name: string;
  dosage: string;
  frequency: string;
  color?: string;
  lastTaken?: string;
  nextDose?: string;
  instructions?: string;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [medicines, setMedicines] = useState<Medicine[]>(() => {
    const savedMedicines = localStorage.getItem('medicines');
    if (savedMedicines) {
      return JSON.parse(savedMedicines);
    }
    return [
      { 
        id: 1, 
        name: "Paracetamol", 
        dosage: "500mg", 
        frequency: "Twice a day",
        instructions: "Take with food",
        lastTaken: new Date().toISOString(),
        nextDose: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString()
      },
      { 
        id: 2, 
        name: "Ibuprofen", 
        dosage: "200mg", 
        frequency: "Once a day",
        instructions: "Take with water",
        lastTaken: new Date().toISOString(),
        nextDose: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      },
      { 
        id: 3, 
        name: "Amoxicillin", 
        dosage: "250mg", 
        frequency: "Three times a day",
        instructions: "Complete full course",
        lastTaken: new Date().toISOString(),
        nextDose: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString()
      }
    ];
  });
  
  const [currentIndex, setCurrentIndex] = useState(() => {
    const savedIndex = localStorage.getItem('currentMedicineIndex');
    return savedIndex ? parseInt(savedIndex) : 0;
  });
  const [direction, setDirection] = useState<string | null>(null);
  const [takenMeds, setTakenMeds] = useState<number[]>([]);

  useEffect(() => {
    localStorage.setItem('medicines', JSON.stringify(medicines));
    localStorage.setItem('currentMedicineIndex', currentIndex.toString());
  }, [medicines, currentIndex]);

  const markMedicineAsTaken = (id: number) => {
    setMedicines(meds => meds.map(med => {
      if (med.id === id) {
        return {
          ...med,
          lastTaken: new Date().toISOString(),
          nextDose: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString()
        };
      }
      return med;
    }));
    setTakenMeds([...takenMeds, id]);
  };

  const handleSwipe = (direction: string) => {
    setDirection(direction);
    
    // Just move to the next card, regardless of swipe direction
    setCurrentIndex((currentIndex + 1) % medicines.length);
    
    setTimeout(() => {
      setDirection(null);
    }, 300);
  };

  const handleDragEnd = (e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    // Decreased threshold to 50px to make swiping more responsive
    if (Math.abs(info.offset.x) > 50) {
      const direction = info.offset.x > 0 ? "right" : "left";
      handleSwipe(direction);
    }
  };

  if (!user) {
    return (
      <div className="h-[80vh] flex items-center justify-center">
        <p className="text-gray-600 text-sm">Loading your dashboard...</p>
      </div>
    );
  }

  const activeMedicines = medicines.filter(med => !takenMeds.includes(med.id));

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <main className="flex-1 overflow-auto max-w-4xl mx-auto w-full p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {user?.email ? user.email.split('@')[0] : 'there'}!
          </h1>
          <p className="text-gray-600 mt-1">Here's your medication plan for today</p>
        </div>
        
        <div className="mb-10">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Today's Medicines
          </h2>
          
          <div className="relative h-[350px] w-full">
            {activeMedicines.length > 0 ? (
              <div className="relative h-full w-full">
                <AnimatePresence>
                  {activeMedicines.map((medicine, index) => {
                    if (index > 2) return null;
                    
                    const isActive = index === 0;
                    const stackOffset = index;
                    
                    const pastelColors = {
                      1: "bg-rose-200",
                      2: "bg-blue-200",
                      3: "bg-amber-200",
                      4: "bg-emerald-200",
                      5: "bg-purple-200"
                    };
                    
                    const bgColorClass = pastelColors[medicine.id as keyof typeof pastelColors] || "bg-teal-200";
                    
                    return (
                      <motion.div
                        key={`${medicine.id}`}
                        className="absolute top-0 left-0 right-0 w-full cursor-grab"
                        style={{ 
                          pointerEvents: isActive ? "auto" : "none",
                          zIndex: 10 - stackOffset
                        }}
                        initial={{ 
                          scale: 1 - (stackOffset * 0.07),
                          y: stackOffset * 15,
                          opacity: 1 - (stackOffset * 0.2),
                        }}
                        animate={{ 
                          scale: 1 - (stackOffset * 0.07),
                          y: stackOffset * 15,
                          opacity: 1 - (stackOffset * 0.2),
                          rotateZ: direction === "left" ? -5 : direction === "right" ? 5 : 0,
                          x: direction && isActive 
                            ? direction === "left" ? -300 : 300 
                            : 0
                        }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        drag={isActive ? "x" : false}
                        dragConstraints={{ left: -150, right: 150 }}
                        dragElastic={0.5}
                        onDragEnd={handleDragEnd}
                        whileDrag={{ cursor: "grabbing", scale: 1.02 }}
                      >
                        <div className={`rounded-3xl overflow-hidden shadow-lg h-full ${bgColorClass}`}>
                          <div className="p-6 relative flex h-full">
                            <div className="flex-1">
                              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                                {medicine.name}
                              </h2>
                              
                              <div className="flex items-center gap-2 mb-4">
                                <Pill className="w-5 h-5 text-gray-700" />
                                <p className="text-gray-700 font-medium">
                                  {medicine.dosage}
                                </p>
                              </div>
                              
                              <div className="flex items-center gap-2 mb-4">
                                <Clock className="w-5 h-5 text-gray-700" />
                                <p className="text-gray-700">
                                  {medicine.frequency}
                                </p>
                              </div>
                              
                              {medicine.instructions && (
                                <div className="flex items-start gap-2 mb-4">
                                  <Info className="w-5 h-5 text-gray-700 mt-0.5" />
                                  <p className="text-gray-700 text-sm">
                                    {medicine.instructions}
                                  </p>
                                </div>
                              )}
                              
                              <div className="mt-auto">
                                <div className="flex items-center gap-3">
                                  <button 
                                    onClick={() => markMedicineAsTaken(medicine.id)}
                                    className="bg-white hover:bg-gray-100 text-gray-800 font-medium py-2 px-4 rounded-lg flex items-center gap-2 transition-colors shadow-sm border border-gray-200"
                                  >
                                    <Check size={16} /> Taken
                                  </button>
                                  <button 
                                    onClick={() => handleSwipe("left")}
                                    className="bg-gray-200 hover:bg-gray-300 text-gray-700 py-2 px-4 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                                  >
                                    <X size={16} /> Skip
                                  </button>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-center">
                              <div className="relative w-16 h-16 flex items-center justify-center rounded-full bg-white/80">
                                <Pill className="w-8 h-8 text-gray-700" strokeWidth={1.5} />
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                
                <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between px-4 pointer-events-none">
                  <div className="bg-white/80 rounded-full p-2 shadow-sm pointer-events-auto cursor-pointer"
                       onClick={() => handleSwipe("left")}>
                    <ChevronLeft size={20} className="text-gray-700" />
                  </div>
                  <div className="bg-white/80 rounded-full p-2 shadow-sm pointer-events-auto cursor-pointer"
                       onClick={() => handleSwipe("right")}>
                    <ChevronRight size={20} className="text-gray-700" />
                  </div>
                </div>
                
                <div className="absolute bottom-[-20px] left-0 right-0 flex justify-center gap-2">
                  {medicines.map((med, i) => (
                    <div
                      key={`pill-${med.id}`}
                      className={`h-2 w-2 rounded-full ${
                        takenMeds.includes(med.id)
                          ? "bg-green-500" 
                          : i === currentIndex
                          ? "bg-blue-500"
                          : "bg-gray-300"
                      }`}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 p-6 shadow-inner">
                <div className="bg-white p-4 rounded-full mb-4 shadow-md">
                  <Check className="h-8 w-8 text-green-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-700 mb-2">All done!</h3>
                <p className="text-gray-500 text-center">
                  You've taken all your medicines for today.
                </p>
              </div>
            )}
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-10">
          <div className="bg-[#f9f2ef] rounded-3xl p-6 col-span-1 md:row-span-2">
            <div className="flex flex-col h-full">
              <h2 className="text-3xl leading-tight font-bold text-gray-900 mb-3">
                Alternate<br />Care
              </h2>
              <div className="mt-auto flex justify-center">
                <img 
                  src="https://assets.medshop.com/alternate-care.png" 
                  alt="Mortar and pestle with herbs"
                  className="w-full max-w-[200px] h-auto"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.onerror = null;
                    target.src = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%22200%22%20height%3D%22200%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%22200%22%20height%3D%22200%22%20fill%3D%22%23f9f2ef%22%2F%3E%3C%2Fsvg%3E';
                  }}
                />
              </div>
            </div>
          </div>
          
          <div className="bg-[#e6f5f0] rounded-3xl p-5">
            <h2 className="text-xl leading-tight font-bold text-gray-900 mb-2">
              Skin<br />Care
            </h2>
            <div className="mt-3 flex justify-center">
              <img 
                src="https://assets.medshop.com/skin-care.png" 
                alt="Skin care illustration"
                className="w-full max-w-[150px] h-auto"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.onerror = null;
                  target.src = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%22150%22%20height%3D%22150%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%22150%22%20height%3D%22150%22%20fill%3D%22%23e6f5f0%22%2F%3E%3C%2Fsvg%3E';
                }}
              />
            </div>
          </div>
          
          <div className="bg-[#fee7eb] rounded-3xl p-5">
            <h2 className="text-xl leading-tight font-bold text-gray-900 mb-2">
              Sexual<br />Wellness
            </h2>
            <div className="mt-3 flex justify-center">
              <img 
                src="https://assets.medshop.com/sexual-wellness.png" 
                alt="Sexual wellness illustration"
                className="w-full max-w-[150px] h-auto"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.onerror = null;
                  target.src = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%22150%22%20height%3D%22150%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%22150%22%20height%3D%22150%22%20fill%3D%22%23fee7eb%22%2F%3E%3C%2Fsvg%3E';
                }}
              />
            </div>
          </div>
          
          <div className="bg-[#fff8e8] rounded-3xl p-5">
            <h2 className="text-xl leading-tight font-bold text-gray-900 mb-2">
              Weight<br />Management
            </h2>
            <div className="mt-3 flex justify-center">
              <img 
                src="https://assets.medshop.com/weight-management.png" 
                alt="Weight management illustration"
                className="w-full max-w-[150px] h-auto"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.onerror = null;
                  target.src = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%22150%22%20height%3D%22150%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%22150%22%20height%3D%22150%22%20fill%3D%22%23fff8e8%22%2F%3E%3C%2Fsvg%3E';
                }}
              />
            </div>
          </div>
          
          <div className="bg-[#efe7fe] rounded-3xl p-5">
            <h2 className="text-xl leading-tight font-bold text-gray-900 mb-2">
              Baby<br />Care
            </h2>
            <div className="mt-3 flex justify-center">
              <img 
                src="https://assets.medshop.com/baby-care.png" 
                alt="Baby care illustration"
                className="w-full max-w-[150px] h-auto"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.onerror = null;
                  target.src = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%22150%22%20height%3D%22150%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%22150%22%20height%3D%22150%22%20fill%3D%22%23efe7fe%22%2F%3E%3C%2Fsvg%3E';
                }}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}