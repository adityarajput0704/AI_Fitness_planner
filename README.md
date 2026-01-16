# AI Fitness Planner

An end-to-end AI-powered fitness planning application that generates personalized 7-day workout and diet plans using Groq’s Llama 3.3 70B model.  
Built with a React frontend, Flask backend, and real-time AI plan generation.

---

## Overview

AI Fitness Planner takes user health data, fitness goals, and constraints to generate:

- Weekly workout schedules
- Weekly diet plans (Indian context)
- Calorie, BMR, TDEE, and macronutrient calculations

All functionality is exposed through a single API-driven workflow.

This project demonstrates LLM integration, backend validation, and full-stack system design — not simple prompt wrapping.

---

## Project Structure

```
ai-fitness-planner/
├── backend/
│   ├── llm_service.py        # Flask API & Groq integration
│   ├── requirements.txt     # Python dependencies
│
├── frontend/
│   ├── src/
│   │   ├── App.js            # Main React component
│   │   ├── main.jsx          # Entry point + Tailwind
│   │   ├── index.css
│   │   ├── App.css
│   │   └── components/
│   │       ├── UserForm.js
│   │       ├── PlanDisplay.js
│   │       └── Section.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│
├── README.md
└── .gitignore
```


## Features

### Core Functionality

- AI-generated fitness plans using Groq’s Llama 3.3 70B model
- 7-day workout plans tailored to goals, time availability, and equipment
- 7-day diet plans with calorie and macronutrient targets
- Automatic calculations:
  - Basal Metabolic Rate (BMR)
  - Total Daily Energy Expenditure (TDEE)
  - Daily calorie targets
  - Macronutrient distribution
- Robust backend validation with descriptive error responses

---

### Indian Context

- Daily food budget: ₹100–₹250
- Indian meals: dal, roti, sabzi, paneer, eggs, chicken, etc.
- Dietary preferences:
  - Vegetarian
  - Eggetarian
  - Non-vegetarian
- Recommendations tailored for college students

---

### Customization Options

- Fitness goals: Fat loss, muscle gain, maintenance
- Activity levels: Sedentary, light, moderate, active
- Equipment options:
  - Bodyweight
  - Basic home equipment
  - Full gym
- Workout duration: 15–120 minutes per day
- Health constraints: injuries or medical conditions

---

### User Experience

- Dark-themed, responsive UI
- Real-time form validation
- Loading and error states
- Configurable backend URL
- One-click plan regeneration

---

## Demo

### Sample User Input

- Age: 21  
- Gender: Male  
- Height: 170 cm  
- Weight: 65 kg  
- Goal: Muscle gain  

### Generated Output

- BMR: 1750 kcal  
- TDEE: 2713 kcal  
- Target intake: 3013 kcal  
- Daily budget: ₹220  

Includes:
- 7-day workout plan  
- 7-day diet plan  
- Personalized recommendations  

---

## Architecture
 ```
┌──────────────┐        ┌──────────────┐        ┌──────────────┐
│              │        │              │        │              │
│  React UI    │ ─────> │  Flask API   │ ─────> │   Groq LLM   │
│  Frontend    │  REST  │  Backend     │  API   │  Llama 3.3   │
│              │ <───── │              │ <───── │              │
└──────────────┘  JSON  └──────────────┘  JSON  └──────────────┘
```


### Data Flow

1. User submits form (frontend validation)
2. POST /api/generate-plan
3. Backend input validation
4. BMR, TDEE, and macro calculations
5. Groq API calls:
   - Workout plan generation
   - Diet plan generation
6. Aggregated response returned to frontend

---

## Tech Stack

### Backend

- Framework: Flask 3.0
- AI Model: Groq API (Llama 3.3 70B)
- CORS: Flask-CORS
- Language: Python 3.8+

### Frontend

- Framework: React 18
- Styling: Tailwind CSS
- State management: React Hooks
- HTTP client: Fetch API

### AI Model

- Provider: Groq
- Model: llama-3.3-70b-versatile

---

