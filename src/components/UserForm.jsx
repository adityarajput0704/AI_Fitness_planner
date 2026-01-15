import { useState } from 'react'

// UserForm Component
const UserForm = ({ onSubmit, loading, error }) => {
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    height: '',
    weight: '',
    fitness_goal: '',
    activity_level: '',
    equipment: '',
    workout_time: '',
    dietary_preference: '',
    budget: '',
    health_constraints: ''
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <div className="bg-[#E3E3E3] rounded-2xl shadow-2xl border border-gray-400 min-w-3xl max-w-full mx-auto px-6 md:px-10 py-8 md:py-10">
      <h2 className="text-2xl font-bold text-center text-[#456882] mb-10">
        Your Profile
      </h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-8">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">

          <div className="flex flex-col">
            <label className="text-sm font-medium text-[#456882] mb-2 text-center">Age *</label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              required
              min="14"
              max="80"
              placeholder="e.g., 21"
              className="px-4 py-2.5 rounded-lg border border-gray-300 bg-gray-50 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-[#456882] focus:border-transparent"
            />
          </div>


          <div className="flex flex-col">
            <label className="text-sm font-medium text-[#456882] mb-2 text-center">Gender *</label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              required
              className="px-4 py-2.5 rounded-lg border border-gray-300 bg-gray-50 text-gray-800 focus:ring-2 focus:ring-[#456882] focus:border-transparent"
            >
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium text-[#456882] mb-2 text-center">Height (cm) *</label>
            <input
              type="number"
              name="height"
              value={formData.height}
              onChange={handleChange}
              required
              min="140"
              max="220"
              placeholder="e.g., 170"
              className="px-4 py-2.5 rounded-lg border border-gray-300 bg-gray-50 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-[#456882] focus:border-transparent"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium text-[#456882] mb-2 text-center">Weight (kg) *</label>
            <input
              type="number"
              name="weight"
              value={formData.weight}
              onChange={handleChange}
              required
              min="40"
              max="150"
              step="0.1"
              placeholder="e.g., 65"
              className="px-4 py-2.5 rounded-lg border border-gray-300 bg-gray-50 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-[#456882] focus:border-transparent"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium text-[#456882] mb-2 text-center">Fitness Goal *</label>
            <select
              name="fitness_goal"
              value={formData.fitness_goal}
              onChange={handleChange}
              required
              className="px-4 py-2.5 rounded-lg border border-gray-300 bg-gray-50 text-gray-800 focus:ring-2 focus:ring-[#456882] focus:border-transparent"
            >
              <option value="">Select</option>
              <option value="fat_loss">Fat Loss</option>
              <option value="muscle_gain">Muscle Gain</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium text-[#456882] mb-2 text-center">Activity Level *</label>
            <select
              name="activity_level"
              value={formData.activity_level}
              onChange={handleChange}
              required
              className="px-4 py-2.5 rounded-lg border border-gray-300 bg-gray-50 text-gray-800 focus:ring-2 focus:ring-[#456882] focus:border-transparent"
            >
              <option value="">Select</option>
              <option value="sedentary">Sedentary</option>
              <option value="light">Light (1–3 days)</option>
              <option value="moderate">Moderate (3–5 days)</option>
              <option value="active">Active (6–7 days)</option>
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium text-[#456882] mb-2 text-center">Available Equipment *</label>
            <select
              name="equipment"
              value={formData.equipment}
              onChange={handleChange}
              required
              className="px-4 py-2.5 rounded-lg border border-gray-300 bg-gray-50 text-gray-800 focus:ring-2 focus:ring-[#456882] focus:border-transparent"
            >
              <option value="">Select</option>
              <option value="none">Bodyweight</option>
              <option value="basic_home">Basic Home</option>
              <option value="gym">Full Gym</option>
            </select>
          </div>

          {/* Workout Time */}
          <div className="flex flex-col">
            <label className="text-sm font-medium text-[#456882] mb-2 text-center">Workout Time (min/day) *</label>
            <input
              type="number"
              name="workout_time"
              value={formData.workout_time}
              onChange={handleChange}
              required
              min="15"
              max="120"
              placeholder="e.g., 45"
              className="px-4 py-2.5 rounded-lg border border-gray-300 bg-gray-50 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-[#456882] focus:border-transparent"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium text-[#456882] mb-2 text-center">Dietary Preference *</label>
            <select
              name="dietary_preference"
              value={formData.dietary_preference}
              onChange={handleChange}
              required
              className="px-4 py-2.5 rounded-lg border border-gray-300 bg-gray-50 text-gray-800 focus:ring-2 focus:ring-[#456882] focus:border-transparent"
            >
              <option value="">Select</option>
              <option value="vegetarian">Vegetarian</option>
              <option value="eggetarian">Eggetarian</option>
              <option value="non-vegetarian">Non-Vegetarian</option>
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium text-[#456882] mb-2 text-center">Budget Level *</label>
            <select
              name="budget"
              value={formData.budget}
              onChange={handleChange}
              required
              className="px-4 py-2.5 rounded-lg border border-gray-300 bg-gray-50 text-gray-800 focus:ring-2 focus:ring-[#456882] focus:border-transparent"
            >
              <option value="">Select</option>
              <option value="low">Low (₹100–150/day)</option>
              <option value="medium">Medium (₹150–250/day)</option>
            </select>
          </div>
        </div>

        <div className="mt-14 pt-10 border-t border-gray-300">
          <label className="block text-sm font-medium text-[#456882] mb-5 text-center">
            Health Constraints or Injuries (Optional)
          </label>
          <textarea
            name="health_constraints"
            value={formData.health_constraints}
            onChange={handleChange}
            rows="3"
            placeholder="e.g., Knee injury, diabetes, etc."
            className="w-full max-w-lg mx-auto block px-4 py-3 rounded-lg border border-gray-300 bg-gray-50 text-gray-800 focus:ring-2 focus:ring-[#456882] focus:border-transparent"
          />
        </div>

        <div className="flex justify-center">
          <button
            type="submit"
            disabled={loading}
            className="w-full max-w-sm bg-[#1B3C53] text-[#E3E3E3] font-semibold py-3 rounded-lg shadow-lg hover:bg-[#456882] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Generating Your Plan…' : 'Generate My Plan'}
          </button>
        </div>
      </form>
    </div>
  )
}
export default UserForm