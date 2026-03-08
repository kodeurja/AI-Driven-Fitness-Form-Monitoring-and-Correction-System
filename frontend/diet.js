/**
 * Diet Suggestion Module
 * Provides meal plans based on fitness goals and handles TTS
 */

const DIET_PLANS = {
    weight_loss: {
        title: "Weight Loss (Calorie Deficit)",
        breakfast: "Oatmeal with berries and a scoop of protein powder, or 3 egg whites with spinach.",
        lunch: "Grilled chicken breast with a large green salad (avocado, cucumber, sprouts) and light vinaigrette.",
        dinner: "Baked salmon with steamed broccoli and half a cup of quinoa.",
        snacks: "Greek yogurt, a small handful of almonds, or a piece of whole fruit.",
        tips: [
            "Drink at least 3-4 liters of water daily.",
            "Avoid sugary drinks and processed snacks.",
            "Prioritize fiber-rich vegetables to stay full.",
            "Maintain a consistent 500-calorie deficit."
        ]
    },
    weight_gain: {
        title: "Weight Gain (Calorie Surplus)",
        breakfast: "3 whole eggs, 2 slices of whole-grain toast with avocado, and a large banana smoothie.",
        lunch: "Beef stir-fry with brown rice, mixed peppers, and plenty of olive oil for healthy fats.",
        dinner: "Pasta with lean ground turkey, marinara sauce, and a side of roasted sweet potatoes.",
        snacks: "Peanut butter on apples, trail mix (nuts/seeds), or cottage cheese with honey.",
        tips: [
            "Eat every 3-4 hours to mantain calorie intake.",
            "Focus on nutrient-dense, calorie-heavy foods.",
            "Drink milk or protein shakes between meals.",
            "Don't skip breakfast under any circumstances."
        ]
    },
    muscle_gain: {
        title: "Muscle Gain (High Protein)",
        breakfast: "Omelet with 4 eggs, feta cheese, and mushrooms. One cup of Greek yogurt on the side.",
        lunch: "Turkey wraps with whole-wheat tortillas, greens, and hummus. Side of black beans.",
        dinner: "Grilled steak or tofu steaks with asparagus and a large serving of brown rice.",
        snacks: "Post-workout protein shake, boiled eggs, or tuna salad on crackers.",
        tips: [
            "Consume 1.6g to 2.2g of protein per kg of body weight.",
            "Eat a protein-rich snack 30 mins after your workout.",
            "Include complex carbs for sustained energy during training.",
            "Get at least 7-8 hours of sleep for muscle recovery."
        ]
    }
};

class DietService {
    constructor(audioService) {
        this.audioService = audioService;
        this.currentGoal = null;
    }

    showDiet(goal) {
        this.currentGoal = goal;
        const plan = DIET_PLANS[goal];
        if (!plan) return;

        // Update UI
        document.getElementById('dietGoalTitle').textContent = `Based on your ${goal.replace('_', ' ')} goal`;
        document.getElementById('breakfastContent').textContent = plan.breakfast;
        document.getElementById('lunchContent').textContent = plan.lunch;
        document.getElementById('dinnerContent').textContent = plan.dinner;
        document.getElementById('snacksContent').textContent = plan.snacks;

        const tipsList = document.getElementById('dietTipsList');
        tipsList.innerHTML = '';
        plan.tips.forEach(tip => {
            const li = document.createElement('li');
            li.textContent = tip;
            tipsList.appendChild(li);
        });

        // Setup TTS listener
        document.getElementById('readDietBtn').onclick = () => this.speakDiet(plan);
    }

    speakDiet(plan) {
        const text = `Here is your diet plan for ${plan.title}. 
        For breakfast, ${plan.breakfast}. 
        For lunch, ${plan.lunch}. 
        For dinner, ${plan.dinner}. 
        For snacks, ${plan.snacks}. 
        Remember these tips: ${plan.tips.join('. ')}`;

        this.audioService.speak(text);
    }
}
