/**
 * Edge-Native AI Skill Registry
 * 
 * Skills invoke the Cloudflare AI binding (@cf/meta/llama-3-8b-instruct)
 * turning pure functions into autonomous inference nodes.
 */

export type Skill = (env: any, input: string) => Promise<string>;

const MODEL = '@cf/meta/llama-3-8b-instruct';

/**
 * DRY helper to invoke the LLM on the edge.
 */
async function invokeLLM(env: any, systemPrompt: string, input: string): Promise<string> {
    if (!env || !env.AI) {
        throw new Error("Cloudflare AI binding (env.AI) is missing.");
    }
    
    const messages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: input }
    ];

    const response = await env.AI.run(MODEL, { messages });
    return response.response || response;
}

const skillHandlers: Record<string, Skill> = {
    distill: async (env, input) => {
        const prompt = "You are an expert editor. Strip the following input down to its absolute essence. Remove any unnecessary complexity.";
        return await invokeLLM(env, prompt, input);
    },
    harden: async (env, input) => {
        const prompt = "You are a senior systems engineer. Review the following code/text and rewrite it to be maximally resilient, handling edge cases and errors gracefully.";
        return await invokeLLM(env, prompt, input);
    },
    polish: async (env, input) => {
        const prompt = "You are an impeccable designer. Apply a final quality pass to the following input, fixing alignment, spacing, consistency, and detail issues.";
        return await invokeLLM(env, prompt, input);
    },
    overdrive: async (env, input) => {
        const prompt = "You are a 10x creative technologist. Push the following concept past conventional limits with ambitious, mind-blowing implementation ideas.";
        return await invokeLLM(env, prompt, input);
    },
    animate: async (env, input) => {
        const prompt = "You are a motion design expert. Suggest purposeful animations and micro-interactions for the following feature.";
        return await invokeLLM(env, prompt, input);
    },
    // We will map the remaining Top 20 skills to invokeLLM with their respective prompts...
    adapt: async (env, input) => await invokeLLM(env, "Adapt this to work across different contexts.", input),
    arrange: async (env, input) => await invokeLLM(env, "Improve layout, spacing, and visual rhythm.", input),
    audit: async (env, input) => await invokeLLM(env, "Perform a comprehensive audit of this input.", input),
    bolder: async (env, input) => await invokeLLM(env, "Amplify this design to make it more visually striking.", input),
    clarify: async (env, input) => await invokeLLM(env, "Improve this UX copy to be clearer.", input),
    colorize: async (env, input) => await invokeLLM(env, "Add strategic color to this.", input),
    critique: async (env, input) => await invokeLLM(env, "Evaluate this design's effectiveness from a UX perspective.", input),
    delight: async (env, input) => await invokeLLM(env, "Add moments of joy to this interface.", input),
    extract: async (env, input) => await invokeLLM(env, "Extract reusable components from this.", input),
    normalize: async (env, input) => await invokeLLM(env, "Normalize this to match standard design systems.", input),
    onboard: async (env, input) => await invokeLLM(env, "Design an onboarding flow for this.", input),
    optimize: async (env, input) => await invokeLLM(env, "Improve performance for this.", input),
    quieter: async (env, input) => await invokeLLM(env, "Tone down this design to be less aggressive.", input),
    typeset: async (env, input) => await invokeLLM(env, "Improve typography for this.", input),
    'frontend-design': async (env, input) => await invokeLLM(env, "Create a distinctive frontend interface for this.", input)
};

/**
 * Executes a specific skill from the registry.
 */
export async function executeSkill(skillName: string, env: any, input: string): Promise<string> {
    const skill = skillHandlers[skillName];
    if (!skill) {
        throw new Error(`Skill '${skillName}' is not available in the Edge Registry.`);
    }
    return await skill(env, input);
}
