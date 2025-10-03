// src/components/search/SearchFilters.tsx
"use client";

interface SearchFiltersProps {
  params: {
    query: string;
    industry: string;
    roleType: string;
    location: string;
    company: string;
    minRate: number;
    maxRate: number;
  };
  onChange: (params: any) => void;
}

const industries = [
  "Technology",
  "Finance",
  "Healthcare",
  "Marketing",
  "Sales",
  "Engineering",
  "Design",
  "Product Management",
  "Data Science",
  "Other",
];

export function SearchFilters({ params, onChange }: SearchFiltersProps) {
  const handleChange = (key: string, value: any) => {
    onChange({ ...params, [key]: value, page: 1 });
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-4">Filters</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Search
          </label>
          <input
            type="text"
            value={params.query}
            onChange={(e) => handleChange("query", e.target.value)}
            placeholder="Name or keywords..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Industry
          </label>
          <select
            value={params.industry}
            onChange={(e) => handleChange("industry", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Industries</option>
            {industries.map((industry) => (
              <option key={industry} value={industry}>
                {industry}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Location
          </label>
          <input
            type="text"
            value={params.location}
            onChange={(e) => handleChange("location", e.target.value)}
            placeholder="City or country..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Company
          </label>
          <input
            type="text"
            value={params.company}
            onChange={(e) => handleChange("company", e.target.value)}
            placeholder="Company name..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Hourly Rate
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="number"
              value={params.minRate}
              onChange={(e) => handleChange("minRate", parseInt(e.target.value))}
              placeholder="Min"
              className="w-20 px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
            <span>-</span>
            <input
              type="number"
              value={params.maxRate}
              onChange={(e) => handleChange("maxRate", parseInt(e.target.value))}
              placeholder="Max"
              className="w-20 px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        <button
          onClick={() => onChange({
            query: "",
            industry: "",
            roleType: "",
            location: "",
            company: "",
            minRate: 0,
            maxRate: 500,
            page: 1,
          })}
          className="w-full px-4 py-2 text-sm text-blue-600 border border-blue-600 rounded-md hover:bg-blue-50"
        >
          Clear Filters
        </button>
      </div>
    </div>
  );
}