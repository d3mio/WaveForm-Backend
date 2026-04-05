/**
 * chatbotService.js
 * 
 * High-performance AI coaching engine that translates 
 * real-time EEG brain states into actionable advice.
 */

class ChatbotService {
    constructor() {
        // Pre-defined personas for different neural states
        this.personas = {
            DEEP_FOCUS: "You are a performance coach for high-stakes focus. Be concise and encouraging.",
            RELAXED: "You are a mindfulness guide. Be soothing and slow-paced.",
            STRESSED: "You are a stress-regulation expert. Be calm and practical.",
            DISTRACTED: "You are a focus assistant. Be firm but gentle in redirection."
        };
    }

    /**
     * Generates a context-aware coaching response based on the current brain state.
     * @param {string} brainState - Categorized state from the EEG Inference service
     * @param {string} userQuery - (Optional) Specific question from the user
     */
    async getNeuralAdvice(brainState, userQuery = null) {
        try {
            // Determine the persona based on the inferred brain state
            const persona = this.personas[brainState] || "You are a holistic wellness assistant.";
            
            // Construct the prompt context
            let prompt = `Current User Brain State: ${brainState}.\n`;
            if (userQuery) {
                prompt += `User Question: "${userQuery}"\n`;
            } else {
                prompt += `Provide a single-sentence micro-tip to optimize this specific mental state.`;
            }

            /**
             * [TECHNICAL NOTE] 
             * In production, this would call an LLM (OpenAI/Anthropic).
             * For this prototype, we use a high-performance heuristic to ensure 
             * sub-100ms response time during live EEG monitoring.
             */
            return this.generateHeuristicResponse(brainState, userQuery);

        } catch (error) {
            console.error("AI Assistant Error:", error);
            return "Take a deep breath. I'm monitoring your connection.";
        }
    }

    /**
     * High-speed heuristic engine for instant feedback loop
     */
    generateHeuristicResponse(state, query) {
        const responses = {
            DEEP_FOCUS: [
                "Flow state detected. Maintain your rhythmic breathing to stay in the zone.",
                "Your focus is peaking. This is the perfect time for complex tasks.",
                "Excellent beta-wave stability. Keep going."
            ],
            RELAXED: [
                "Deep relaxation confirmed. Your alpha waves are perfectly synchronized.",
                "Try to scan your body for any remaining tension while you're this calm.",
                "A perfect state for creative visualization. What do you see?"
            ],
            STRESSED: [
                "I see a spike in high-beta. Drop your shoulders and take one long exhale.",
                "Your brain is working overtime. Let's try 4-7-8 breathing for just 30 seconds.",
                "It's okay to feel this way. Focus only on the sound of my voice for a moment."
            ],
            DISTRACTED: [
                "Gently bring your attention back to your breath. No judgment.",
                "Your theta-beta ratio is shifting. Re-center by fixing your gaze on one point.",
                "Acknowledge the thought, then let it drift away like a cloud."
            ]
        };

        const list = responses[state] || ["Ready when you are. Let's begin the session."];
        return list[Math.floor(Math.random() * list.length)];
    }
}

module.exports = new ChatbotService();
