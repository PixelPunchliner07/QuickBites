import { useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, Package, Truck } from 'lucide-react';

const OrderTracking = () => {
  const { id } = useParams();

  const steps = [
    { icon: CheckCircle, label: 'Order Placed', time: '10:00 AM', completed: true },
    { icon: CheckCircle, label: 'Confirmed', time: '10:05 AM', completed: true },
    { icon: Package, label: 'Preparing', time: '10:15 AM', completed: true },
    { icon: Truck, label: 'On the Way', time: '10:45 AM', completed: false },
    { icon: CheckCircle, label: 'Delivered', time: '', completed: false },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold mb-2">Track Order</h1>
        <p className="text-gray-600 mb-8">Order #{id}</p>

        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="space-y-8">
              {steps.map((step, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    step.completed ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'
                  }`}>
                    <step.icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className={`font-medium ${step.completed ? 'text-gray-900' : 'text-gray-400'}`}>
                      {step.label}
                    </p>
                    {step.time && <p className="text-sm text-gray-500">{step.time}</p>}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Link to="/orders">
          <Button variant="outline" className="w-full">View All Orders</Button>
        </Link>
      </div>
    </div>
  );
};

export default OrderTracking;
