const Section = ({ title, children }) => (
  <section className="bg-[#0C2C55] rounded-2xl shadow-2xl border border-white/10 px-6 py-6 md:px-8 md:py-8 space-y-5">
    <div className="text-center space-y-2">
      <h3 className="text-xl md:text-2xl font-semibold text-[#EDEDCE]">{title}</h3>
      <div className="h-[2px] w-16 mx-auto bg-[#629FAD]" />
    </div>
    {children}
  </section>
)

const PlanDisplay = ({ planData, onReset }) => {
  if (!planData) return null

  const {
    user_metrics = {},
    weekly_workout_plan = [],
    weekly_diet_plan = [],
    recommendations = []
  } = planData

  const avgDailyCost = weekly_diet_plan.length > 0
    ? Math.round(weekly_diet_plan.reduce((sum, day) => sum + (day.totals?.daily_cost || 0), 0) / weekly_diet_plan.length)
    : 0

  return (
    <div className="w-full max-w-4xl mx-auto space-y-10">
      
      <div className="bg-[#0C2C55] rounded-2xl shadow-2xl border border-white/10 px-6 py-5 md:px-8 md:py-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <h2 className="text-lg md:text-3xl font-bold text-[#EDEDCE] text-center md:text-left">
          Your Personalized Fitness Plan
        </h2>
        <button
          onClick={onReset}
          className="px-5 py-2.5 rounded-lg bg-[#629FAD] text-[#0C2C55] text-sm font-semibold hover:bg-[#EDEDCE] transition-colors"
        >
          Create New Plan
        </button>
      </div>

      <Section title="Key Metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="rounded-xl p-4 md:p-5 bg-[#296374] text-[#EDEDCE]">
            <p className="text-xs md:text-sm opacity-80">BMR</p>
            <p className="mt-1 text-2xl font-bold">
              {user_metrics.bmr ? `${user_metrics.bmr} kcal` : '--'}
            </p>
          </div>
          <div className="rounded-xl p-4 md:p-5 bg-[#296374] text-[#EDEDCE]">
            <p className="text-xs md:text-sm opacity-80">TDEE</p>
            <p className="mt-1 text-2xl font-bold">
              {user_metrics.tdee ? `${user_metrics.tdee} kcal` : '--'}
            </p>
          </div>
          <div className="rounded-xl p-4 md:p-5 bg-[#296374] text-[#EDEDCE]">
            <p className="text-xs md:text-sm opacity-80">Daily Calories</p>
            <p className="mt-1 text-2xl font-bold">
              {user_metrics.calorie_target ? `${user_metrics.calorie_target} kcal` : '--'}
            </p>
          </div>
          <div className="rounded-xl p-4 md:p-5 bg-[#296374] text-[#EDEDCE]">
            <p className="text-xs md:text-sm opacity-80">Avg Daily Cost</p>
            <p className="mt-1 text-2xl font-bold">
              ₹{avgDailyCost || '--'}
            </p>
          </div>
        </div>

        {user_metrics.macros && (
          <div className="pt-5 mt-2 border-t border-[#629FAD] text-[#EDEDCE]">
            <p className="font-semibold mb-3 text-center">Macronutrient Split</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="bg-[#296374] rounded-lg px-4 py-3 text-center">
                <p className="opacity-80 text-xs">Protein</p>
                <p className="mt-1 font-semibold">{user_metrics.macros.protein} g</p>
              </div>
              <div className="bg-[#296374] rounded-lg px-4 py-3 text-center">
                <p className="opacity-80 text-xs">Carbs</p>
                <p className="mt-1 font-semibold">{user_metrics.macros.carbs} g</p>
              </div>
              <div className="bg-[#296374] rounded-lg px-4 py-3 text-center">
                <p className="opacity-80 text-xs">Fats</p>
                <p className="mt-1 font-semibold">{user_metrics.macros.fats} g</p>
              </div>
            </div>
          </div>
        )}
      </Section>

      {weekly_workout_plan.length > 0 && (
        <Section title="Workout Plan (7 Days)">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left text-[#EDEDCE] border-separate border-spacing-y-2">
              <thead className="text-xs uppercase tracking-wide">
                <tr>
                  <th className="px-3 py-2 rounded-l-lg bg-[#296374]">Day</th>
                  <th className="px-3 py-2 bg-[#296374]">Focus</th>
                  <th className="px-3 py-2 bg-[#296374]">Main Workout</th>
                  <th className="px-3 py-2 rounded-r-lg bg-[#296374]">Duration</th>
                </tr>
              </thead>
              <tbody>
                {weekly_workout_plan.map((day, idx) => (
                  <tr key={idx} className="align-top">
                    <td className="px-3 py-3 bg-[#296374] rounded-l-lg font-semibold">{day.day}</td>
                    <td className="px-3 py-3 bg-[#296374]">
                      <p className="text-xs md:text-sm opacity-90">{day.focus}</p>
                    </td>
                    <td className="px-3 py-3 bg-[#296374]">
                      {Array.isArray(day.workouts) && day.workouts.length > 0 ? (
                        <ul className="space-y-1 list-disc list-inside text-xs md:text-sm">
                          {day.workouts.map((w, wi) => (
                            <li key={wi}>
                              <span className="font-semibold">{w.name}</span>{' '}
                              <span className="opacity-90">
                                ({w.sets} sets × {w.reps})
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-xs opacity-60">Rest Day</span>
                      )}
                    </td>
                    <td className="px-3 py-3 bg-[#296374] rounded-r-lg">
                      <p className="text-xs md:text-sm opacity-90">{day.estimated_duration} min</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}


      {weekly_diet_plan.length > 0 && (
        <Section title="Daily Diet Plan (7 Days)">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left text-[#EDEDCE] border-separate border-spacing-y-2">
              <thead className="text-xs uppercase tracking-wide">
                <tr>
                  <th className="px-3 py-2 rounded-l-lg bg-[#296374]">Day</th>
                  <th className="px-3 py-2 bg-[#296374]">Breakfast</th>
                  <th className="px-3 py-2 bg-[#296374]">Lunch</th>
                  <th className="px-3 py-2 bg-[#296374]">Dinner</th>
                  <th className="px-3 py-2 rounded-r-lg bg-[#296374]">Snacks</th>
                </tr>
              </thead>
              <tbody>
                {weekly_diet_plan.map((day, idx) => (
                  <tr key={idx} className="align-top">
                    <td className="px-3 py-3 bg-[#296374] rounded-l-lg font-semibold">{day.day}</td>
                    <td className="px-3 py-3 bg-[#296374]">
                      {day.breakfast ? (
                        <div className="space-y-1 text-xs md:text-sm">
                          <p className="font-semibold">{day.breakfast.name}</p>
                          <p className="opacity-90">{day.breakfast.calories} kcal · ₹{day.breakfast.cost}</p>
                        </div>
                      ) : (<span className="text-xs opacity-60">—</span>)}
                    </td>
                    <td className="px-3 py-3 bg-[#296374]">
                      {day.lunch ? (
                        <div className="space-y-1 text-xs md:text-sm">
                          <p className="font-semibold">{day.lunch.name}</p>
                          <p className="opacity-90">{day.lunch.calories} kcal · ₹{day.lunch.cost}</p>
                        </div>
                      ) : (<span className="text-xs opacity-60">—</span>)}
                    </td>
                    <td className="px-3 py-3 bg-[#296374]">
                      {day.dinner ? (
                        <div className="space-y-1 text-xs md:text-sm">
                          <p className="font-semibold">{day.dinner.name}</p>
                          <p className="opacity-90">{day.dinner.calories} kcal · ₹{day.dinner.cost}</p>
                        </div>
                      ) : (<span className="text-xs opacity-60">—</span>)}
                    </td>
                    <td className="px-3 py-3 bg-[#296374] rounded-r-lg">
                      {Array.isArray(day.snacks) && day.snacks.length > 0 ? (
                        <ul className="space-y-1 text-xs md:text-sm">
                          {day.snacks.map((s, si) => (
                            <li key={si}>
                              <span>{s.name}</span>
                              <span className="opacity-80 ml-2">{s.calories} kcal</span>
                            </li>
                          ))}
                        </ul>
                      ) : (<span className="text-xs opacity-60">—</span>)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}

      {recommendations.length > 0 && (
        <Section title="Recommendations">
          <ul className="space-y-2 text-sm text-[#EDEDCE]">
            {recommendations.map((r, i) => (
              <li key={i} className="flex gap-2">
                <span className="mt-0.5">•</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  )
}

export default PlanDisplay