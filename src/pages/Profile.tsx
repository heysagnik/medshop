import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

interface ProfileData {
  full_name: string;
  email: string;
}

export default function Profile() {
  const { user, loading: authLoading, signOut } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<ProfileData>({
    defaultValues: {
      full_name: '',
      email: '',
    }
  });

  // Fetch profile data only when auth loading is complete
  useEffect(() => {
    async function fetchProfile() {
      if (!user?.id) return;
      
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('profiles')
          .select('full_name, email')
          .eq('id', user.id)
          .maybeSingle();

        if (error) throw error;
        
        if (!data) {
          const { data: newProfile, error: createError } = await supabase
            .from('profiles')
            .insert([
              {
                id: user.id,
                email: user.email || '',
                full_name: '',
                created_at: new Date().toISOString(),
              }
            ])
            .select()
            .single();

          if (createError) throw createError;
          setProfile(newProfile);
          setValue('full_name', newProfile.full_name);
          setValue('email', newProfile.email);
        } else {
          setProfile(data);
          setValue('full_name', data.full_name);
          setValue('email', data.email);
        }
      } catch (error: any) {
        toast.error('Failed to load profile');
        console.error('Profile error:', error.message);
      } finally {
        setLoading(false);
      }
    }

    if (!authLoading && user) {
      fetchProfile();
    }
  }, [user, authLoading, setValue]);

  const onSubmit = async (formData: ProfileData) => {
    if (!user?.id) return;
    
    setSaving(true);
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: formData.full_name,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);
      if (error) throw error;
      
      setProfile(prev => prev ? { ...prev, ...formData } : null);
      toast.success('Profile updated successfully');
    } catch (error: any) {
      console.error('Update error:', error.message);
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('Logged out successfully');
    } catch (error) {
      toast.error('Failed to log out');
      console.error('Logout error:', error);
    }
  };

  const userFullName = profile?.full_name || user?.email?.split('@')[0]?.toUpperCase() || 'USER';
  const initials = userFullName.split(' ')
    .map(name => name[0])
    .join('')
    .substring(0, 2);

  if (loading) {
    return (
      <div className="h-[80vh] flex items-center justify-center" aria-live="polite">
        <div className="flex flex-col items-center space-y-3">
          <div className="h-8 w-8 rounded-full border-2 border-t-transparent border-black animate-spin" 
            aria-hidden="true"></div>
          <p className="text-gray-600 text-sm">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto w-full p-4 md:p-6">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Left side - Profile card */}
        <div className="w-full md:w-[400px]">
          <div className="bg-[#f2f4f0] rounded-2xl p-6 mb-4">
            <div className="flex flex-col items-center mb-6">
              <div className="relative">
                <div 
                  className="w-24 h-24 bg-[#e5e7e1] rounded-full flex items-center justify-center mb-6"
                  aria-hidden="true"
                >
                  <span className="text-2xl font-bold text-black">{initials}</span>
                </div>
              </div>
              <h2 className="text-3xl font-bold text-black uppercase font-wise">{userFullName}</h2>
              <p className="text-gray-600 mt-1">Your business account</p>
            </div>
          </div>

          <div className="flex justify-center px-2">
            <button 
              onClick={handleLogout}
              className="inline-flex items-center bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-full text-sm font-bold"
              aria-label="Log out of your account"
            >
              Log out
            </button>
          </div>
        </div>

        {/* Right side - Account settings */}
        <div className="flex-1">
          <h1 className="text-3xl font-bold mb-8 text-black">Your account</h1>
          
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                type="email"
                id="email"
                {...register("email", { required: true })}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-100"
                placeholder="Your email address"
                readOnly
                aria-readonly="true"
              />
              <p className="text-xs text-gray-500">Email address cannot be changed.</p>
            </div>
            
            <div className="space-y-2">
              <label htmlFor="full_name" className="block text-sm font-medium text-gray-700">
                Name
              </label>
              <input
                type="text"
                id="full_name"
                {...register("full_name", { 
                  maxLength: { value: 100, message: "Name cannot exceed 100 characters" }
                })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent
                  ${errors.full_name ? "border-red-500" : "border-gray-300"}`}
                placeholder="Your full name"
                aria-invalid={errors.full_name ? "true" : "false"}
              />
              {errors.full_name && (
                <p className="text-red-500 text-xs mt-1" role="alert">{errors.full_name.message}</p>
              )}
            </div>
            
            <button
              type="submit"
              disabled={saving}
              className="mt-4 bg-[#a2f789] hover:bg-[#8edf78] text-green-800 px-6 py-2 rounded-full text-sm font-bold disabled:opacity-70"
              aria-busy={saving}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}