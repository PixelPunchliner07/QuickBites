// const Restaurants = () => (
//   <div className="p-6">
//     <h1 className="text-2xl font-bold mb-4">Restaurants</h1>
//     <p className="text-gray-600">Manage restaurants and approvals.</p>
//   </div>
// );
// export default Restaurants;

import { useEffect, useState } from "react";
import axios from "axios";

const Restaurants = () => {

  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [name, setName] = useState("");

  const API = "http://localhost:5000/api/restaurants";

  const fetchRestaurants = async () => {

    try {

      const res = await axios.get(API);

      setRestaurants(res.data.data.restaurants || []);

    } catch (err) {

      console.error(err);

      setRestaurants([]);

    }

  };

  useEffect(() => {

    fetchRestaurants();

  }, []);

  const addRestaurant = async () => {

    await axios.post(API, {

      name,
      address: "Mumbai"

    });

    setName("");

    fetchRestaurants();

  };

  return (

    <div className="p-6">

      <h1 className="text-2xl font-bold mb-4">Restaurants</h1>

      <div className="flex gap-2 mb-4">

        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Restaurant name"
          className="border p-2"
        />

        <button
          onClick={addRestaurant}
          className="bg-orange-500 text-white px-4"
        >
          Add
        </button>

      </div>

      {restaurants.map((r) => (

        <div key={r._id} className="border p-2 mb-2">

          {r.name}

        </div>

      ))}

    </div>

  );

};

export default Restaurants;