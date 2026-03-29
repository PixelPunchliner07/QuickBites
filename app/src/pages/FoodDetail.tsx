import { useParams, Link } from 'react-router-dom';
// import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';

const FoodDetail = () => {
  const { id } = useParams();

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/restaurants" className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
          <ChevronLeft className="w-5 h-5" />
          Back
        </Link>
        <div className="text-center py-20">
          <h1 className="text-2xl font-bold mb-4">Food Detail</h1>
          <p className="text-gray-600">Food ID: {id}</p>
        </div>
      </div>
    </div>
  );
};

export default FoodDetail;
