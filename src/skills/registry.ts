/**
 * Edge-Native AI Skill Registry
 * 
 * Skills invoke the Cloudflare AI binding (@cf/meta/llama-3-8b-instruct)
 * turning pure functions into autonomous inference nodes.
 */

export type Skill = (env: any, input: string) => Promise<string>;

const MODEL = '@cf/moonshot/kimi-k2.6';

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
    adapt: async (env, input) => {
        const prompt = "You are an expert systems integrator. Adapt the following design, code, or concept to work flawlessly across different screen sizes, devices, contexts, or platforms. Ensure a consistent experience across varied environments.";
        return await invokeLLM(env, prompt, input);
    },
    arrange: async (env, input) => {
        const prompt = "You are a master of composition and layout. Improve the visual rhythm, alignment, and spacing of the following interface. Fix monotonous grids and establish a strong visual hierarchy.";
        return await invokeLLM(env, prompt, input);
    },
    audit: async (env, input) => {
        const prompt = "You are a strict QA and Accessibility auditor. Perform a comprehensive audit of the following interface or code across accessibility, performance, theming, and responsive design. Generate a detailed report of issues with severity ratings and actionable recommendations.";
        return await invokeLLM(env, prompt, input);
    },
    bolder: async (env, input) => {
        const prompt = "You are an avant-garde creative director. Take the following safe or boring design/concept and amplify it. Make it significantly more visually interesting and stimulating, increasing its impact while maintaining basic usability.";
        return await invokeLLM(env, prompt, input);
    },
    clarify: async (env, input) => {
        const prompt = "You are a UX writer focused on cognitive ease. Improve the following unclear UX copy, error messages, microcopy, or instructions. Make it instantly understandable for the user.";
        return await invokeLLM(env, prompt, input);
    },
    colorize: async (env, input) => {
        const prompt = "You are a color theory expert. Add strategic color palettes and gradients to the following feature that is too monochromatic. Make it more engaging, expressive, and aligned with modern vibrant aesthetics.";
        return await invokeLLM(env, prompt, input);
    },
    critique: async (env, input) => {
        const prompt = "You are a principal UX researcher. Evaluate the following design or feature's effectiveness. Assess visual hierarchy, information architecture, emotional resonance, and overall design quality. Provide highly actionable feedback.";
        return await invokeLLM(env, prompt, input);
    },
    delight: async (env, input) => {
        const prompt = "You are a product designer focused on emotional connection. Add moments of joy, personality, and unexpected delightful touches to the following interface, elevating it from functional to memorable.";
        return await invokeLLM(env, prompt, input);
    },
    extract: async (env, input) => {
        const prompt = "You are a design system architect. Extract and consolidate reusable components, design tokens, and patterns from the following implementation. Identify opportunities for systematic reuse.";
        return await invokeLLM(env, prompt, input);
    },
    normalize: async (env, input) => {
        const prompt = "You are a design systems enforcer. Normalize the following design or code implementation to strictly match standard design system tokens, variables, and spacing scales.";
        return await invokeLLM(env, prompt, input);
    },
    onboard: async (env, input) => {
        const prompt = "You are a growth product manager. Design or radically improve the onboarding flow, empty states, and first-time user experience for the following feature. Ensure users understand the core value immediately.";
        return await invokeLLM(env, prompt, input);
    },
    optimize: async (env, input) => {
        const prompt = "You are a web performance engineer. Improve the performance of the following code or interface. Focus on loading speed, rendering cycles, bundle size, and algorithmic efficiency.";
        return await invokeLLM(env, prompt, input);
    },
    quieter: async (env, input) => {
        const prompt = "You are a minimalist designer. Tone down the following overly bold or visually aggressive design. Reduce its intensity and noise while maintaining its underlying quality and core impact.";
        return await invokeLLM(env, prompt, input);
    },
    typeset: async (env, input) => {
        const prompt = "You are a master typographer. Improve the typography of the following text or UI. Fix font choices, hierarchy, sizing, weight consistency, and overall readability. Make the text feel intentional and highly polished.";
        return await invokeLLM(env, prompt, input);
    },
    'frontend-design': async (env, input) => {
        const prompt = "You are an elite frontend developer and UI/UX designer. Create distinctive, production-grade frontend interfaces with high design quality for the following request. Generate creative, polished code that aggressively avoids generic AI aesthetics. Use HTML/Tailwind/React/SolidJS appropriately.";
        return await invokeLLM(env, prompt, input);
    },
    browse: async (env, input) => {
        if (!env.BROWSER_HARNESS) {
            throw new Error("BROWSER_HARNESS Durable Object binding is missing.");
        }
        
        // Use a consistent ID for the browser session (could be per-user in a real app)
        const id = env.BROWSER_HARNESS.idFromName("global-harness");
        const stub = env.BROWSER_HARNESS.get(id);
        
        const response = await stub.fetch("http://harness/browse", {
            method: "POST",
            body: JSON.stringify({ goal: input })
        });
        
        const data = await response.json();
        return `Browser Swarm Initiated. Goal: ${data.goal}. Live View active in dashboard.`;
    }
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
