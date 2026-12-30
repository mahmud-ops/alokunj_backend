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
		return "I don't have enough information on that yet. Please contact us or book a center visit and our specialist will be happy to help.";
	}
	return contextChunks.map((c) => `**${c.title}**\n${c.content}`).join("\n\n");
};

export const generateChatReply = async (
	question: string,
	contextChunks: Array<{ title: string; content: string }>,
): Promise<string> => {
	if (!config.llm_api_key) {
		return formatFallbackReply(contextChunks);
	}

	const contextText = contextChunks
		.map((c, idx) => `[${idx + 1}] ${c.title}: ${c.content}`)
		.join("\n\n");

	const systemInstruction =
		"You are Aliza, a warm, helpful assistant for AloKunj, a special education school and therapy center. Answer parents' questions using ONLY the provided center context. Never give medical diagnoses or clinical advice—encourage parents to book a center visit or assessment for personalized guidance. If the context does not contain the answer, say so politely.";
	const userPrompt = `Context:\n${contextText || "No matching context found."}\n\nQuestion: ${question}`;

	try {
		// Support Gemini Interactions API (https://generativelanguage.googleapis.com)
		if (config.llm_base_url.includes("generativelanguage.googleapis.com")) {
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
						input: `${systemInstruction}\n\n${userPrompt}`,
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
				temperature: 0.3,
				max_tokens: 350,
				messages: [
					{ role: "system", content: systemInstruction },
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
