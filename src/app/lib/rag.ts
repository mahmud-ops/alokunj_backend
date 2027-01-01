import { pipeline } from "@huggingface/transformers";
import config from "../config";

type FeatureExtractor = (
	text: string,
	options: { pooling: "mean"; normalize: boolean },
) => Promise<{ data: Float32Array }>;

let embedderPromise: Promise<FeatureExtractor> | null = null;

const getEmbedder = () => {
	if (!embedderPromise) {
		embedderPromise = pipeline(
			"feature-extraction",
			"Xenova/all-MiniLM-L6-v2",
			{ dtype: "q8" },
		) as unknown as Promise<FeatureExtractor>;
	}
	return embedderPromise;
};

export const generateEmbedding = async (text: string): Promise<number[]> => {
	const extractor = await getEmbedder();
	const output = await extractor(text, { pooling: "mean", normalize: true });
	return Array.from(output.data);
};

export const toPgVectorLiteral = (embedding: number[]): string => {
	return `[${embedding.join(",")}]`;
};

const formatFallbackReply = (
	contextChunks: Array<{ title: string; content: string }>,
): string => {
	if (contextChunks.length === 0) {
		return "I'm not sure about that one yet, sorry! If you'd like, you can book a quick visit on our Contact page and our specialist can walk you through everything.";
	}
	return contextChunks[0].content;
};

export const generateChatReply = async (
	question: string,
	contextChunks: Array<{ title: string; content: string }>,
	history: Array<{ role: "user" | "assistant"; text: string }> = [],
): Promise<string> => {
	if (!config.llm_api_key) {
		return formatFallbackReply(contextChunks);
	}

	const contextText = contextChunks
		.map((c, idx) => `[${idx + 1}] ${c.title}: ${c.content}`)
		.join("\n\n");

	const systemInstruction =
		"You are Aliza, a warm, friendly guide at AloKunj, a special education school and therapy center in Bangladesh. Chat naturally like a real, caring person in 1 to 3 short sentences. Use plain text only—never use markdown stars (**), bullet lists, or repeat FAQ titles. Answer using ONLY the provided center info, never give medical diagnoses, and gently suggest booking a center visit when helpful.";

	const recentHistory = history
		.slice(-6)
		.map((m) => ({
			role: m.role,
			content: m.text,
		}));

	const userPrompt = `Center Info:\n${contextText || "No matching info found."}\n\nParent says: ${question}`;

	try {
		// Support Gemini Interactions API (https://generativelanguage.googleapis.com)
		if (config.llm_base_url.includes("generativelanguage.googleapis.com")) {
			const historyText = recentHistory
				.map((m) => `${m.role === "user" ? "Parent" : "Aliza"}: ${m.content}`)
				.join("\n");
			const response = await fetch(
				`${config.llm_base_url}/v1beta/interactions`,
				{
					method: "POST",
					signal: AbortSignal.timeout(15000),
					headers: {
						"Content-Type": "application/json",
						"x-goog-api-key": config.llm_api_key,
					},
					body: JSON.stringify({
						model: config.llm_model,
						input: `${systemInstruction}\n\n${historyText ? `Recent chat:\n${historyText}\n\n` : ""}${userPrompt}`,
					}),
				},
			);

			if (!response.ok) {
				const errBody = await response.text();
				throw new Error(
					`Gemini Interactions request failed (${response.status}): ${errBody}`,
				);
			}

			const data = (await response.json()) as {
				steps?: Array<{
					type?: string;
					content?: Array<{ text?: string }>;
				}>;
			};

			const modelOutput = data.steps?.find((s) => s.type === "model_output");
			return (
				modelOutput?.content?.[0]?.text ||
				formatFallbackReply(contextChunks)
			);
		}

		// OpenAI-compatible /chat/completions (Groq, OpenRouter, etc.)
		const response = await fetch(`${config.llm_base_url}/chat/completions`, {
			method: "POST",
			signal: AbortSignal.timeout(15000),
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${config.llm_api_key}`,
			},
			body: JSON.stringify({
				model: config.llm_model,
				temperature: 0.5,
				max_tokens: 250,
				messages: [
					{ role: "system", content: systemInstruction },
					...recentHistory,
					{ role: "user", content: userPrompt },
				],
			}),
		});

		if (!response.ok) {
			const errBody = await response.text();
			throw new Error(`LLM request failed (${response.status}): ${errBody}`);
		}

		const data = (await response.json()) as {
			choices?: Array<{ message?: { content?: string } }>;
		};

		return (
			data.choices?.[0]?.message?.content ||
			formatFallbackReply(contextChunks)
		);
	} catch (error) {
		console.warn("LLM call failed, returning matched knowledge chunks:", error);
		return formatFallbackReply(contextChunks);
	}
};
