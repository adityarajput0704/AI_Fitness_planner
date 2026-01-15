"""
Flask Backend API for AI Fitness Planner
Integrates with Groq API for LLM-based workout and diet plan generation
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import json
import re
from groq import Groq
from datetime import datetime

app = Flask(__name__)
CORS(app)  

GROQ_API_KEY = os.getenv('GROQ_API_KEY')
if not GROQ_API_KEY:
    KeyError("WARNING: GROQ_API_KEY not found!")
   

groq_client = Groq(api_key=GROQ_API_KEY) if GROQ_API_KEY else None
MODEL_NAME = "llama-3.3-70b-versatile"


def validate_user_data(data):
    """Validate user input data with detailed error messages"""
    errors = []
    
   
    required_fields = [
        'age', 'gender', 'height', 'weight', 'fitness_goal',
        'activity_level', 'equipment', 'workout_time',
        'dietary_preference', 'budget'
    ]
    
    for field in required_fields:
        if field not in data or not data[field]:
            errors.append(f"Missing required field: {field}")
    
    if errors:
        return False, errors
    
    try:
        age = int(data['age'])
        if age < 14 or age > 80:
            errors.append("Age must be between 14 and 80")
    except (ValueError, TypeError):
        errors.append("Age must be a valid number")
    
    if data['gender'] not in ['male', 'female']:
        errors.append("Gender must be 'male' or 'female'")
    
    try:
        height = float(data['height'])
        if height < 140 or height > 220:
            errors.append("Height must be between 140 and 220 cm")
    except (ValueError, TypeError):
        errors.append("Height must be a valid number")
    
    try:
        weight = float(data['weight'])
        if weight < 40 or weight > 150:
            errors.append("Weight must be between 40 and 150 kg")
    except (ValueError, TypeError):
        errors.append("Weight must be a valid number")
    
    valid_goals = ['fat_loss', 'muscle_gain', 'maintenance']
    if data['fitness_goal'] not in valid_goals:
        errors.append(f"Fitness goal must be one of: {', '.join(valid_goals)}")
    
    valid_activity = ['sedentary', 'light', 'moderate', 'active']
    if data['activity_level'] not in valid_activity:
        errors.append(f"Activity level must be one of: {', '.join(valid_activity)}")
    
    valid_equipment = ['none', 'basic_home', 'gym']
    if data['equipment'] not in valid_equipment:
        errors.append(f"Equipment must be one of: {', '.join(valid_equipment)}")
    
    try:
        workout_time = int(data['workout_time'])
        if workout_time < 15 or workout_time > 120:
            errors.append("Workout time must be between 15 and 120 minutes")
    except (ValueError, TypeError):
        errors.append("Workout time must be a valid number")
    
   
    valid_diet = ['vegetarian', 'eggetarian', 'non-vegetarian']
    if data['dietary_preference'] not in valid_diet:
        errors.append(f"Dietary preference must be one of: {', '.join(valid_diet)}")
    
    # Budget validation
    valid_budget = ['low', 'medium']
    if data['budget'] not in valid_budget:
        errors.append(f"Budget must be one of: {', '.join(valid_budget)}")
    
    if errors:
        return False, errors
    
    return True, []


def calculate_metrics(user_data):
    """Calculate BMR, TDEE, calories, and macros"""
    weight = float(user_data['weight'])
    height = float(user_data['height'])
    age = int(user_data['age'])
    gender = user_data['gender']
    
    if gender == 'male':
        bmr = 10 * weight + 6.25 * height - 5 * age + 5
    else:
        bmr = 10 * weight + 6.25 * height - 5 * age - 161
    
    activity_multipliers = {
        'sedentary': 1.2,
        'light': 1.375,
        'moderate': 1.55,
        'active': 1.725
    }
    
    tdee = bmr * activity_multipliers[user_data['activity_level']]
    

    if user_data['fitness_goal'] == 'fat_loss':
        calorie_target = tdee - 500
    elif user_data['fitness_goal'] == 'muscle_gain':
        calorie_target = tdee + 300
    else:
        calorie_target = tdee
    
 
    if user_data['fitness_goal'] == 'muscle_gain':
        protein = weight * 2.0  
    else:
        protein = weight * 1.6 
    
    fats = (calorie_target * 0.25) / 9 
    carbs = (calorie_target - (protein * 4 + fats * 9)) / 4  
    return {
        'bmr': round(bmr, 0),
        'tdee': round(tdee, 0),
        'calorie_target': round(calorie_target, 0),
        'macros': {
            'protein': round(protein, 1),
            'carbs': round(carbs, 1),
            'fats': round(fats, 1)
        }
    }


def generate_workout_plan_llm(user_data, metrics):
    """Generate workout plan using Groq LLM"""
    if not groq_client:
        raise Exception("Groq API key not configured")
    
    equipment_map = {
        'none': 'no equipment (bodyweight exercises only)',
        'basic_home': 'basic home equipment like dumbbells and resistance bands',
        'gym': 'full gym access with all equipment'
    }
    
    goal_map = {
        'fat_loss': 'fat loss and weight reduction',
        'muscle_gain': 'muscle building and strength gain',
        'maintenance': 'maintaining current fitness level'
    }
    
    prompt = f"""Create a comprehensive 7-day workout plan for a college student.

