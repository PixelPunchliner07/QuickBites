import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { authAPI } from '@/services/api';
import { Utensils, Bike, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const RiderRegister = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    vehicle: {
      type: 'bike',
      model: '',
      registrationNumber: '',
      color: '',
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (step === 1) {
      setStep(2);
      return;
    }

    try {
      setIsLoading(true);
      await authAPI.registerRider({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        vehicle: formData.vehicle,
      });
      toast.success('Registration successful! Please wait for approval.');
      navigate('/login');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-white to-orange-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30">
              <Utensils className="w-7 h-7 text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900">
              Quick<span className="text-orange-500">Bites</span>
            </span>
          </Link>
        </div>

        <Card className="shadow-xl">
          <CardHeader className="space-y-1">
            <div className="flex items-center justify-center mb-4">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
                <Bike className="w-8 h-8 text-orange-500" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-center">
              Become a Delivery Partner
            </CardTitle>
            <CardDescription className="text-center">
              {step === 1 ? 'Step 1: Personal Information' : 'Step 2: Vehicle Information'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {step === 1 ? (
                <>
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      placeholder="name@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone Number</Label>
                    <Input
                      placeholder="9876543210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Password</Label>
                    <Input
                      type="password"
                      placeholder="Create a password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label>Vehicle Type</Label>
                    <select
                      className="w-full border rounded-lg px-3 py-2"
                      value={formData.vehicle.type}
                      onChange={(e) => setFormData({
                        ...formData,
                        vehicle: { ...formData.vehicle, type: e.target.value }
                      })}
                    >
                      <option value="bike">Bike</option>
                      <option value="scooter">Scooter</option>
                      <option value="bicycle">Bicycle</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label>Vehicle Model</Label>
                    <Input
                      placeholder="Honda Activa"
                      value={formData.vehicle.model}
                      onChange={(e) => setFormData({
                        ...formData,
                        vehicle: { ...formData.vehicle, model: e.target.value }
                      })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Registration Number</Label>
                    <Input
                      placeholder="MH01AB1234"
                      value={formData.vehicle.registrationNumber}
                      onChange={(e) => setFormData({
                        ...formData,
                        vehicle: { ...formData.vehicle, registrationNumber: e.target.value }
                      })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Vehicle Color</Label>
                    <Input
                      placeholder="Black"
                      value={formData.vehicle.color}
                      onChange={(e) => setFormData({
                        ...formData,
                        vehicle: { ...formData.vehicle, color: e.target.value }
                      })}
                      required
                    />
                  </div>
                </>
              )}

              <div className="flex gap-3">
                {step === 2 && (
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => setStep(1)}
                  >
                    Back
                  </Button>
                )}
                <Button
                  type="submit"
                  className="flex-1 bg-orange-500 hover:bg-orange-600"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : step === 1 ? (
                    'Next'
                  ) : (
                    'Submit Application'
                  )}
                </Button>
              </div>
            </form>

            <p className="mt-6 text-center text-sm text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-orange-500 hover:text-orange-600 font-medium">
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RiderRegister;
