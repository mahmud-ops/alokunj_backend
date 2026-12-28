import { z } from "zod";

const updateSiteSchema = z.object({
	siteName: z.string().min(1).optional(),
	tagline: z.string().optional(),
	heroDescription: z.string().optional(),
	heroMediaUrl: z.string().optional(),
	ownerName: z.string().min(1).optional(),
	ownerTitle: z.string().optional(),
	ownerCredentials: z.string().optional(),
	ownerBio: z.string().optional(),
	ownerSpecialties: z.array(z.string()).optional(),
	ownerPhotoUrl: z.string().optional(),
	contactEmail: z.string().email().optional(),
	contactPhone: z.string().optional(),
	address: z.string().optional(),
	mapUrl: z.string().optional(),
	visitingHours: z.string().optional(),
});

export const SiteValidation = { updateSiteSchema };