USER PROFILE:
- Age: {user_data['age']} years, Gender: {user_data['gender']}
- Height: {user_data['height']} cm, Weight: {user_data['weight']} kg
- Fitness Goal: {goal_map[user_data['fitness_goal']]}
- Activity Level: {user_data['activity_level']}
- Equipment: {equipment_map[user_data['equipment']]}
- Time Available: {user_data['workout_time']} minutes per day
- Health Constraints: {user_data.get('health_constraints', 'None')}

CALCULATED METRICS:
- Daily Calorie Target: {metrics['calorie_target']} kcal
- Protein Target: {metrics['macros']['protein']}g
- TDEE: {metrics['tdee']} kcal

Generate a 7-day workout plan in JSON format with this structure:
{{
  "weekly_plan": [
    {{
      "day": "Monday",
      "focus": "Upper Body Strength",
      "warmup": "5-minute dynamic stretching",
      "workouts": [
        {{
          "name": "Push-ups",
          "sets": 3,
          "reps": "12-15",
          "rest": 60,
          "calories": 50,
          "muscle_groups": ["chest", "triceps"]
        }}
      ],
      "cooldown": "5-minute stretching",
      "estimated_duration": {user_data['workout_time']}
    }}
  ]
}}

IMPORTANT RULES:
- Create 7 unique days (Monday to Sunday)
- Include 1-2 rest days
- Use exercises suitable for {equipment_map[user_data['equipment']]}
- Each workout day should have 5-8 exercises
- For muscle gain: focus on compound movements, heavy weights
- For fat loss: include HIIT and cardio exercises
- Consider health constraints: {user_data.get('health_constraints', 'None')}
- Total workout time must fit in {user_data['workout_time']} minutes
- Return ONLY valid JSON, no markdown, no extra text"""
    
    try:
        response = groq_client.chat.completions.create(
            model=MODEL_NAME,
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert fitness trainer. Always respond with valid JSON only, no additional text or markdown."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.7,
            max_tokens=3000,
            top_p=0.9
        )
        
        generated_text = response.choices[0].message.content
        return parse_workout_response(generated_text)
    except Exception as e:
        print(f"Error generating workout plan: {e}")
        raise

def generate_diet_plan_llm(user_data, metrics):
    """Generate diet plan using Groq LLM"""
    if not groq_client:
        raise Exception("Groq API key not configured")
    
    budget_map = {
        'low': '₹100-150 per day (budget-friendly Indian foods)',
        'medium': '₹150-250 per day (moderate budget Indian foods)'
    }
    
    dietary_map = {
        'vegetarian': 'vegetarian (no meat, no eggs)',
        'eggetarian': 'eggetarian (vegetarian + eggs)',
        'non-vegetarian': 'non-vegetarian (includes chicken, eggs)'
    }
    
    prompt = f"""Create a comprehensive 7-day diet plan for a college student in India.

USER PROFILE:
- Age: {user_data['age']} years, Gender: {user_data['gender']}
- Height: {user_data['height']} cm, Weight: {user_data['weight']} kg
- Fitness Goal: {user_data['fitness_goal']}
- Dietary Preference: {dietary_map[user_data['dietary_preference']]}
- Budget: {budget_map[user_data['budget']]}
- Health Constraints: {user_data.get('health_constraints', 'None')}

CALCULATED METRICS:
- Daily Calorie Target: {metrics['calorie_target']} kcal
- Protein Target: {metrics['macros']['protein']}g
- Carbs Target: {metrics['macros']['carbs']}g
- Fats Target: {metrics['macros']['fats']}g

