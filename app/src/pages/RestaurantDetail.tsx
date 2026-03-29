import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { restaurantAPI, reviewAPI } from '@/services/api';
import type { Restaurant, Food, Review } from '@/types';
import { useCart } from '@/contexts/CartContext';
import {
  Star,
  Clock,
  MapPin,
  Phone,
  Info,
  Plus,
  Minus,
  ShoppingCart,
  Heart,
  ChevronLeft,
} from 'lucide-react';
import { toast } from 'sonner';

const RestaurantDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { addToCart, cart } = useCart();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<Food[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  useEffect(() => {
    if (id) {
      fetchRestaurantData();
    }
  }, [id]);

  const fetchRestaurantData = async () => {
    try {
      setIsLoading(true);
      const [restaurantRes, menuRes, reviewsRes] = await Promise.all([
        restaurantAPI.getById(id!),
        restaurantAPI.getMenu(id!),
        reviewAPI.getAll({ restaurant: id }),
      ]);

      setRestaurant(restaurantRes.data.data.restaurant);
      setMenuItems(menuRes.data.data.items);
      setReviews(reviewsRes.data.data.reviews);
    } catch (error) {
      toast.error('Failed to load restaurant details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToCart = async (food: Food) => {
    const quantity = quantities[food._id] || 1;
    try {
      await addToCart({
        foodId: food._id,
        restaurantId: restaurant!._id,
        quantity,
        price: food.finalPrice || food.price,
        name: food.name,
        image: food.images[0],
      });
      setQuantities((prev) => ({ ...prev, [food._id]: 1 }));
    } catch (error) {
      // Error handled in cart context
    }
  };

  const updateQuantity = (foodId: string, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [foodId]: Math.max(1, (prev[foodId] || 1) + delta),
    }));
  };

  const getCategories = () => {
    const categories = new Set(menuItems.map((item) => 
      typeof item.category === 'object' ? item.category.name : 'Other'
    ));
    return ['all', ...Array.from(categories)];
  };

  const filteredItems = selectedCategory === 'all'
    ? menuItems
    : menuItems.filter((item) => 
        (typeof item.category === 'object' ? item.category.name : 'Other') === selectedCategory
      );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold mb-4">Restaurant not found</h1>
        <Link to="/restaurants">
          <Button>Back to Restaurants</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      {/* Hero Image */}
      <div className="relative h-64 lg:h-80">
        <img
          src={restaurant.images.cover}
          alt={restaurant.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <Link
          to="/restaurants"
          className="absolute top-4 left-4 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </Link>
      </div>

      {/* Restaurant Info */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative">
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl lg:text-3xl font-bold">{restaurant.name}</h1>
                {restaurant.isActive ? (
                  <Badge className="bg-green-100 text-green-600">Open</Badge>
                ) : (
                  <Badge variant="secondary">Closed</Badge>
                )}
              </div>
              <p className="text-gray-600 mb-3">{restaurant.cuisine.join(', ')}</p>
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  <span className="font-medium">{restaurant.rating.average}</span>
                  <span className="text-gray-500">({restaurant.rating.count} reviews)</span>
                </div>
                <div className="flex items-center gap-1 text-gray-500">
                  <Clock className="w-4 h-4" />
                  <span>{restaurant.preparationTime.min}-{restaurant.preparationTime.max} min</span>
                </div>
                <div className="flex items-center gap-1 text-gray-500">
                  <MapPin className="w-4 h-4" />
                  <span>{restaurant.address.city}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="icon">
                <Heart className="w-5 h-5" />
              </Button>
              <Link to="/cart">
                <Button variant="outline" className="gap-2">
                  <ShoppingCart className="w-5 h-5" />
                  Cart ({cart?.itemCount || 0})
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Content Tabs */}
        <Tabs defaultValue="menu" className="mb-12">
          <TabsList className="mb-6">
            <TabsTrigger value="menu">Menu</TabsTrigger>
            <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
            <TabsTrigger value="info">Info</TabsTrigger>
          </TabsList>

          <TabsContent value="menu">
            {/* Category Filter */}
            <div className="flex gap-2 overflow-x-auto pb-4 mb-6">
              {getCategories().map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className={selectedCategory === category ? 'bg-orange-500 hover:bg-orange-600' : ''}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </Button>
              ))}
            </div>

            {/* Menu Grid */}
            <div className="grid md:grid-cols-2 gap-4">
              {filteredItems.map((food) => (
                <Card key={food._id} className="overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <img
                        src={food.images[0]}
                        alt={food.name}
                        className="w-24 h-24 rounded-lg object-cover flex-shrink-0"
                      />
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold text-lg">{food.name}</h3>
                            <p className="text-sm text-gray-500 line-clamp-2">{food.description}</p>
                          </div>
                          {food.dietary.includes('vegetarian') && (
                            <Badge variant="outline" className="text-green-600 border-green-600">
                              Veg
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-lg">
                              ₹{food.finalPrice || food.price}
                            </span>
                            {food.discountedPrice && (
                              <span className="text-sm text-gray-400 line-through">
                                ₹{food.price}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex items-center border rounded-lg">
                              <button
                                className="px-2 py-1 hover:bg-gray-100"
                                onClick={() => updateQuantity(food._id, -1)}
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="px-2">{quantities[food._id] || 1}</span>
                              <button
                                className="px-2 py-1 hover:bg-gray-100"
                                onClick={() => updateQuantity(food._id, 1)}
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                            <Button
                              size="sm"
                              className="bg-orange-500 hover:bg-orange-600"
                              onClick={() => handleAddToCart(food)}
                            >
                              Add
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="reviews">
            <div className="space-y-4">
              {reviews.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-600">No reviews yet</p>
                </div>
              ) : (
                reviews.map((review) => (
                  <Card key={review._id}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                          <span className="font-medium text-orange-600">
                            {review.user.name.charAt(0)}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium">{review.user.name}</h4>
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                              <span>{review.rating}</span>
                            </div>
                          </div>
                          <p className="text-gray-600 mt-2">{review.review}</p>
                          <p className="text-sm text-gray-400 mt-2">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="info">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-4">Restaurant Information</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="font-medium">Address</p>
                      <p className="text-gray-600">
                        {restaurant.address.street}, {restaurant.address.city},{' '}
                        {restaurant.address.state} {restaurant.address.zipCode}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="font-medium">Phone</p>
                      <p className="text-gray-600">{'phone' in restaurant ? (restaurant as any).phone : 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="font-medium">Description</p>
                      <p className="text-gray-600">{restaurant.description}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default RestaurantDetail;
