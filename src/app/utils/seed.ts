import bcrypt from "bcryptjs";
import config from "../config";
import { prisma } from "../lib/prisma";

export const seedAdmin = async () => {
	const existing = await prisma.user.findUnique({
		where: { email: config.admin_email },
	});

	if (existing) {
		return;
	}

	const hashedPassword = await bcrypt.hash(
		config.admin_password,
		config.bcrypt_salt_rounds,
	);

	await prisma.user.create({
		data: {
			name: config.admin_name,
			email: config.admin_email,
			password: hashedPassword,
			role: "ADMIN",
			emailVerified: true,
			status: "ACTIVE",
		},
	});

	console.log(`Seeded default admin: ${config.admin_email}`);
};

export const seedSiteSettings = async () => {
	const count = await prisma.siteSettings.count();
	if (count > 0) {
		return;
	}

	await prisma.siteSettings.create({
		data: {
			siteName: "AloKunj",
			tagline: "Nurturing Every Child's Potential",
			heroDescription:
				"A dedicated special education school and therapy center providing individualized support for children and families.",
			ownerName: config.admin_name,
			ownerTitle: "Founder & Lead Specialist",
			ownerBio: "Dedicated to supporting neurodivergent children and their families.",
			ownerSpecialties: ["Special Education", "Early Intervention"],
			contactEmail: config.admin_email,
		},
	});

	console.log("Seeded default SiteSettings.");
};
