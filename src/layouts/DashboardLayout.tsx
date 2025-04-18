import { useState, useEffect } from 'react';
import { Navigate, Outlet, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';

const DashboardLayout = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [referralCode, setReferralCode] = useState('');
  
  useEffect(() => {
    if (user) {
      const userId = user.id; // Store user.id in a variable to ensure TypeScript knows it's not null
      
      async function fetchUserData() {
        try {
          const { data } = await supabase
            .from('profiles')
            .select('referral_code')
            .eq('id', userId)
            .maybeSingle();
          
          if (data?.referral_code) {
            setReferralCode(data.referral_code);
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
        }
      }
      fetchUserData();
    }
  }, [user]);

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const displayName = user?.email?.split('@')[0] || 'User';

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="flex justify-between items-center p-4 border-b border-gray-100">
        <Link to="/" className="cursor-pointer">
          <div className="w-8 h-8 relative">
            <div className="absolute inset-0 bg-blue-500 rounded-md"></div>
            <div className="absolute left-1/2 top-1/4 w-1/4 h-1/2 bg-white"></div>
            <div className="absolute left-1/4 top-1/2 w-1/3 h-1/6 bg-white"></div>
          </div>
        </Link>
        <div className="flex items-center gap-4">
          <Link 
            to="/form" 
            className="flex items-center justify-center bg-[#ecfad8] text-green-700 rounded-full py-2 px-3 md:px-4 font-medium text-sm whitespace-nowrap"
          >
            <span className="block md:hidden">Form ✨</span>
            <span className="hidden md:block">Start the Form ✨</span>
          </Link>
          <Link 
            to="/profile" 
            className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 transition-colors rounded-full py-2 px-4"
          >
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-black font-bold">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <span className="hidden md:block text-black font-medium">{displayName}</span>
            <ChevronRight className="h-5 w-5 text-gray-600" />
          </Link>
        </div>
      </header>

      <div className="flex-1">
        <Outlet context={{ referralCode }} />
      </div>
    </div>
  );
};

export default DashboardLayout;