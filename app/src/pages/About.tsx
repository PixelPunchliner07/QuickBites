const About = () => {
  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold mb-6">About QuickBites</h1>
        <p className="text-lg text-gray-600 mb-8">
          QuickBites is a leading food delivery platform connecting hungry customers with their favorite restaurants. 
          We strive to provide fast, reliable, and delicious food delivery services.
        </p>
        
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="font-bold text-xl mb-2">500+</h3>
            <p className="text-gray-600">Partner Restaurants</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="font-bold text-xl mb-2">50k+</h3>
            <p className="text-gray-600">Happy Customers</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="font-bold text-xl mb-2">30min</h3>
            <p className="text-gray-600">Average Delivery</p>
          </div>
        </div>

        <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
        <p className="text-gray-600 mb-8">
          To revolutionize the food delivery experience by leveraging technology to connect people 
          with great food from local restaurants, while supporting local businesses and creating 
          flexible earning opportunities for delivery partners.
        </p>
      </div>
    </div>
  );
};

export default About;
