// const Categories = () => (
//   <div className="p-6">
//     <h1 className="text-2xl font-bold mb-4">Categories</h1>
//     <p className="text-gray-600">Manage food categories.</p>
//   </div>
// );
// export default Categories;

import { useEffect, useState } from "react";
import axios from "axios";

const Categories = () => {

  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");

  const API = "http://localhost:5000/api/categories";

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const res = await axios.get(API);
      setCategories(res.data.data.categories || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Add category
  const addCategory = async () => {
    try {

      await axios.post(API, {
        name,
        slug: name.toLowerCase()
      });

      setName("");
      fetchCategories();

    } catch (err) {
      console.error(err);
    }
  };

  return (

    <div className="p-6">

      <h1 className="text-2xl font-bold mb-4">Categories</h1>

      {/* Add Category */}

      <div className="mb-4 flex gap-2">

        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter category"
          className="border p-2"
        />

        <button
          onClick={addCategory}
          className="bg-orange-500 text-white px-4"
        >
          Add
        </button>

      </div>

      {/* List */}

      {categories.map((cat: any) => (

        <div key={cat._id} className="border p-2 mb-2">

          {cat.name}

        </div>

      ))}

    </div>
  );
};

export default Categories;