
import React from 'react';
import { Link } from 'react-router-dom';
import { useCategories } from '@/contexts/CategoryContext';

export const CategoryGrid = () => {
  const { categories } = useCategories();
  
  // Get top-level categories for display
  const topCategories = categories.filter(cat => !cat.parent_id).slice(0, 8);

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Popular Categories</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Explore our most popular business categories and find exactly what you're looking for.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {topCategories.map((category) => (
            <Link
              key={category.id}
              to={`/category/${category.slug}`}
              className="group"
            >
              <div className="bg-gray-50 rounded-xl p-6 text-center hover:bg-gradient-to-br hover:from-blue-50 hover:to-teal-50 transition-all duration-300 transform hover:scale-105">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-teal-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:from-blue-200 group-hover:to-teal-200 transition-colors">
                  {category.icon_url ? (
                    <img src={category.icon_url} alt={category.name} className="w-8 h-8" />
                  ) : (
                    <span className="text-2xl">{category.name.charAt(0)}</span>
                  )}
                </div>
                <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                  {category.name}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {category.description}
                </p>
              </div>
            </Link>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link to="/browse">
            <button className="bg-gradient-to-r from-blue-600 to-teal-600 text-white px-8 py-3 rounded-lg hover:from-blue-700 hover:to-teal-700 transition-all duration-300 font-semibold">
              View All Categories
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
};
