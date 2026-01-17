import { useState } from 'react'
import UserForm from './components/UserForm'
import PlanDisplay from './components/PlanDisplay'
import './App.css'

function App() {
  const [planData, setPlanData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showSettings, setShowSettings] = useState(false)

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL

  
  const generatePlan = async (userData) => {
    setLoading(true)
    setError(null)
    
      try {
      const response = await fetch(`${BACKEND_URL}/api/generate-plan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to generate plan')
      }

      const data = await response.json()

     if (data.success) {
        setPlanData(data)
      } else {
        throw new Error('Failed to generate plan')
      }
    } catch (err) {
      setError(`Error: ${err.message}. Make sure the backend server is running at ${backendUrl}`)
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setPlanData(null)
    setError(null)
  }

  return (
    <div className="min-h-screen py-10 px-4 flex justify-center">
    <div className="w-full max-w-5xl flex flex-col items-center gap-12">
  
      <header className="text-center mt-4">
        <h1 className="text-3xl md:text-4xl font-bold text-white">
          AI Fitness Assistant
        </h1>
        <p className="text-white text-sm md:text-base mt-3">
          Personalized workout and diet plans for college students
        </p>
      </header>
  
      <div className="w-full flex justify-center">
        {!planData ? (
          <UserForm
            onSubmit={generatePlan}            
            loading={loading}
            error={error}
          />
        ) : (
          <PlanDisplay
            planData={planData}
            onReset={handleReset}
          />
        )}
      </div>
  
    </div>
  </div>
  )
}

export default App
