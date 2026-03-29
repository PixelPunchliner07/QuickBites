import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { restaurantAPI, foodAPI, categoryAPI } from '@/services/api';
import type { Restaurant, Food, Category } from '@/types';
import {
  Search,
  MapPin,
  Clock,
  Star,
  ArrowRight,
  Utensils,
  Truck,
  Smartphone,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';

const Home = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [popularFoods, setPopularFoods] = useState<Food[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [restaurantsRes, foodsRes, categoriesRes] = await Promise.all([
        restaurantAPI.getAll({ limit: 8 }),
        foodAPI.getPopular(8),
        categoryAPI.getAll(),
      ]);

      setRestaurants(restaurantsRes.data.data.restaurants);
      setPopularFoods(foodsRes.data.data);
      setCategories(categoriesRes.data.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/restaurants?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  const scrollCarousel = (direction: 'left' | 'right', elementId: string) => {
    const element = document.getElementById(elementId);
    if (element) {
      const scrollAmount = direction === 'left' ? -400 : 400;
      element.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-orange-50 via-white to-orange-50 pt-24 lg:pt-32 pb-16 lg:pb-24 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-10 w-72 h-72 bg-orange-200 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-orange-300 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="text-center lg:text-left">
              <Badge className="mb-4 bg-orange-100 text-orange-600 hover:bg-orange-100">
                🚀 Fastest Delivery in Town
              </Badge>
              <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
                Delicious Food{' '}
                <span className="text-orange-500">Delivered</span> to Your Doorstep
              </h1>
              <p className="text-lg text-gray-600 mb-8 max-w-xl mx-auto lg:mx-0">
                Order from your favorite restaurants and get hot, fresh meals delivered 
                in 30 minutes or less. Experience the best food delivery service.
              </p>

              {/* Search Bar */}
              <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto lg:mx-0">
                <div className="relative flex-1">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    placeholder="Enter your location"
                    className="pl-10 h-12"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    placeholder="Search for food, restaurants..."
                    className="pl-10 h-12"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button type="submit" className="h-12 px-8 bg-orange-500 hover:bg-orange-600">
                  Find Food
                </Button>
              </form>

              {/* Stats */}
              <div className="flex justify-center lg:justify-start gap-8 mt-10">
                <div className="text-center">
                  <p className="text-3xl font-bold text-orange-500">500+</p>
                  <p className="text-sm text-gray-600">Restaurants</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-orange-500">50k+</p>
                  <p className="text-sm text-gray-600">Happy Customers</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-orange-500">30min</p>
                  <p className="text-sm text-gray-600">Avg Delivery</p>
                </div>
              </div>
            </div>

            {/* Right Content - Hero Image */}
            <div className="hidden lg:block relative">
              <div className="relative">
                <img
                  src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&h=600&fit=crop"
                  alt="Delicious Food"
                  className="rounded-3xl shadow-2xl shadow-orange-500/20 w-full max-w-md mx-auto"
                />
                {/* Floating Cards */}
                <div className="absolute -left-8 top-1/4 bg-white rounded-2xl shadow-xl p-4 animate-bounce">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <Clock className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold">Fast Delivery</p>
                      <p className="text-sm text-gray-500">25-30 min</p>
                    </div>
                  </div>
                </div>
                <div className="absolute -right-4 bottom-1/4 bg-white rounded-2xl shadow-xl p-4 animate-pulse">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                      <Star className="w-6 h-6 text-orange-600" />
                    </div>
                    <div>
                      <p className="font-semibold">Top Rated</p>
                      <p className="text-sm text-gray-500">4.8/5 stars</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Get your favorite food in 3 simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: MapPin,
                title: 'Choose Restaurant',
                description: 'Browse through hundreds of restaurants and cuisines near you',
                color: 'bg-blue-100 text-blue-600',
              },
              {
                icon: Utensils,
                title: 'Place Your Order',
                description: 'Select your favorite dishes and customize to your taste',
                color: 'bg-orange-100 text-orange-600',
              },
              {
                icon: Truck,
                title: 'Fast Delivery',
                description: 'Track your order in real-time and enjoy your meal',
                color: 'bg-green-100 text-green-600',
              },
            ].map((step, index) => (
              <div key={index} className="text-center group">
                <div className={`w-20 h-20 ${step.color} rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform`}>
                  <step.icon className="w-10 h-10" />
                </div>
                <div className="w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold mx-auto mb-4">
                  {index + 1}
                </div>
                <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                <p className="text-gray-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 lg:py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                Popular Categories
              </h2>
              <p className="text-gray-600">Explore food by category</p>
            </div>
            <Link to="/restaurants" className="hidden sm:flex items-center gap-2 text-orange-500 hover:text-orange-600 font-medium">
              View All <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.map((category) => (
              <Link
                key={category._id}
                to={`/restaurants?cuisine=${category.name}`}
                className="group"
              >
                <div className="bg-white rounded-2xl p-6 text-center shadow-sm hover:shadow-lg transition-shadow">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-16 h-16 mx-auto mb-4 rounded-full object-cover group-hover:scale-110 transition-transform"
                  />
                  <h3 className="font-medium text-gray-900">{category.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Restaurants Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                Popular Restaurants
              </h2>
              <p className="text-gray-600">Discover the best food from top-rated restaurants</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => scrollCarousel('left', 'restaurants-carousel')}
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => scrollCarousel('right', 'restaurants-carousel')}
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>

          <div
            id="restaurants-carousel"
            className="flex gap-6 overflow-x-auto scrollbar-hide pb-4 -mx-4 px-4"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {restaurants.map((restaurant) => (
              <Link
                key={restaurant._id}
                to={`/restaurants/${restaurant._id}`}
                className="flex-shrink-0 w-72 group"
              >
                <Card className="overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={restaurant.images.cover}
                      alt={restaurant.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute top-3 right-3 bg-white rounded-full px-2 py-1 flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      <span className="text-sm font-medium">{restaurant.rating.average}</span>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-lg mb-1">{restaurant.name}</h3>
                    <p className="text-sm text-gray-500 mb-2">{restaurant.cuisine.join(', ')}</p>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">
                        {restaurant.preparationTime.min}-{restaurant.preparationTime.max} min
                      </span>
                      <span className="text-orange-500 font-medium">
                        ₹{restaurant.pricing.deliveryFee === 0 ? 'Free Delivery' : restaurant.pricing.deliveryFee}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Menu Items */}
      <section className="py-16 lg:py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                Featured Menu Items
              </h2>
              <p className="text-gray-600">Handpicked favorites from our partner restaurants</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => scrollCarousel('left', 'foods-carousel')}
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => scrollCarousel('right', 'foods-carousel')}
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>

          <div
            id="foods-carousel"
            className="flex gap-6 overflow-x-auto scrollbar-hide pb-4 -mx-4 px-4"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {popularFoods.map((food) => (
              <Link
                key={food._id}
                to={`/food/${food._id}`}
                className="flex-shrink-0 w-64 group"
              >
                <Card className="overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={food.images[0]}
                      alt={food.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    {food.discountedPrice && (
                      <div className="absolute top-3 left-3 bg-red-500 text-white rounded-full px-3 py-1 text-sm font-medium">
                        {Math.round(((food.price - food.discountedPrice) / food.price) * 100)}% OFF
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-lg mb-1">{food.name}</h3>
                    <p className="text-sm text-gray-500 mb-2">
                      {typeof food.restaurant === 'object' ? food.restaurant.name : ''}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-lg">
                          ₹{food.discountedPrice || food.price}
                        </span>
                        {food.discountedPrice && (
                          <span className="text-sm text-gray-400 line-through">₹{food.price}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        <span className="text-sm">{food.rating.average}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* App Download Section */}
      <section className="py-16 lg:py-24 bg-orange-500 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-white">
              <Badge className="mb-4 bg-white/20 text-white hover:bg-white/20">
                📱 Download Our App
              </Badge>
              <h2 className="text-3xl lg:text-5xl font-bold mb-6">
                Get the QuickBites App
              </h2>
              <p className="text-lg text-white/90 mb-8">
                Order faster, track easier, and unlock exclusive deals. 
                Download our app for the best food delivery experience.
              </p>
              <ul className="space-y-4 mb-8">
                {[
                  'Real-time order tracking',
                  'Exclusive app-only discounts',
                  'Save favorite restaurants',
                  'Quick reorder in one tap',
                ].map((feature, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    {feature}
                  </li>
                ))}
              </ul>
              <div className="flex gap-4">
                <Button variant="secondary" size="lg" className="gap-2">
                  <Smartphone className="w-5 h-5" />
                  App Store
                </Button>
                <Button variant="secondary" size="lg" className="gap-2">
                  <Smartphone className="w-5 h-5" />
                  Google Play
                </Button>
              </div>
            </div>
            <div className="hidden lg:flex justify-center">
              <img
                src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400&h=800&fit=crop"
                alt="QuickBites App"
                className="rounded-3xl shadow-2xl max-h-[600px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-5xl font-bold text-gray-900 mb-6">
            Ready to Order?
          </h2>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            Join thousands of happy customers and get your favorite food delivered today. 
            Free delivery on your first order!
          </p>
          <Link to="/restaurants">
            <Button size="lg" className="bg-orange-500 hover:bg-orange-600 px-10 py-6 text-lg">
              Order Now
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