Generate a 7-day diet plan in JSON format with this structure:
{{
  "weekly_plan": [
    {{
      "day": "Monday",
      "breakfast": {{
        "name": "Poha with vegetables",
        "calories": 400,
        "protein": 12,
        "carbs": 60,
        "fats": 10,
        "cost": 40,
        "description": "Light and nutritious breakfast"
      }},
      "lunch": {{
        "name": "Dal-chawal with mixed sabzi",
        "calories": 600,
        "protein": 25,
        "carbs": 90,
        "fats": 15,
        "cost": 80,
        "description": "Complete protein meal"
      }},
      "dinner": {{
        "name": "Roti with paneer curry",
        "calories": 500,
        "protein": 30,
        "carbs": 55,
        "fats": 18,
        "cost": 70,
        "description": "High protein dinner"
      }},
      "snacks": [
        {{
          "name": "Banana with peanut butter",
          "calories": 200,
          "protein": 8,
          "carbs": 30,
          "fats": 7,
          "cost": 30,
          "description": "Quick energy snack"
        }}
      ]
    }}
  ]
}}

IMPORTANT RULES:
- Create 7 unique days with different meals
- Use ONLY common Indian foods (dal, roti, rice, sabzi, paneer, dahi, curd, idli, dosa, etc.)
- Do NOT recommend supplements or protein powders
- Stay within budget: {budget_map[user_data['budget']]}
- Match dietary preference: {dietary_map[user_data['dietary_preference']]}
- Daily totals should match targets (within 5% tolerance)
- Include traditional Indian breakfast, lunch, dinner
- Costs in Indian Rupees (₹)
- Return ONLY valid JSON, no markdown, no extra text"""
    
    try:
        response = groq_client.chat.completions.create(
            model=MODEL_NAME,
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert nutritionist specializing in Indian cuisine. Always respond with valid JSON only, no additional text or markdown."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.7,
            max_tokens=4000,
            top_p=0.9
        )
        
        generated_text = response.choices[0].message.content
        return parse_diet_response(generated_text, metrics)
    except Exception as e:
        print(f"Error generating diet plan: {e}")
        raise


def parse_workout_response(text):
    """Parse LLM workout response and extract JSON"""
    try:
    
        text = text.strip()
        text = re.sub(r'```json\s*', '', text)
        text = re.sub(r'```\s*', '', text)
        
        
        json_match = re.search(r'\{[\s\S]*\}', text)
        if not json_match:
            raise ValueError("No JSON found in response")
        
        json_str = json_match.group(0)
        
       
        json_str = json_str.replace("'", '"')
        json_str = re.sub(r',\s*}', '}', json_str)
        json_str = re.sub(r',\s*]', ']', json_str)
        
        plan = json.loads(json_str)
        
       
        if 'weekly_plan' not in plan:
            raise ValueError("Missing 'weekly_plan' in response")
        
        return plan['weekly_plan']
    except Exception as e:
        print(f"Error parsing workout response: {e}")
        print(f"Response text: {text[:500]}")
        raise ValueError(f"Failed to parse workout plan: {str(e)}")

def parse_diet_response(text, metrics):
    """Parse LLM diet response and extract JSON"""
    try:
        
        text = text.strip()
        text = re.sub(r'```json\s*', '', text)
        text = re.sub(r'```\s*', '', text)
        
       
        json_match = re.search(r'\{[\s\S]*\}', text)
        if not json_match:
            raise ValueError("No JSON found in response")
        
        json_str = json_match.group(0)
        
       
        json_str = json_str.replace("'", '"')
        json_str = re.sub(r',\s*}', '}', json_str)
        json_str = re.sub(r',\s*]', ']', json_str)
        
        plan = json.loads(json_str)
        
       
        if 'weekly_plan' not in plan:
            raise ValueError("Missing 'weekly_plan' in response")
        
        
        for day_plan in plan['weekly_plan']:
            if 'totals' not in day_plan:
                total_cal = 0
                total_protein = 0
                total_carbs = 0
                total_fats = 0
                total_cost = 0
                
                if day_plan.get('breakfast'):
                    total_cal += day_plan['breakfast'].get('calories', 0)
                    total_protein += day_plan['breakfast'].get('protein', 0)
                    total_carbs += day_plan['breakfast'].get('carbs', 0)
                    total_fats += day_plan['breakfast'].get('fats', 0)
                    total_cost += day_plan['breakfast'].get('cost', 0)
                
                if day_plan.get('lunch'):
                    total_cal += day_plan['lunch'].get('calories', 0)
                    total_protein += day_plan['lunch'].get('protein', 0)
                    total_carbs += day_plan['lunch'].get('carbs', 0)
                    total_fats += day_plan['lunch'].get('fats', 0)
                    total_cost += day_plan['lunch'].get('cost', 0)
                
                if day_plan.get('dinner'):
                    total_cal += day_plan['dinner'].get('calories', 0)
                    total_protein += day_plan['dinner'].get('protein', 0)
                    total_carbs += day_plan['dinner'].get('carbs', 0)
                    total_fats += day_plan['dinner'].get('fats', 0)
                    total_cost += day_plan['dinner'].get('cost', 0)
                
                for snack in day_plan.get('snacks', []):
                    total_cal += snack.get('calories', 0)
                    total_protein += snack.get('protein', 0)
                    total_carbs += snack.get('carbs', 0)
                    total_fats += snack.get('fats', 0)
                    total_cost += snack.get('cost', 0)
                
                day_plan['totals'] = {
                    'calories': round(total_cal, 0),
                    'protein': round(total_protein, 1),
                    'carbs': round(total_carbs, 1),
                    'fats': round(total_fats, 1),
                    'daily_cost': round(total_cost, 0)
                }
        
        return plan['weekly_plan']
    except Exception as e:
        print(f"Error parsing diet response: {e}")
        print(f"Response text: {text[:500]}")
        raise ValueError(f"Failed to parse diet plan: {str(e)}")


def generate_recommendations(user_data, metrics):
    """Generate personalized recommendations"""
    recommendations = []
    
 
    recommendations.append(f"Drink 3-4 liters of water daily to stay hydrated")
    

    recommendations.append("Aim for 7-8 hours of quality sleep each night for optimal recovery")
    
   
    if user_data['fitness_goal'] == 'muscle_gain':
        recommendations.append("Focus on progressive overload - gradually increase weights every 2 weeks")
        recommendations.append("Eat in a slight calorie surplus with high protein intake")
    elif user_data['fitness_goal'] == 'fat_loss':
        recommendations.append("Maintain a consistent calorie deficit and track your progress weekly")
        recommendations.append("Combine strength training with cardio for best results")
    else:
        recommendations.append("Maintain consistent workout routine and balanced nutrition")
    
 
    if user_data['activity_level'] == 'sedentary':
        recommendations.append("Try to add 10,000 steps daily through walking to increase NEAT")
    
  
    if user_data['budget'] == 'low':
        recommendations.append("Focus on affordable protein sources like dal, eggs, and paneer")
    
   
    if user_data['equipment'] == 'none':
        recommendations.append("Master bodyweight exercises and focus on progressive variations")
    
    recommendations.append("Track your progress weekly - weight, measurements, and photos")
    recommendations.append("Be consistent for at least 8-12 weeks to see significant results")
    
    return recommendations


@app.route('/health', methods=['GET'])
def health_check():
   
    return jsonify({
        'status': 'healthy',
        'groq_configured': groq_client is not None,
        'model': MODEL_NAME,
        'timestamp': datetime.now().isoformat()
    })

@app.route('/api/generate-plan', methods=['POST'])
def generate_plan():
   
    try:
        user_data = request.json
        
        is_valid, errors = validate_user_data(user_data)
        if not is_valid:
            return jsonify({
                'error': 'Validation failed',
                'details': errors
            }), 400
        
        metrics = calculate_metrics(user_data)
        
        print("Generating workout plan...")
        workout_plan = generate_workout_plan_llm(user_data, metrics)
        
        print("Generating diet plan...")
        diet_plan = generate_diet_plan_llm(user_data, metrics)
        
        recommendations = generate_recommendations(user_data, metrics)
        
        response = {
            'success': True,
            'user_metrics': metrics,
            'weekly_workout_plan': workout_plan,
            'weekly_diet_plan': diet_plan,
            'recommendations': recommendations,
            'generated_at': datetime.now().isoformat()
        }
        
        return jsonify(response), 200
        
    except Exception as e:
        print(f"Error in generate_plan: {e}")
        return jsonify({
            'error': 'Internal server error',
            'message': str(e)
        }), 500

@app.route('/api/validate', methods=['POST'])
def validate_input():
    """Endpoint to validate user input without generating plan"""
    try:
        user_data = request.json
        is_valid, errors = validate_user_data(user_data)
        
        if is_valid:
            metrics = calculate_metrics(user_data)
            return jsonify({
                'valid': True,
                'metrics': metrics
            }), 200
        else:
            return jsonify({
                'valid': False,
                'errors': errors
            }), 400
    except Exception as e:
        return jsonify({
            'error': 'Validation error',
            'message': str(e)
        }), 500


if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    print(f"\n{'='*70}")
    print(f"🚀 AI Fitness Planner Backend Starting...")
    print(f"{'='*70}")
    print(f"Port: {port}")
    print(f"Model: {MODEL_NAME}")
    print(f"Groq API: {'✓ Configured' if groq_client else '✗ Not configured'}")
    print(f"{'='*70}\n")
    
    app.run(host='0.0.0.0', port=port, debug=True)